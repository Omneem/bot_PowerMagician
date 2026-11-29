const token=process.env.TELEGRAM_BOT_TOKEN,secret=process.env.TELEGRAM_WEBHOOK_SECRET,base=process.env.WORKER_URL;
if(!token||!secret||!base||!/^[A-Za-z0-9_-]{1,256}$/.test(secret))throw Error("Set TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and WORKER_URL in local environment");
const webhook=new URL("/telegram",base);if(webhook.protocol!=="https:")throw Error("HTTPS required");
async function call(method,body){const r=await fetch("https://api.telegram.org/bot"+token+"/"+method,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(!d.ok)throw Error(method+" failed");return d.result;}
const me=await call("getMe",{});if(me.username!==process.env.EXPECTED_BOT_USERNAME)throw Error("Wrong bot: @"+me.username);
await call("setMyCommands",{commands:[["start","Главное меню"],["courses","Курсы"],["lectures","Онлайн-лекции"],["ourlinks","Наши каналы"],["cards","Колоды"],["books","Книги"],["statues","Статуэтки"],["about","Об авторе"],["contacts","Контакты"],["faq","FAQ"]].map(([command,description])=>({command,description}))});
await call("setWebhook",{url:webhook.href,secret_token:secret,allowed_updates:["message","callback_query"],max_connections:1});
console.log("Webhook registered for @"+me.username);
