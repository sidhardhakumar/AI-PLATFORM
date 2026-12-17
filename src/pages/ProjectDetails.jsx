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
  Briefcase,
} from 'lucide-react';
import ProjectCard from '../components/ProjectCard';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80';

export default function ProjectDetails({ projects }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const project = projects.find((p) => p.id === id);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    businessType: '',
    message: '',
  });
  const [errors, setErrors] = useState({});

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-gray-950">Project Not Found</h1>
        <p className="mt-2 text-sm text-gray-600">
          The project you are looking for does not exist or may have been removed.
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

  const relatedProjects = projects
    .filter((p) => p.domain === project.domain && p.id !== project.id)
    .slice(0, 3);

  const whatsappText = encodeURIComponent(
    `Hi, I saw your project ${project.title} on AI Showcase. I want to book it.`
  );
  const cleanPhone = (project.whatsappNumber || '919876543210').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`}?text=${whatsappText}`;

  const validateBooking = () => {
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = 'Your name is required.';
    if (!/^[6-9]\d{9}$/.test(formData.phone.replace(/\D/g, ''))) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!formData.businessType.trim()) {
      nextErrors.businessType = 'Please enter your business type.';
    }
    if (!formData.message.trim()) {
      nextErrors.message = 'Please add a short message for the builder.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!validateBooking()) return;

    setIsModalOpen(false);
    setFormData({ name: '', phone: '', businessType: '', message: '' });
    setErrors({});
    setToastMessage('Booking Request Sent to Builder!');
    setTimeout(() => setToastMessage(''), 4000);
  };

  const builderInitial = project.builderName
    ? project.builderName.charAt(0).toUpperCase()
    : 'B';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl bg-[#16A34A] px-5 py-3.5 text-sm font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-5 w-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Back Button */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-950"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Side */}
        <div className="lg:col-span-7 space-y-8">
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-100 shadow-sm">
            <img
              src={project.image || FALLBACK_IMAGE}
              alt={project.title}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div>
            <span className="inline-block rounded-full bg-purple-50 px-3.5 py-1 text-xs font-semibold text-[#7C3AED]">
              {project.domain}
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-gray-950 sm:text-3xl">
              {project.title}
            </h1>
            <p className="mt-2 text-base text-gray-600">{project.shortDescription}</p>
          </div>

          {/* Description Section */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-bold text-gray-950">About This Project</h2>
            <p className="mt-3 leading-relaxed text-gray-700">{project.longDescription}</p>
          </div>

          {/* Features List */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-bold text-gray-950">Key Features Included</h2>
            <ul className="mt-4 space-y-3">
              {(project.features || []).map((feature, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-gray-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Side Sticky Card */}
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

            {/* Builder Profile */}
            <div className="rounded-xl bg-gray-50 p-4">
              <div className="flex items-center justify-between">
                <Link
                  to={`/builder/${encodeURIComponent(project.builderName)}`}
                  className="flex items-center gap-3 group"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#7C3AED] text-base font-bold text-white">
                    {builderInitial}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-950 group-hover:text-[#7C3AED] group-hover:underline">
                      {project.builderName}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Briefcase className="h-3 w-3" />
                      {project.totalProjectsByBuilder} Projects Built
                    </p>
                  </div>
                </Link>

                <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>{Number(project.rating).toFixed(1)}</span>
                </div>
              </div>

              {/* Skills Tags */}
              <div className="mt-3 flex flex-wrap gap-1.5">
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

            {/* Action Buttons */}
            <div className="space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#15803D] hover:shadow-md"
              >
                <MessageCircle className="h-5 w-5" />
                Contact Builder on WhatsApp
              </a>

              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3.5 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-50"
              >
                <CalendarCheck className="h-5 w-5 text-[#7C3AED]" />
                Book This Project
              </button>
            </div>

            <p className="text-center text-xs text-gray-500">
              No platform fee. You connect &amp; pay the builder directly.
            </p>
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

      {/* Booking Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-950">Book This Project</h3>
                <p className="text-xs text-gray-500 line-clamp-1">{project.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Your Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Rajesh Kumar"
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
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
                  placeholder="e.g. 9876543210"
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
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
                  placeholder="e.g. Coaching Centre, Dental Clinic, Boutique"
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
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
                  placeholder="Share your requirements or customization needs..."
                  className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-red-600">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#7C3AED] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#6D28D9]"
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
