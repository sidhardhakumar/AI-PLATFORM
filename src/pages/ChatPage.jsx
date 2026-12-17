import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Send,
  CheckCheck,
  MessageCircle,
  Lock,
  UserPlus,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getChatId,
  subscribeUserChats,
  subscribeChatMessages,
  sendPrivateMessage,
  markChatAsSeen,
} from '../services/chatService';
import {
  subscribeFollows,
  isFollowingUser,
  toggleFollow,
} from '../services/followService';

const OFFLINE_QUEUE_KEY = 'ai_showcase_offline_msg_queue';

export default function ChatPage({ projects = [] }) {
  const { userId: activePeerId } = useParams();
  const { user } = useAuth();

  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [follows, setFollows] = useState([]);
  const [text, setText] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const endRef = useRef(null);

  useEffect(() => {
    const onOnline = async () => {
      setIsOnline(true);
      try {
        const queued = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
        if (queued.length > 0) {
          localStorage.removeItem(OFFLINE_QUEUE_KEY);
          for (const item of queued) {
            await sendPrivateMessage(item);
          }
        }
      } catch {
        // Ignore
      }
    };
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    const unsub = subscribeFollows(setFollows);
    return () => unsub && unsub();
  }, []);

  useEffect(() => {
    if (!user?.uid) return;
    const unsub = subscribeUserChats(user.uid, setChats);
    return () => unsub && unsub();
  }, [user?.uid]);

  const chatId = activePeerId && user?.uid ? getChatId(user.uid, activePeerId) : null;

  useEffect(() => {
    if (!chatId || !user?.uid) return;
    const unsub = subscribeChatMessages(chatId, (msgs) => {
      setMessages(msgs);
      markChatAsSeen(chatId, user.uid);
    });
    return () => unsub && unsub();
  }, [chatId, user?.uid]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const peerProject = projects.find(
    (p) => p.publisherId === activePeerId || p.builderName === activePeerId
  );
  const peerName = peerProject?.builderName || activePeerId || 'User';

  const canChat =
    user?.role === 'PUBLISHER' ||
    !activePeerId ||
    isFollowingUser(follows, user?.uid, activePeerId);

  const handleFollowToUnlock = async () => {
    if (!user?.uid || !activePeerId) return;
    await toggleFollow(user.uid, activePeerId);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activePeerId || !user?.uid || !canChat) return;

    const payload = {
      senderId: user.uid,
      senderName: user.fullName,
      receiverId: activePeerId,
      receiverName: peerName,
      text,
    };

    if (!isOnline) {
      const q = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify([...q, payload]));
      setText('');
      return;
    }

    await sendPrivateMessage(payload);
    setText('');
  };

  const whatsappUrl = peerProject?.whatsappNumber
    ? `https://wa.me/${peerProject.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
        `Hi ${peerName}, I saw your project on AI Showcase.`
      )}`
    : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {!isOnline && (
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-300">
          <WifiOff className="h-4 w-4" />
          <span>You are offline. Messages will be queued and sent automatically when online.</span>
        </div>
      )}

      <div className="grid h-[75vh] grid-cols-1 overflow-hidden rounded-2xl border border-[#222222] bg-[#111111] md:grid-cols-12">
        {/* Chat List */}
        <div className="border-b border-[#222222] md:col-span-4 md:border-b-0 md:border-r overflow-y-auto">
          <div className="border-b border-[#222222] p-4 font-bold text-white">
            Business Messages
          </div>
          {chats.length > 0 ? (
            chats.map((c) => {
              const otherId = c.participants?.find((id) => id !== user?.uid);
              const otherName = c.participantNames?.[otherId] || otherId;
              return (
                <Link
                  key={c.id}
                  to={`/chat/${encodeURIComponent(otherId)}`}
                  className={`block border-b border-[#222222] p-4 hover:bg-[#1a1a1a] ${
                    activePeerId === otherId ? 'bg-[#1a1a1a]' : ''
                  }`}
                >
                  <p className="text-sm font-bold text-white">{otherName}</p>
                  <p className="mt-1 truncate text-xs text-[#a7a6a6]">
                    {c.lastMessage}
                  </p>
                </Link>
              );
            })
          ) : (
            <div className="p-6 text-center text-xs text-[#a7a6a6]">
              No conversations yet.
            </div>
          )}
        </div>

        {/* Chat Window */}
        <div className="flex flex-col md:col-span-8 bg-[#050505]">
          {activePeerId ? (
            <>
              <div className="flex items-center justify-between border-b border-[#222222] bg-[#111111] px-5 py-3">
                <div>
                  <p className="font-bold text-white">{peerName}</p>
                  <p className="text-[11px] text-[#a7a6a6]">Business-only private chat</p>
                </div>
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#050505]"
                  >
                    WhatsApp
                  </a>
                )}
              </div>

              {!canChat ? (
                <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                  <Lock className="h-10 w-10 text-[#a7a6a6]" />
                  <h3 className="mt-3 text-base font-bold text-white">
                    Follow {peerName} to Start Chatting
                  </h3>
                  <p className="mt-1 max-w-xs text-xs text-[#a7a6a6]">
                    To prevent spam, only followers can message publishers directly.
                  </p>
                  <button
                    type="button"
                    onClick={handleFollowToUnlock}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#050505]"
                  >
                    <UserPlus className="h-4 w-4" />
                    Follow &amp; Unlock Chat
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex-1 space-y-3 overflow-y-auto p-5">
                    {messages.map((m) => {
                      const mine = m.senderId === user?.uid;
                      return (
                        <div
                          key={m.id}
                          className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                              mine
                                ? 'bg-white text-[#050505] font-medium'
                                : 'border border-[#222222] bg-[#111111] text-white'
                            }`}
                          >
                            <p>{m.text}</p>
                            {mine && (
                              <div className="mt-1 flex items-center justify-end gap-1">
                                <CheckCheck
                                  className={`h-3.5 w-3.5 ${
                                    m.seen ? 'text-blue-600' : 'text-gray-400'
                                  }`}
                                />
                                {m.seen && (
                                  <span className="text-[10px] text-gray-500">Seen</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    <div ref={endRef} />
                  </div>

                  <form
                    onSubmit={handleSend}
                    className="flex items-center gap-2 border-t border-[#222222] bg-[#111111] p-4"
                  >
                    <input
                      type="text"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="Write a business message..."
                      className="flex-1 rounded-full border border-[#222222] bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#050505]"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </>
              )}
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-center p-6">
              <MessageCircle className="h-10 w-10 text-[#a7a6a6]" />
              <p className="mt-3 text-sm font-semibold text-white">
                Select a conversation
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
