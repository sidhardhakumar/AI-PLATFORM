import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, X, Send, Trash2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { askGeminiAssistant } from '../services/geminiService';

const CHAT_HISTORY_KEY = 'ai_showcase_chat_history';

export default function GeminiChatbot({ projects = [] }) {
  const { user } = useAuth();
  const location = useLocation();
  const role = user?.role || 'GUEST';

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem(CHAT_HISTORY_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return [
      {
        id: 'welcome',
        sender: 'bot',
        text:
          role === 'PUBLISHER'
            ? 'Hi Builder! Ask me about publishing projects, the 2-minute video limit, or INR pricing.'
            : 'Hi! I am your AI Showcase Assistant. Tell me your business type and I will suggest the best AI project.',
      },
    ];
  });

  const endRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(messages));
    } catch {
      // Ignore
    }
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const quickChips =
    role === 'PUBLISHER'
      ? ['How to publish?', 'Video limit?', 'Price suggestion?']
      : ['Find bot for my clinic', 'How to book?', 'WhatsApp coaching bot?'];

  const currentProject = location.pathname.includes('/project/')
    ? projects.find((p) => location.pathname.endsWith(p.id))
    : null;

  const sendMessage = async (textToSend) => {
    const text = (textToSend ?? input).trim();
    if (!text || typing) return;

    const userMsg = { id: `u_${Date.now()}`, sender: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    try {
      const reply = await askGeminiAssistant({
        userMessage: text,
        role,
        currentPath: location.pathname,
        projectContext: currentProject,
      });
      setMessages((prev) => [
        ...prev,
        { id: `b_${Date.now()}`, sender: 'bot', text: reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          sender: 'bot',
          text: err.message || 'Could not send message. Please try again.',
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const clearChat = () => {
    const reset = [
      {
        id: 'welcome_reset',
        sender: 'bot',
        text: 'Chat cleared! How can I help you today?',
      },
    ];
    setMessages(reset);
    sessionStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(reset));
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen ? (
        <div className="flex h-[460px] w-[340px] flex-col overflow-hidden rounded-2xl border border-[#222222] bg-[#111111] shadow-2xl sm:w-[370px]">
          <div className="flex items-center justify-between border-b border-[#222222] bg-[#050505] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-white" />
              <div>
                <p className="text-sm font-bold leading-tight">AI Assistant</p>
                <p className="text-[11px] text-[#a7a6a6]">Powered by Gemini</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={clearChat}
                title="Clear chat"
                className="rounded-lg p-1.5 text-[#a7a6a6] hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                className="rounded-lg p-1.5 text-[#a7a6a6] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#050505] p-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-white text-[#050505] font-medium'
                      : 'border border-[#222222] bg-[#111111] text-[#fafafa]'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#222222] bg-[#111111] px-3.5 py-2 text-xs text-[#a7a6a6]">
                  Gemini is typing...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="flex gap-1.5 overflow-x-auto border-t border-[#222222] bg-[#111111] px-3 py-2">
            {quickChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="shrink-0 rounded-full border border-[#333] bg-[#050505] px-2.5 py-1 text-[11px] font-medium text-[#fafafa] hover:border-white"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-[#222222] bg-[#111111] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="flex-1 rounded-full border border-[#222222] bg-[#050505] px-3.5 py-2 text-xs text-white placeholder:text-[#a7a6a6] focus:border-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={typing || !input.trim()}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#050505] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-semibold text-[#050505] shadow-lg transition-transform hover:scale-105"
        >
          <MessageSquare className="h-5 w-5" />
          <span className="hidden sm:inline">AI Assistant</span>
        </button>
      )}
    </div>
  );
}
