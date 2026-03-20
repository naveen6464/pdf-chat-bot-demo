import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';
dotenv.config();

let pineconeClient: Pinecone | null = null;

export const initPinecone = async () => {
  if (!pineconeClient) {
    pineconeClient = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY || '',
    });
  }
  return pineconeClient;
};

export const getPineconeIndex = async () => {
  const client = await initPinecone();
  return client.Index(process.env.PINECONE_INDEX || 'rag-chatbot-index');
};
