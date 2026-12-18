const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// কাজ শেষ হলে MAINTENANCE_MODE=false (বা env থেকে সরিয়ে দিলে) আবার চালু হবে
const MAINTENANCE_MODE = process.env.MAINTENANCE_MODE !== "false";

let waitingQueue = [];

const emitOnlineCount = () => {
  const realClients = io.engine.clientsCount || 0;
  io.emit("online_count", realClients);
};

app.get("/", (req, res) => {
  if (MAINTENANCE_MODE) {
    return res.status(503).send("Cumillar Adda is under construction.");
  }
  res.send("Cumillar Adda backend is running!");
});

io.on("connection", (socket) => {
  if (MAINTENANCE_MODE) {
    socket.emit("maintenance_mode", { message: "Under construction" });
    socket.disconnect(true);
    return;
  }

  emitOnlineCount();

  socket.on("find_partner", ({ area } = {}) => {
    if (MAINTENANCE_MODE) return;

    socket.area = area || "যেকোনো এলাকা";
    waitingQueue = waitingQueue.filter(
      (user) => user && user.connected && user.id !== socket.id
    );

    let partner = null;
    while (waitingQueue.length > 0) {
      const candidate = waitingQueue.shift();
      if (candidate && candidate.connected && candidate.id !== socket.id) {
        partner = candidate;
        break;
      }
    }

    if (partner) {
      const roomId = `${partner.id}#${socket.id}`;

      socket.join(roomId);
      partner.join(roomId);

      socket.emit("partner_found", { roomId, partnerArea: partner.area });
      partner.emit("partner_found", { roomId, partnerArea: socket.area });
    } else {
      waitingQueue.push(socket);
      socket.emit("waiting");
    }
  });

  socket.on("send_message", ({ roomId, id, message, replyTo }) => {
    if (MAINTENANCE_MODE) return;
    if (!roomId || typeof message !== "string" || !message.trim()) return;

    const cleanText = message.trim();
    const msgId = id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    socket.to(roomId).emit("receive_message", {
      id: msgId,
      text: cleanText,
      sender: "stranger",
      replyTo: replyTo || null,
    });
  });

  socket.on("send_reaction", ({ roomId, messageId, reactionKey }) => {
    if (MAINTENANCE_MODE) return;
    if (!roomId || !messageId || !reactionKey) return;
    socket.to(roomId).emit("receive_reaction", {
      messageId,
      reactionKey,
      fromSender: "stranger",
    });
  });

  socket.on("leave_room", (roomId) => {
    waitingQueue = waitingQueue.filter((user) => user.id !== socket.id);
    if (roomId) {
      socket.to(roomId).emit("partner_left");
      socket.leave(roomId);
    }
  });

  socket.on("disconnect", () => {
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