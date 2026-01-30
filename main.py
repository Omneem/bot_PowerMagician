from collections import defaultdict

import telebot
from telebot import types

user_messages = defaultdict(list)
user_stack = defaultdict(list)

TOKEN = "8364380894:AAHwczUe33pC2PUXbetJouP7h_QfOpb9oIQ"
bot = telebot.TeleBot(TOKEN)

# -----------------------Команды меню--------------------
bot.set_my_commands(
    [
        types.BotCommand("start", "🛤️В путь"),
        types.BotCommand("courses", "🎓 Курсы"),
        types.BotCommand("lectures", "🎥 Онлайн лекции"),
        types.BotCommand("ourlinks", "🔗 Наши каналы"),
        types.BotCommand("cards", "🃏 Магазин Колод"),
        types.BotCommand("books", "📚 Магазин Книги"),
        types.BotCommand("statues", "🗿 Магазин Статуэток"),
    ]
)

# Настройка бота с таймаутами через параметры
import time

import telebot
from requests.exceptions import ConnectionError, ReadTimeout

bot = telebot.TeleBot(
    "8364380894:AAHwczUe33pC2PUXbetJouP7h_QfOpb9oIQ",
    threaded=True,
    num_threads=2,
    skip_pending=True,
)


# Функция для безопасной установки команд с повторными попытками
def safe_set_commands_with_retry(max_retries=3):
    commands = [
        telebot.types.BotCommand("start", "Главное меню"),
        telebot.types.BotCommand("courses", "Курсы и занятия"),
        telebot.types.BotCommand("about", "О курсах"),
        telebot.types.BotCommand("contacts", "Контакты"),
        telebot.types.BotCommand("faq", "FAQ"),
    ]

    for attempt in range(max_retries):
        try:
            bot.set_my_commands(commands)
            print(f"✅ Команды меню установлены (попытка {attempt + 1})")
            return True
        except (ReadTimeout, ConnectionError) as e:
            print(f"⚠️  Попытка {attempt + 1} не удалась: {e}")
            if attempt < max_retries - 1:
                wait_time = 2**attempt  # Экспоненциальная задержка
                print(f"⏳ Ждем {wait_time} секунд...")
                time.sleep(wait_time)
            else:
                print("❌ Не удалось установить команды после всех попыток")
                return False
        except Exception as e:
            print(f"⚠️  Неизвестная ошибка: {e}")
            return False


# Устанавливаем команды с повторными попытками
if not safe_set_commands_with_retry():
    print("💡 Бот запускается без установки команд меню")

print("🤖 Бот запущен и готов к работе!")


# --------BASE-3 REPLAY КНОПКИ --------
def main_reply_menu():
    kb = types.ReplyKeyboardMarkup(resize_keyboard=True)
    kb.add("📅 магия Влияния", "📘 Языки таро")
    kb.add("📝 Ату таро", "ℹ️ Коллекция таро")
    return kb


# -------- ХРАНИЛИЩЕ СООБЩЕНИЙ --------
def remember_message(chat_id, message_id):
    user_messages.setdefault(chat_id, []).append(message_id)


def clear_previous_messages(chat_id):
    if chat_id in user_messages:
        for msg_id in user_messages[chat_id]:
            try:
                bot.delete_message(chat_id, msg_id)
            except:
                pass
        user_messages[chat_id] = []


# -------- START  --------
@bot.message_handler(commands=["start"])
def start(message):
    chat_id = message.chat.id
    clear_previous_messages(chat_id)

    text = (
        "✨ Добро пожаловать, странник ✨\n\n"
        "Ты вошёл не потому, что знал путь.\n"
        "И не потому, что искал ответ.\n\n"
        "Ты здесь, потому что\n"
        "что-то в тебе уже готово сдвинуться.\n\n"
        "Я — Шут.\n"
        "Тот, кто идёт первым,\n"
        "не имея гарантии,\n"
        "но сохраняя живость.\n\n"
        "Я покажу тебе двери.\n"
        "Заходить — решаешь ты.\n\n"
        "Выбери, с чего начать 👇"
    )

    kb = types.InlineKeyboardMarkup(row_width=2)
    kb.add(
        types.InlineKeyboardButton("📝 Запись на курс", callback_data="plan"),
        types.InlineKeyboardButton("📅 Расписание", callback_data="calendar"),
        types.InlineKeyboardButton("📘 Программы курса", callback_data="programm"),
        types.InlineKeyboardButton("🎓 Презентация", callback_data="presentation"),
        types.InlineKeyboardButton("🎥 Об авторе", callback_data="author"),
        types.InlineKeyboardButton("ℹ«Магия Трансформации»", callback_data="info"),
        types.InlineKeyboardButton("🛍 Продукты магии", callback_data="shopcourses"),
    )

    with open("Picture_for_PMbot/0start.jpg", "rb") as image:
        msg = bot.send_photo(chat_id, image, caption=text, reply_markup=kb)
        remember_message(chat_id, msg.message_id)

    menu_msg = bot.send_message(
        chat_id, "👇 в начало пути", reply_markup=main_reply_menu()
    )
    remember_message(chat_id, menu_msg.message_id)


# -------- при выборе ПРОГРАММЫ (с разбором команд)-------
@bot.callback_query_handler(func=lambda call: call.data == "programm")
def show_programs(call):
    chat_id = call.message.chat.id

    # 1. очищаем предыдущие сообщения
    clear_previous_messages(chat_id)

    # 2. текст
    text = "Выбери программу 👇"

    # 3. клавиатура (СНАЧАЛА!)
    kb = types.InlineKeyboardMarkup(row_width=1)
    kb.add(
        types.InlineKeyboardButton("✨ Магия Влияния", callback_data="magic_power"),
        types.InlineKeyboardButton(
            "🜁 Магия Трансформации", callback_data="magic_transform"
        ),
        types.InlineKeyboardButton("🏠 Главное меню", callback_data="back_to_start"),
        types.InlineKeyboardButton("📝 Запись на курс", callback_data="plan"),
    )

    # 4. отправляем сообщение
    msg = bot.send_message(chat_id, text, reply_markup=kb)

    # 5. запоминаем сообщение для последующего удаления
    remember_message(chat_id, msg.message_id)

    # 6. закрываем callback (ОБЯЗАТЕЛЬНО)
    bot.answer_callback_query(call.id)


# --------поствыбор - магия Влияния --------
@bot.callback_query_handler(func=lambda call: call.data == "magic_power")
def magic_power(call):
    bot.answer_callback_query(call.id)

    text = (
        "✨ *Полная программа курса «Магия Влияния»*\n\n"
        "Здесь раскрывается структура курса,\n"
        "практики и логика воздействия.\n\n"
        "📄 PDF версия программы:\n"
        "https://disk.yandex.ru/i/hnSVidZCWdNeVg"
    )

    kb = types.InlineKeyboardMarkup(row_width=1)
    kb.add(
        types.InlineKeyboardButton("🏠 Главное меню", callback_data="back_to_start"),
        types.InlineKeyboardButton("📝 Запись на курс", callback_data="plan"),
    )

    bot.send_message(call.message.chat.id, text, parse_mode="Markdown", reply_markup=kb)


# --------поствыбор -  магия Трансформаци  --------
@bot.callback_query_handler(func=lambda call: call.data == "magic_transform")
def magic_transform(call):
    bot.answer_callback_query(call.id)

    text = (
        "🜁 *СТРУКТУРА МИНИ-КУРСА «Магия Трансформации»*\n\n"
        "*1. АнтиПовешенный*\n"
        "Ресурс паузы и смены точки зрения\n"
        "Осознанная остановка как источник прозрения.\n"
        "*Ресурс:* выход из автоматизма.\n\n"
        "*2. Вожделение*\n"
        "Исток жизненной силы и импульса\n"
        "Возвращение желания и энергии.\n"
        "*Ресурс:* целостность.\n\n"
        "*3. Колесо Фортуны*\n"
        "Ресурс цикла и движения судьбы\n"
        "Работа с повторяющимися сценариями.\n"
        "*Ресурс:* гибкость.\n\n"
        "*4. Отшельник*\n"
        "Ресурс одиночества и внутренней оси\n"
        "Контакт с индивидуальностью.\n"
        "*Ресурс:* ясность.\n\n"
        "ЧТО ВЫ ОСВОИТЕ В ЭТОМ МИНИ-КУРСЕ:\n"
        "В процессе работы с арканами вы научитесь:\n"
        " • распознавать трансформационные состояния и не пугаться их;\n"
        " • извлекать ресурс из нестабильности и перемен;\n"
        " • освобождаться от отживших ролей, идентичностей и сценариев;\n"
        " • работать с сильными импульсами без саморазрушения;\n"
        " • видеть циклы и точки поворота своей жизни;\n"
        " • сохранять центр в условиях неопределённости;\n"
        " • переводить кризисный опыт в новую траекторию движения.\n\n"
        "О ЧЕМ ЭТО МИНИ-КУРС:\n"
        "Этот блок посвящён работе\n"
        "со скрытыми ресурсами трансформационных арканов —\n"
        "Повешенного, Вожделения, Колеса Фортуны и Отшельника."
    )
    kb = types.InlineKeyboardMarkup(row_width=1)
    kb.add(
        types.InlineKeyboardButton("1 блок АнтиПовешенный", callback_data=""),
        types.InlineKeyboardButton("2 блок Вожделение", callback_data=""),
        types.InlineKeyboardButton("3 блок Колесо Фортуны", callback_data=""),
        types.InlineKeyboardButton("4 блок Отшельник", callback_data=""),
        types.InlineKeyboardButton("🏠 Главное меню", callback_data="back_to_start"),
        types.InlineKeyboardButton("📝 Запись на курс", callback_data="plan"),
    )

    bot.send_message(call.message.chat.id, text, parse_mode="Markdown", reply_markup=kb)


# --------- Возврат в главное меню ----------------------------------------------------------------------------------------------------------
@bot.callback_query_handler(func=lambda call: call.data == "back_to_start")
def back_to_start(call):
    start(call.message)
    clear_previous_messages
    bot.answer_callback_query(call.id)

    bot.send_message(
        call.message.chat.id,
        "👇 продолжи свой путь ",
        reply_markup=main_reply_menu(),  # твой reply-клавиатурный метод
    )


def clear_previous_messages(chat_id):
    if chat_id not in user_messages:
        return

    for msg_id in user_messages[chat_id]:
        try:
            bot.delete_message(chat_id, msg_id)
        except:
            pass

    user_messages[chat_id] = []


# --------- Запись на курс --------
@bot.callback_query_handler(func=lambda call: call.data == "plan")
def enroll(call):
    bot.answer_callback_query(call.id)

    bot.send_message(
        call.message.chat.id,
        "📝 Для записи напиши \nhttps://t.me/ms.YanaAlexa (сообщи свой выбор курса и даты)",
    )


# --функция удаления (общая)--
def clear_previous_messages(chat_id):
    if chat_id not in user_messages:
        return

    for msg_id in user_messages[chat_id]:
        try:
            bot.delete_message(chat_id, msg_id)
        except:
            pass

    user_messages[chat_id] = []


# # --(2 inline-кнопки) для возврата --
# def back_navigation_keyboard():
#     kb = types.InlineKeyboardMarkup(row_width=1)
#     kb.add(
#         types.InlineKeyboardButton("⬅️ Назад к списку курсов", callback_data="programm"),
#         types.InlineKeyboardButton("🏠 Главное меню", callback_data="back_to_start"),
#     )
#     return kb


# -------------При выборе Расписание (Calendar)---------------------
@bot.callback_query_handler(func=lambda call: call.data == "calendar")
def show_schedule(call):
    chat_id = call.message.chat.id

    clear_previous_messages(chat_id)

    kb = types.InlineKeyboardMarkup(row_width=2)
    kb.add(
        types.InlineKeyboardButton("1 февраля", callback_data="date_1-02"),
        types.InlineKeyboardButton("1 марта", callback_data="date_1-03"),
        types.InlineKeyboardButton("1 апреля", callback_data="date_1-04"),
        types.InlineKeyboardButton("🏠меню", callback_data="back_to_start"),
    )

    msg = bot.send_message(
        chat_id, "📅 Выбери дату и напиши ее в личку для записи", reply_markup=kb
    )
    remember_message(chat_id, msg.message_id)

    bot.answer_callback_query(call.id)


# -------- при выборе ПРЕЗЕНТАЦИЯ -------


# -------- при выборе ОБ АВТОРЕ -------
@bot.callback_query_handler(func=lambda call: call.data == "author")
def author(call):
    chat_id = call.message.chat.id

    # 1. очищаем предыдущие сообщения
    clear_previous_messages(chat_id)

    # ---------- СООБЩЕНИЕ 1: КАРТИНКА + ТЕКСТ ----------
    text_1 = (
        "Не всякая магия —"
        "про изменение мира."
        "Иногда она —"
        "про изменение точки,"
        "из которой ты смотришь.\n\n"
        "Этот блок посвящён работе"
        "со скрытыми ресурсами"
        "трансформационных арканов —"
        "Повешенного, Вожделения,"
        "Колеса Фортуны и Отшельника.\n\n"
        "МЫ БУДЕМ УЧИТЬСЯ:"
        " • работать с переменными состояниями и нестабильностью;"
        " • распознавать энергии трансформации и силы;"
        " • освобождаться от всего ненужного, отжившего и сдерживающего;"
        " • возвращать энергию, застрявшую в кризисах и переходах;"
        " • переводить опыт перемен в новый путь и новое качество жизни.\n\n"
        "Здесь мы не «исправляем» кризис "
        "и не стремимся как можно быстрее "
        "вернуться в привычную норму."
        "Мы исследуем, как именно "
        "перемены действуют "
        "и какую силу они в себе несут.\n\n"
        "КЛЮЧЕВАЯ ИДЕЯ: "
        "Трансформационные арканы "
        "работают не с результатами, "
        "а с движением между состояниями. "
        "Здесь: "
        " • пауза не означает остановку жизни,"
        " • сила не равна контролю,"
        " • случай не равен хаосу,"
        " • одиночество не равно утрате связи.\n\n"
        "Через смену состояний — "
        "от зависания к силе, "
        "от силы к циклу, "
        "от цикла к внутренней оси — "
        "мы расширяем карту реальности "
        "и учимся видеть не тупик, "
        "а траекторию.\n\n"
        "Как ни парадоксально,"
        "именно этот путь внутрь "
        "ведёт к подлинной взаимосвязи "
        "и продуктивному "
        "взаимодействию с другим.\n\n"
        "Потому что только пройдя "
        "трансформацию внутри, "
        "мы перестаём проецировать "
        "незавершённые процессы "
        "на людей, отношения "
        "и мир вокруг.\n\n"
    )

    with open("Picture_for_PMbot/1Autor.jpg", "rb") as image:
        msg1 = bot.send_photo(chat_id, image, caption=text_1)
        remember_message(chat_id, msg1.message_id)

    kb = types.InlineKeyboardMarkup(row_width=1)
    kb.add(
        types.InlineKeyboardButton(
            "Записаться на мини-курс «Магия Трансформации»", callback_data="plan"
        ),
        types.InlineKeyboardButton("🌐 Cайт", url="https://powermagician.ru"),
        types.InlineKeyboardButton("🏠 Главное меню", callback_data="back_to_start"),
    )
    remember_message(chat_id, msg2.message_id)

    # закрываем callback
    bot.answer_callback_query(call.id)


# -------- при выборе инфо "МАГИЯ ТРАНСФОРМАЦИИ" -------
@bot.callback_query_handler(func=lambda call: call.data == "info")
def info(call):
    chat_id = call.message.chat.id

    # 1. очищаем предыдущие сообщения
    clear_previous_messages(chat_id)

    # ---------- СООБЩЕНИЕ 1: КАРТИНКА + ТЕКСТ ----------
    text_1 = (
        "Яна Александрова — автор и преподаватель, "
        "работающая с Таро и архетипами как "
        "с инструментами мышления и осознанного выбора.\n\n"
    )

    # with open("Picture_for_PMbot/.jpg", "rb") as image:
    #     msg1 = bot.send_photo(chat_id, image, caption=text_1)
    #     remember_message(chat_id, msg1.message_id)

    kb = types.InlineKeyboardMarkup(row_width=1)
    kb.add(
        types.InlineKeyboardButton(
            "Записаться на мини-курс «Магия Трансформации»",
            callback_data="buy_transform",
        ),
    )
    remember_message(chat_id, msg2.message_id)

    # закрываем callback
    bot.answer_callback_query(call.id)


# -------- при выборе ПРОУДКТЫ МАГИИ -------
@bot.callback_query_handler(func=lambda call: call.data == "shopcourses")
def show_shopcourses(call):
    chat_id = call.message.chat.id

    # 1. очищаем предыдущие сообщения
    clear_previous_messages(chat_id)

    # ---------- СООБЩЕНИЕ 1: КАРТИНКА + ТЕКСТ ----------
    text_1 = (
        "🜂 Ты входишь в пространство,\n"
        "где твой голос становится силой,\n"
        "а мир начинает отвечать тебе.\n\n"
        "Магия может быть разной формы.\n"
        "Здесь ты найдёшь то,\n"
        "что можно взять с собой\n"
        "и использовать в своём ритме."
    )

    with open("Picture_for_PMbot/1Snakehand.jpg", "rb") as image:
        msg1 = bot.send_photo(chat_id, image, caption=text_1)
        remember_message(chat_id, msg1.message_id)

    # ---------- СООБЩЕНИЕ 2: КАРТИНКА + КНОПКИ ----------
    text_2 = (
        "Каждое занятие состоит из 1 часа теории\n"
        "и 1 часа практики: очищения,\n"
        "телесной настройки и мистерии Аркана.\n\n"
        "❤️ Яна Александрова с вами весь курс,\n"
        "блок или одно занятие.\n\n"
        "*Интенсивность регулируется участником.*\n"
        "*Курс не заменяет терапию.*"
    )

    kb = types.InlineKeyboardMarkup(row_width=1)
    kb.add(
        types.InlineKeyboardButton(
            "☤ Мини-курс «Магия Трансформации» (4 занятия) — 7000₽",
            callback_data="buy_transform",
        ),
        types.InlineKeyboardButton(
            "☤ Вводный блок (5 занятий) — 8500₽", callback_data="buy_introPower"
        ),
        types.InlineKeyboardButton(
            "☤ Полный курс «Магия Влияния» (26 занятий) — 50000₽",
            callback_data="buy_Power",
        ),
        types.InlineKeyboardButton(
            "☤ Блоки 1–3 (13 занятий) — 20000₽", callback_data="buy_B1_3Power"
        ),
        types.InlineKeyboardButton(
            "☤ Блок №2 «🜇 Магический компас влияния» — 6500₽",
            callback_data="buy_B2Power",
        ),
        types.InlineKeyboardButton(
            "☤ Блок №3 «🜏 Трансформационные связи» — 6500₽", callback_data="buy_B3Power"
        ),
        types.InlineKeyboardButton(
            "☤ Блок №4 (4 занятия) — 6500₽", callback_data="buy_B4Power"
        ),
        types.InlineKeyboardButton(
            "☤ Блок №5 (4 занятия) — 6500₽", callback_data="buy_B5Power"
        ),
        types.InlineKeyboardButton(
            "☤ Блок №6 (5 занятий) — 7500₽", callback_data="buy_B6Power"
        ),
        types.InlineKeyboardButton("🏠 Главное меню", callback_data="back_to_start"),
    )


# # закрываем callback
# bot.answer_callback_query(call.id)


# ================================ОБРАБОТЧИКИ==============================
# ----------------------------Кнопка «Назад в меню» (УНИВЕРСАЛЬНО)--------------
# @bot.message_handler(
#     func=lambda m: m.text in ["⬅️ Назад", "⬅️ Назад в меню", "👇 В начало пути"]
# )
# def back_to_main(message):
#     chat_id = message.chat.id

#     clear_chat(chat_id)

#     msg = bot.send_message(chat_id, "🏠 Главное меню", reply_markup=main_reply_menu())
#     remember_message(chat_id, msg.message_id)


# -------- КНОПКА «ГЛАВНОЕ МЕНЮ» — ЧТОБЫ РАБОТАЛА ВСЕГДА --------
@bot.callback_query_handler(func=lambda call: call.data == "back_to_start")
def back_to_start(call):
    start(call.message)
    bot.answer_callback_query(call.id)

    chat_id = call.message.chat.id
    clear_previous_messages(chat_id)

    start(call.message)


# --------функции REPLAY Кнопки --------

# @bot.message_handler(func=lambda m: m.text == "📘 Программы")
# def programs_from_reply(message):
#     fake_call = types.CallbackQuery(
#         id="0", from_user=message.from_user, message=message, data="programm"
#     )
#     show_programs(fake_call)


# @bot.message_handler(func=lambda m: m.text == "🃏 Колоды")
# def decks(message):
#     text = "🃏 *Колоды Таро*\n\n"
#     for i in range(1, 21):
#         text += f"{i}. Колода Таро №{i}\n"
#     bot.send_message(message.chat.id, text, parse_mode="Markdown")


# @bot.message_handler(func=lambda m: m.text == "📚 Книги")
# def books(message):
#     text = "📚 *Магические книги*\n\n"
#     for i in range(1, 6):
#         text += f"{i}. Книга №{i}\n"
#     bot.send_message(message.chat.id, text, parse_mode="Markdown")


# @bot.message_handler(func=lambda m: m.text == "🗿 Статуэтки")
# def statues(message):
#     text = "🗿 *Статуэтки силы*\n\n"
#     for i in range(1, 6):
#         text += f"{i}. Статуэтка №{i}\n"
#     bot.send_message(message.chat.id, text, parse_mode="Markdown")


# @bot.message_handler(func=lambda m: m.text == "🎓 Курсы")
# def courses(message):
#     text = "🎓 *Курсы*\n\n"
#     for i in range(1, 8):
#         text += f"{i}. Курс №{i}\n"
#     bot.send_message(message.chat.id, text, parse_mode="Markdown")


# @bot.message_handler(func=lambda m: m.text == "🎥 Онлайн лекции")
# def lectures(message):
#     bot.send_message(
#         message.chat.id,
#         "🎥 Онлайн лекции в разработке.\nСкоро откроются порталы знаний 🔮",
#     )


# -------- ССЫЛКИ --------
@bot.message_handler(func=lambda m: m.text == "🔗 Все ссылки")
def links(message):
    text = (
        "🔗 *Наши порталы*\n\n"
        "🛒 Avito: https://www.avito.ru/brands/i369641814\n"
        "📢 Tg Магия Влияния: https://t.me/powermagician\n"
        "📢 Tg АТУ ТАРО ДЛЯ СЕБЯ: https://t.me/atutarot\n"
        "📢 Tg Языки Таро: https://t.me/tarotsemantics\n"
    )
    bot.send_message(message.chat.id, text, parse_mode="Markdown")


bot.polling(none_stop=True)
