import { collection, addDoc, query, where, onSnapshot } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

const NOTIF_KEY = 'ai_showcase_notifications';

function getLocalNotifs() {
  try {
    return JSON.parse(localStorage.getItem(NOTIF_KEY) || '[]');
  } catch {
    return [];
  }
}

export async function createNotification({ userId, type, title, body, link = '/' }) {
  const payload = {
    id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId,
    type, // 'follow' | 'message' | 'booking' | 'like'
    title,
    body,
    link,
    read: false,
    createdAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    await addDoc(collection(db, 'notifications'), payload);
  }

  const current = getLocalNotifs();
  localStorage.setItem(NOTIF_KEY, JSON.stringify([payload, ...current].slice(0, 50)));
  window.dispatchEvent(new Event('ai_notif_updated'));
  return payload;
}

export function subscribeNotifications(userId, callback) {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'notifications'), where('userId', '==', userId));
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map((d) => d.data()));
    });
  }

  const load = () => {
    const list = getLocalNotifs().filter((n) => n.userId === userId);
    callback(list);
  };
  load();
  window.addEventListener('ai_notif_updated', load);
  return () => window.removeEventListener('ai_notif_updated', load);
}

export function markAllNotificationsRead(userId) {
  const list = getLocalNotifs().map((n) =>
    n.userId === userId ? { ...n, read: true } : n
  );
  localStorage.setItem(NOTIF_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event('ai_notif_updated'));
}
