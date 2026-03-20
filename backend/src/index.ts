import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db';
import { initCronJobs } from './jobs/cron';
import authRoutes from './routes/auth';
import documentRoutes from './routes/document';
import { setupChatSockets } from './sockets/chat';
import fs from 'fs';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

app.use('/admin/auth', authRoutes);
app.use('/admin/documents', documentRoutes);

setupChatSockets(io);

app.get('/', (req, res) => {
  res.send('RAG Chatbot API is running');
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, async () => {
  await connectDB();
  initCronJobs();
  console.log(`Server running on port ${PORT}`);
});
