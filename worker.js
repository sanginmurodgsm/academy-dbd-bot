
const API = "https://api.telegram.org/bot";

const courses = [
  ["🎬 Дарси монтаж", 100],
  ["📸 Сохтани Instagram", 50],
  ["📧 Сохтани почтаи электронӣ", 20],
  ["🎵 Сохтани TikTok", 50],
  ["📘 Сохтани Facebook", 50],
  ["🇨🇳 Фармоиш аз Чин", 100],
  ["📱 Дуруст видео гирифтан", 100],
  ["📹 Дуруст видео нашр кардан", 30],
  ["📢 Ба роҳ мондани реклама", 300]
];

const menu = {
  keyboard: [
    [{ text: "📚 Хизматрасониҳо" }],
    [{ text: "💰 Нархнома" }],
    [{ text: "🛒 Фармоиш додан" }],
    [{ text: "📞 Тамос бо мо" }]
  ],
  resize_keyboard: true
};

async function send(env, chatId, text, keyboard = menu) {
  return fetch(`${API}${env.BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      reply_markup: keyboard
    })
  });
}

export default {
  async fetch(request, env) {
    if (request.method === "GET") {
      return new Response("academy.dbd is running!");
    }

    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    try {
      const update = await request.json();
      const msg = update.message;

      if (!msg || !msg.text) return new Response("OK");

      const chatId = msg.chat.id;
      const user = msg.from;
      const text = msg.text.trim();

      if (text === "/start") {
        await send(env, chatId,
          "Салом! 👋\n\n" +
          "Ба ACADEMY.DBD хуш омадед! 🎓\n\n" +
          "Дар академияи мо 9 намуди омӯзиши онлайн мавҷуд аст.\n\n" +
          "Лутфан аз меню интихоб кунед."
        );

      } else if (text.includes("Хизматрасониҳо")) {
        const list = courses.map((c, i) =>
          `${i + 1}. ${c[0]}`
        ).join("\n");

        await send(env, chatId,
          "📚 ХИЗМАТРАСОНИҲОИ МО\n\n" +
          list + "\n\n" +
          "Ҳамаи курсҳо онлайн мебошанд."
        );

      } else if (text.includes("Нархнома")) {
        const list = courses.map((c, i) =>
          `${i + 1}. ${c[0]} — ${c[1]} сомонӣ`
        ).join("\n");

        await send(env, chatId,
          "💰 НАРХНОМАИ ACADEMY.DBD\n\n" +
          list + "\n\n" +
          "Барои фармоиш тугмаи 🛒-ро пахш кунед."
        );

      } else if (text.includes("Фармоиш")) {
        await send(env, chatId,
          "🛒 Барои фармоиш номи курси интихобкардаатонро нависед.\n\n" +
          "Масалан: Дарси монтаж"
        );

      } else if (text.includes("Тамос")) {
        await send(env, chatId,
          "📞 Ба мо паёми худро нависед.\n\n" +
          "Мо бо шумо тамос мегирем."
        );

      } else {
        if (env.ADMIN_CHAT_ID) {
          await send(env, env.ADMIN_CHAT_ID,
            "📩 ФАРМОИШ Ё ПАЁМИ НАВ\n\n" +
            "Ном: " + (user.first_name || "") + "\n" +
            "Username: @" + (user.username || "надорад") + "\n" +
            "ID: " + chatId + "\n\n" +
            "Паём:\n" + text,
            { inline_keyboard: [[
              {
                text: "Ҷавоб ба мизоҷ",
                url: "https://t.me/" + (user.username || "telegram")
              }
            ]] }
          );
        }

        await send(env, chatId,
          "✅ Ташаккур! Паёми шумо қабул шуд.\n\n" +
          "Мо ба зудӣ бо шумо тамос мегирем."
        );
      }

      return new Response("OK");

    } catch (error) {
      return new Response("Internal error", { status: 500 });
    }
  }
};
