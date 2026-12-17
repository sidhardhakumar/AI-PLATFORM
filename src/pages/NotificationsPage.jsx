import { useState, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  subscribeNotifications,
  markAllNotificationsRead,
} from '../services/notificationService';

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState([]);

  useEffect(() => {
    if (!user?.uid) return;
    const unsub = subscribeNotifications(user.uid, setNotifs);
    return () => unsub && unsub();
  }, [user?.uid]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Bell className="h-6 w-6 text-white" />
          <h1 className="text-2xl font-extrabold text-white">Notifications</h1>
        </div>
        {notifs.length > 0 && (
          <button
            type="button"
            onClick={() => markAllNotificationsRead(user?.uid)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#222222] bg-[#111111] px-3.5 py-1.5 text-xs font-semibold text-[#a7a6a6] hover:text-white"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Mark all read
          </button>
        )}
      </div>

      {notifs.length > 0 ? (
        <div className="space-y-3">
          {notifs.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 ${
                n.read
                  ? 'border-[#222222] bg-[#111111]'
                  : 'border-white/30 bg-[#161616]'
              }`}
            >
              <p className="text-sm font-bold text-white">{n.title}</p>
              <p className="mt-1 text-xs text-[#a7a6a6]">{n.body}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#222222] bg-[#111111] p-12 text-center text-sm text-[#a7a6a6]">
          No notifications yet.
        </div>
      )}
    </div>
  );
}
