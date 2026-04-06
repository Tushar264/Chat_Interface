
const onlineUsers = {};

export const setupSocket = (io) => {
  io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;

    onlineUsers[userId] = socket.id;

    io.emit("onlineUsers", Object.keys(onlineUsers));

    socket.on("sendMessage", (message) => {
      const receiverSocketId = onlineUsers[message.receiverId];

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("newMessage", message);
      }
    });

    socket.on("typing", ({ receiverId, senderId }) => {
      const receiverSocketId = onlineUsers[receiverId];

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("userTyping", senderId);
      }
    });

    socket.on("stopTyping", ({ receiverId, senderId }) => {
      const receiverSocketId = onlineUsers[receiverId];

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("userStoppedTyping", senderId);
      }
    });

    socket.on("joinGroup", (groupId) => {
      socket.join(groupId);
    });

    socket.on("groupMessage", ({ groupId, message }) => {
      io.to(groupId).emit("newGroupMessage", message);
    });

    socket.on("disconnect", () => {
      delete onlineUsers[userId];
      io.emit("onlineUsers", Object.keys(onlineUsers));
    });
  });
};
