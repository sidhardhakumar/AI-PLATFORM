import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  setDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { sanitizeInput } from '../utils/security';

const CHATS_KEY = 'ai_showcase_chats';
const MESSAGES_KEY = 'ai_showcase_messages';

export function getChatId(uid1, uid2) {
  return [uid1, uid2].sort().join('__');
}

function getLocalChats() {
  try {
    return JSON.parse(localStorage.getItem(CHATS_KEY) || '[]');
  } catch {
    return [];
  }
}

function getLocalMessages() {
  try {
    return JSON.parse(localStorage.getItem(MESSAGES_KEY) || '[]');
  } catch {
    return [];
  }
}

export async function sendPrivateMessage({
  senderId,
  senderName,
  receiverId,
  receiverName,
  text,
  imageUrl = '',
}) {
  const cleanText = sanitizeInput(text || '');
  if (!cleanText && !imageUrl) return null;

  const chatId = getChatId(senderId, receiverId);
  const now = new Date().toISOString();

  const msgPayload = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    chatId,
    senderId,
    receiverId,
    text: cleanText,
    imageUrl,
    seen: false,
    createdAt: now,
  };

  const chatMeta = {
    id: chatId,
    participants: [senderId, receiverId],
    participantNames: {
      [senderId]: senderName,
      [receiverId]: receiverName,
    },
    lastMessage: cleanText || 'Sent an image',
    lastSenderId: senderId,
    updatedAt: now,
  };

  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'chats', chatId), chatMeta, { merge: true });
    await addDoc(collection(db, 'messages'), msgPayload);
  }

  const chats = getLocalChats().filter((c) => c.id !== chatId);
  localStorage.setItem(CHATS_KEY, JSON.stringify([chatMeta, ...chats]));

  const msgs = getLocalMessages();
  localStorage.setItem(MESSAGES_KEY, JSON.stringify([...msgs, msgPayload]));
  window.dispatchEvent(new Event('ai_chat_updated'));
  return msgPayload;
}

export function subscribeUserChats(userId, callback) {
  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', userId)
    );
    return onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => d.data());
      callback(list);
    });
  }

  const load = () => {
    const list = getLocalChats().filter((c) => c.participants?.includes(userId));
    callback(list);
  };
  load();
  window.addEventListener('ai_chat_updated', load);
  return () => window.removeEventListener('ai_chat_updated', load);
}

export function subscribeChatMessages(chatId, callback) {
  if (isFirebaseConfigured && db) {
    const q = query(
      collection(db, 'messages'),
      where('chatId', '==', chatId),
      orderBy('createdAt', 'asc')
    );
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map((d) => d.data()));
    });
  }

  const load = () => {
    const list = getLocalMessages().filter((m) => m.chatId === chatId);
    callback(list);
  };
  load();
  window.addEventListener('ai_chat_updated', load);
  return () => window.removeEventListener('ai_chat_updated', load);
}

export function getUnreadCount(userId) {
  const msgs = getLocalMessages();
  return msgs.filter((m) => m.receiverId === userId && !m.seen).length;
}

export function markChatAsSeen(chatId, userId) {
  const msgs = getLocalMessages();
  let changed = false;
  const next = msgs.map((m) => {
    if (m.chatId === chatId && m.receiverId === userId && !m.seen) {
      changed = true;
      return { ...m, seen: true };
    }
    return m;
  });
  if (changed) {
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('ai_chat_updated'));
  }
}
