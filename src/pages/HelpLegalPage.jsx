import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function HelpLegalPage({ title, content }) {
  return (
    <div className="min-h-screen bg-[#050505] px-4 py-12 text-[#fafafa]">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-[#a7a6a6] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <div className="rounded-2xl border border-[#222222] bg-[#111111] p-6 sm:p-8">
          <h1 className="text-2xl font-extrabold text-white">{title}</h1>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#a7a6a6]">
            {content}
          </p>
        </div>
      </div>
    </div>
  );
}
