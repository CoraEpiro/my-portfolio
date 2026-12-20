import type { Metadata } from 'next';
import { cvHref, cvFileName } from '@/lib/cv';
import CvActions from './CvActions';
import CvPageClientText from './CvPageClientText';

export const metadata: Metadata = {
  title: 'CV',
  description: 'CV of Ali Guliyev: M.Sc. Mathematics in Data Science student at TUM, with professional experience in SQL, BigQuery and marketing analytics at MediaMarktSaturn.',
  alternates: {
    canonical: '/cv',
  },
};

export default function CvPage() {
  return (
    <main className="min-h-screen bg-[#070b14] text-white">
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950">
        <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_top_left,rgba(59,130,246,0.22),transparent_35%),radial-gradient(circle_at_top_right,rgba(168,85,247,0.18),transparent_30%),radial-gradient(circle_at_bottom,rgba(14,165,233,0.14),transparent_28%)]" />
        <div className="container mx-auto px-4 py-16 relative z-10">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex items-center rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-1 text-sm font-medium text-blue-200">
              <CvPageClientText label />
            </span>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              <CvPageClientText />
            </h1>
            <p className="text-lg md:text-xl text-slate-300 max-w-2xl">
              <CvPageClientText description />
            </p>
            <CvActions />
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 pt-10">
        <div className="mx-auto max-w-5xl space-y-3 rounded-2xl border border-white/10 bg-white/5 p-6 text-slate-200">
          <h2 className="text-xl font-semibold text-white"><CvPageClientText summaryTitle /></h2>
          <p><CvPageClientText summary /></p>
        </div>
      </section>
      <section className="container mx-auto px-4 py-10">
        <div className="mx-auto max-w-5xl rounded-3xl border border-white/10 bg-white/5 p-3 shadow-2xl shadow-black/20 backdrop-blur">
          <div className="flex items-center justify-between px-4 py-3 text-sm text-slate-300">
            <span><CvPageClientText previewLabel /></span>
            <span>{cvFileName}</span>
          </div>
          <div className="overflow-hidden rounded-2xl bg-black">
            <iframe
              src={cvHref}
              title="Ali Guliyev CV preview"
              className="h-[80vh] w-full"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
