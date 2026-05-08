const mongoose = require('mongoose');

const ChatMessageSchema = new mongoose.Schema(
  {
    sos_request_id: { type: mongoose.Schema.Types.ObjectId, ref: 'SOSRequest', required: true },
    sender_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);

module.exports = mongoose.model('ChatMessage', ChatMessageSchema);
