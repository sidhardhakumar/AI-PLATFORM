import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  Camera,
  Video,
  X,
  Plus,
  CheckCircle2,
  StopCircle,
  Save,
} from 'lucide-react';
import { DOMAINS } from '../../components/FilterBar';
import { useAuth } from '../../context/AuthContext';
import {
  validateImageFile,
  validateVideoFile,
  getVideoDuration,
  validateIndianPhone,
} from '../../utils/validation';
import { sanitizeInput } from '../../utils/security';
import { uploadMediaFile } from '../../services/storageService';

const PROJECT_DOMAINS = DOMAINS.filter((d) => d !== 'All');
const DRAFT_KEY = 'ai_showcase_publish_draft';

export default function PublishProject({ onCreateProject }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore
    }
    return {
      title: '',
      domain: PROJECT_DOMAINS[0],
      price: '',
      deliveryDays: '',
      shortDescription: '',
      longDescription: '',
      skills: '',
      whatsappNumber: '',
    };
  });

  const [features, setFeatures] = useState(['']);
  const [screenshots, setScreenshots] = useState([]); // { file, preview }
  const [videoItem, setVideoItem] = useState(null); // { file, preview, durationSec }
  const [mediaError, setMediaError] = useState('');
  const [formError, setFormError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [publishing, setPublishing] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);

  // Camera photo capture state
  const [cameraOpen, setCameraOpen] = useState(false);
  const photoVideoRef = useRef(null);
  const photoStreamRef = useRef(null);

  // Video recording state (max 120s)
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const recVideoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recStreamRef = useRef(null);
  const recChunksRef = useRef([]);

  useEffect(() => {
    return () => {
      photoStreamRef.current?.getTracks().forEach((t) => t.stop());
      recStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Auto-stop recording at 120 seconds
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      setRecordSeconds((prev) => {
        if (prev + 1 >= 120) {
          stopVideoRecording();
          return 120;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [recording]);

  const handleSaveDraft = () => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    setDraftSaved(true);
    setTimeout(() => setDraftSaved(false), 2500);
  };

  const handleImageFiles = (files) => {
    setMediaError('');
    const list = Array.from(files || []);
    if (screenshots.length + list.length > 5) {
      setMediaError('Maximum 5 screenshots allowed.');
      return;
    }

    const validItems = [];
    for (const file of list) {
      const check = validateImageFile(file);
      if (!check.valid) {
        setMediaError(check.error);
        return;
      }
      validItems.push({ file, preview: URL.createObjectURL(file) });
    }
    setScreenshots((prev) => [...prev, ...validItems]);
  };

  const startCameraPhoto = async () => {
    setMediaError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      photoStreamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (photoVideoRef.current) photoVideoRef.current.srcObject = stream;
      }, 100);
    } catch {
      setMediaError('Camera access denied or unavailable.');
    }
  };

  const capturePhoto = () => {
    if (!photoVideoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = photoVideoRef.current.videoWidth || 640;
    canvas.height = photoVideoRef.current.videoHeight || 480;
    canvas.getContext('2d').drawImage(photoVideoRef.current, 0, 0);
    canvas.toBlob((blob) => {
      if (blob && screenshots.length < 5) {
        const file = new File([blob], `camera-${Date.now()}.png`, {
          type: 'image/png',
        });
        setScreenshots((prev) => [
          ...prev,
          { file, preview: URL.createObjectURL(file) },
        ]);
      }
      photoStreamRef.current?.getTracks().forEach((t) => t.stop());
      setCameraOpen(false);
    }, 'image/png');
  };

  const handleVideoFile = async (file) => {
    setMediaError('');
    if (!file) return;
    const check = validateVideoFile(file);
    if (!check.valid) {
      setMediaError(check.error);
      return;
    }
    try {
      const duration = await getVideoDuration(file);
      if (duration > 120) {
        setMediaError(
          'Video must be under 2 minutes. Please trim and upload again.'
        );
        return;
      }
      setVideoItem({
        file,
        preview: URL.createObjectURL(file),
        durationSec: Math.round(duration),
      });
    } catch {
      setMediaError('Could not read video duration. Please try another MP4/WEBM.');
    }
  };

  const startVideoRecording = async () => {
    setMediaError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      recStreamRef.current = stream;
      recChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recChunksRef.current, { type: 'video/webm' });
        const file = new File([blob], `demo-${Date.now()}.webm`, {
          type: 'video/webm',
        });
        setVideoItem({
          file,
          preview: URL.createObjectURL(file),
          durationSec: recordSeconds || 5,
        });
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordSeconds(0);
      setRecording(true);
      setTimeout(() => {
        if (recVideoRef.current) recVideoRef.current.srcObject = stream;
      }, 100);
    } catch {
      setMediaError('Camera/microphone access denied or unavailable.');
    }
  };

  const stopVideoRecording = () => {
    setRecording(false);
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
  };

  const formatSecs = (s) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.title.trim() || !form.price || !form.deliveryDays) {
      setFormError('Please fill in Project Title, Price, and Delivery Days.');
      return;
    }
    if (!validateIndianPhone(form.whatsappNumber)) {
      setFormError('Enter a valid 10-digit Indian WhatsApp number.');
      return;
    }
    if (screenshots.length === 0) {
      setFormError('Please upload or capture at least 1 screenshot.');
      return;
    }
    if (!videoItem) {
      setFormError('Please upload or record a working demo video (< 2 mins).');
      return;
    }

    setPublishing(true);
    try {
      setUploadProgress(15);
      const uploadedScreenshots = [];
      for (const item of screenshots) {
        const url = await uploadMediaFile(item.file, 'screenshots');
        uploadedScreenshots.push(url);
      }
      setUploadProgress(60);

      const uploadedVideoUrl = await uploadMediaFile(
        videoItem.file,
        'videos',
        (pct) => setUploadProgress(60 + Math.round(pct * 0.35))
      );

      const cleanPhone = form.whatsappNumber.replace(/\D/g, '');
      await onCreateProject({
        title: sanitizeInput(form.title),
        domain: form.domain,
        price: Number(form.price),
        deliveryDays: Number(form.deliveryDays),
        shortDescription: sanitizeInput(form.shortDescription),
        longDescription: sanitizeInput(form.longDescription),
        features: features.map((f) => sanitizeInput(f)).filter(Boolean),
        builderSkills: form.skills
          .split(',')
          .map((s) => sanitizeInput(s))
          .filter(Boolean),
        builderName: user?.fullName || 'Builder',
        publisherId: user?.uid || 'builder',
        totalProjectsByBuilder: 1,
        whatsappNumber: `91${cleanPhone}`,
        screenshots: uploadedScreenshots,
        image: uploadedScreenshots[0],
        videoUrl: uploadedVideoUrl,
        videoDuration: formatSecs(videoItem.durationSec || 60),
      });

      localStorage.removeItem(DRAFT_KEY);
      setUploadProgress(100);
      navigate('/publisher/dashboard');
    } catch (err) {
      setFormError(err.message || 'Failed to publish project.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-950">
            Publish New AI Project
          </h1>
          <p className="text-sm text-gray-600">
            Upload real screenshots &amp; a working demo video (max 2 minutes).
          </p>
        </div>
        <button
          type="button"
          onClick={handleSaveDraft}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
        >
          <Save className="h-4 w-4" />
          {draftSaved ? 'Draft Saved!' : 'Save Draft'}
        </button>
      </div>

      {formError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {formError}
        </div>
      )}
      {mediaError && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
          {mediaError}
        </div>
      )}

      <form onSubmit={handlePublish} className="space-y-6">
        {/* A) Basic Details */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-gray-950">1. Basic Details</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700">
                Project Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. WhatsApp Bot for Coaching Centre"
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700">
                Domain *
              </label>
              <select
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm"
              >
                {PROJECT_DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700">
                Price in INR (₹) *
              </label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="8000"
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700">
                Delivery Days *
              </label>
              <input
                type="number"
                value={form.deliveryDays}
                onChange={(e) => setForm({ ...form, deliveryDays: e.target.value })}
                placeholder="4"
                className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Short Description *
            </label>
            <input
              type="text"
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              placeholder="1-line summary for project card"
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Long Description *
            </label>
            <textarea
              rows={3}
              value={form.longDescription}
              onChange={(e) => setForm({ ...form, longDescription: e.target.value })}
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Features
            </label>
            <div className="space-y-2">
              {features.map((feat, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={feat}
                    onChange={(e) => {
                      const next = [...features];
                      next[idx] = e.target.value;
                      setFeatures(next);
                    }}
                    placeholder={`Feature ${idx + 1}`}
                    className="flex-1 rounded-xl border border-gray-200 px-3.5 py-2 text-sm"
                  />
                  {features.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setFeatures(features.filter((_, i) => i !== idx))}
                      className="rounded-xl border border-gray-200 px-3 text-gray-500 hover:bg-gray-50"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setFeatures([...features, ''])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Feature
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700">
              Skills / Tech Stack (comma separated)
            </label>
            <input
              type="text"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="Python, OpenAI, WhatsApp API, React"
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* B) Screenshots Upload */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-950">
              2. Screenshots (Max 5, JPG/PNG/WEBP, 5MB each)
            </h2>
            <button
              type="button"
              onClick={startCameraPhoto}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-[#7C3AED]"
            >
              <Camera className="h-4 w-4" />
              Take Photo
            </button>
          </div>

          {cameraOpen && (
            <div className="rounded-xl border border-gray-200 bg-gray-950 p-3 text-center">
              <video ref={photoVideoRef} autoPlay playsInline className="mx-auto max-h-56 rounded-lg" />
              <button
                type="button"
                onClick={capturePhoto}
                className="mt-2 rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-semibold text-white"
              >
                Capture Screenshot
              </button>
            </div>
          )}

          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center hover:border-[#7C3AED]">
            <Upload className="h-6 w-6 text-gray-400" />
            <span className="mt-2 text-xs font-semibold text-gray-700">
              Click to select screenshots from device
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => handleImageFiles(e.target.files)}
              className="hidden"
            />
          </label>

          {screenshots.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {screenshots.map((s, idx) => (
                <div key={idx} className="relative h-24 w-32 overflow-hidden rounded-xl border">
                  <img src={s.preview} alt="Preview" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setScreenshots(screenshots.filter((_, i) => i !== idx))
                    }
                    className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* C) Working Demo Video */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-gray-950">
              3. Working Demo Video (Max 2 mins, 50MB, MP4/WEBM/MOV)
            </h2>
            {!recording ? (
              <button
                type="button"
                onClick={startVideoRecording}
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-semibold text-[#7C3AED]"
              >
                <Video className="h-4 w-4" />
                Record Video
              </button>
            ) : (
              <button
                type="button"
                onClick={stopVideoRecording}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <StopCircle className="h-4 w-4" />
                Stop ({formatSecs(recordSeconds)} / 2:00)
              </button>
            )}
          </div>

          {recording && (
            <video
              ref={recVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full max-h-60 rounded-xl bg-black"
            />
          )}

          {!videoItem ? (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center hover:border-[#7C3AED]">
              <Video className="h-6 w-6 text-gray-400" />
              <span className="mt-2 text-xs font-semibold text-gray-700">
                Click to upload demo video (max 2 minutes)
              </span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={(e) => handleVideoFile(e.target.files?.[0])}
                className="hidden"
              />
            </label>
          ) : (
            <div className="space-y-2">
              <video
                src={videoItem.preview}
                controls
                className="w-full max-h-64 rounded-xl bg-black"
              />
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span>Duration: {formatSecs(videoItem.durationSec)}</span>
                <button
                  type="button"
                  onClick={() => setVideoItem(null)}
                  className="font-semibold text-red-600 hover:underline"
                >
                  Remove / Replace Video
                </button>
              </div>
            </div>
          )}
        </div>

        {/* D) Contact Details */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-gray-950">4. Contact Details</h2>
          <div>
            <label className="block text-xs font-semibold text-gray-700">
              WhatsApp Number (10 digits) *
            </label>
            <input
              type="tel"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="9876543210"
              className="mt-1 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {publishing && (
          <div className="rounded-xl border border-purple-200 bg-purple-50 p-4">
            <div className="flex justify-between text-xs font-semibold text-[#7C3AED]">
              <span>Uploading media &amp; publishing...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-purple-200">
              <div
                className="h-full bg-[#7C3AED] transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={publishing}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-[#15803D] disabled:opacity-60"
        >
          <CheckCircle2 className="h-5 w-5" />
          {publishing ? 'Publishing...' : 'Publish Project'}
        </button>
      </form>
    </div>
  );
}
