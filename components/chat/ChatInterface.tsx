"use client";

import { useState, useEffect, useRef } from 'react';
import { PaperAirplaneIcon, TrashIcon, SparklesIcon, PlusIcon, ChatBubbleLeftIcon, EllipsisHorizontalIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
}

export default function ChatInterface() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSessions, setShowSessions] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    fetchHistory(currentSessionId);
  }, [currentSessionId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/ai/chat?list=true');
      const data = await res.json();
      if (data.sessions) {
        setSessions(data.sessions);
      }
    } catch (e) {
      console.error('Failed to fetch sessions', e);
    }
  };

  const fetchHistory = async (sessionId: string | null) => {
    try {
      const url = sessionId ? `/api/ai/chat?sessionId=${sessionId}` : '/api/ai/chat';
      const res = await fetch(url);
      const data = await res.json();
      if (data.history) {
        setMessages(data.history);
      }
    } catch (e) {
      console.error('Failed to fetch history', e);
    }
  };

  const createNewSession = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create' }),
      });
      const data = await res.json();
      if (data.sessionId) {
        setCurrentSessionId(data.sessionId);
        setMessages([]);
        await fetchSessions();
      }
    } catch (e) {
      console.error('Failed to create session', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMsg,
          sessionId: currentSessionId
        }),
      });
      const data = await res.json();
      if (data.response) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
        // Refresh sessions list to update titles/order
        fetchSessions();
      }
    } catch (e) {
      console.error('Chat failed', e);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    if (!confirm('确定要删除这段对话吗？')) return;
    
    try {
      await fetch(`/api/ai/chat?sessionId=${sessionId}`, { method: 'DELETE' });
      if (currentSessionId === sessionId) {
        setCurrentSessionId(null);
        setMessages([]);
      }
      await fetchSessions();
    } catch (e) {
      console.error('Failed to delete session', e);
    }
  };

  return (
    <div className="flex h-full bg-zinc-950/20 backdrop-blur-md border border-white/5 lg:rounded-[32px] overflow-hidden relative">
      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-20 w-80 lg:relative lg:translate-x-0 transition-transform duration-300
        ${showSessions ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        border-r border-white/5 flex flex-col bg-zinc-950/90 lg:bg-zinc-950/40 backdrop-blur-xl
      `}>
        <div className="p-6">
          <button 
            onClick={() => { createNewSession(); setShowSessions(false); }}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 rounded-2xl text-purple-100 text-sm font-medium transition-all group"
          >
            <PlusIcon className="w-5 h-5 group-hover:rotate-90 transition-transform" />
            开启新对话
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 space-y-1 scrollbar-none">
          {sessions.map((session) => (
            <div 
              key={session.id}
              onClick={() => { setCurrentSessionId(session.id); setShowSessions(false); }}
              className={`
                group relative flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all
                ${currentSessionId === session.id 
                  ? 'bg-white/10 text-white' 
                  : 'text-zinc-500 hover:bg-white/5 hover:text-zinc-300'}
              `}
            >
              <ChatBubbleLeftIcon className="w-5 h-5 opacity-50" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{session.title}</p>
                <p className="text-[10px] opacity-40 font-mono mt-0.5">
                  {new Date(session.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <button 
                onClick={(e) => deleteSession(e, session.id)}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-all pointer-events-auto"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="p-6 border-t border-white/5">
          <div className="flex items-center gap-2 px-2">
            <div className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]"></div>
            <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-tighter">Memory Units Active</span>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {showSessions && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-10 lg:hidden"
          onClick={() => setShowSessions(false)}
        />
      )}

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Header */}
        <div className="p-4 lg:p-6 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-purple-500/10 to-transparent">
          <div className="flex items-center gap-3">
            <button 
                onClick={() => setShowSessions(true)}
                className="lg:hidden p-2 rounded-xl bg-white/5 text-zinc-400 hover:text-white"
            >
                <EllipsisHorizontalIcon className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex p-2 rounded-2xl bg-purple-500/20 text-purple-400">
              <SparklesIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base lg:text-lg font-bold tracking-tight truncate">
                {currentSessionId 
                  ? (sessions.find(s => s.id === currentSessionId)?.title || '加载中...') 
                  : 'AI 聊天 // AI Chat'}
              </h2>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-widest truncate">AI Model Online & Ready</span>
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6 lg:space-y-8 scrollbar-thin scrollbar-thumb-white/10"
        >
          {messages.length === 0 && !isLoading && (
            <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-4">
              <div className="p-4 rounded-full bg-white/5 border border-white/5">
                <SparklesIcon className="w-12 h-12 opacity-20" />
              </div>
              <p className="text-sm italic text-center max-w-xs leading-relaxed opacity-60">
                “我是你的 AI 助手，很高兴为你服务。想聊点什么吗？”
              </p>
            </div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`
                  max-w-[90%] lg:max-w-[85%] p-4 lg:p-5 rounded-2xl lg:rounded-3xl text-sm leading-relaxed shadow-sm
                  ${msg.role === 'user' 
                    ? 'bg-purple-600/30 text-purple-50 border border-purple-500/30 ml-8 lg:ml-12 rounded-tr-none' 
                    : 'bg-white/5 text-zinc-300 border border-white/10 mr-8 lg:mr-12 rounded-tl-none backdrop-blur-sm'}
                `}>
                  {msg.content}
                </div>
              </motion.div>
            ))}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-white/5 p-4 lg:p-5 rounded-2xl lg:rounded-3xl rounded-tl-none border border-white/10 flex gap-2">
                  <div className="w-2 h-2 bg-purple-500/60 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-purple-500/60 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2 h-2 bg-purple-500/60 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input */}
        <div className="p-4 lg:p-8 bg-zinc-950/40 border-t border-white/5">
          <div className="relative group mx-auto">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={currentSessionId ? "输入你的想法..." : "请开启新对话"}
              disabled={!currentSessionId && sessions.length > 0}
              className="w-full bg-white/5 border border-white/10 rounded-[20px] lg:rounded-[24px] px-4 lg:px-8 py-4 lg:py-5 pr-16 lg:pr-20 text-sm focus:outline-none focus:border-purple-500/50 transition-all placeholder:text-zinc-600 group-hover:bg-white/10"
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim() || (!currentSessionId && sessions.length > 0)}
              className="absolute right-2 top-2 bottom-2 px-4 lg:px-5 rounded-xl lg:rounded-2xl bg-purple-600 text-white hover:bg-purple-500 disabled:opacity-30 disabled:grayscale transition-all flex items-center justify-center shadow-lg shadow-purple-600/20"
            >
              <PaperAirplaneIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
}
