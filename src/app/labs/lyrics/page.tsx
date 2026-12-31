import type { Metadata } from 'next';
import SubtitleStudio from './SubtitleStudio';

export const metadata: Metadata = {
  title: 'Subtitle Studio',
  description: 'An independent browser-based caption editor. Synchronize subtitles with your own media and export SRT or WebVTT for free.',
  alternates: { canonical: '/labs/lyrics' },
};

export default function LyricsLabPage() {
  return <SubtitleStudio />;
}
