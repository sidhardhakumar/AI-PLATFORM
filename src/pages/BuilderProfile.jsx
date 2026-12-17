import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Briefcase, Star } from 'lucide-react';
import ProjectCard from '../components/ProjectCard';

export default function BuilderProfile({ projects }) {
  const { name } = useParams();
  const decodedName = decodeURIComponent(name || '');

  const builderProjects = projects.filter(
    (p) => p.builderName.toLowerCase() === decodedName.toLowerCase()
  );

  if (builderProjects.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-gray-950">Builder Not Found</h1>
        <p className="mt-2 text-sm text-gray-600">
          No projects found for builder &ldquo;{decodedName}&rdquo;.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    );
  }

  const primary = builderProjects[0];
  const allSkills = Array.from(
    new Set(builderProjects.flatMap((p) => p.builderSkills || []))
  );
  const avgRating = (
    builderProjects.reduce((acc, p) => acc + Number(p.rating || 4.5), 0) /
    builderProjects.length
  ).toFixed(1);

  const cleanPhone = (primary.whatsappNumber || '919876543210').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${
    cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`
  }?text=${encodeURIComponent(
    `Hi ${primary.builderName}, I saw your AI projects on AI Showcase and would like to discuss a project.`
  )}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-950"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Projects
      </Link>

      {/* Builder Header Card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#7C3AED] text-2xl font-extrabold text-white">
              {primary.builderName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-gray-950">
                {primary.builderName}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-[#7C3AED]" />
                  {builderProjects.length} Listed{' '}
                  {builderProjects.length === 1 ? 'Project' : 'Projects'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {avgRating} Average Rating
                </span>
              </div>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#15803D] hover:shadow-md"
          >
            <MessageCircle className="h-5 w-5" />
            Contact {primary.builderName.split(' ')[0]} on WhatsApp
          </a>
        </div>

        {/* Skills */}
        <div className="mt-6 border-t border-gray-100 pt-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Skills &amp; Tech Stack
          </h2>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {allSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-700"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Builder Projects Grid */}
      <div className="mt-10">
        <h2 className="text-xl font-bold text-gray-950">
          Projects by {primary.builderName}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {builderProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </div>
  );
}
