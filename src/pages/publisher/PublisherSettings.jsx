import { Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function PublisherSettings() {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Settings className="h-6 w-6 text-[#7C3AED]" />
        <h1 className="text-2xl font-extrabold text-gray-950">Profile Settings</h1>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500">Full Name</label>
          <p className="mt-1 text-sm font-bold text-gray-950">{user?.fullName}</p>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500">Email</label>
          <p className="mt-1 text-sm font-medium text-gray-800">{user?.email}</p>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500">Account Role</label>
          <span className="mt-1 inline-block rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-[#7C3AED]">
            {user?.role}
          </span>
        </div>
      </div>
    </div>
  );
}
