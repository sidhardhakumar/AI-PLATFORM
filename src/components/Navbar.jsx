import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  CalendarCheck,
  LogOut,
  Menu,
  X,
  MessageCircle,
  Users,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUnreadCount } from '../services/chatService';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!user?.uid) return;
    const update = () => setUnread(getUnreadCount(user.uid));
    update();
    window.addEventListener('ai_chat_updated', update);
    return () => window.removeEventListener('ai_chat_updated', update);
  }, [user?.uid]);

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#222222] bg-[#050505]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/client/home" className="flex items-center gap-2.5">
          <span className="text-lg font-bold tracking-tight text-[#fafafa]">
            AI Showcase
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/client/home"
            className={`text-sm font-medium transition-colors ${
              isActive('/client/home')
                ? 'text-white'
                : 'text-[#a7a6a6] hover:text-white'
            }`}
          >
            Explore
          </Link>
          <Link
            to="/client/following"
            className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
              isActive('/client/following')
                ? 'text-white'
                : 'text-[#a7a6a6] hover:text-white'
            }`}
          >
            <Users className="h-4 w-4" />
            Following
          </Link>
          <Link
            to="/client/bookmarks"
            className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
              isActive('/client/bookmarks')
                ? 'text-white'
                : 'text-[#a7a6a6] hover:text-white'
            }`}
          >
            <Bookmark className="h-4 w-4" />
            Bookmarks
          </Link>
          <Link
            to="/client/bookings"
            className={`inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
              isActive('/client/bookings')
                ? 'text-white'
                : 'text-[#a7a6a6] hover:text-white'
            }`}
          >
            <CalendarCheck className="h-4 w-4" />
            Bookings
          </Link>
          <Link
            to="/chat"
            className={`relative inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
              location.pathname.startsWith('/chat')
                ? 'text-white'
                : 'text-[#a7a6a6] hover:text-white'
            }`}
          >
            <MessageCircle className="h-4 w-4" />
            Chat
            {unread > 0 && (
              <span className="ml-1 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#050505]">
                {unread}
              </span>
            )}
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            to={`/profile/${user?.uid}`}
            className="flex items-center gap-2 rounded-full border border-[#222222] bg-[#111111] px-3 py-1.5 hover:border-[#444]"
          >
            <User className="h-3.5 w-3.5 text-[#a7a6a6]" />
            <span className="text-xs font-semibold text-white">
              {user?.fullName || 'Profile'}
            </span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#222222] px-3.5 py-1.5 text-xs font-semibold text-[#a7a6a6] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex items-center justify-center rounded-lg p-2 text-[#a7a6a6] hover:text-white md:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#222222] bg-[#050505] px-4 py-4 md:hidden space-y-2">
          <Link to="/client/home" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-white">
            Explore
          </Link>
          <Link to="/client/following" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-[#a7a6a6]">
            Following
          </Link>
          <Link to="/chat" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-[#a7a6a6]">
            Chat {unread > 0 ? `(${unread})` : ''}
          </Link>
          <Link to="/client/bookmarks" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-[#a7a6a6]">
            Bookmarks
          </Link>
          <Link to={`/profile/${user?.uid}`} onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-[#a7a6a6]">
            My Profile
          </Link>
          <button type="button" onClick={handleLogout} className="w-full py-2 text-left text-sm font-semibold text-red-400">
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
