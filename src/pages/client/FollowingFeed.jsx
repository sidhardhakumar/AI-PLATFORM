import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { subscribeFollows, getFollowingIds } from '../../services/followService';
import ProjectCard from '../../components/ProjectCard';

export default function FollowingFeed({ projects }) {
  const { user } = useAuth();
  const [follows, setFollows] = useState([]);

  useEffect(() => {
    const unsub = subscribeFollows(setFollows);
    return () => unsub && unsub();
  }, []);

  const followingIds = getFollowingIds(follows, user?.uid);
  const feedProjects = projects.filter((p) =>
    followingIds.includes(p.publisherId)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <Users className="h-6 w-6 text-white" />
        <h1 className="text-2xl font-extrabold text-white">Following Feed</h1>
      </div>

      {feedProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {feedProjects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#222222] bg-[#111111] p-12 text-center">
          <p className="text-sm text-[#a7a6a6]">
            Follow builders to see their latest AI projects here.
          </p>
          <Link
            to="/client/home"
            className="mt-4 inline-block rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#050505]"
          >
            Explore Builders
          </Link>
        </div>
      )}
    </div>
  );
}
