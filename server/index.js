const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const {
  BOT_PROFILES,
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
const botSessions = new Map(); // socket.id -> { bot, roomId, history, timers: Set }

const MIN_DISPLAY_BOTS = Math.max(15, BOT_PROFILES.length);
let countJitter = Math.floor(Math.random() * 5);

const emitOnlineCount = () => {
  const realClients = io.engine.clientsCount || 0;
  const displayedCount = realClients + MIN_DISPLAY_BOTS + countJitter;
  io.emit("online_count", displayedCount);
};

setInterval(() => {
  countJitter = Math.floor(Math.random() * 5);
  emitOnlineCount();
}, 25000);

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

    const session = botSessions.get(socket.id);
    if (!session || session.roomId !== roomId) return;

    session.history.push({ role: "user", text: cleanText });
    if (session.history.length > 16) session.history.shift();

    const replyDelay = getHumanReplyDelay(cleanText);

    // আলাদা সময়ে খুব কম চান্সে রিঅ্যাকশন (রিপ্লাইয়ের সাথে একসাথে নয়)
    const reactionKey = pickContextualReaction(cleanText);
    if (reactionKey) {
      const reactionDelay = replyDelay + 4000 + Math.floor(Math.random() * 14000);
      scheduleSessionTimer(socket.id, () => {
        socket.emit("receive_reaction", {
          messageId: msgId,
          reactionKey,
          fromSender: "stranger",
        });
      }, reactionDelay);
    }

    scheduleSessionTimer(socket.id, async () => {
      const chunks = await generateHumanReply({
        bot: session.bot,
        history: session.history,
        incomingText: cleanText,
      });

      let cumulativeDelay = 0;
      chunks.forEach((chunk, idx) => {
        if (idx > 0) {
          cumulativeDelay += 2500 + Math.floor(Math.random() * 6500);
        }

        scheduleSessionTimer(socket.id, () => {
          session.history.push({ role: "bot", text: chunk });
          if (session.history.length > 16) session.history.shift();

          socket.emit("receive_message", {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            text: chunk,
            sender: "stranger",
            replyTo:
              idx === 0 && Math.random() < 0.35
                ? { id: msgId, text: cleanText.slice(0, 120), sender: "me" }
                : null,
          });
        }, cumulativeDelay);
      });
    }, replyDelay);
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