import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, UserPlus, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DOMAINS } from '../components/FilterBar';
import { toggleFollow } from '../services/followService';

const INTERESTS = DOMAINS.filter((d) => d !== 'All');
const SUGGESTED_PUBLISHERS = [
  { id: 'google_publisher', name: 'Aarav Sharma', domain: 'Education' },
  { id: 'pub_priya', name: 'Priya Nair', domain: 'Shop & Local Business' },
  { id: 'pub_siddharth', name: 'Siddharth Joshi', domain: 'Business Automation' },
];

export default function OnboardingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState(
    (user?.fullName || 'user').toLowerCase().replace(/[^a-z0-9]/g, '') + '24'
  );
  const [selectedInterests, setSelectedInterests] = useState(['Business Automation']);
  const [followed, setFollowed] = useState([]);

  const toggleInterest = (d) => {
    setSelectedInterests((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  };

  const handleFollowSuggested = async (pubId) => {
    if (!user?.uid) return;
    await toggleFollow(user.uid, pubId);
    setFollowed((prev) =>
      prev.includes(pubId) ? prev.filter((x) => x !== pubId) : [...prev, pubId]
    );
  };

  const handleFinish = () => {
    navigate(user?.role === 'PUBLISHER' ? '/publisher/dashboard' : '/client/home', {
      replace: true,
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050505] px-4 py-10 text-[#fafafa]">
      <div className="w-full max-w-xl rounded-2xl border border-[#222222] bg-[#111111] p-6 sm:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white">
            Welcome to AI Showcase
          </h1>
          <p className="mt-1 text-xs text-[#a7a6a6]">
            Personalize your feed in 30 seconds.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#a7a6a6]">
            Choose your @username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
            }
            className="mt-1 w-full rounded-xl border border-[#222222] bg-[#050505] px-3.5 py-2.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#a7a6a6] mb-2">
            Select AI Domains You Like
          </label>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((d) => {
              const active = selectedInterests.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleInterest(d)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    active
                      ? 'bg-white text-[#050505]'
                      : 'border border-[#222222] bg-[#050505] text-[#a7a6a6]'
                  }`}
                >
                  {active && <Check className="h-3.5 w-3.5" />}
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#a7a6a6] mb-2">
            Suggested Top Publishers
          </label>
          <div className="space-y-2">
            {SUGGESTED_PUBLISHERS.map((pub) => {
              const isF = followed.includes(pub.id);
              return (
                <div
                  key={pub.id}
                  className="flex items-center justify-between rounded-xl border border-[#222222] bg-[#050505] p-3"
                >
                  <div>
                    <p className="text-sm font-bold text-white">{pub.name}</p>
                    <p className="text-[11px] text-[#a7a6a6]">{pub.domain}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleFollowSuggested(pub.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      isF
                        ? 'border border-[#333] text-white'
                        : 'bg-white text-[#050505]'
                    }`}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {isF ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleFinish}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-[#050505]"
        >
          <span>Continue to Showcase</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
