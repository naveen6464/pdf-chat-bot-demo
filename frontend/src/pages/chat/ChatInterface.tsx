import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Send, Bot, User, Loader2, Link } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: { text: string; metadata: any }[];
  isStreaming?: boolean;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

export default function ChatInterface() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [sessionId] = useState(() => {
    let s = localStorage.getItem('sessionId');
    if (!s) { s = generateId(); localStorage.setItem('sessionId', s); }
    return s;
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('join_session', sessionId);
    });

    newSocket.on('message_stream', ({ token }: { token: string }) => {
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last && last.role === 'assistant' && last.isStreaming) {
          const updated = [...prev];
          updated[updated.length - 1].content += token;
          return updated;
        } else {
          setIsTyping(false);
          return [...prev, { id: generateId(), role: 'assistant', content: token, isStreaming: true }];
        }
      });
    });

    newSocket.on('message_complete', ({ answer, sources }: { answer: string, sources: any[] }) => {
      setMessages(prev => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last && last.role === 'assistant' && last.isStreaming) {
          last.isStreaming = false;
          last.citations = sources;
        } else if (last && last.role !== 'assistant') {
           updated.push({ id: generateId(), role: 'assistant', content: answer, citations: sources, isStreaming: false });
        }
        return updated;
      });
      setIsTyping(false);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;
    
    const userMsg: Message = { id: generateId(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    socket.emit('send_message', { sessionId, message: input });
    setInput('');
    setIsTyping(true);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900">
      <header className="glass-dark border-b border-white/10 p-4 sticky top-0 z-10 flex justify-between items-center">
        <div className="flex items-center gap-3 text-indigo-400">
          <Bot className="w-8 h-8" />
          <h1 className="text-xl font-bold text-white tracking-wide">RAG Assistant</h1>
        </div>
        <a href="/admin/login" className="text-slate-400 hover:text-white text-sm transition-colors">Admin Login</a>
      </header>
      
      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.length === 0 && (
            <div className="text-center text-slate-500 mt-20 animate-fade-in">
              <Bot className="w-16 h-16 mx-auto mb-4 text-indigo-500/50" />
              <p className="text-xl">How can I help you today?</p>
              <p className="text-sm mt-2">Ask me anything based on the uploaded documents.</p>
            </div>
          )}
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              {msg.role === 'assistant' && (
                <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
                  <Bot className="w-6 h-6 text-white" />
                </div>
              )}
              <div className={`max-w-[80%] rounded-2xl p-5 ${msg.role === 'user' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'glass-dark text-slate-200'}`}>
                <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                    <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold flex items-center gap-1"><Link className="w-3 h-3"/> Sources</p>
                    {msg.citations.map((cite, idx) => (
                      <div key={idx} className="bg-black/20 rounded p-2 text-xs text-slate-300">
                        <span className="font-semibold text-indigo-300">{cite.metadata?.source || 'Document'}:</span> {cite.text}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center shrink-0">
                  <User className="w-6 h-6 text-slate-300" />
                </div>
              )}
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-4 animate-fade-in">
              <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
                <Loader2 className="w-6 h-6 text-white animate-spin" />
              </div>
              <div className="glass-dark text-slate-400 rounded-2xl p-5 flex items-center gap-2">
                Thinking <span className="flex gap-1"><span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></span><span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-100"></span><span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-200"></span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className="glass-dark border-t border-white/10 p-4 sm:p-6 sticky bottom-0">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={sendMessage} className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-6 pr-16 py-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-300 shadow-inner"
            />
            <button 
              type="submit" 
              disabled={!input.trim() || isTyping}
              className="absolute right-2 p-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:hover:bg-indigo-600 text-white rounded-lg transition-colors shadow-lg shadow-indigo-500/20"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <p className="text-center text-xs text-slate-500 mt-4">AI can make mistakes. Verify important information with the source documents.</p>
        </div>
      </footer>
    </div>
  );
}
