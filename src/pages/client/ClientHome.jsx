import { useMemo, useState, useEffect } from 'react';
import FilterBar, { DOMAINS } from '../../components/FilterBar';
import ProjectCard from '../../components/ProjectCard';

export default function ClientHome({ projects }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [sortBy, setSortBy] = useState('latest');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(searchQuery), 220);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const domainCounts = useMemo(() => {
    const counts = { All: projects.length };
    DOMAINS.slice(1).forEach((d) => {
      counts[d] = 0;
    });
    projects.forEach((p) => {
      if (counts[p.domain] !== undefined) counts[p.domain] += 1;
    });
    return counts;
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();

    const filtered = projects.filter((project) => {
      const matchesDomain =
        selectedDomain === 'All' || project.domain === selectedDomain;
      if (!matchesDomain) return false;
      if (!q) return true;

      return (
        project.title.toLowerCase().includes(q) ||
        project.builderName.toLowerCase().includes(q) ||
        project.shortDescription.toLowerCase().includes(q) ||
        (project.builderSkills || []).some((s) => s.toLowerCase().includes(q))
      );
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') sorted.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sortBy === 'price-desc')
      sorted.sort((a, b) => Number(b.price) - Number(a.price));
    else if (sortBy === 'top-rated')
      sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    return sorted;
  }, [projects, debouncedQuery, selectedDomain, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Explore AI Projects
        </h1>
        <p className="mt-2 text-sm text-[#a7a6a6]">
          Watch working demo videos, follow builders, and book directly on WhatsApp or in-app chat.
        </p>
      </div>

      <FilterBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedDomain={selectedDomain}
        setSelectedDomain={setSelectedDomain}
        sortBy={sortBy}
        setSortBy={setSortBy}
        domainCounts={domainCounts}
      />

      {filteredProjects.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="mt-12 rounded-2xl border border-dashed border-[#222222] bg-[#111111] px-6 py-16 text-center">
          <h3 className="text-lg font-bold text-white">No matching projects</h3>
          <p className="mt-1 text-sm text-[#a7a6a6]">
            Try clearing your search or selecting All domains.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedDomain('All');
              setSortBy('latest');
            }}
            className="mt-4 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#050505]"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
