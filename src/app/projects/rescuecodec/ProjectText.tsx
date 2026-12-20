"use client";

import { useLanguage } from '@/lib/i18n';

export default function ProjectText() {
  const de = useLanguage() === 'de';
  return (
    <>
      <p className="text-sm font-semibold text-blue-300">
        {de ? 'PMRExpo-Hackathon 2026 · Köln · 2. Platz im Team' : 'PMRExpo Hackathon 2026 · Cologne · 2nd place as a team'}
      </p>
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">RescueCodec</h1>
      <p className="text-xl text-slate-200">
        {de
          ? 'Ein Android-Prototyp für kurze Notfallnachrichten über Meshtastic.'
          : 'An Android prototype for short emergency messages over Meshtastic.'}
      </p>
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">{de ? 'Was wir gebaut haben' : 'What we built'}</h2>
        <p className="text-slate-300">{de
          ? 'Unser Team hat eine Android-App entwickelt, mit der Nutzer SOS-Nachrichten über ein Mesh-Netzwerk senden können. Die App kodiert Nachrichten kompakt, damit sie in die verfügbare Nutzlast von 200 Byte passen.'
          : 'Our team built an Android app that sends SOS messages over a mesh network. The app encodes messages compactly to fit within the available 200-byte payload.'}</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">{de ? 'Ergebnis' : 'Result'}</h2>
        <p className="text-slate-300">{de
          ? 'Wir haben den Prototyp beim PMRExpo-Hackathon in Köln vorgestellt und den zweiten Platz belegt. Die App war ein Hackathon-Prototyp und kein Ersatz für etablierte Notrufsysteme.'
          : 'We presented the prototype at PMRExpo in Cologne and placed second. It was a hackathon prototype, not a replacement for established emergency services.'}</p>
      </section>
    </>
  );
}
