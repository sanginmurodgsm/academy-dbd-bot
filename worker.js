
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

const mainMenu = {
  keyboard: [
    [{ text: "📚 Хизматрасониҳо" }],
    [{ text: "💰 Нархнома" }],
    [{ text: "🛒 Фармоиш додан" }],
    [{ text: "📞 Тамос бо мо" }]
  ],
  resize_keyboard: true
};

async function send(env, chatId, text, keyboard = mainMenu) {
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
      
const update = await request.json();

// Гирифтани ID-и гурӯҳ ҳангоми тағйири мақоми бот
if (update.my_chat_member) {
  const chat = update.my_chat_member.chat;

  if (env.ADMIN_CHAT_ID) {
    await send(
      env,
      env.ADMIN_CHAT_ID,
      "📌 МАЪЛУМОТИ ГУРӮҲ\n\n" +
      "Номи гурӯҳ: " + (chat.title || "Номаълум") + "\n" +
      "ID гурӯҳ: " + chat.id + "\n" +
      "Ин ID-ро барои пайваст кардани гурӯҳ нигоҳ доред."
    );
  }

  return new Response("OK");
}

const msg = update.message;


      if (!msg) return new Response("OK");

      const chatId = msg.chat.id;
      const user = msg.from;
      const text = (msg.text || "").trim();
      const stateKey = `state:${chatId}`;
      // Дар гурӯҳҳо ва супергурӯҳҳо ҷавоб надиҳ
if (
  msg.chat.type !== "private" ||
  msg.from?.is_bot
) {
  return new Response("OK");
}

      if (text === "/start") {
        await env.ORDERS.delete(stateKey);
        await send(env, chatId,
          "Салом! 👋\n\nБа ACADEMY.DBD хуш омадед! 🎓\n\nКурсҳои омӯзишии мо онлайн мебошанд.\nАз меню интихоб кунед."
        );

      } else if (text.includes("Хизматрасониҳо")) {
        await send(env, chatId,
          "📚 ХИЗМАТРАСОНИҲО:\n\n" +
          courses.map((c, i) => `${i + 1}. ${c[0]}`).join("\n")
        );

      } else if (text.includes("Нархнома")) {
        await send(env, chatId,
          "💰 НАРХНОМАИ ACADEMY.DBD:\n\n" +
          courses.map((c, i) =>
            `${i + 1}. ${c[0]} — ${c[1]} сомонӣ`
          ).join("\n")
        );

      } else if (text.includes("Фармоиш додан")) {
        await env.ORDERS.put(stateKey, JSON.stringify({
          step: "course"
        }));

        await send(env, chatId,
          "🛒 Курси дилхоҳатонро интихоб кунед:",
          {
            keyboard: courses.map(c => [{ text: c[0] }]),
            resize_keyboard: true
          }
        );

      } else if (text.includes("Тамос")) {
        await send(env, chatId,
          "📞 Паёми худро нависед. Мо бо шумо тамос мегирем."
        );

      } else {
        const saved = await env.ORDERS.get(stateKey);
        const state = saved ? JSON.parse(saved) : null;

        if (state?.step === "course") {
          const course = courses.find(c => c[0] === text);

          if (!course) {
            await send(env, chatId,
              "Лутфан як курсро аз тугмаҳои меню интихоб кунед."
            );
          } else {
            await env.ORDERS.put(stateKey, JSON.stringify({
              step: "name",
              course: course[0],
              price: course[1]
            }));

            await send(env, chatId,
              `Шумо интихоб кардед: ${course[0]}\nНарх: ${course[1]} сомонӣ\n\nЛутфан ному насаби худро нависед.`
            );
          }

        } else if (state?.step === "name") {
          if (text.length < 2 || text.length > 100) {
            await send(env, chatId, "Лутфан ному насаби дурустро нависед.");
          } else {
            await env.ORDERS.put(stateKey, JSON.stringify({
              ...state,
              step: "phone",
              name: text
            }));

            await send(env, chatId,
              "Акнун рақами телефони худро бо тугмаи зер фиристед.",
              {
                keyboard: [[{
                  text: "📱 Фиристодани рақами телефон",
                  request_contact: true
                }]],
                resize_keyboard: true,
                one_time_keyboard: true
              }
            );
          }

        } else if (state?.step === "phone" && msg.contact) {
          if (msg.contact.user_id && msg.contact.user_id !== user.id) {
            await send(env, chatId,
              "Лутфан рақами телефони худатонро фиристед."
            );
          } else {
            const order = {
              id: `${chatId}-${Date.now()}`,
              name: state.name,
              phone: msg.contact.phone_number,
              course: state.course,
              price: state.price,
              telegram_id: chatId,
              username: user.username || "",
              created_at: new Date().toISOString(),
              status: "new"
            };

            await env.ORDERS.put(
              `order:${order.id}`,
              JSON.stringify(order)
            );

            if (env.ADMIN_CHAT_ID) {
              await send(env, env.ADMIN_CHAT_ID,
                "🆕 ФАРМОИШИ НАВ!\n\n" +
                `👤 Ном: ${order.name}\n` +
                `📱 Телефон: ${order.phone}\n` +
                `📚 Курс: ${order.course}\n` +
                `💰 Нарх: ${order.price} сомонӣ\n` +
                `🆔 Telegram ID: ${order.telegram_id}\n` +
                `📌 Вазъият: Нав`
              );
            }

            await env.ORDERS.delete(stateKey);

            await send(env, chatId,
              "✅ Фармоиши шумо қабул шуд!\n\n" +
              `📚 Курс: ${order.course}\n` +
              `💰 Нарх: ${order.price} сомонӣ\n\n` +
              "Мудири academy.dbd бо шумо тамос мегирад.",
              mainMenu
            );
          }

        } else {
          await send(env, chatId,
            "Лутфан аз меню як қисмро интихоб кунед."
          );
        }
      }

      return new Response("OK");
    } catch (error) {
      return new Response("Internal error", { status: 500 });
    }
  }
};
