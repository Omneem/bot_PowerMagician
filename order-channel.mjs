export function channelId(env={}){const v=String(env.ORDERS_CHANNEL_ID||"").trim();return /^-100[0-9]+$/.test(v)?v:null;}
export async function testChannel(env,tg){const id=channelId(env);if(!id)throw Error("Channel not configured");const chat=await tg("getChat",{chat_id:id});if(chat.type!=="channel"||chat.username||chat.active_usernames?.length)throw Error("Not a private channel");await tg("sendMessage",{chat_id:id,text:"✅ PowerMagician • тест связи\nКанал заказов подключён. Это тестовое уведомление: оплаты и заказа нет."});return true;}
const names={paid:"🟢 Новая продажа",delivered:"📦 Материалы выданы",refunded:"↩️ Возврат Stars"};
export async function publishOrderEvent(env,tg,o,event){
 if(!names[event]||!o?.id||!env.ORDERS)return false;
 try{
 const id=channelId(env);
 await env.ORDERS.prepare("INSERT OR IGNORE INTO order_channel_events(order_id,event) VALUES(?,?)").bind(o.id,event).run();
 const entry=await env.ORDERS.prepare("SELECT sent_at FROM order_channel_events WHERE order_id=? AND event=?").bind(o.id,event).first();
 if(entry?.sent_at)return true;
 if(!id)return false;
 const chat=await tg("getChat",{chat_id:id});if(chat.type!=="channel"||chat.username||chat.active_usernames?.length)return false;
 const message=await tg("sendMessage",{chat_id:id,text:(o.title==="ТЕСТ — платёж 1 Star"?"🧪 ПРОВЕРКА (реальные Stars, не продажа курса)\n":"")+names[event]+"\n\n"+o.title+"\n"+o.stars+" ⭐\nЗаказ: "+o.id+"\n"+(event==="paid"?"Статус: ожидает выдачи":event==="delivered"?"Статус: выдача отмечена":"Статус: возврат подтверждён")});
 await env.ORDERS.prepare("UPDATE order_channel_events SET sent_at=CURRENT_TIMESTAMP,message_id=? WHERE order_id=? AND event=?").bind(message.message_id,o.id,event).run();
 return true;
 }catch{return false;}
}
export async function retryChannel(env,tg){
 if(!env.ORDERS||!channelId(env))throw Error("Not configured");
 const r=await env.ORDERS.prepare("SELECT e.event,o.id,o.title,o.stars FROM order_channel_events e JOIN orders o ON o.id=e.order_id WHERE e.sent_at IS NULL ORDER BY e.created_at LIMIT 20").all();
 let sent=0;for(const o of r.results||[])if(await publishOrderEvent(env,tg,o,o.event))sent++;
 return {sent,total:(r.results||[]).length};
}
