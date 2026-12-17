import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getBookmarks } from '../../services/projectService';
import ProjectCard from '../../components/ProjectCard';

export default function ClientBookmarks({ projects }) {
  const { user } = useAuth();
  const ids = getBookmarks(user?.uid || 'guest');
  const bookmarked = projects.filter((p) => ids.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <Bookmark className="h-6 w-6 text-[#7C3AED]" />
        <h1 className="text-2xl font-extrabold text-gray-950">My Bookmarks</h1>
      </div>

      {bookmarked.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {bookmarked.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-12 text-center">
          <p className="text-sm text-gray-600">You haven&apos;t bookmarked any projects yet.</p>
          <Link
            to="/client/home"
            className="mt-4 inline-block rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Explore Projects
          </Link>
        </div>
      )}
    </div>
  );
}
