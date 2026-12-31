export const metadata = {
  title: 'Projects',
  description: 'Data science and modelling projects by Ali Guliyev: next-day rainfall prediction on Australian weather data, passenger no-show modelling for rural transport, a bilingual legal LLM assistant, and hackathon-winning analytics work in Python.',
  alternates: {
    canonical: '/projects',
  },
};

import ProjectsClient from './ProjectsClient';
import Link from 'next/link';

export default function ProjectsPage() {
  return (
    <>
      <ProjectsClient />
      <aside className="bg-gray-900 px-4 pb-14 text-white">
        <div className="mx-auto max-w-4xl mb-6 rounded-xl border border-blue-400/40 bg-slate-800 p-6">
          <h2 className="text-2xl font-semibold">Interactive Labs</h2>
          <div className="grid gap-3 md:grid-cols-3 mt-4">
            <Link href="/labs/retail" className="rounded-lg border border-slate-600 px-4 py-3 hover:border-blue-300">Retail Analytics Lab →</Link>
            <Link href="/labs/sumformer" className="rounded-lg border border-slate-600 px-4 py-3 hover:border-blue-300">Sumformer vs Transformer →</Link>
            <Link href="/labs/lyrics" className="rounded-lg border border-slate-600 px-4 py-3 hover:border-blue-300">Subtitle Studio →</Link>
          </div>
        </div>
        <Link href="/projects/rescuecodec" className="mx-auto block max-w-4xl rounded-xl border border-blue-400/40 bg-slate-800 p-6 hover:border-blue-300">
          <h2 className="text-2xl font-semibold">RescueCodec</h2>
          <p className="mt-2 text-slate-300">Android · Meshtastic · PMRExpo Hackathon 2026 · Cologne / Köln</p>
        </Link>
      </aside>
    </>
  );
}
