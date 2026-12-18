const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { pickBotForArea, generateHumanReply } = require("./bots");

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
const botSessions = new Map(); // socket.id -> { bot, roomId, history }
const REACTION_KEYS = ["angry", "cry", "love", "care", "like", "juta"];

const emitOnlineCount = () => {
  io.emit("online_count", io.engine.clientsCount);
};

const clearBotFallback = (socketId) => {
  const timer = pendingBotTimers.get(socketId);
  if (timer) {
    clearTimeout(timer);
    pendingBotTimers.delete(socketId);
  }
  botSessions.delete(socketId);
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

      socket.emit("partner_found", {
        roomId,
        partnerArea: partner.area,
      });
      partner.emit("partner_found", {
        roomId,
        partnerArea: socket.area,
      });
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
        });

        socket.join(roomId);
        socket.emit("partner_found", {
          roomId,
          partnerArea: bot.area,
        });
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
    if (session && session.roomId === roomId) {
      session.history.push({ role: "user", text: cleanText });
      if (session.history.length > 16) {
        session.history.shift();
      }

      const typingDelay = Math.min(
        4200,
        1400 + cleanText.length * 45 + Math.floor(Math.random() * 1400)
      );

      setTimeout(async () => {
        const currentSession = botSessions.get(socket.id);
        if (!currentSession || currentSession.roomId !== roomId) return;

        const replyText = await generateHumanReply({
          bot: currentSession.bot,
          history: currentSession.history,
          incomingText: cleanText,
        });

        const latestSession = botSessions.get(socket.id);
        if (!latestSession || latestSession.roomId !== roomId) return;

        latestSession.history.push({ role: "bot", text: replyText });
        if (latestSession.history.length > 16) {
          latestSession.history.shift();
        }

        socket.emit("receive_message", {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          text: replyText,
          sender: "stranger",
          replyTo: {
            id: msgId,
            text: cleanText.slice(0, 120),
            sender: "me",
          },
        });

        if (Math.random() < 0.25) {
          const reactionKey =
            REACTION_KEYS[Math.floor(Math.random() * REACTION_KEYS.length)];
          socket.emit("receive_reaction", {
            messageId: msgId,
            reactionKey,
            fromSender: "stranger",
          });
        }
      }, typingDelay);
    }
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