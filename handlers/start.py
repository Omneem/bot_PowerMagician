@bot.message_handler(commands=["start"])
def start(message):
    bot.send_message(
        message.chat.id,
        "Добро пожаловать в лавку силы 🔮",
        reply_markup=main_menu()
    )
