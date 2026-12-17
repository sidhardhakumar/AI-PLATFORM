import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MessageCircle,
  UserPlus,
  UserCheck,
  Edit3,
  MapPin,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  subscribeFollows,
  toggleFollow,
  isFollowingUser,
  getFollowerCount,
  getFollowingCount,
} from '../services/followService';
import ProjectCard from '../components/ProjectCard';
import { getBookmarks } from '../services/projectService';

export default function ProfilePage({ projects }) {
  const { userId } = useParams();
  const { user } = useAuth();
  const decodedId = decodeURIComponent(userId || user?.uid || '');
  const isOwnProfile = decodedId === user?.uid;

  const [follows, setFollows] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [bio, setBio] = useState('Building practical AI automation for Indian businesses.');
  const [location, setLocation] = useState('Bengaluru, India');
  const [skillsText, setSkillsText] = useState('Python, OpenAI, WhatsApp API, React');

  useEffect(() => {
    const unsub = subscribeFollows(setFollows);
    return () => unsub && unsub();
  }, []);

  const userProjects = projects.filter(
    (p) =>
      p.publisherId === decodedId ||
      p.builderName?.toLowerCase() === decodedId.toLowerCase()
  );

  const displayName = isOwnProfile
    ? user?.fullName
    : userProjects[0]?.builderName || decodedId;

  const displayRole = isOwnProfile
    ? user?.role
    : userProjects.length > 0
    ? 'PUBLISHER'
    : 'CLIENT';

  const targetId = isOwnProfile ? user?.uid : userProjects[0]?.publisherId || decodedId;
  const following = isFollowingUser(follows, user?.uid, targetId);
  const followersCount = getFollowerCount(follows, targetId);
  const followingCount = getFollowingCount(follows, targetId);

  const bookmarkedIds = getBookmarks(user?.uid || 'guest');
  const bookmarkedProjects = projects.filter((p) => bookmarkedIds.includes(p.id));

  const handleFollow = async () => {
    if (!user?.uid || isOwnProfile) return;
    await toggleFollow(user.uid, targetId);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 text-[#fafafa]">
      <div className="rounded-2xl border border-[#222222] bg-[#111111] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-2xl font-extrabold text-[#050505]">
              {displayName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-white">{displayName}</h1>
                <span className="rounded-full border border-[#333] bg-[#050505] px-2.5 py-0.5 text-[11px] font-bold text-[#a7a6a6]">
                  {displayRole}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#a7a6a6]">{bio}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#a7a6a6]">
                <MapPin className="h-3.5 w-3.5" />
                {location}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isOwnProfile ? (
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#050505]"
              >
                <Edit3 className="h-4 w-4" />
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleFollow}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-all ${
                    following
                      ? 'border border-[#333] bg-[#050505] text-white'
                      : 'bg-white text-[#050505]'
                  }`}
                >
                  {following ? (
                    <>
                      <UserCheck className="h-4 w-4" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      Follow
                    </>
                  )}
                </button>
                <Link
                  to={`/chat/${encodeURIComponent(targetId)}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[#333] bg-[#050505] px-5 py-2.5 text-xs font-semibold text-white hover:border-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  Message
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Real-time Stats */}
        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-[#222222] pt-6 text-center">
          <div>
            <div className="text-xl font-extrabold text-white">
              {displayRole === 'PUBLISHER' ? userProjects.length : bookmarkedProjects.length}
            </div>
            <div className="text-xs text-[#a7a6a6]">
              {displayRole === 'PUBLISHER' ? 'Projects' : 'Bookmarks'}
            </div>
          </div>
          <div>
            <div className="text-xl font-extrabold text-white">{followersCount}</div>
            <div className="text-xs text-[#a7a6a6]">Followers</div>
          </div>
          <div>
            <div className="text-xl font-extrabold text-white">{followingCount}</div>
            <div className="text-xs text-[#a7a6a6]">Following</div>
          </div>
        </div>

        {/* Skills */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#222222] pt-5">
          {skillsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-[#222222] bg-[#050505] px-3 py-1 text-xs text-[#a7a6a6]"
              >
                {skill}
              </span>
            ))}
        </div>
      </div>

      {/* Projects / Bookmarks Grid */}
      <div className="mt-10">
        <h2 className="mb-5 text-xl font-bold text-white">
          {displayRole === 'PUBLISHER' ? 'Published Projects' : 'Saved Bookmarks'}
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(displayRole === 'PUBLISHER' ? userProjects : bookmarkedProjects).map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#222222] bg-[#111111] p-6">
            <div className="flex items-center justify-between border-b border-[#222222] pb-3">
              <h3 className="font-bold text-white">Edit Profile</h3>
              <button type="button" onClick={() => setEditOpen(false)} className="text-[#a7a6a6]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs text-[#a7a6a6]">Bio</label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#222222] bg-[#050505] p-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-[#a7a6a6]">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#222222] bg-[#050505] p-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-[#a7a6a6]">Skills (comma separated)</label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#222222] bg-[#050505] p-3 text-sm text-white"
                />
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="w-full rounded-full bg-white py-2.5 text-sm font-semibold text-[#050505]"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
