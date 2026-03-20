import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  citations: [{
    text: String,
    metadata: mongoose.Schema.Types.Mixed
  }],
  timestamp: { type: Date, default: Date.now }
});

const chatSessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  messages: [messageSchema],
}, { timestamps: true });

export const ChatSession = mongoose.model('ChatSession', chatSessionSchema);
