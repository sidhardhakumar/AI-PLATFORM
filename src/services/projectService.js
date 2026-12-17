import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import initialProjects from '../data/projects.json';

const PROJECTS_KEY = 'ai_showcase_projects_v2';
const BOOKINGS_KEY = 'ai_showcase_bookings';
const BOOKMARKS_KEY = 'ai_showcase_bookmarks';

export async function fetchProjects() {
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }
    } catch {
      // Fallback to localStorage cache
    }
  }

  try {
    const cached = localStorage.getItem(PROJECTS_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore parse error
  }
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(initialProjects));
  return initialProjects;
}

export async function createProject(projectData) {
  const payload = {
    ...projectData,
    views: 0,
    rating: projectData.rating || 5.0,
    createdAt: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, 'projects'), payload);
    return { id: docRef.id, ...payload };
  }

  const existing = await fetchProjects();
  const newProject = {
    id: `proj_${Date.now()}`,
    ...payload,
  };
  const updated = [newProject, ...existing];
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
  return newProject;
}

export async function deleteProject(projectId) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'projects', projectId));
  }
  const existing = await fetchProjects();
  const updated = existing.filter((p) => p.id !== projectId);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
  return updated;
}

export async function updateProject(projectId, updates) {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'projects', projectId), updates);
  }
  const existing = await fetchProjects();
  const updated = existing.map((p) => (p.id === projectId ? { ...p, ...updates } : p));
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
  return updated;
}

export function getBookmarks(userId) {
  try {
    const all = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '{}');
    return all[userId] || [];
  } catch {
    return [];
  }
}

export function toggleBookmark(userId, projectId) {
  const all = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '{}');
  const current = all[userId] || [];
  const exists = current.includes(projectId);
  const next = exists ? current.filter((id) => id !== projectId) : [projectId, ...current];
  all[userId] = next;
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(all));
  return next;
}

export function getBookings() {
  try {
    return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]');
  } catch {
    return [];
  }
}

export async function createBooking(booking) {
  const payload = {
    id: `bk_${Date.now()}`,
    status: 'Pending',
    createdAt: new Date().toISOString(),
    ...booking,
  };
  if (isFirebaseConfigured && db) {
    await addDoc(collection(db, 'bookings'), payload);
  }
  const current = getBookings();
  const next = [payload, ...current];
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next));
  return payload;
}
