
export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response("academy.dbd bot is running!");
    }

    const update = await request.json();

    if (update.message) {
      const chatId = update.message.chat.id;
      const text = update.message.text || "";

      let message = "Салом! Ба academy.dbd хуш омадед! 🎓";

      const keyboard = {
        keyboard: [
          [{ text: "📚 Хизматрасониҳо" }],
          [{ text: "💰 Нархнома" }],
          [{ text: "🛒 Фармоиш додан" }],
          [{ text: "📞 Тамос бо мо" }]
        ],
        resize_keyboard: true
      };

      if (text === "/start") {
        message = "Салом! 👋\nБа academy.dbd хуш омадед!\n\nХизматрасонии дилхоҳатонро интихоб кунед.";
      } else if (text.includes("Хизматрасониҳо")) {
        message = "📚 Хизматрасониҳои мо:\n\nРӯйхати хизматрасониҳо ба наздикӣ илова мешавад.";
      } else if (text.includes("Нархнома")) {
        message = "💰 Нархнома:\n\nНархҳо ба наздикӣ илова мешаванд.";
      } else if (text.includes("Фармоиш")) {
        message = "🛒 Барои фармоиш номи худ ва хизматрасонии лозимиро нависед.";
      } else if (text.includes("Тамос")) {
        message = "📞 Барои тамос бо мо паём нависед.";
      }

      await fetch(
        `https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            reply_markup: keyboard
          })
        }
      );
    }

    return new Response("OK");
  }
};
