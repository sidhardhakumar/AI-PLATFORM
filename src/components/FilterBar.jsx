import { Search, SlidersHorizontal } from 'lucide-react';

export const DOMAINS = [
  'All',
  'Business Automation',
  'Education',
  'Shop & Local Business',
  'Content & Reels',
  'Web AI Tools',
  'Robotics & IoT',
];

export default function FilterBar({
  searchQuery,
  setSearchQuery,
  selectedDomain,
  setSelectedDomain,
  sortBy,
  setSortBy,
  domainCounts,
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a7a6a6]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by project title, builder name, or skill..."
            className="w-full rounded-xl border border-[#222222] bg-[#111111] py-3 pl-10 pr-4 text-sm text-white placeholder:text-[#a7a6a6] focus:border-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 sm:w-56">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#a7a6a6]" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort projects"
            className="w-full rounded-xl border border-[#222222] bg-[#111111] px-3.5 py-3 text-sm font-medium text-white focus:border-white focus:outline-none"
          >
            <option value="latest">Latest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="top-rated">Top Rated</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {DOMAINS.map((domain) => {
          const active = selectedDomain === domain;
          const count = domainCounts[domain] ?? 0;
          return (
            <button
              key={domain}
              type="button"
              onClick={() => setSelectedDomain(domain)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                active
                  ? 'bg-white text-[#050505]'
                  : 'border border-[#222222] bg-[#111111] text-[#a7a6a6] hover:text-white'
              }`}
            >
              <span>{domain}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                  active ? 'bg-black/15 text-[#050505]' : 'bg-[#1a1a1a] text-[#a7a6a6]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
