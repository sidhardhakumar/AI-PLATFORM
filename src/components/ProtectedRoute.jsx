import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRole, children }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    const homePath =
      user?.role === 'PUBLISHER' ? '/publisher/dashboard' : '/client/home';
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50/50 p-8">
          <ShieldAlert className="mx-auto h-12 w-12 text-red-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-gray-950">Access Denied</h1>
          <p className="mt-2 text-sm text-gray-600">
            You are signed in as a <strong>{user?.role}</strong>. You do not have
            permission to access this section.
          </p>
          <Link
            to={homePath}
            className="mt-6 inline-block rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
          >
            Go to Your Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
