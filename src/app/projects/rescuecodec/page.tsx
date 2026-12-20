import type { Metadata } from 'next';
import Link from 'next/link';
import ProjectText from './ProjectText';

export const metadata: Metadata = {
  title: 'RescueCodec: PMRExpo 2026 Android Project',
  description: 'RescueCodec is an Android prototype for sending short SOS messages over Meshtastic. Ali Guliyev’s team placed second at the 2026 PMRExpo Hackathon in Cologne.',
  alternates: { canonical: '/projects/rescuecodec' },
};

export default function RescueCodecPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <article className="mx-auto max-w-3xl space-y-6 px-5 py-16 sm:px-8">
        <Link href="/projects" className="inline-block text-blue-300 hover:underline">‹ Projects / Projekte</Link>
        <ProjectText />
      </article>
    </main>
  );
}
