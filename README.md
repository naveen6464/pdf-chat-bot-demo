# Full-Stack AI-Powered RAG Chatbot System

This system features a React + Vite frontend styled with Tailwind CSS, and a Node.js + Express backend orchestrating LangChain + LangGraph workflows for a Retrieval-Augmented Generation pipeline.

## Features
- **Admin Panel**: Daily PDF ingestion via cron job (12 AM), storing documents in a local Vector Database (Pinecone). 
- **User Interface**: Real-time websocket streaming chat interface mimicking ChatGPT.
- **RAG Architecture**: LlamaIndex and LangChain integration for advanced reasoning and contextual retrieval.

## Setup Instructions

1. Start MongoDB via Docker:
   `docker-compose up -d`

2. Configure environment variables:
   Copy `.env.example` to `.env` in the `backend/` directory and fill out the values.

3. Start the Backend:
   ```bash
   cd backend
   npm run dev
   ```

4. Start the Frontend:
   ```bash
   cd frontend
   npm run dev
   ```
