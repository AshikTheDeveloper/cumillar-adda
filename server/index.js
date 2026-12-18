const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const {
  pickBotForArea,
  getHumanReplyDelay,
  pickContextualReaction,
  generateHumanReply,
} = require("./bots");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

let waitingQueue = [];
const BOT_FALLBACK_DELAY_MS = 4500;
const pendingBotTimers = new Map(); // socket.id -> timeoutId
const botSessions = new Map(); // socket.id -> { bot, roomId, history, usedReplies, timers }

// অনলাইন কাউন্ট যেন 15–34 এর মধ্যে স্বাভাবিকভাবে ওঠানামা করে
let virtualActiveBase = 17 + Math.floor(Math.random() * 8); // শুরুতে 17–24

const emitOnlineCount = () => {
  const realClients = io.engine.clientsCount || 0;
  io.emit("online_count", realClients + virtualActiveBase);
};

setInterval(() => {
  const deltaPool = [-2, -1, -1, 0, 1, 1, 2];
  const delta = deltaPool[Math.floor(Math.random() * deltaPool.length)];
  virtualActiveBase = Math.max(14, Math.min(33, virtualActiveBase + delta));
  emitOnlineCount();
}, 18000);

const clearBotFallback = (socketId) => {
  const timer = pendingBotTimers.get(socketId);
  if (timer) {
    clearTimeout(timer);
    pendingBotTimers.delete(socketId);
  }

  const session = botSessions.get(socketId);
  if (session?.timers) {
    for (const t of session.timers) clearTimeout(t);
    session.timers.clear();
  }
  botSessions.delete(socketId);
};

const scheduleSessionTimer = (socketId, fn, delayMs) => {
  const session = botSessions.get(socketId);
  if (!session) return;

  const timer = setTimeout(async () => {
    session.timers.delete(timer);
    if (botSessions.get(socketId) !== session) return;
    await fn();
  }, delayMs);

  session.timers.add(timer);
};

const normalizeBotChunks = (generated, fallbackText) => {
  if (Array.isArray(generated)) {
    const cleaned = generated
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
    if (cleaned.length > 0) return cleaned.slice(0, 2);
  }
  if (typeof generated === "string" && generated.trim()) {
    return [generated.trim()];
  }
  return [fallbackText];
};

app.get("/", (req, res) => {
  res.send("Cumillar Adda backend is running!");
});

io.on("connection", (socket) => {
  emitOnlineCount();

  socket.on("find_partner", ({ area }) => {
    socket.area = area || "যেকোনো এলাকা";
    clearBotFallback(socket.id);
    waitingQueue = waitingQueue.filter((user) => user.id !== socket.id);

    if (waitingQueue.length > 0) {
      const partner = waitingQueue.shift();
      clearBotFallback(partner.id);

      const roomId = `${partner.id}#${socket.id}`;

      socket.join(roomId);
      partner.join(roomId);

      socket.emit("partner_found", { roomId, partnerArea: partner.area });
      partner.emit("partner_found", { roomId, partnerArea: socket.area });
    } else {
      waitingQueue.push(socket);
      socket.emit("waiting");

      const timer = setTimeout(() => {
        pendingBotTimers.delete(socket.id);

        const stillWaiting = waitingQueue.some((user) => user.id === socket.id);
        if (!stillWaiting) return;

        waitingQueue = waitingQueue.filter((user) => user.id !== socket.id);

        const bot = pickBotForArea(socket.area);
        const roomId = `bot#${bot.id}#${socket.id}#${Date.now()}`;

        botSessions.set(socket.id, {
          bot,
          roomId,
          history: [],
          usedReplies: new Set(),
          timers: new Set(),
        });

        socket.join(roomId);
        socket.emit("partner_found", { roomId, partnerArea: bot.area });
      }, BOT_FALLBACK_DELAY_MS);

      pendingBotTimers.set(socket.id, timer);
    }
  });

  socket.on("send_message", ({ roomId, id, message, replyTo }) => {
    if (!roomId || typeof message !== "string" || !message.trim()) return;

    const cleanText = message.trim();
    const msgId = id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    socket.to(roomId).emit("receive_message", {
      id: msgId,
      text: cleanText,
      sender: "stranger",
      replyTo: replyTo || null,
    });

    let session = botSessions.get(socket.id);
    if (!session && typeof roomId === "string" && roomId.startsWith("bot#")) {
      const bot = pickBotForArea(socket.area);
      session = {
        bot,
        roomId,
        history: [],
        usedReplies: new Set(),
        timers: new Set(),
      };
      botSessions.set(socket.id, session);
    }
    if (!session) return;

    // roomId সামান্য মিসম্যাচ হলেও সেশন একটিভ থাকলে আপডেট করে নাও
    if (session.roomId !== roomId) {
      session.roomId = roomId;
    }

    session.history.push({ role: "user", text: cleanText });
    if (session.history.length > 16) session.history.shift();

    // স্বাভাবিক ও দ্রুত উইন্ডো: 4s থেকে 7s
    const rawDelay =
      typeof getHumanReplyDelay === "function"
        ? getHumanReplyDelay(cleanText)
        : 4000 + Math.floor(Math.random() * 3001);
    const replyDelay =
      Number.isFinite(rawDelay) && rawDelay >= 4000 && rawDelay <= 7000
        ? rawDelay
        : 4000 + Math.floor(Math.random() * 3001);

    // কনটেক্সট-ম্যাচড রিঅ্যাকশন (রিপ্লাইয়ের কাছাকাছি সময়ে, খুব কম চান্সে)
    const reactionKey =
      typeof pickContextualReaction === "function"
        ? pickContextualReaction(cleanText, session.bot?.mood)
        : null;
    if (reactionKey) {
      const reactionDelay = Math.max(2200, replyDelay - 1200);
      scheduleSessionTimer(
        socket.id,
        () => {
          socket.emit("receive_reaction", {
            messageId: msgId,
            reactionKey,
            fromSender: "stranger",
          });
        },
        reactionDelay
      );
    }

    scheduleSessionTimer(
      socket.id,
      async () => {
        const currentSession = botSessions.get(socket.id);
        if (!currentSession) return;

        const fallbackText = currentSession.bot?.openers?.[0] || "hmm bolo";
        let chunks = [fallbackText];

        try {
          const generated = await Promise.race([
            generateHumanReply({
              bot: currentSession.bot,
              history: currentSession.history,
              incomingText: cleanText,
              usedReplies: currentSession.usedReplies,
            }),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error("bot_timeout")), 2500)
            ),
          ]);
          chunks = normalizeBotChunks(generated, fallbackText);
        } catch (err) {
          console.error("Bot reply fallback:", err?.message || err);
          chunks = [fallbackText];
        }

        let cumulativeDelay = 0;
        chunks.forEach((chunk, idx) => {
          if (idx > 0) {
            cumulativeDelay += 700 + Math.floor(Math.random() * 700);
          }

          scheduleSessionTimer(
            socket.id,
            () => {
              const latest = botSessions.get(socket.id);
              if (!latest) return;

              latest.history.push({ role: "bot", text: chunk });
              if (latest.history.length > 16) latest.history.shift();

              socket.emit("receive_message", {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                text: chunk,
                sender: "stranger",
                replyTo:
                  idx === 0 && Math.random() < 0.35
                    ? { id: msgId, text: cleanText.slice(0, 120), sender: "me" }
                    : null,
              });
            },
            cumulativeDelay
          );
        });
      },
      replyDelay
    );
  });

  socket.on("send_reaction", ({ roomId, messageId, reactionKey }) => {
    if (!roomId || !messageId || !reactionKey) return;
    socket.to(roomId).emit("receive_reaction", {
      messageId,
      reactionKey,
      fromSender: "stranger",
    });
  });

  socket.on("leave_room", (roomId) => {
    clearBotFallback(socket.id);
    waitingQueue = waitingQueue.filter((user) => user.id !== socket.id);
    socket.to(roomId).emit("partner_left");
    socket.leave(roomId);
  });

  socket.on("disconnect", () => {
    clearBotFallback(socket.id);
    waitingQueue = waitingQueue.filter((user) => user.id !== socket.id);
    for (const room of socket.rooms) {
      if (room !== socket.id) {
        socket.to(room).emit("partner_left");
      }
    }
    emitOnlineCount();
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Cumillar Adda server on port ${PORT}`));