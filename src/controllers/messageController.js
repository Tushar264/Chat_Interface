import Message from "../models/Message.js";

export const sendMessage = async (req, res) => {
  const { receiverId, content, type, mediaUrl } = req.body;

  const message = await Message.create({
    senderId: req.user.userId,
    receiverId,
    content,
    type,
    mediaUrl
  });

  res.status(201).json(message);
};

export const getMessages = async (req, res) => {
  const { userId } = req.params;

  const messages = await Message.find({
    $or: [
      { senderId: req.user.userId, receiverId: userId },
      { senderId: userId, receiverId: req.user.userId }
    ]
  });

  res.json(messages);
};
