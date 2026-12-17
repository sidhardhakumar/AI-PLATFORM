import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Sparkles, Star, Clock } from 'lucide-react';
import { DOMAINS } from '../components/FilterBar';

const PROJECT_DOMAINS = DOMAINS.filter((d) => d !== 'All');
const DEFAULT_PREVIEW_IMAGE =
  'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80';

export default function AddProject({ onAddProject }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    builderName: '',
    whatsappNumber: '',
    title: '',
    domain: PROJECT_DOMAINS[0],
    price: '',
    deliveryDays: '',
    image: '',
    shortDescription: '',
    longDescription: '',
    features: '',
    skills: '',
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.builderName.trim()) next.builderName = 'Builder name is required.';
    if (!/^[6-9]\d{9}$/.test(form.whatsappNumber.replace(/\D/g, ''))) {
      next.whatsappNumber = 'Enter a valid 10-digit WhatsApp number.';
    }
    if (!form.title.trim()) next.title = 'Project title is required.';
    if (!form.price || Number(form.price) <= 0) {
      next.price = 'Enter a valid price in INR.';
    }
    if (!form.deliveryDays || Number(form.deliveryDays) < 1) {
      next.deliveryDays = 'Enter delivery days (at least 1).';
    }
    if (!form.image.trim() || !/^https?:\/\/.+/i.test(form.image.trim())) {
      next.image = 'Enter a valid image URL starting with http:// or https://';
    }
    if (!form.shortDescription.trim()) {
      next.shortDescription = 'Short description is required.';
    }
    if (!form.longDescription.trim()) {
      next.longDescription = 'Long description is required.';
    }
    if (!form.features.trim()) {
      next.features = 'Add at least one feature (comma separated).';
    }
    if (!form.skills.trim()) {
      next.skills = 'Add at least one skill (comma separated).';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const cleanPhone = form.whatsappNumber.replace(/\D/g, '');
    const newProject = {
      id: `${form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')}-${Date.now()}`,
      title: form.title.trim(),
      domain: form.domain,
      price: Number(form.price),
      builderName: form.builderName.trim(),
      builderSkills: form.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      rating: 5.0,
      totalProjectsByBuilder: 1,
      deliveryDays: Number(form.deliveryDays),
      image: form.image.trim(),
      shortDescription: form.shortDescription.trim(),
      longDescription: form.longDescription.trim(),
      features: form.features
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean),
      whatsappNumber: `91${cleanPhone}`,
    };

    onAddProject(newProject);
    setSubmitted(true);
    setTimeout(() => {
      navigate('/');
    }, 1000);
  };

  const previewInitial = form.builderName.trim()
    ? form.builderName.trim().charAt(0).toUpperCase()
    : 'B';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-[#7C3AED]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>For Builders &amp; Developers</span>
        </div>
        <h1 className="mt-3 text-3xl font-extrabold text-gray-950">
          Post Your AI Project &amp; Get Clients
        </h1>
        <p className="mt-1.5 text-sm text-gray-600">
          List your ready-made AI solution. Clients browse by domain and contact you directly on WhatsApp.
        </p>
      </div>

      {submitted && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl bg-[#16A34A] px-5 py-4 text-sm font-semibold text-white shadow-md">
          <CheckCircle2 className="h-5 w-5" />
          <span>Project published! Redirecting you to the Home Page...</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700">
                Builder Name *
              </label>
              <input
                type="text"
                value={form.builderName}
                onChange={(e) => setForm({ ...form, builderName: e.target.value })}
                placeholder="e.g. Aditya Verma"
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
              />
              {errors.builderName && (
                <p className="mt-1 text-xs text-red-600">{errors.builderName}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700">
                WhatsApp Number (10 digits) *
              </label>
              <input
                type="tel"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="e.g. 9876543210"
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
              />
              {errors.whatsappNumber && (
                <p className="mt-1 text-xs text-red-600">{errors.whatsappNumber}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700">
                Project Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. AI Invoice Scanner for CA Firms"
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-red-600">{errors.title}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700">
                Domain *
              </label>
              <select
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
              >
                {PROJECT_DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700">
                Price in INR (₹) *
              </label>
              <input
                type="number"
                min="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="e.g. 9500"
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
              />
              {errors.price && (
                <p className="mt-1 text-xs text-red-600">{errors.price}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700">
                Delivery Days *
              </label>
              <input
                type="number"
                min="1"
                value={form.deliveryDays}
                onChange={(e) => setForm({ ...form, deliveryDays: e.target.value })}
                placeholder="e.g. 4"
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
              />
              {errors.deliveryDays && (
                <p className="mt-1 text-xs text-red-600">{errors.deliveryDays}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Project Image URL *
            </label>
            <input
              type="url"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://images.unsplash.com/photo-..."
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
            />
            {errors.image && (
              <p className="mt-1 text-xs text-red-600">{errors.image}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Short Description (1-line summary) *
            </label>
            <input
              type="text"
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              placeholder="e.g. Extract GST invoice data into Tally & Excel in 3 seconds."
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
            />
            {errors.shortDescription && (
              <p className="mt-1 text-xs text-red-600">{errors.shortDescription}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Long Description *
            </label>
            <textarea
              rows={4}
              value={form.longDescription}
              onChange={(e) => setForm({ ...form, longDescription: e.target.value })}
              placeholder="Explain how your project works, who it helps, and what customization you offer..."
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
            />
            {errors.longDescription && (
              <p className="mt-1 text-xs text-red-600">{errors.longDescription}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Features (comma separated) *
            </label>
            <input
              type="text"
              value={form.features}
              onChange={(e) => setForm({ ...form, features: e.target.value })}
              placeholder="e.g. WhatsApp integration, Excel export, Hindi support, 24/7 bot"
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
            />
            {errors.features && (
              <p className="mt-1 text-xs text-red-600">{errors.features}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Skills / Tech Stack (comma separated) *
            </label>
            <input
              type="text"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="e.g. Python, OpenAI, React, WhatsApp API"
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none focus:ring-2 focus:ring-purple-100"
            />
            {errors.skills && (
              <p className="mt-1 text-xs text-red-600">{errors.skills}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#16A34A] py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#15803D] hover:shadow-md"
          >
            Publish Project
          </button>
        </form>

        {/* Live Preview Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">
              Live Card Preview
            </h2>
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-md">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
                <img
                  src={form.image.trim() || DEFAULT_PREVIEW_IMAGE}
                  alt="Preview"
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_PREVIEW_IMAGE;
                  }}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#7C3AED] shadow-sm">
                  {form.domain}
                </span>
              </div>

              <div className="p-5">
                <h3 className="text-lg font-bold text-gray-950 line-clamp-1">
                  {form.title.trim() || 'Your Project Title'}
                </h3>
                <p className="mt-1.5 text-sm text-gray-600 line-clamp-1">
                  {form.shortDescription.trim() ||
                    'Your 1-line project description will appear here.'}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-100 text-xs font-bold text-[#7C3AED]">
                      {previewInitial}
                    </div>
                    <span className="text-sm font-medium text-gray-800">
                      {form.builderName.trim() || 'Builder Name'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span>5.0</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between pt-1">
                  <div>
                    <div className="text-xl font-extrabold text-gray-950">
                      ₹{form.price ? Number(form.price).toLocaleString('en-IN') : '0'}
                    </div>
                    <div className="flex items-center gap-1 text-xs font-medium text-gray-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{form.deliveryDays || 3} Days Delivery</span>
                    </div>
                  </div>
                  <span className="rounded-xl bg-gray-950 px-4 py-2.5 text-xs font-semibold text-white">
                    View Details
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
