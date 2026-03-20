import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
  errorLogs: { type: String },
  chunkCount: { type: Number, default: 0 },
  tags: [{ type: String }]
}, { timestamps: true });

export const Document = mongoose.model('Document', documentSchema);
