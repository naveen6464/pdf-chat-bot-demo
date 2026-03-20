import { Server, Socket } from 'socket.io';
import { ChatSession } from '../models/ChatSession';
import { ragQuery } from '../services/rag/workflow';

export const setupChatSockets = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log('Client connected:', socket.id);

    socket.on('join_session', async (sessionId: string) => {
      socket.join(sessionId);
      console.log(`Socket ${socket.id} joined session ${sessionId}`);
    });

    socket.on('send_message', async (data: { sessionId: string; message: string }) => {
      const { sessionId, message } = data;
      
      try {
        await ChatSession.findOneAndUpdate(
          { sessionId },
          { $push: { messages: { role: 'user', content: message } } },
          { upsert: true, new: true }
        );

        const { answer, sources } = await ragQuery(message, sessionId, (token: string) => {
          io.to(sessionId).emit('message_stream', { token });
        });

        await ChatSession.findOneAndUpdate(
          { sessionId },
          { $push: { messages: { role: 'assistant', content: answer, citations: sources } } }
        );

        io.to(sessionId).emit('message_complete', { answer, sources });
      } catch (err) {
        console.error('Socket error:', err);
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
    });
  });
};
