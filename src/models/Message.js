import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group"
    },
    type: {
      type: String,
      enum: ["text", "audio", "document", "image"],
      default: "text"
    },
    content: String,
    mediaUrl: String,
    metadata: Object
  },
  { timestamps: true }
);

export default mongoose.model("Message", messageSchema);
