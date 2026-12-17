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

let waitingQueue = [];

const emitOnlineCount = () => {
  io.emit("online_count", io.engine.clientsCount);
};

app.get("/", (req, res) => {
  res.send("Cumillar Adda backend is running!");
});

io.on("connection", (socket) => {
  emitOnlineCount();

  socket.on("find_partner", ({ area }) => {
    socket.area = area || "যেকোনো এলাকা";
    waitingQueue = waitingQueue.filter((user) => user.id !== socket.id);

    if (waitingQueue.length > 0) {
      const partner = waitingQueue.shift();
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
    }
  });

  socket.on("send_message", ({ roomId, id, message, replyTo }) => {
    if (!roomId || typeof message !== "string" || !message.trim()) return;

    socket.to(roomId).emit("receive_message", {
      id: id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text: message.trim(),
      sender: "stranger",
      replyTo: replyTo || null,
    });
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
    socket.to(roomId).emit("partner_left");
    socket.leave(roomId);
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