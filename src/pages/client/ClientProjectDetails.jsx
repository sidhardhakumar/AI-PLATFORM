import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MessageCircle,
  CalendarCheck,
  Star,
  X,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Lock,
} from 'lucide-react';
import ProjectCard from '../../components/ProjectCard';
import { useAuth } from '../../context/AuthContext';
import {
  createBooking,
  getBookmarks,
  toggleBookmark,
} from '../../services/projectService';
import { maskPhoneNumber, sanitizeInput } from '../../utils/security';
import { validateIndianPhone } from '../../utils/validation';

export default function ClientProjectDetails({ projects }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const project = projects.find((p) => p.id === id);

  const [bookmarks, setBookmarks] = useState(() =>
    getBookmarks(user?.uid || 'guest')
  );
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [formData, setFormData] = useState({
    name: user?.fullName || '',
    phone: '',
    businessType: '',
    message: '',
  });
  const [errors, setErrors] = useState({});

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-gray-950">Project Not Found</h1>
        <Link
          to="/client/home"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>
      </div>
    );
  }

  const screenshots =
    project.screenshots?.length > 0
      ? project.screenshots
      : [project.image].filter(Boolean);

  const isBookmarked = bookmarks.includes(project.id);
  const handleToggleBookmark = () => {
    const next = toggleBookmark(user?.uid || 'guest', project.id);
    setBookmarks(next);
  };

  const relatedProjects = projects
    .filter((p) => p.domain === project.domain && p.id !== project.id)
    .slice(0, 3);

  const cleanPhone = (project.whatsappNumber || '919876543210').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${
    cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`
  }?text=${encodeURIComponent(
    `Hi, I saw your project ${project.title} on AI Showcase. I want to book it.`
  )}`;

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = 'Your name is required.';
    if (!validateIndianPhone(formData.phone)) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!formData.businessType.trim()) {
      nextErrors.businessType = 'Business type is required.';
    }
    if (!formData.message.trim()) nextErrors.message = 'Message is required.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    await createBooking({
      projectId: project.id,
      projectTitle: project.title,
      publisherId: project.publisherId || 'unknown',
      builderName: project.builderName,
      clientId: user?.uid || 'guest',
      clientName: sanitizeInput(formData.name),
      clientPhone: formData.phone.replace(/\D/g, ''),
      businessType: sanitizeInput(formData.businessType),
      message: sanitizeInput(formData.message),
      price: project.price,
    });

    setIsModalOpen(false);
    setToastMessage('Booking Request Sent to Builder!');
    setTimeout(() => setToastMessage(''), 4000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3.5 text-sm font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-5 w-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <button
          type="button"
          onClick={handleToggleBookmark}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
            isBookmarked
              ? 'border-[#7C3AED] bg-purple-50 text-[#7C3AED]'
              : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-[#7C3AED]' : ''}`} />
          {isBookmarked ? 'Bookmarked' : 'Bookmark'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Column: VIDEO FIRST + SCREENSHOTS GALLERY + DETAILS */}
        <div className="lg:col-span-7 space-y-8">
          {/* Working Demo Video */}
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-950 shadow-sm">
            {project.videoUrl ? (
              <video
                src={project.videoUrl}
                controls
                preload="metadata"
                className="aspect-video w-full object-contain"
              />
            ) : (
              <div className="flex aspect-video items-center justify-center text-sm text-gray-400">
                Demo video not available
              </div>
            )}
          </div>

          {/* Screenshots Gallery */}
          {screenshots.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">
                Project Screenshots ({screenshots.length})
              </h2>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {screenshots.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative h-24 w-40 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
                  >
                    <img
                      src={src}
                      alt={`Screenshot ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <span className="inline-block rounded-full bg-purple-50 px-3.5 py-1 text-xs font-semibold text-[#7C3AED]">
              {project.domain}
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-gray-950 sm:text-3xl">
              {project.title}
            </h1>
            <p className="mt-2 text-base text-gray-600">{project.shortDescription}</p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-bold text-gray-950">About This Project</h2>
            <p className="mt-3 leading-relaxed text-gray-700">
              {project.longDescription}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-bold text-gray-950">Key Features</h2>
            <ul className="mt-4 space-y-3">
              {(project.features || []).map((f, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-gray-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Sticky Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-6">
            <div className="flex items-baseline justify-between border-b border-gray-100 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Project Price
                </p>
                <div className="mt-1 text-3xl font-extrabold text-gray-950">
                  ₹{Number(project.price).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                <Clock className="h-4 w-4 text-[#7C3AED]" />
                <span>{project.deliveryDays} Days Delivery</span>
              </div>
            </div>

            <div className="rounded-xl bg-gray-50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#7C3AED] text-base font-bold text-white">
                    {project.builderName?.charAt(0).toUpperCase() || 'B'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-950">
                      {project.builderName}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-gray-500">
                      <Lock className="h-3 w-3" />
                      {maskPhoneNumber(project.whatsappNumber)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>{Number(project.rating || 4.8).toFixed(1)}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(project.builderSkills || []).map((skill, idx) => (
                  <span
                    key={idx}
                    className="rounded-md border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#15803D]"
              >
                <MessageCircle className="h-5 w-5" />
                Contact on WhatsApp
              </a>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3.5 text-sm font-semibold text-gray-900 hover:bg-gray-50"
              >
                <CalendarCheck className="h-5 w-5 text-[#7C3AED]" />
                Book This Project
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Projects */}
      {relatedProjects.length > 0 && (
        <section className="mt-16 border-t border-gray-200 pt-12">
          <h2 className="text-xl font-bold text-gray-950">
            Related Projects in {project.domain}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProjects.map((rel) => (
              <ProjectCard key={rel.id} project={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxIdx !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() =>
              setLightboxIdx((lightboxIdx - 1 + screenshots.length) % screenshots.length)
            }
            className="absolute left-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <img
            src={screenshots[lightboxIdx]}
            alt="Full screenshot"
            className="max-h-[85vh] max-w-[90vw] rounded-xl object-contain"
          />
          <button
            type="button"
            onClick={() => setLightboxIdx((lightboxIdx + 1) % screenshots.length)}
            className="absolute right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}

      {/* Booking Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h3 className="text-lg font-bold text-gray-950">Book This Project</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleBookingSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Your Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
                />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Phone Number (10 digits) *
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
                />
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Your Business Type *
                </label>
                <input
                  type="text"
                  value={formData.businessType}
                  onChange={(e) =>
                    setFormData({ ...formData, businessType: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
                />
                {errors.businessType && (
                  <p className="mt-1 text-xs text-red-600">{errors.businessType}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Message *
                </label>
                <textarea
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-600">{errors.message}</p>
                )}
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#7C3AED] py-3 text-sm font-semibold text-white hover:bg-[#6D28D9]"
              >
                Send Booking Request
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
