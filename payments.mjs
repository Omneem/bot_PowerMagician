import {CATALOG} from "./catalog.mjs";
import {handleAdmin} from "./admin.mjs";
import {publishOrderEvent} from "./order-channel.mjs";
const find=id=>CATALOG.find(p=>p.id===Number(id));
const b=(text,callback_data)=>({text,callback_data});
const u=(text,url)=>({text,url});
export function username(env={}){const v=String(env.YANA_TELEGRAM_USERNAME||"msYanaAlexa").replace(/^@/,"").trim();return /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(v)?v:null;}
export function direct(env,p){const name=username(env);if(!name)return null;return u("💬 Написать Яне", "https://t.me/"+name+(p?"?text="+encodeURIComponent("Здравствуйте! Вопрос о курсе «"+p.title+"»."):""));}
export function ready(env={}){return env.STARS_ENABLED==="true"&&!!env.ORDERS&&!!username(env)&&/^\d+$/.test(String(env.PAYMENT_ADMIN_CHAT_ID||""));}
const back=[b("⬅️ Каталог","shopcourses")],home=[b("🏠 Главное меню","start")];
const siteTerms=[u("Оферта","https://powermagician.ru/offer"),u("Возвраты","https://powermagician.ru/moneyback")];
function support(env,p){const d=direct(env,p);return d?[d]:[u("📢 Канал","https://t.me/powermagician")];}
export function paymentRoute(key,env={}){
 if(["terms","support","paysupport"].includes(key))return {text:key==="terms"?"Условия покупки: оплата в Telegram Stars. Перед покупкой согласуйте с Яной формат, дату и способ получения материалов. После подтверждения платежа бот выдаёт номер заказа; предоставление доступа согласовывается с организатором. По вопросам доступа и возврата пишите организатору. Telegram не предоставляет поддержку покупок у этого продавца. Перед оплатой ознакомьтесь с офертой и условиями возврата.":"Поддержка PowerMagician: по вопросам оплаты, получения курса и возврата пишите Яне. Укажите номер заказа, если он есть. Резервный контакт: kin0kt0@yandex.ru. Telegram не решает споры о покупках в этом боте.",rows:[support(env),siteTerms,back,home]};
 if(key.startsWith("purchase_")){
 const p=find(key.split("_")[1]);if(!p)return null;
 const enabled=ready(env);
 return {text:p.title+"\n\nЦена: "+p.stars.toLocaleString("ru-RU")+" ⭐\n\n"+(enabled?"До оплаты согласуйте с Яной дату, формат и получение материалов. Оплата проводится в Stars; подтверждение приходит в этот чат. Ознакомьтесь с офертой и условиями возврата.":"Автоматическая оплата пока не подключена. Напишите организатору."),rows:[support(env),siteTerms,...(enabled?[[b("✅ Согласен с условиями — выставить счёт","invoice_"+p.id)]]:[]),[b("Поддержка платежей","paysupport")],back,home]};
 }
 return null;
}
export function withContact(screen,key,env={}){
 const p=find(key.split("_")[1]),d=direct(env,p);if(!d)return screen;
 if(key==="plan"||key==="contacts"||key.startsWith("enroll_"))return {...screen,text:"Запись и консультация"+(p?" — «"+p.title+"»":"")+".\n\nНапишите Яне напрямую. Укажите курс, желаемые даты и вопрос.",rows:[[d],...screen.rows.filter(row=>!row.some(x=>x.url?.includes("?direct")))]};
 if(key.startsWith("product_")){const rows=screen.rows.filter(row=>!row.some(x=>x.callback_data?.startsWith("enroll_"))).map(row=>row.map(x=>!ready(env)&&x.callback_data?.startsWith("purchase_")?{...x,text:"⭐ Цена и условия покупки"}:x));return {...screen,rows:[rows[0],[d],...rows.slice(1)]};}
 if(key==="start"||key==="back_to_start")return {...screen,rows:[screen.rows[0],[d],...screen.rows.slice(1)]};
 if(["author","about","calendar","ourlinks","format","results","faq","catalog","cards","books","statues"].includes(key)||key.startsWith("program_"))return {...screen,rows:[[d],...screen.rows]};
 return screen;
}
export function validOrder(order,query){return !!order&&order.user_id===String(query.from.id)&&query.currency==="XTR"&&Number(order.stars)===query.total_amount&&order.id===query.invoice_payload;}
const admin=(env,id)=>String(id)===String(env.PAYMENT_ADMIN_CHAT_ID||"")&&/^\d+$/.test(String(id));
export const TEST_PRODUCT_ID=0;
export const TEST_TITLE="ТЕСТ — платёж 1 Star";
export function allowedCheckout(env,o,q){
 if(!validOrder(o,q))return false;
 if(Number(o.product_id)===TEST_PRODUCT_ID)return env.STARS_ENABLED!=="true"&&!!env.ORDERS&&admin(env,q.from.id)&&Number(o.stars)===1&&o.title===TEST_TITLE;
 return ready(env)&&Number(o.product_id)>0;
}
const idPattern=/^[0-9a-f-]{36}$/i;
async function note(tg,chat,text,rows){return tg("sendMessage",{chat_id:chat,text,...(rows?{reply_markup:{inline_keyboard:rows}}:{})});}
async function order(env,id){if(!idPattern.test(id||""))return null;return env.ORDERS.prepare("SELECT * FROM orders WHERE id=?").bind(id).first();}
export async function handlePayment(update,env,tg,origin){
 const a=await handleAdmin(update,env,tg);
 if(a===true)return true;
 if(a?.command)update={message:{chat:a.chat,from:a.actor,text:a.command}};
 const q=update.pre_checkout_query;
 if(q){
 let ok=false;
 try{
 if(env.ORDERS){
 const o=await order(env,q.invoice_payload);
 if(allowedCheckout(env,o,q)){
 if(o.status==="pending"){
 const r=await env.ORDERS.prepare("UPDATE orders SET status='checkout', checkout_id=? WHERE id=? AND status='pending'").bind(q.id,o.id).run();ok=r.meta.changes===1;
 }else if(o.status==="checkout"&&o.checkout_id===q.id)ok=true;
 }
 }
 }catch{ok=false;}
 await tg("answerPreCheckoutQuery",{pre_checkout_query_id:q.id,ok,...(!ok?{error_message:"Не удалось подтвердить заказ. Создайте новый счёт или напишите организатору."}:{})});
 return true;
 }
 const m=update.message;
 if(m?.chat?.type==="private"&&m.text?.trim().split(/\s+/)[0].split("@")[0]==="/test_payment"){
 if(!admin(env,m.from?.id)){await note(tg,m.chat.id,"Команда доступна только администратору.");return true;}
 if(env.STARS_ENABLED==="true"||!env.ORDERS){await note(tg,m.chat.id,"Для теста требуется подключённая база и выключенные публичные продажи.");return true;}
 try{
 await env.ORDERS.prepare("SELECT COUNT(*) AS n FROM order_channel_events").first();
 const existing=await env.ORDERS.prepare("SELECT id,status FROM orders WHERE user_id=? AND product_id=0 AND status IN ('checkout','paid') ORDER BY created_at DESC LIMIT 1").bind(String(m.from.id)).first();
 if(existing){await note(tg,m.chat.id,"Уже есть тестовый заказ "+existing.id+" ("+existing.status+"). Проверьте /orders и историю Telegram; повторный платёж не выставлен.");return true;}
 const pending=await env.ORDERS.prepare("SELECT id FROM orders WHERE user_id=? AND product_id=0 AND status='pending' ORDER BY created_at DESC LIMIT 1").bind(String(m.from.id)).first();
 const id=pending?.id||crypto.randomUUID();
 if(!pending)await env.ORDERS.prepare("INSERT INTO orders(id,user_id,product_id,title,stars,status) VALUES(?,?,?,?,?,'pending')").bind(id,String(m.from.id),TEST_PRODUCT_ID,TEST_TITLE,1).run();
 await tg("sendInvoice",{chat_id:m.chat.id,title:TEST_TITLE,description:"Настоящее списание 1 Stars. Вы получите диагностическую квитанцию. Это не покупка курса. Возврат через админ-панель.",payload:id,provider_token:"",currency:"XTR",prices:[{label:"Диагностическая квитанция",amount:1}],start_parameter:"test_payment"});
 }catch{await note(tg,m.chat.id,"Не удалось выставить тестовый счёт. Проверьте /payment_status. Не оплачивайте повторно, если звезда уже списана.");}
 return true;
 }
 if(m?.successful_payment){
 const p=m.successful_payment;
 if(!env.ORDERS)throw Error("Order storage unavailable");
 const o=await order(env,p.invoice_payload);
 if(!validOrder(o,{...p,from:m.from})||!p.telegram_payment_charge_id)throw Error("Unmatched paid order");
 if(o.status==="refunded")return true;
 if(o.status!=="paid"){
 const r=await env.ORDERS.prepare("UPDATE orders SET status='paid',charge_id=?,paid_at=CURRENT_TIMESTAMP WHERE id=? AND status='checkout'").bind(p.telegram_payment_charge_id,o.id).run();
 if(r.meta.changes!==1)throw Error("Payment state mismatch");
 }else if(o.charge_id!==p.telegram_payment_charge_id)throw Error("Unexpected payment charge");
 const posted=await publishOrderEvent(env,tg,o,"paid");
 const saved=await order(env,o.id);
 if(!saved.customer_notified){const test=Number(o.product_id)===TEST_PRODUCT_ID;await note(tg,m.chat.id,"✅ "+(test?"Диагностическая квитанция — реальный платёж принят":"Оплата получена: "+o.title)+"\n"+o.stars+" ⭐\nНомер заказа: "+o.id+"\n"+(test?"Курс не приобретён. Для возврата откройте /admin → Заказы.":"Сохраните номер и напишите Яне для получения материалов."),test?[[b("Открыть админ-панель","adm_home")]]:[support(env,find(o.product_id)),[b("Поддержка","paysupport")]]);await env.ORDERS.prepare("UPDATE orders SET customer_notified=1 WHERE id=?").bind(o.id).run();}
 if(!saved.admin_notified&&env.PAYMENT_ADMIN_CHAT_ID){await note(tg,env.PAYMENT_ADMIN_CHAT_ID,"✅ Оплата PowerMagician\n"+o.title+" — "+o.stars+" ⭐\nЗаказ: "+o.id+"\n"+(Number(o.product_id)===TEST_PRODUCT_ID?"Тестовый платёж. Проверьте журнал и оформите возврат.":"Откройте заказ в журнале и организуйте выдачу курса.")+(posted?"":" Уведомление канала не подтверждено; проверьте канал и повтор."));await env.ORDERS.prepare("UPDATE orders SET admin_notified=1 WHERE id=?").bind(o.id).run();}
 return true;
 }
 if(m?.refunded_payment){
 const p=m.refunded_payment;if(!env.ORDERS)throw Error("Order storage unavailable");
 const o=await env.ORDERS.prepare("SELECT id,title,stars,status FROM orders WHERE charge_id=?").bind(p.telegram_payment_charge_id).first();
 await env.ORDERS.prepare("UPDATE orders SET status='refunded' WHERE charge_id=?").bind(p.telegram_payment_charge_id).run();if(o)await publishOrderEvent(env,tg,o,"refunded");return true;
 }
 const c=update.callback_query;
 if(c?.data?.startsWith("invoice_")){
 await tg("answerCallbackQuery",{callback_query_id:c.id});
 if(c.message?.chat?.type!=="private"||!ready(env)){if(c.message?.chat?.id)await note(tg,c.message.chat.id,"Оплата пока не подключена.");return true;}
 const p=find(c.data.split("_")[1]);if(!p){await note(tg,c.message.chat.id,"Курс не найден.");return true;}
 const id=crypto.randomUUID();
 await env.ORDERS.prepare("INSERT INTO orders(id,user_id,product_id,title,stars,status) VALUES(?,?,?,?,?,'pending')").bind(id,String(c.from.id),p.id,p.title,p.stars).run();
 try{await tg("sendInvoice",{chat_id:c.message.chat.id,title:p.title,description:(p.lessons+" занятий. Получение курса согласовывается с организатором. Номер заказа будет выдан после оплаты."),payload:id,provider_token:"",currency:"XTR",prices:[{label:p.title,amount:p.stars}],start_parameter:"course_"+p.id});}catch{await note(tg,c.message.chat.id,"Не удалось выставить счёт. Напишите Яне или попробуйте позже.",[support(env,p)]);}
 return true;
 }
 if(m?.chat?.type==="private"&&m.text?.split(/\s/)[0]==="/setup_payments"){
 if(!admin(env,m.from.id)){await note(tg,m.chat.id,"Команда доступна администратору.");return true;}
 await tg("setWebhook",{url:origin+"/telegram",secret_token:env.TELEGRAM_WEBHOOK_SECRET,allowed_updates:["message","callback_query","pre_checkout_query"],max_connections:1});
 let db=false;try{await env.ORDERS.prepare("SELECT COUNT(*) AS n FROM orders").first();db=true;}catch{}
 await note(tg,m.chat.id,"Webhook обновлён без смены секретов.\nЖурнал заказов: "+(db?"готов":"не готов")+"\nКонтакт Яны: "+(username(env)?"готов":"не задан")+"\nПриём платежей: "+(ready(env)&&db?"включён":"выключен"));
 return true;
 }
 if(m?.chat?.type==="private"&&m.text?.split(/\s/)[0]==="/setup_profile"){
 if(!admin(env,m.from.id)){await note(tg,m.chat.id,"Команда доступна администратору.");return true;}
 const result=[];
 for(const [method,params] of [["setMyName",{name:"PowerMagician"}],["setMyDescription",{description:"Курсы Яны Александровой: магия влияния, архетипы Таро, речь и присутствие. Программы, открытые видео, цены и консультации."}],["setMyShortDescription",{short_description:"Курсы PowerMagician • программы • видео • связь с Яной"}],["setMyCommands",{commands:[{command:"start",description:"Главное меню"},{command:"courses",description:"Курсы и цены"},{command:"programm",description:"Программы занятий"},{command:"contacts",description:"Написать Яне"},{command:"paysupport",description:"Поддержка покупок"},{command:"terms",description:"Условия покупки"},{command:"myorders",description:"Мои покупки"}]}]]){try{await tg(method,params);result.push(method+": OK");}catch{result.push(method+": ошибка");}}
 try{const img=await env.ASSETS.fetch(new Request(origin+"/0start.jpg"));if(!img.ok)throw Error("Avatar asset missing");const form=new FormData();form.append("photo",JSON.stringify({type:"static",photo:"attach://avatar"}));form.append("avatar",await img.blob(),"avatar.jpg");const res=await fetch("https://api.telegram.org/bot"+env.TELEGRAM_BOT_TOKEN+"/setMyProfilePhoto",{method:"POST",body:form});if(!res.ok||!(await res.json()).ok)throw Error("Avatar update failed");result.push("Аватар: OK");}catch{result.push("Аватар: ошибка (можно установить через BotFather)");}
 try{await tg("setMyCommands",{scope:{type:"chat",chat_id:m.chat.id},commands:[{command:"start",description:"Главное меню"},{command:"admin",description:"Администрирование"},{command:"orders",description:"Заказы"},{command:"payment_status",description:"Диагностика"},{command:"myorders",description:"Мои покупки"},{command:"paysupport",description:"Поддержка"}]});}catch{}
 await note(tg,m.chat.id,result.join("\n"));return true;
 }
 if(m?.chat?.type==="private"&&m.text?.split(/\s/)[0]==="/orders"){
 if(!admin(env,m.from.id))return true;
 if(!env.ORDERS){await note(tg,m.chat.id,"Журнал заказов не подключён.");return true;}
 const r=await env.ORDERS.prepare("SELECT id,title,stars,status FROM orders WHERE status IN ('paid','refunded') ORDER BY paid_at DESC LIMIT 10").all();
 await note(tg,m.chat.id,r.results.length?r.results.map(o=>o.id+" | "+o.title+" | "+o.stars+" ⭐ | "+o.status).join("\n"):"Подтверждённых заказов нет.");return true;
 }
 return false;
}
