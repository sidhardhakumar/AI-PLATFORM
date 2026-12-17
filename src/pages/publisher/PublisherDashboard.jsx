import { Link } from 'react-router-dom';
import {
  FolderKanban,
  Eye,
  Inbox,
  Star,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getBookings } from '../../services/projectService';

export default function PublisherDashboard({ projects, onDeleteProject }) {
  const { user } = useAuth();

  const myProjects = projects.filter(
    (p) =>
      p.publisherId === user?.uid ||
      p.builderName?.toLowerCase() === user?.fullName?.toLowerCase()
  );

  const totalViews = myProjects.reduce((acc, p) => acc + (p.views || 0), 0);
  const myBookings = getBookings().filter(
    (b) => b.publisherId === user?.uid || b.builderName === user?.fullName
  );
  const avgRating =
    myProjects.length > 0
      ? (
          myProjects.reduce((acc, p) => acc + Number(p.rating || 5), 0) /
          myProjects.length
        ).toFixed(1)
      : '5.0';

  const stats = [
    {
      label: 'Total Projects Posted',
      value: myProjects.length,
      icon: FolderKanban,
      color: 'text-[#7C3AED] bg-purple-50',
    },
    {
      label: 'Total Views',
      value: totalViews,
      icon: Eye,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Booking Requests',
      value: myBookings.length,
      icon: Inbox,
      color: 'text-[#16A34A] bg-green-50',
    },
    {
      label: 'Profile Rating',
      value: avgRating,
      icon: Star,
      color: 'text-amber-600 bg-amber-50',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-950">
            Welcome back, {user?.fullName || 'Builder'}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage your AI projects, demo videos, and incoming client bookings.
          </p>
        </div>

        <Link
          to="/publisher/publish"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#15803D]"
        >
          <PlusCircle className="h-5 w-5" />
          Publish New Project
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-500">{label}</span>
              <div className={`rounded-xl p-2 ${color}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3 text-2xl font-extrabold text-gray-950">{value}</div>
          </div>
        ))}
      </div>

      {/* My Projects List */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-2xs">
        <h2 className="text-lg font-bold text-gray-950">My Posted Projects</h2>
        {myProjects.length > 0 ? (
          <div className="mt-4 divide-y divide-gray-100">
            {myProjects.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={p.screenshots?.[0] || p.image}
                    alt={p.title}
                    className="h-14 w-20 rounded-xl object-cover bg-gray-100"
                  />
                  <div>
                    <h3 className="font-bold text-gray-950">{p.title}</h3>
                    <p className="text-xs text-gray-500">
                      {p.domain} • ₹{Number(p.price).toLocaleString('en-IN')} •{' '}
                      {p.deliveryDays} Days
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onDeleteProject(p.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-gray-200 bg-gray-50 p-8 text-center">
            <p className="text-sm text-gray-600">
              You haven&apos;t published any AI projects yet.
            </p>
            <Link
              to="/publisher/publish"
              className="mt-3 inline-block text-sm font-semibold text-[#7C3AED] hover:underline"
            >
              Publish your first project →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
