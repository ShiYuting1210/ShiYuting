import { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import {
  getConversations, createConversation, getMessages,
  sendMessage, deleteConversation, clearAllConversations
} from '@/lib/api';
import type { Conversation, Message } from '@/types';
import { EMOTION_COLORS } from '@/types';

const XinyuAvatar = () => (
  <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}>
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  </div>
);

const EmotionBadge = ({ label }: { label: string }) => {
  const color = EMOTION_COLORS[label] || '#9B93C4';
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs" style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}>
      {label}
    </span>
  );
};

interface ChatViewProps {
  userName: string;
}

export default function ChatView({ userName }: ChatViewProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, streamingContent, scrollToBottom]);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    setLoadingConvs(true);
    try {
      const res = await getConversations();
      if (res.success) {
        setConversations(res.data);
        if (res.data.length > 0 && !activeConvId) {
          selectConversation(res.data[0].id);
        }
      }
    } catch {
      toast.error('加载对话失败');
    } finally {
      setLoadingConvs(false);
    }
  };

  const selectConversation = async (id: string) => {
    setActiveConvId(id);
    setSidebarOpen(false);
    try {
      const res = await getMessages(id);
      if (res.success) setMessages(res.data);
    } catch {
      toast.error('加载消息失败');
    }
  };

  const handleNewConversation = async () => {
    try {
      const res = await createConversation();
      if (res.success) {
        setConversations(prev => [res.data, ...prev]);
        setActiveConvId(res.data.id);
        setMessages([]);
        setSidebarOpen(false);
      }
    } catch {
      toast.error('创建对话失败');
    }
  };

  const handleDeleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteConversation(id);
      setConversations(prev => prev.filter(c => c.id !== id));
      if (activeConvId === id) {
        setActiveConvId(null);
        setMessages([]);
      }
    } catch {
      toast.error('删除失败');
    }
  };

  const handleClearAll = async () => {
    if (!confirm('确定要清空所有对话记录吗？此操作不可恢复。')) return;
    try {
      await clearAllConversations();
      setConversations([]);
      setActiveConvId(null);
      setMessages([]);
      toast.success('已清空所有对话记录');
    } catch {
      toast.error('清空失败');
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;

    let convId = activeConvId;
    if (!convId) {
      try {
        const res = await createConversation();
        if (res.success) {
          convId = res.data.id;
          setConversations(prev => [res.data, ...prev]);
          setActiveConvId(convId);
        }
      } catch {
        toast.error('创建对话失败');
        return;
      }
    }

    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      conversationId: convId!,
      userId: '',
      role: 'user',
      content: input.trim(),
      createdAt: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    const sentContent = input.trim();
    setInput('');
    setIsStreaming(true);
    setStreamingContent('');

    let accumulated = '';

    await sendMessage(
      convId!,
      sentContent,
      (chunk) => {
        accumulated += chunk;
        setStreamingContent(accumulated);
      },
      (data) => {
        const aiMessage: Message = {
          id: `ai-${Date.now()}`,
          conversationId: convId!,
          userId: '',
          role: 'assistant',
          content: accumulated,
          emotionLabel: data.emotionLabel,
          emotionScore: data.emotionScore,
          createdAt: new Date().toISOString(),
        };
        setMessages(prev => [...prev, aiMessage]);
        setStreamingContent('');
        setIsStreaming(false);
        // Refresh conversations to update title
        loadConversations();
      },
      (err) => {
        console.error(err);
        toast.error('发送失败，请稍后重试');
        setIsStreaming(false);
        setStreamingContent('');
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="flex h-full overflow-hidden" style={{ background: '#0F0D1A' }}>
      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div className={`
        fixed md:relative z-50 md:z-auto
        w-72 h-full flex flex-col
        transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `} style={{ background: 'rgba(28,24,48,0.95)', borderRight: '1px solid rgba(46,40,80,0.8)' }}>
        <div className="p-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(46,40,80,0.6)' }}>
          <span className="text-sm font-medium text-[#EDE9F6]">对话记录</span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleClearAll}
              className="p-1.5 rounded-lg text-[#9B93C4] hover:text-[#E05C7A] transition-colors"
              title="清空所有记录"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
            </button>
            <button
              onClick={handleNewConversation}
              className="p-1.5 rounded-lg text-[#9B93C4] hover:text-[#7C6FCD] transition-colors"
              title="新对话"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {loadingConvs ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-5 h-5 rounded-full border-2 border-[#7C6FCD] border-t-transparent animate-spin" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[#9B93C4] text-sm">还没有对话</p>
              <button onClick={handleNewConversation} className="mt-3 text-xs text-[#7C6FCD] hover:text-[#C084A8]">
                开始第一次对话
              </button>
            </div>
          ) : (
            conversations.map(conv => (
              <div
                key={conv.id}
                onClick={() => selectConversation(conv.id)}
                className={`group flex items-center justify-between p-3 rounded-xl mb-1 cursor-pointer transition-all duration-200 ${
                  activeConvId === conv.id
                    ? 'bg-[rgba(124,111,205,0.2)] border border-[rgba(124,111,205,0.3)]'
                    : 'hover:bg-[rgba(46,40,80,0.5)]'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#EDE9F6] truncate">{conv.title}</p>
                  <p className="text-xs text-[#9B93C4] mt-0.5">{formatDate(conv.updatedAt)}</p>
                </div>
                <button
                  onClick={(e) => handleDeleteConversation(conv.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded text-[#9B93C4] hover:text-[#E05C7A] transition-all"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat header */}
        <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid rgba(46,40,80,0.6)', background: 'rgba(28,24,48,0.6)', backdropFilter: 'blur(12px)' }}>
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 rounded-lg text-[#9B93C4] hover:text-[#EDE9F6] transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <XinyuAvatar />
          <div>
            <p className="text-sm font-medium text-[#EDE9F6]">心屿</p>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#5BBFA3] animate-pulse" />
              <p className="text-xs text-[#9B93C4]">正在陊伴你</p>
            </div>
          </div>
          <div className="ml-auto">
            <button
              onClick={handleNewConversation}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs text-[#9B93C4] hover:text-[#EDE9F6] transition-colors"
              style={{ border: '1px solid rgba(46,40,80,0.8)' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              新对话
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && !isStreaming && (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ background: 'linear-gradient(135deg, rgba(124,111,205,0.3), rgba(192,132,168,0.3))', border: '1px solid rgba(124,111,205,0.3)' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7C6FCD" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-[#EDE9F6] mb-2" style={{ fontFamily: 'Noto Serif SC, serif' }}>你好，{userName}</h3>
              <p className="text-[#9B93C4] text-sm max-w-xs leading-relaxed">我是心屿，你的心灵伴侣。无论你想倒诉什么，我都在这里。🌙</p>
              <div className="mt-6 flex flex-wrap gap-2 justify-center">
                {['我最近压力很大', '感觉很孤独', '想聊聊天', '心情不好'].map(prompt => (
                  <button
                    key={prompt}
                    onClick={() => { setInput(prompt); inputRef.current?.focus(); }}
                    className="px-4 py-2 rounded-full text-sm text-[#9B93C4] hover:text-[#EDE9F6] transition-all"
                    style={{ border: '1px solid rgba(46,40,80,0.8)', background: 'rgba(28,24,48,0.5)' }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map(msg => (
            <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && <XinyuAvatar />}
              <div className={`max-w-[80%] md:max-w-[70%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                <div className={`px-4 py-3 text-sm leading-relaxed ${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}>
                  {msg.content.split('\n').map((line, i) => (
                    <span key={i}>{line}{i < msg.content.split('\n').length - 1 && <br />}</span>
                  ))}
                </div>
                <div className={`flex items-center gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className="text-xs text-[#9B93C4]">{formatTime(msg.createdAt)}</span>
                  {msg.emotionLabel && <EmotionBadge label={msg.emotionLabel} />}
                </div>
              </div>
            </div>
          ))}

          {/* Streaming message */}
          {isStreaming && streamingContent && (
            <div className="flex gap-3 justify-start">
              <XinyuAvatar />
              <div className="max-w-[80%] md:max-w-[70%]">
                <div className="chat-bubble-ai px-4 py-3 text-sm leading-relaxed">
                  {streamingContent.split('\n').map((line, i) => (
                    <span key={i}>{line}{i < streamingContent.split('\n').length - 1 && <br />}</span>
                  ))}
                  <span className="inline-block w-1 h-4 ml-1 bg-[#7C6FCD] animate-pulse" />
                </div>
              </div>
            </div>
          )}

          {isStreaming && !streamingContent && (
            <div className="flex gap-3 justify-start">
              <XinyuAvatar />
              <div className="chat-bubble-ai px-4 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-[#7C6FCD] animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-[#7C6FCD] animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-[#7C6FCD] animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="p-4" style={{ borderTop: '1px solid rgba(46,40,80,0.6)', background: 'rgba(28,24,48,0.6)', backdropFilter: 'blur(12px)' }}>
          {/* Crisis hotline notice */}
          <div className="mb-3 flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: 'rgba(224,92,122,0.08)', border: '1px solid rgba(224,92,122,0.2)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#E05C7A" strokeWidth="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.5a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.69h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 17z" />
            </svg>
            <span className="text-xs text-[#E05C7A]">心理援助热线：400-161-9995 | 心屿是AI，不能替代专业和询</span>
          </div>

          <div className="flex items-end gap-3">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="说说你的感受... (Enter 发送，Shift+Enter 换行)"
              rows={1}
              className="flex-1 px-4 py-3 rounded-2xl text-sm text-[#EDE9F6] placeholder-[#9B93C4] outline-none resize-none transition-all"
              style={{
                background: 'rgba(15,13,26,0.6)',
                border: '1px solid rgba(46,40,80,0.8)',
                maxHeight: '120px',
                lineHeight: '1.5',
              }}
              onFocus={e => e.target.style.borderColor = '#7C6FCD'}
              onBlur={e => e.target.style.borderColor = 'rgba(46,40,80,0.8)'}
              onInput={e => {
                const t = e.target as HTMLTextAreaElement;
                t.style.height = 'auto';
                t.style.height = Math.min(t.scrollHeight, 120) + 'px';
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isStreaming}
              className="w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #7C6FCD, #C084A8)' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
