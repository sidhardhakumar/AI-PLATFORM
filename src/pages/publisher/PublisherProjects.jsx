import { Link } from 'react-router-dom';
import { PlusCircle, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function PublisherProjects({ projects, onDeleteProject }) {
  const { user } = useAuth();
  const myProjects = projects.filter(
    (p) =>
      p.publisherId === user?.uid ||
      p.builderName?.toLowerCase() === user?.fullName?.toLowerCase()
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-gray-950">My Projects</h1>
        <Link
          to="/publisher/publish"
          className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#15803D]"
        >
          <PlusCircle className="h-4 w-4" />
          Publish New
        </Link>
      </div>

      {myProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {myProjects.map((p) => (
            <div
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs"
            >
              <div>
                <img
                  src={p.screenshots?.[0] || p.image}
                  alt={p.title}
                  className="aspect-[16/9] w-full rounded-xl object-cover bg-gray-100"
                />
                <h3 className="mt-3 text-lg font-bold text-gray-950">{p.title}</h3>
                <p className="mt-1 text-xs text-gray-500">
                  {p.domain} • ₹{Number(p.price).toLocaleString('en-IN')}
                </p>
              </div>
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => onDeleteProject(p.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Project
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-600">
          No projects posted yet. Click &ldquo;Publish New&rdquo; to get started.
        </div>
      )}
    </div>
  );
}
