import {CATALOG,catalogRoute} from './catalog.mjs';
import {paymentRoute,withContact,handlePayment} from "./payments.mjs";
import {contentRoute} from "./site-content.mjs";
const DATA = {
  "welcome": "✨ Добро пожаловать, странник ✨\n\nТы вошёл не потому, что знал путь.\nИ не потому, что искал ответ.\n\nТы здесь, потому что\nчто-то в тебе уже готово сдвинуться.\n\nЯ — Шут.\nТот, кто идёт первым,\nне имея гарантии,\nно сохраняя живость.\n\nЯ покажу тебе двери.\nЗаходить — решаешь ты.\n\nВыбери, с чего начать 👇",
  "power": "✨ *Полная программа курса «Магия Влияния»*\n\nЗдесь раскрывается структура курса,\nпрактики и логика воздействия.\n\n📄 PDF версия программы:\nhttps://disk.yandex.ru/i/hnSVidZCWdNeVg",
  "transform": "🜁 *СТРУКТУРА МИНИ-КУРСА «Магия Трансформации»*\n\n*1. АнтиПовешенный*\nРесурс паузы и смены точки зрения\nОсознанная остановка как источник прозрения.\n*Ресурс:* выход из автоматизма.\n\n*2. Вожделение*\nИсток жизненной силы и импульса\nВозвращение желания и энергии.\n*Ресурс:* целостность.\n\n*3. Колесо Фортуны*\nРесурс цикла и движения судьбы\nРабота с повторяющимися сценариями.\n*Ресурс:* гибкость.\n\n*4. Отшельник*\nРесурс одиночества и внутренней оси\nКонтакт с индивидуальностью.\n*Ресурс:* ясность.\n\nЧТО ВЫ ОСВОИТЕ В ЭТОМ МИНИ-КУРСЕ:\nВ процессе работы с арканами вы научитесь:\n • распознавать трансформационные состояния и не пугаться их;\n • извлекать ресурс из нестабильности и перемен;\n • освобождаться от отживших ролей, идентичностей и сценариев;\n • работать с сильными импульсами без саморазрушения;\n • видеть циклы и точки поворота своей жизни;\n • сохранять центр в условиях неопределённости;\n • переводить кризисный опыт в новую траекторию движения.\n\nО ЧЕМ ЭТО МИНИ-КУРС:\nЭтот блок посвящён работе\nсо скрытыми ресурсами трансформационных арканов —\nПовешенного, Вожделения, Колеса Фортуны и Отшельника.",
  "author": "Яна Александрова — автор и преподаватель, работающая с Таро и архетипами как с инструментами мышления и осознанного выбора.\n\n",
  "info": "Не всякая магия —про изменение мира.Иногда она —про изменение точки,из которой ты смотришь.\n\nЭтот блок посвящён работесо скрытыми ресурсамитрансформационных арканов —Повешенного, Вожделения,Колеса Фортуны и Отшельника.\n\nМЫ БУДЕМ УЧИТЬСЯ: • работать с переменными состояниями и нестабильностью; • распознавать энергии трансформации и силы; • освобождаться от всего ненужного, отжившего и сдерживающего; • возвращать энергию, застрявшую в кризисах и переходах; • переводить опыт перемен в новый путь и новое качество жизни.\n\nЗдесь мы не «исправляем» кризис и не стремимся как можно быстрее вернуться в привычную норму.Мы исследуем, как именно перемены действуют и какую силу они в себе несут.\n\nКЛЮЧЕВАЯ ИДЕЯ: Трансформационные арканы работают не с результатами, а с движением между состояниями. Здесь:  • пауза не означает остановку жизни, • сила не равна контролю, • случай не равен хаосу, • одиночество не равно утрате связи.\n\nЧерез смену состояний — от зависания к силе, от силы к циклу, от цикла к внутренней оси — мы расширяем карту реальности и учимся видеть не тупик, а траекторию.\n\nКак ни парадоксально,именно этот путь внутрь ведёт к подлинной взаимосвязи и продуктивному взаимодействию с другим.\n\nПотому что только пройдя трансформацию внутри, мы перестаём проецировать незавершённые процессы на людей, отношения и мир вокруг.\n\n",
  "shop": "🜂 Ты входишь в пространство,\nгде твой голос становится силой,\nа мир начинает отвечать тебе.\n\nМагия может быть разной формы.\nЗдесь ты найдёшь то,\nчто можно взять с собой\nи использовать в своём ритме.\n\nКаждое занятие состоит из 1 часа теории\nи 1 часа практики: очищения,\nтелесной настройки и мистерии Аркана.\n\n❤️ Яна Александрова с вами весь курс,\nблок или одно занятие.\n\n*Интенсивность регулируется участником.*\n*Курс не заменяет терапию.*",
  "links": "🔗 *Наши порталы*\n\n🛒 Avito: https://www.avito.ru/brands/i369641814\n📢 Tg Магия Влияния: https://t.me/powermagician\n📢 Tg АТУ ТАРО ДЛЯ СЕБЯ: https://t.me/atutarot\n📢 Tg Языки Таро: https://t.me/tarotsemantics\n"
};
const PRODUCTS = [
  [
    "☤ Мини-курс «Магия Трансформации» (4 занятия) — 7000₽",
    "buy_transform"
  ],
  [
    "☤ Вводный блок (5 занятий) — 8500₽",
    "buy_introPower"
  ],
  [
    "☤ Полный курс «Магия Влияния» (26 занятий) — 50000₽",
    "buy_Power"
  ],
  [
    "☤ Блоки 1–3 (13 занятий) — 20000₽",
    "buy_B1_3Power"
  ],
  [
    "☤ Блок №2 «🜇 Магический компас влияния» — 6500₽",
    "buy_B2Power"
  ],
  [
    "☤ Блок №3 «🜏 Трансформационные связи» — 6500₽",
    "buy_B3Power"
  ],
  [
    "☤ Блок №4 (4 занятия) — 6500₽",
    "buy_B4Power"
  ],
  [
    "☤ Блок №5 (4 занятия) — 6500₽",
    "buy_B5Power"
  ],
  [
    "☤ Блок №6 (5 занятий) — 7500₽",
    "buy_B6Power"
  ]
];
function legacyRoute(key,D,P){
 const b=(text,callback_data)=>({text,callback_data}),u=(text,url)=>({text,url}),home=[b("🏠 Главное меню","start")],sign=[b("📝 Запись","plan")],contact=[u("🌐 Сайт / контакты","https://powermagician.ru")],s=(text,rows=[],photo=null)=>({text,rows,photo});
 switch(key){
 case "start":case "back_to_start":return s(D.welcome,[[b("🛍 Курсы и цены","shopcourses")],[b("📚 Программы","programm"),b("✨ Формат обучения","format")],[b("🎥 Открытые видео","videos"),b("👤 Об авторе","author")],[b("📅 Расписание","calendar"),b("🔗 Каналы и сайт","ourlinks")],[b("🃏 Колоды / книги / статуэтки","catalog"),b("ℹ️ Покупки и поддержка","paysupport")]],"0start.jpg");
 case "courses":case "programm":return s("Выбери программу 👇",[[b("✨ Магия Влияния","magic_power")],[b("🜁 Магия Трансформации","magic_transform")],sign,home]);
 case "magic_power":return s(D.power,[[u("📄 PDF программы","https://disk.yandex.ru/i/hnSVidZCWdNeVg")],sign,home]);
 case "magic_transform":return s(D.transform,[[b("1. АнтиПовешенный","block_1")],[b("2. Вожделение","block_2")],[b("3. Колесо Фортуны","block_3")],[b("4. Отшельник","block_4")],sign,home]);
 case "block_1":case "block_2":case "block_3":case "block_4":{const n=Number(key.slice(-1)),a=D.transform.indexOf("*"+n+". "),z=n<4?D.transform.indexOf("*"+(n+1)+". ",a):D.transform.indexOf("ЧТО ВЫ ОСВОИТЕ",a);return s(a>=0&&z>a?D.transform.slice(a,z).trim():"Подробности у организатора.",[[b("⬅️ Программа","magic_transform")],sign,home]);}
 case "plan":return s("📝 Для записи сообщи организатору выбранный курс и желаемые даты. Актуальный контакт — на сайте.",[contact,home]);
 case "calendar":return s("📅 Старое расписание требует актуализации. Даты уточняются у организатора.",[contact,sign,home]);
 case "presentation":return s("🎓 Программа курса и сайт. Отдельный файл презентации в исходниках не указан.",[[b("📘 Программы","programm")],contact,home]);
 case "author":case "about":return s(D.author,[contact,sign,home],"1autor.JPG");
 case "info":return s(D.info,[[b("📘 Программа","magic_transform")],sign,home]);
 case "shopcourses":return s(D.shop+"\n\nЦены из прежнего каталога — уточняются перед оплатой.",[...P.map(([t,k])=>[b(t,k)]),home],"1Snakehand.jpg");
 case "ourlinks":case "contacts":return s(D.links,[contact,home]);
 case "catalog":case "cards":case "books":case "statues":return s("🛍 Колоды Таро, книги и статуэтки. Актуальное наличие уточняйте в магазине.",[[u("Avito","https://www.avito.ru/brands/i369641814")],contact,home]);
 case "lectures":return s("🎥 Онлайн-лекции: актуальные материалы уточняются у организатора.",[contact,home]);
 case "faq":return s("Выбери раздел:",[sign,[b("📅 Расписание","calendar"),b("🛍 Курсы и цены","shopcourses")],contact,home]);
 default:{const p=P.find(x=>x[1]===key);if(p)return s(p[0]+"\n\nИсторическая цена. Подтвердите стоимость и дату у организатора. Онлайн-оплата пока не подключена.",[sign,contact,[b("⬅️ Каталог","shopcourses")],home]);return s("Выбери раздел из главного меню.",[home]);}
 }}
function route(key,D,P,env={}){return paymentRoute(key,env)||withContact(contentRoute(key,CATALOG)||catalogRoute(key,D,CATALOG,(k,d)=>legacyRoute(k,d,P)),key,env);}
function messageRoute(t){const parts=(t||"").trim().split(/\s+/),key=parts[0].replace(/^\//,"").split("@")[0];if(key==="start"&&/^course_\d+$/.test(parts[1]||""))return parts[1].replace("course_","product_");return key||"start";}

export {route,messageRoute,DATA,PRODUCTS};
async function tg(env,method,params){
 const res=await fetch("https://api.telegram.org/bot"+env.TELEGRAM_BOT_TOKEN+"/"+method,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(params)});
 const d=await res.json();if(!res.ok||!d.ok)throw Error("Telegram "+method+" HTTP "+res.status);return d.result;
}
function equal(a,b){if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length||!b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
async function render(env,origin,chat,key,old){
 const s=route(key,DATA,PRODUCTS,env),text=s.text.replace(/\*/g,""),reply_markup={inline_keyboard:s.rows};
 if(old?.message_id&&!old.photo&&!s.photo){try{await tg(env,"editMessageText",{chat_id:chat,message_id:old.message_id,text,reply_markup});return;}catch{}}
 if(s.photo){const photo=origin+"/"+encodeURIComponent(s.photo);if(text.length<=1024){try{await tg(env,"sendPhoto",{chat_id:chat,photo,caption:text,reply_markup});return;}catch{}}else{try{await tg(env,"sendPhoto",{chat_id:chat,photo});}catch{}}}
 await tg(env,"sendMessage",{chat_id:chat,text,reply_markup});
}
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==="/health")return new Response("ok");
 if(url.pathname==="/version")return new Response("PowerMagician 2.5",{headers:{"Cache-Control":"no-store"}});
 if(url.pathname!=="/telegram")return env.ASSETS.fetch(request);
 if(request.method!=="POST")return new Response("Method not allowed",{status:405});
 if(!env.TELEGRAM_BOT_TOKEN||!env.TELEGRAM_WEBHOOK_SECRET)return new Response("Not configured",{status:503});
 if(!equal(request.headers.get("X-Telegram-Bot-Api-Secret-Token"),env.TELEGRAM_WEBHOOK_SECRET))return new Response("Forbidden",{status:403});
 let update;try{update=await request.json();}catch{return new Response("Bad request",{status:400});}
 try{if(await handlePayment(update,env,(method,params)=>tg(env,method,params),url.origin))return new Response("ok");if(update.callback_query){const c=update.callback_query;if(c.message?.chat?.type!=="private")return new Response("ok");try{await tg(env,"answerCallbackQuery",{callback_query_id:c.id});}catch{}await render(env,url.origin,c.message.chat.id,c.data,c.message);}
 else if(update.message?.chat?.type==="private"&&typeof update.message.text==="string"){await render(env,url.origin,update.message.chat.id,messageRoute(update.message.text));}
 return new Response("ok");}catch{return new Response("Temporary failure",{status:502});}
}};
