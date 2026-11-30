import {channelId,testChannel,publishOrderEvent,retryChannel} from "./order-channel.mjs";
import {ORDER_SCHEMA} from "./order-schema.mjs";
export function isAdmin(env,id){return /^\d+$/.test(String(id))&&String(id)===String(env.PAYMENT_ADMIN_CHAT_ID||"");}
const btn=(text,callback_data)=>({text,callback_data});
const panel=[[btn("⭐ Баланс","adm_balance"),btn("📊 Операции Telegram","adm_transactions")],[btn("📋 Заказы","adm_orders"),btn("⚙️ Диагностика","adm_status")],[btn("🖼 Настроить профиль","adm_profile"),btn("🔧 Платёжный webhook","adm_setup")],[btn("📢 Тест канала","adm_channel"),btn("🗄 Подготовить базу","adm_init")],[btn("🔁 Повторить уведомления","adm_retry")],[btn("⭐ Тест оплаты — 1 Star","adm_testpay")]];
const orderId=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
async function say(tg,chat,text,rows){return tg("sendMessage",{chat_id:chat,text,...(rows?{reply_markup:{inline_keyboard:rows}}:{})});}
async function status(env,tg,chat){
 let webhook="не удалось проверить",balance="не удалось проверить",db="не подключён",adminChat="не проверен";
 try{const x=await tg("getWebhookInfo",{});webhook="очередь "+x.pending_update_count+"; pre_checkout_query: "+(x.allowed_updates?.includes("pre_checkout_query")?"да":"нет");}catch{}
 try{const x=await tg("getMyStarBalance",{});balance=String(x.amount)+" ⭐";}catch{}
 try{if(env.ORDERS){await env.ORDERS.prepare("SELECT COUNT(*) AS n FROM orders").first();await env.ORDERS.prepare("SELECT COUNT(*) AS n FROM order_delivery").first();await env.ORDERS.prepare("SELECT COUNT(*) AS n FROM order_channel_events").first();db="готов";}}catch{db="ошибка схемы";}
 try{const x=await tg("getChat",{chat_id:env.PAYMENT_ADMIN_CHAT_ID});adminChat=x.type==="private"?"личный чат":"не личный чат";}catch{}
 return say(tg,chat,"PowerMagician • диагностика\nВерсия 2.6\nАдминистратор: "+adminChat+"\nWebhook: "+webhook+"\nБаланс: "+balance+"\nЖурнал: "+db+"\nКанал заказов: "+(channelId(env)?"ID задан; проверьте тестом":"не настроен")+"\nФлаг Stars: "+(env.STARS_ENABLED==="true"?"включён":"выключен")+"\nРеальный запуск требует проверки всей цепочки и условий продаж.",panel);
}
async function listOrders(env,tg,chat,who){
 if(!env.ORDERS)return say(tg,chat,"Журнал заказов пока не подключён."+(who?"":" Историю платежей можно посмотреть через «Операции Telegram»."),who?undefined:panel);
 const query="SELECT o.id,o.title,o.stars,o.status,o.paid_at,d.delivered_at FROM orders o LEFT JOIN order_delivery d ON d.order_id=o.id WHERE o.status IN ('paid','refunded')"+(who?" AND o.user_id=?":"")+" ORDER BY o.paid_at DESC LIMIT 10";
 const st=env.ORDERS.prepare(query);const r=await (who?st.bind(String(who)):st).all();const rows=r.results||[];
 if(!rows.length)return say(tg,chat,"Подтверждённых покупок нет.",who?undefined:panel);
 const txt=rows.map(o=>o.title+" — "+o.stars+" ⭐\n"+(o.status==="refunded"?"Возвращён":o.delivered_at?"Материалы выданы":"Оплачен, ожидает выдачи")+"\n"+o.id).join("\n\n");
 return say(tg,chat,txt,who?[[btn("Поддержка","paysupport")]]:[...rows.map((o,i)=>[btn("Заказ "+(i+1)+" · "+o.title.slice(0,30),"adm_order:"+o.id)]),[btn("⬅️ Админ-панель","adm_home")]]);
}
async function details(env,tg,chat,id){
 const o=await env.ORDERS.prepare("SELECT o.*,d.delivered_at FROM orders o LEFT JOIN order_delivery d ON d.order_id=o.id WHERE o.id=?").bind(id).first();
 if(!o||!["paid","refunded"].includes(o.status))return say(tg,chat,"Подтверждённый заказ не найден.");
 const rows=o.status==="paid"?[...(o.delivered_at?[]:[[btn("✅ Отметить выдачу","adm_deliver:"+id)]]),[btn("↩️ Возврат Stars","adm_refund:"+id)]]:[];
 return say(tg,chat,o.title+"\n"+o.stars+" ⭐\nЗаказ: "+id+"\nОплата: "+o.status+"\nВыдача: "+(o.delivered_at||"не отмечена")+"\nВозврат — только после проверки основания. Выдача отмечается после фактической передачи материалов.",[...rows,[btn("⬅️ Заказы","adm_orders")]]);
}
export async function handleAdmin(update,env,tg){
 const m=update.message,c=update.callback_query;
 const cmd=m?.text?.trim().split(/\s+/)[0].split("@")[0];
 if(m?.chat?.type==="private"&&cmd==="/myorders"){await listOrders(env,tg,m.chat.id,m.from.id);return true;}
 if(m?.chat?.type==="private"&&cmd==="/whoami"){await say(tg,m.chat.id,"Ваш Telegram ID: "+m.from.id+". Передавайте его только тому, кому доверяете настройку администрирования.");return true;}
 const key=c?.data?.startsWith("adm_")?c.data:({"/admin":"adm_home","/balance":"adm_balance","/transactions":"adm_transactions","/orders":"adm_orders","/payment_status":"adm_status","/test_channel":"adm_channel","/init_orders":"adm_init","/retry_channel":"adm_retry"})[cmd];
 if(!key)return false;
 const chat=c?.message?.chat||m?.chat,actor=c?.from||m?.from;
 if(chat?.type!=="private"||!isAdmin(env,actor?.id)){if(c)await tg("answerCallbackQuery",{callback_query_id:c.id,text:"Только для администратора",show_alert:true});else if(chat?.type==="private")await say(tg,chat.id,"Доступ закрыт. Администратор настраивается владельцем.");return true;}
 if(c)await tg("answerCallbackQuery",{callback_query_id:c.id});
 const chatId=chat.id;
 if(["adm_profile","adm_setup","adm_testpay"].includes(key))return {command:key==="adm_profile"?"/setup_profile":key==="adm_setup"?"/setup_payments":"/test_payment",chat,actor};
 try{
 if(key==="adm_home")await say(tg,chatId,"🔐 PowerMagician • администрирование\nПлатежи, заказы, оформление профиля. Доступ только владельцу.",panel);
 else if(key==="adm_status")await status(env,tg,chatId);
 else if(key==="adm_balance"){const x=await tg("getMyStarBalance",{});await say(tg,chatId,"Баланс бота: "+x.amount+" ⭐\nЭто баланс Stars, а не гарантированная сумма к немедленному выводу.",panel);}
 else if(key==="adm_transactions"){const x=await tg("getStarTransactions",{offset:0,limit:10});const rows=x.transactions||[];await say(tg,chatId,rows.length?rows.map(t=>new Date(t.date*1000).toISOString().slice(0,16).replace("T"," ")+" UTC · "+(t.amount>0?"+":"")+t.amount+" ⭐"+(t.source?.transaction_type?" · "+t.source.transaction_type:"")+(t.receiver?.transaction_type?" · "+t.receiver.transaction_type:"")).join("\n"):"Операций пока нет.",panel);}
 else if(key==="adm_orders")await listOrders(env,tg,chatId);
 else if(key==="adm_channel"){await testChannel(env,tg);await say(tg,chatId,"✅ Тестовое сообщение отправлено в закрытый канал заказов.",panel);}
 else if(key==="adm_init"){if(!env.ORDERS)throw Error("Missing database");await env.ORDERS.batch(ORDER_SCHEMA.map(s=>env.ORDERS.prepare(s)));await say(tg,chatId,"✅ Таблицы подготовлены. Существующие записи не удалены. Реальная оплата не включена этой командой.",panel);}
 else if(key==="adm_retry"){const r=await retryChannel(env,tg);await say(tg,chatId,"Уведомления: отправлено "+r.sent+" из "+r.total+". При сбое после отправки возможен повтор; сверяйте номер заказа.",panel);}
 else {
 const [action,id]=key.split(":");if(!env.ORDERS||!orderId.test(id||"")){await say(tg,chatId,"Журнал не подключён или номер заказа некорректен.");return true;}
 if(action==="adm_order")await details(env,tg,chatId,id);
 else if(action==="adm_deliver"){const o=await env.ORDERS.prepare("SELECT id,title,stars,status FROM orders WHERE id=?").bind(id).first();if(o?.status!=="paid")throw Error("Not paid");await env.ORDERS.prepare("INSERT OR IGNORE INTO order_delivery(order_id) VALUES(?)").bind(id).run();const posted=await publishOrderEvent(env,tg,o,"delivered");await say(tg,chatId,"Выдача отмечена в журнале. Это не отправка материалов."+(posted?"":" Уведомление канала не подтверждено; проверьте канал и повтор."),[[btn("Заказ","adm_order:"+id)]]);}
 else if(action==="adm_refund"){const o=await env.ORDERS.prepare("SELECT * FROM orders WHERE id=?").bind(id).first();if(o?.status!=="paid"||!o.charge_id)throw Error("Not refundable");await say(tg,chatId,"Подтвердите полный возврат "+o.stars+" ⭐\n"+o.title+"\nЗаказ "+id+"\nВозврат спишет Stars с баланса бота.",[[btn("Подтвердить полный возврат","adm_confirm:"+id)],[btn("Отмена","adm_order:"+id)]]);}
 else if(action==="adm_confirm"){
 const o=await env.ORDERS.prepare("SELECT * FROM orders WHERE id=?").bind(id).first();
 if(o?.status!=="paid"||!o.charge_id)throw Error("Not refundable");
 // The Telegram charge ID identifies one payment; Telegram rejects repeated refunds.
 const result=await tg("refundStarPayment",{user_id:Number(o.user_id),telegram_payment_charge_id:o.charge_id});
 if(result!==true)throw Error("Refund not confirmed");
 await env.ORDERS.prepare("UPDATE orders SET status='refunded' WHERE id=? AND status='paid'").bind(id).run();
 const posted=await publishOrderEvent(env,tg,o,"refunded");await say(tg,chatId,"Telegram подтвердил возврат "+o.stars+" ⭐."+(posted?"":" Уведомление канала не подтверждено; проверьте канал и повтор."),[[btn("Заказ","adm_order:"+id)]]);
 }else await say(tg,chatId,"Неизвестная команда.",panel);
 }
 }catch{await say(tg,chatId,"Операцию не удалось подтвердить. Проверьте диагностику и историю Telegram; не повторяйте возврат вслепую.",panel);}
 return true;
}
