import { Link } from 'react-router-dom';
import { Star, Clock, ArrowRight, PlayCircle, VideoOff } from 'lucide-react';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80';

export default function ProjectCard({ project }) {
  const initial = project.builderName ? project.builderName.charAt(0).toUpperCase() : 'B';
  const thumb = project.screenshots?.[0] || project.image || FALLBACK_IMAGE;
  const hasVideo = Boolean(project.videoUrl);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#222222] bg-[#111111] transition-all duration-200 hover:-translate-y-1 hover:border-[#444]">
      <Link
        to={`/client/project/${project.id}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#050505]"
      >
        {hasVideo ? (
          <img
            src={thumb}
            alt={project.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-black text-center px-4">
            <VideoOff className="h-7 w-7 text-[#a7a6a6]" />
            <span className="mt-2 text-xs font-semibold text-white">
              Video Not Submitted
            </span>
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full border border-[#222222] bg-[#050505]/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          {project.domain}
        </span>

        {hasVideo && project.videoDuration && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/80 px-2.5 py-1 text-[11px] font-semibold text-white">
            <PlayCircle className="h-3.5 w-3.5" />
            {project.videoDuration}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link to={`/client/project/${project.id}`} className="block">
          <h3 className="text-lg font-bold text-[#fafafa] line-clamp-1 group-hover:underline">
            {project.title}
          </h3>
        </Link>

        <p className="mt-1.5 text-sm text-[#a7a6a6] line-clamp-1">
          {project.shortDescription}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-[#222222] pt-4">
          <Link
            to={`/profile/${project.publisherId || encodeURIComponent(project.builderName)}`}
            className="flex items-center gap-2 hover:underline"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-bold text-[#050505]">
              {initial}
            </div>
            <span className="text-sm font-medium text-[#fafafa]">
              {project.builderName}
            </span>
          </Link>

          <div className="flex items-center gap-1 rounded-full border border-[#222222] bg-[#050505] px-2.5 py-0.5 text-xs font-semibold text-[#fafafa]">
            <Star className="h-3.5 w-3.5 fill-white text-white" />
            <span>{Number(project.rating || 4.8).toFixed(1)}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 pt-1">
          <div>
            <div className="text-xl font-extrabold text-white">
              ₹{Number(project.price).toLocaleString('en-IN')}
            </div>
            <div className="flex items-center gap-1 text-xs font-medium text-[#a7a6a6]">
              <Clock className="h-3.5 w-3.5" />
              <span>{project.deliveryDays} Days Delivery</span>
            </div>
          </div>

          <Link
            to={`/client/project/${project.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#050505] transition-opacity hover:opacity-90"
          >
            View
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
