import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  FolderKanban,
  Inbox,
  Settings,
  LogOut,
  MessageCircle,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PublisherSidebar({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const NAV_ITEMS = [
    { to: '/publisher/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/publisher/publish', label: 'Publish Project', icon: PlusCircle },
    { to: '/publisher/projects', label: 'My Projects', icon: FolderKanban },
    { to: '/publisher/bookings', label: 'Booking Requests', icon: Inbox },
    { to: '/chat', label: 'Chat', icon: MessageCircle },
    { to: `/profile/${user?.uid}`, label: 'Profile', icon: User },
    { to: '/publisher/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#050505] text-[#fafafa] lg:flex-row">
      <aside className="w-full border-b border-[#222222] bg-[#111111] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center justify-between border-b border-[#222222] px-5">
          <span className="text-base font-bold text-white">AI Showcase</span>
          <span className="rounded-full border border-[#333] px-2 py-0.5 text-[10px] font-bold text-[#a7a6a6]">
            BUILDER
          </span>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-white text-[#050505] font-semibold'
                    : 'text-[#a7a6a6] hover:bg-[#1a1a1a] hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-[#222222] p-4 lg:mt-auto lg:block">
          <div className="mb-3 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-xs font-bold text-[#050505]">
              {user?.fullName?.charAt(0).toUpperCase() || 'B'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">
                {user?.fullName || 'Builder'}
              </p>
              <p className="truncate text-[11px] text-[#a7a6a6]">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[#222222] py-2 text-xs font-semibold text-[#a7a6a6] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
