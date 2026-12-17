import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

const FOLLOWS_KEY = 'ai_showcase_follows';

function getLocalFollows() {
  try {
    return JSON.parse(localStorage.getItem(FOLLOWS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveLocalFollows(list) {
  localStorage.setItem(FOLLOWS_KEY, JSON.stringify(list));
  window.dispatchEvent(new Event('ai_follows_updated'));
}

export async function toggleFollow(followerId, targetUserId) {
  if (!followerId || !targetUserId || followerId === targetUserId) {
    throw new Error('Cannot follow yourself.');
  }

  const followId = `${followerId}_${targetUserId}`;

  if (isFirebaseConfigured && db) {
    const existing = getLocalFollows().some(
      (f) => f.followerId === followerId && f.followingId === targetUserId
    );
    if (existing) {
      await deleteDoc(doc(db, 'follows', followId));
    } else {
      await setDoc(doc(db, 'follows', followId), {
        id: followId,
        followerId,
        followingId: targetUserId,
        createdAt: new Date().toISOString(),
      });
    }
  }

  const current = getLocalFollows();
  const exists = current.some(
    (f) => f.followerId === followerId && f.followingId === targetUserId
  );
  const next = exists
    ? current.filter(
        (f) => !(f.followerId === followerId && f.followingId === targetUserId)
      )
    : [
        ...current,
        {
          id: followId,
          followerId,
          followingId: targetUserId,
          createdAt: new Date().toISOString(),
        },
      ];
  saveLocalFollows(next);
  return !exists;
}

export function subscribeFollows(callback) {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'follows'));
    return onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => d.data());
      saveLocalFollows(list);
      callback(list);
    });
  }

  callback(getLocalFollows());
  const handler = () => callback(getLocalFollows());
  window.addEventListener('ai_follows_updated', handler);
  return () => window.removeEventListener('ai_follows_updated', handler);
}

export function isFollowingUser(follows, followerId, targetUserId) {
  return follows.some(
    (f) => f.followerId === followerId && f.followingId === targetUserId
  );
}

export function getFollowerCount(follows, userId) {
  return follows.filter((f) => f.followingId === userId).length;
}

export function getFollowingCount(follows, userId) {
  return follows.filter((f) => f.followerId === userId).length;
}

export function getFollowingIds(follows, userId) {
  return follows.filter((f) => f.followerId === userId).map((f) => f.followingId);
}
