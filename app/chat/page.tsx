import ChatInterface from '@/components/chat/ChatInterface';

export default function ChatPage() {
  return (
    <div className="p-6 pl-4 h-full w-full flex flex-col overflow-hidden">
        <div className="mb-6">
            <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                <span className="text-purple-500">AI</span> CHAT
                <span className="text-[10px] font-mono text-zinc-500 border border-zinc-800 px-2 py-0.5 rounded uppercase">v1.0</span>
            </h1>
            <p className="text-zinc-500 text-sm mt-2">
                智能助手已接入数据库，可以协助您查询记录、统计数据或进行日常对话。
            </p>
        </div>
        
        <div className="flex-1 min-h-0">
            <ChatInterface />
        </div>
      </div>
  );
}
