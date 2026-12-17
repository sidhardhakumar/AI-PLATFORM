import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Plus, Sparkles, ShieldCheck, MessageCircle } from 'lucide-react';
import FilterBar, { DOMAINS } from '../components/FilterBar';
import ProjectCard from '../components/ProjectCard';

export default function Home({ projects }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [sortBy, setSortBy] = useState('latest');

  // Compute domain counts across all projects
  const domainCounts = useMemo(() => {
    const counts = { All: projects.length };
    DOMAINS.slice(1).forEach((d) => {
      counts[d] = 0;
    });
    projects.forEach((p) => {
      if (counts[p.domain] !== undefined) {
        counts[p.domain] += 1;
      }
    });
    return counts;
  }, [projects]);

  // Combined Search + Domain Filter + Sort
  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = projects.filter((project) => {
      const matchesDomain =
        selectedDomain === 'All' || project.domain === selectedDomain;

      if (!matchesDomain) return false;
      if (!q) return true;

      const inTitle = project.title.toLowerCase().includes(q);
      const inBuilder = project.builderName.toLowerCase().includes(q);
      const inSkills = (project.builderSkills || []).some((skill) =>
        skill.toLowerCase().includes(q)
      );
      const inDesc = project.shortDescription.toLowerCase().includes(q);

      return inTitle || inBuilder || inSkills || inDesc;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'top-rated') {
      sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    }
    // 'latest' preserves the array order (newly added projects are prepended)
    return sorted;
  }, [projects, searchQuery, selectedDomain, sortBy]);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-gray-200 bg-gradient-to-b from-purple-50/60 via-white to-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-3.5 py-1.5 text-xs font-semibold text-[#7C3AED]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Direct Builder-to-Client AI Marketplace</span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-gray-950 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Find Ready-Made AI Projects.{' '}
              <span className="text-[#7C3AED]">Talk Directly To The Builder.</span>
            </h1>

            <p className="mt-5 text-base text-gray-600 sm:text-lg">
              No middleman. No commission selling. Browse by domain and book directly.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="#explore"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#6D28D9] hover:shadow-md sm:w-auto"
              >
                Explore Projects
                <ArrowDown className="h-4 w-4" />
              </a>
              <Link
                to="/add-project"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#15803D] hover:shadow-md sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                Post Your Project
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-gray-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#7C3AED]" />
                Zero Platform Commission
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-4 w-4 text-[#16A34A]" />
                Direct WhatsApp Booking
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Explore & Filter Section */}
      <section id="explore" className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-baseline justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-950">Explore AI Projects</h2>
            <p className="mt-1 text-sm text-gray-600">
              Showing {filteredProjects.length} of {projects.length} ready-to-deploy projects
            </p>
          </div>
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

        {/* Project Grid */}
        {filteredProjects.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="mt-12 rounded-2xl border border-dashed border-gray-300 bg-gray-50/70 px-6 py-16 text-center">
            <h3 className="text-lg font-bold text-gray-950">No matching projects found</h3>
            <p className="mt-1 text-sm text-gray-600">
              Try clearing your search query or switching to another domain.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedDomain('All');
                setSortBy('latest');
              }}
              className="mt-5 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
