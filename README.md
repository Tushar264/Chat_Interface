#  Chat Interface

## 📌 Overview

This project is a backend-focused real-time chat interface system designed to support:

* 1-to-1 chat
* group chat
* role-based access control (RBAC)
* typing indicators
* multiple message types
* real-time delivery using WebSockets

The system is built with:

* Node.js
* Express.js
* Socket.IO
* MongoDB
* JSON Web Token (JWT)

---

## 🏗 System Architecture

```text
                    ┌────────────────────┐
                    │   Frontend Client   │
                    │ Web / Mobile App    │
                    └─────────┬──────────┘
                              │
                    REST APIs │ WebSockets
                              │
                              ▼
              ┌──────────────────────────────┐
              │  Node.js + Express Server    │
              │                              │
              │  Authentication Layer        │
              │  Message Service             │
              │  Group Service               │
              │  RBAC Middleware             │
              │  Socket.IO Layer             │
              └───────────┬──────────────────┘
                          │
                          ▼
                    ┌──────────────┐
                    │   MongoDB    │
                    └──────────────┘
```

The system uses a hybrid architecture:

* **REST APIs** → authentication, chat history, group management
* **WebSockets** → real-time messaging, typing indicators, presence

---

## 1. WebSocket Implementation

We are using **Socket.IO** for implementing WebSocket-based communication.

### Why Socket.IO?

* real-time bidirectional communication
* automatic reconnection
* room-based communication for groups
* event-driven architecture
* better browser compatibility than raw WebSocket
* built-in acknowledgements

### Example

```javascript
const io = new Server(server);

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);
});
```

This enables:

* direct user messaging
* group messaging
* typing indicators
* online presence
* read receipts

---

## 2. Supporting Multiple Message Types

The system supports multiple message types using a generic message schema.

### Message Schema

```javascript
{
  _id,
  conversationId,
  senderId,
  receiverId,
  groupId,
  type: "text" | "audio" | "document" | "image",
  content,
  mediaUrl,
  metadata: {
      fileName,
      fileSize,
      mimeType,
      duration
  },
  status: "sent" | "delivered" | "read",
  createdAt
}
```

### Supported Types

* text
* audio
* image
* document

### Example: Text Message

```json
{
  "type": "text",
  "content": "Hello"
}
```

### Example: Audio Message

```json
{
  "type": "audio",
  "mediaUrl": "https://storage/audio.mp3",
  "metadata": {
    "duration": 12
  }
}
```

### Storage Strategy

Large files are stored in cloud storage such as:

* Amazon Web Services S3
* Cloudinary

Only the file URL and metadata are stored in MongoDB.

This keeps the database lightweight and scalable.

---

## 3. Typing Indicators

Typing status is handled using temporary WebSocket events.

Typing information is **not stored in the database**.

### Start Typing Event

```javascript
socket.emit("typing", {
    conversationId,
    userId
});
```

Backend forwards this event:

```javascript
socket.to(conversationId).emit("userTyping", userId);
```

### Stop Typing Event

```javascript
socket.emit("stopTyping", {
    conversationId,
    userId
});
```

Backend:

```javascript
socket.to(conversationId).emit("userStoppedTyping", userId);
```

### Optimization

If no key press is detected for 2–3 seconds, the frontend automatically emits `stopTyping`.

This avoids stale typing indicators and reduces unnecessary socket traffic.

---

## 4. Role-Based Access Control (RBAC)

This is implemented using Role-Based Access Control.

### Group Member Schema

```javascript
{
  groupId,
  userId,
  role: "admin" | "write" | "read"
}
```

### Role Definitions

| Role  | Permissions                                        |
| ----- | -------------------------------------------------- |
| admin | add/remove users, manage roles, send/read messages |
| write | send and read messages                             |
| read  | read-only access                                   |

---

## Permission Matrix

| Action         | Admin | Write | Read |
| -------------- | ----- | ----- | ---- |
| Read messages  | ✅     | ✅     | ✅    |
| Send messages  | ✅     | ✅     | ❌    |
| Add members    | ✅     | ❌     | ❌    |
| Remove members | ✅     | ❌     | ❌    |
| Change roles   | ✅     | ❌     | ❌    |

---

## Middleware Example

```javascript
if (member.role === "read") {
   return res.status(403).json({
      message: "No write access"
   });
}
```

This ensures only authorized users can perform actions.

---

## 📦 Message Persistence

All messages are stored in MongoDB **before sending through WebSockets**.

This guarantees:

* no message loss
* offline delivery
* chat history
* reliability

### Flow

```text
Save in DB → Emit through WebSocket → Ack to sender
```

This is the most reliable backend design.

---

## 🚀 Horizontal Scaling

For scaling across multiple backend instances, **Redis Pub/Sub** can be used with Socket.IO.

This ensures socket events are shared across all instances.

### Example

```javascript
const { createAdapter } = require("@socket.io/redis-adapter");
```

This helps support production-level scalability.

---

## 📌 Offline Delivery

If the receiver is offline:

* message remains stored in database
* unread count can be tracked
* messages are fetched when the user reconnects

This ensures reliable delivery.

---
