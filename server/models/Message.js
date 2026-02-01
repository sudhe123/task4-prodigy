const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    room: { type: String }, // For group chats or unique room ID for private chats
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // For 1-on-1 private messages (optional, if using rooms)
    timestamp: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Message', MessageSchema);
