'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import Link from 'next/link';

type Cue = { id: number; start: number; end: number; text: string };
type Source = { url: string; name: string; video: boolean };
const SAMPLE_DURATION = 16;
const SAMPLE: Cue[] = [
  { id: 1, start: 0.6, end: 4, text: 'Every good story has a rhythm.' },
  { id: 2, start: 4.5, end: 8, text: 'Give each line a moment to breathe.' },
  { id: 3, start: 8.5, end: 12, text: 'Make the timing fit the picture.' },
  { id: 4, start: 12.5, end: 15.5, text: 'Then share it with everyone.' },
];
const panel = 'rounded-2xl border border-white/10 bg-white/[0.035] p-5 md:p-6';
const secondary = 'rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed disabled:opacity-40';
const primary = 'rounded-lg bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed disabled:opacity-40';
const MAX_TRANSCRIPT_SECONDS = 180;
const MAX_TRANSCRIPT_BYTES = 100 * 1024 * 1024;
const field = 'min-w-0 w-full rounded-lg border border-white/15 bg-black/25 px-3 py-2 text-sm text-white focus:border-cyan-300 focus:outline-none';

function timestamp(seconds: number, separator: '.' | ',') {
  const ms = Math.max(0, Math.round(seconds * 1000));
  return `${String(Math.floor(ms / 3600000)).padStart(2, '0')}:${String(Math.floor(ms / 60000) % 60).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}${separator}${String(ms % 1000).padStart(3, '0')}`;
}
function clock(seconds: number) {
  return seconds >= 3600 ? timestamp(seconds, '.').slice(0, 11) : timestamp(seconds, '.').slice(3, 11);
}
function cleanText(text: string) {
  return text.trim().replace(/\r\n?/g, '\n').replace(/\n{2,}/g, '\n').replace(/-->/g, '→');
}
function cueErrors(cues: Cue[], duration: number) {
  return cues.map((cue, index) => {
    if (!cue.text.trim()) return `Cue ${index + 1} needs text.`;
    if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < 0 || cue.end <= cue.start) return `Cue ${index + 1} needs a nonnegative start and a later end.`;
    if (duration > 0 && cue.end > duration + 0.001) return `Cue ${index + 1} extends past the media.`;
    return '';
  }).filter(Boolean);
}
function makeSubtitle(cues: Cue[], format: 'srt' | 'vtt') {
  const ordered = [...cues].sort((a, b) => a.start - b.start || a.id - b.id);
  const separator = format === 'srt' ? ',' : '.';
  const content = ordered.map((cue, i) => {
    const text = cleanText(cue.text);
    // WebVTT supports markup. Escape it so subtitle text is treated literally.
    const safeText = format === 'vtt' ? text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : text;
    return `${format === 'srt' ? `${i + 1}\n` : ''}${timestamp(cue.start, separator)} --> ${timestamp(cue.end, separator)}\n${safeText}`;
  }).join('\n\n');
  return `${format === 'vtt' ? 'WEBVTT\n\n' : ''}${content}\n`;
}

export default function SubtitleStudio() {
  const [source, setSource] = useState<Source | null>(null);
  const [duration, setDuration] = useState(SAMPLE_DURATION);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [cues, setCues] = useState<Cue[]>(SAMPLE.map(c => ({ ...c })));
  const [selected, setSelected] = useState(1);
  const [draft, setDraft] = useState('');
  const [rights, setRights] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [zoom, setZoom] = useState(1);
  const [language, setLanguage] = useState('english');
  const [recognizing, setRecognizing] = useState(false);
  const [recognitionProgress, setRecognitionProgress] = useState('');
  const [recognitionError, setRecognitionError] = useState('');
  const localFile = useRef<File | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const recognitionRun = useRef(0);
  const nextId = useRef(5);
  const media = useRef<HTMLMediaElement | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef(0);
  const sourceRef = useRef<string | null>(null);

  const validDuration = Number.isFinite(duration) && duration > 0;
  const errors = cueErrors(cues, duration);
  const ordered = [...cues].sort((a,b) => a.start - b.start || a.id - b.id);
  const overlaps = ordered.some((c, i) => i > 0 && ordered.slice(0, i).some(prev => prev.end > c.start));
  const activeCues = ordered.filter(c => c.start <= time && time < c.end && c.text.trim());

  useEffect(() => () => { if (sourceRef.current) URL.revokeObjectURL(sourceRef.current); workerRef.current?.terminate(); recognitionRun.current++; }, []);
  useEffect(() => {
    if (source || !playing) return;
    let id = 0;
    let last = performance.now();
    const step = (now: number) => {
      const next = Math.min(SAMPLE_DURATION, timeRef.current + Math.max(0, now - last) / 1000);
      last = now;
      timeRef.current = next;
      setTime(next);
      if (next >= SAMPLE_DURATION) setPlaying(false);
      else id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [source, playing]);

  function seek(value: number) {
    const next = Math.max(0, Math.min(validDuration ? duration : 0, value));
    if (source && media.current) media.current.currentTime = next;
    timeRef.current = next;
    setTime(next);
  }
  function updateTime() {
    if (!media.current) return;
    const currentTime = media.current.currentTime;
    timeRef.current = currentTime;
    setTime(currentTime);
  }
  async function togglePlay() {
    setError('');
    if (!validDuration) return;
    if (playing) {
      media.current?.pause();
      setPlaying(false);
    } else {
      if (time >= duration - 0.01) seek(0);
      if (source && media.current) {
        try { await media.current.play(); }
        catch { setError('Playback could not start. Try a media format supported by your browser.'); }
      } else setPlaying(true);
    }
  }
  function cancelRecognition(showStatus = true) {
    recognitionRun.current++;
    workerRef.current?.terminate();
    workerRef.current = null;
    setRecognizing(false);
    setRecognitionProgress(showStatus ? 'Recognition canceled.' : '');
    setRecognitionError('');
  }
  function loadSample() {
    cancelRecognition(false);
    localFile.current = null;
    media.current?.pause();
    if (sourceRef.current) URL.revokeObjectURL(sourceRef.current);
    sourceRef.current = null;
    setSource(null);
    setPlaying(false);
    setDuration(SAMPLE_DURATION);
    timeRef.current = 0;
    setTime(0);
    setCues(SAMPLE.map(c => ({ ...c })));
    setSelected(1);
    setDraft('');
    nextId.current = 5;
    setError('');
    setStatus('Loaded the original silent demo.');
    if (inputRef.current) inputRef.current.value = '';
  }
  function loadMedia(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !rights) return;
    const video = file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogv)$/i.test(file.name);
    const audio = file.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|aiff)$/i.test(file.name);
    if (!video && !audio) { setError('Select an audio or video file.'); return; }
    cancelRecognition(false);
    localFile.current = file;
    media.current?.pause();
    if (sourceRef.current) URL.revokeObjectURL(sourceRef.current);
    const url = URL.createObjectURL(file);
    sourceRef.current = url;
    setSource({ url, name: file.name, video });
    setDuration(0);
    setPlaying(false);
    timeRef.current = 0;
    setTime(0);
    setCues([]);
    setSelected(0);
    setDraft('');
    setError('');
    setStatus('Media opened locally. Add subtitle text to begin.');
  }
  function metadataLoaded() {
    const length = media.current?.duration ?? 0;
    if (Number.isFinite(length) && length > 0) setDuration(length);
    else setError('Unable to determine media duration. Try a different format.');
  }
  async function recognizeSpeech() {
    const file = localFile.current;
    if (!file || !validDuration || recognizing) return;
    if (duration > MAX_TRANSCRIPT_SECONDS || file.size > MAX_TRANSCRIPT_BYTES) {
      setRecognitionError('Automatic mode supports files up to 3 minutes and 100 MB. Manual editing is still available.');
      return;
    }
    if (cues.length && !window.confirm('Replace all current cues with automatic draft captions?')) return;
    media.current?.pause();
    setRecognizing(true);
    setRecognitionError('');
    setRecognitionProgress('Decoding local audio…');
    const run = ++recognitionRun.current;
    try {
      if (!window.AudioContext) throw new Error('Audio decoding is not supported in this browser.');
      const audio = new AudioContext();
      let decoded: AudioBuffer;
      try { decoded = await audio.decodeAudioData(await file.arrayBuffer()); }
      finally { await audio.close(); }
      if (run !== recognitionRun.current) return;
      const sampleCount = Math.max(1, Math.ceil(decoded.duration * 16000));
      const resampler = new OfflineAudioContext(1, sampleCount, 16000);
      const bufferSource = resampler.createBufferSource();
      bufferSource.buffer = decoded;
      bufferSource.connect(resampler.destination);
      bufferSource.start();
      const resampled = await resampler.startRendering();
      if (run !== recognitionRun.current) return;
      const samples = new Float32Array(resampled.getChannelData(0));
      if (!samples.some(sample => Math.abs(sample) > 0.0001)) throw new Error('No audible signal was found in the selected file.');
      setRecognitionProgress('Loading the local Whisper model…');
      workerRef.current?.terminate();
      const worker = new Worker(new URL('./transcriber.worker.ts', import.meta.url), { type: 'module' });
      workerRef.current = worker;
      const fail = (message: string) => {
        if (run !== recognitionRun.current) return;
        setRecognizing(false);
        setRecognitionProgress('');
        setRecognitionError(`${message} Manual caption editing is still available.`);
        worker.terminate();
        workerRef.current = null;
      };
      worker.onerror = () => fail('The local recognition worker could not start.');
      worker.onmessage = (event: MessageEvent<{type: string; message?: string; chunks?: { timestamp: [number, number | null]; text: string }[]}>) => {
        if (run !== recognitionRun.current) return;
        if (event.data.type === 'progress') setRecognitionProgress(event.data.message ?? 'Processing…');
        if (event.data.type === 'error') fail(event.data.message ?? 'Recognition failed.');
        if (event.data.type === 'result') {
          const generated = (event.data.chunks ?? []).map(chunk => ({
            id: nextId.current++,
            start: Math.max(0, Math.round(chunk.timestamp[0] * 1000) / 1000),
            end: Math.min(duration, Math.round((chunk.timestamp[1] ?? Math.min(duration, chunk.timestamp[0] + 3)) * 1000) / 1000),
            text: chunk.text.trim(),
          })).filter(c => c.text && Number.isFinite(c.start) && Number.isFinite(c.end) && c.end > c.start);
          if (!generated.length) { fail('No timed speech was detected.'); return; }
          setCues(generated);
          setSelected(generated[0].id);
          setRecognizing(false);
          setRecognitionProgress(`Created ${generated.length} draft cues. Review the text and timing before exporting.`);
          setStatus('Automatic captions are ready for review.');
          worker.terminate();
          workerRef.current = null;
        }
      };
      worker.postMessage({ samples, language }, [samples.buffer]);
    } catch (error) {
      if (run !== recognitionRun.current) return;
      setRecognizing(false);
      setRecognitionProgress('');
      setRecognitionError(`${error instanceof Error ? error.message : 'Unable to decode audio.'} Manual caption editing is still available.`);
    }
  }
  function changeCue(id: number, patch: Partial<Cue>) {
    setCues(previous => previous.map(c => c.id === id ? { ...c, ...patch } : c));
    setStatus('');
  }
  function addCue() {
    if (!validDuration) return;
    const id = nextId.current++;
    const start = Math.min(duration - 0.001, Math.round(time * 1000) / 1000);
    setCues(old => [...old, { id, start: Math.max(0, start), end: Math.min(duration, start + 2.5), text: '' }]);
    setSelected(id);
    setStatus('New cue added at the playhead.');
  }
  function removeCue(id: number) {
    setCues(old => old.filter(c => c.id !== id));
    if (selected === id) setSelected(0);
  }
  function distributeLines() {
    const lines = draft.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!validDuration || !lines.length) return;
    if (lines.length > 1000) { setError('Use at most 1,000 subtitle lines at a time.'); return; }
    const start = Math.min(time, duration - 0.001);
    const span = (duration - start) / lines.length;
    if (span < 0.05) { setError('There is too little time left for this many lines. Move the playhead earlier.'); return; }
    const generated = lines.map((text, i) => ({ id: nextId.current++, start: Math.round((start + span * i) * 1000) / 1000, end: Math.min(duration, Math.round((start + span * (i + 1)) * 1000) / 1000), text }));
    setCues(old => [...old, ...generated]);
    setSelected(generated[0].id);
    setDraft('');
    setError('');
    setStatus(`Added ${generated.length} evenly spaced cues. Refine their timing while listening.`);
  }
  function download(format: 'srt' | 'vtt') {
    if (!cues.length || errors.length) return;
    const blob = new Blob([makeSubtitle(cues, format)], { type: format === 'vtt' ? 'text/vtt;charset=utf-8' : 'application/x-subrip;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(source?.name.replace(/\.[^.]*$/, '') || 'subtitle-studio-demo').replace(/[^\w.-]+/g, '_')}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus(`Exported ${cues.length} cues as ${format.toUpperCase()}.`);
  }
  const mediaEvents = {
    onLoadedMetadata: metadataLoaded,
    onTimeUpdate: updateTime,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onEnded: () => setPlaying(false),
    onError: () => { setError('This media could not be decoded by your browser. Try MP3, WAV, MP4, or WebM.'); setPlaying(false); },
  };

  return (
    <main className="mx-auto max-w-[1320px] px-4 pb-20 pt-24 text-white sm:px-7 lg:px-10">
      <Link href="/projects" className="text-sm font-medium text-cyan-300 hover:text-cyan-100">← Back to projects</Link>
      <header className="mb-8 mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap gap-2 text-xs font-medium uppercase tracking-[0.16em] text-cyan-300"><span>Interactive lab</span><span className="text-white/35">/</span><span className="text-white/55">Media engineering</span></div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Subtitle Studio</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65 sm:text-base">Sync words to audio or video, preview their timing and export standard caption files. Create automatic draft captions using local Whisper speech recognition, or edit manually. No paid API.</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs"><span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-200">Media stays on your device</span><span className="rounded-full border border-white/15 px-3 py-1.5 text-white/65">No API key</span><span className="rounded-full border border-white/15 px-3 py-1.5 text-white/65">Free to use</span></div>
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-5">
          <div className={panel}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg">Preview</h2><p className="mt-1 break-all text-xs text-white/50">{source ? source.name : 'Original silent sample • 16 seconds'}</p></div><button className={secondary} onClick={loadSample}>Load sample</button></div>
            <div className="relative flex aspect-video min-h-[170px] items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#07141d]">
              {source?.video ? <video key={source.url} ref={element => { media.current = element; }} src={source.url} className="h-full w-full object-contain" playsInline preload="metadata" {...mediaEvents} /> : <>
                {source && <audio key={source.url} ref={element => { media.current = element; }} src={source.url} preload="metadata" {...mediaEvents} />}
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true"><div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-cyan-500/20 blur-[80px]"/><div className="absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-indigo-400/20 blur-[90px]"/><div className="absolute inset-x-7 top-1/4 flex h-1/2 items-center justify-center gap-1 opacity-40">{Array.from({ length: 44 }, (_, i) => <div key={i} style={{height: `${12 + 65 * (0.25 + 0.75 * Math.abs(Math.sin(i * 1.7 + time * .8)))}%`}} className="w-1.5 rounded-full bg-cyan-300/70" />)}</div></div>
                <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/25 px-3 py-1 text-[10px] uppercase tracking-[.15em] text-white/60">{source ? 'Audio backdrop · decorative' : 'Silent preview'}</div>
              </>}
              <div aria-live="off" className="pointer-events-none absolute inset-x-4 bottom-6 flex flex-col items-center gap-1 text-center sm:bottom-8">{activeCues.map(c => <span key={c.id} className="rounded-md bg-black/80 px-3 py-2 text-sm font-semibold leading-snug text-white shadow-xl sm:text-lg" style={{whiteSpace:'pre-wrap', overflowWrap:'anywhere'}}>{c.text}</span>)}</div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 sm:gap-3"><button className={primary} onClick={togglePlay} disabled={!validDuration} aria-label={playing ? 'Pause preview' : 'Play preview'}>{playing ? 'Ⅱ Pause' : '▶ Play'}</button><button className={secondary} onClick={() => seek(time - 5)} disabled={!validDuration} aria-label="Back five seconds">−5s</button><button className={secondary} onClick={() => seek(time + 5)} disabled={!validDuration} aria-label="Forward five seconds">+5s</button><div className="ml-auto whitespace-nowrap font-mono text-xs tabular-nums text-white/70">{clock(time)} <span className="text-white/35">/</span> {clock(duration)}</div></div>
            <input aria-label="Playback position" type="range" min={0} max={validDuration ? duration : 1} step={0.01} value={validDuration ? Math.min(time,duration) : 0} onChange={e => seek(Number(e.target.value))} disabled={!validDuration} className="mt-3 w-full cursor-pointer accent-cyan-300" />
            <div className="mt-5 border-t border-white/10 pt-4"><h3 className="text-sm">Use your own media</h3><label className="mt-3 flex cursor-pointer items-start gap-3 text-xs leading-5 text-white/65"><input type="checkbox" checked={rights} onChange={e => setRights(e.target.checked)} className="mt-1 accent-cyan-300" />I own or have permission to edit this media. Opening a new file replaces the current cues.</label><input ref={inputRef} type="file" accept="audio/*,video/*,.m4a,.flac,.mov" aria-label="Choose local media" disabled={!rights} onChange={loadMedia} className="mt-3 block w-full min-w-0 text-xs text-white/60 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2.5 file:font-semibold file:text-white disabled:opacity-40" /><p className="mt-3 text-xs leading-5 text-white/45">The selected file is opened from local browser memory. This studio has no media upload endpoint and does not send audio, video, or subtitle text to a server. Unsaved cues are lost on refresh.</p></div>
          </div>
          <div className={panel}>
            <div className="flex items-center justify-between gap-2"><h2 className="text-lg">Timeline</h2><label className="flex items-center gap-2 text-xs text-white/55">Zoom <select value={zoom} onChange={e => setZoom(Number(e.target.value))} className="rounded border border-white/15 bg-zinc-900 p-1 text-white"><option value={1}>1×</option><option value={2}>2×</option><option value={4}>4×</option></select></label></div>
            <div className="mt-4 overflow-x-auto rounded-lg border border-white/10 bg-black/20"><div className="relative h-[74px]" style={{width: `${zoom * 100}%`, minWidth:'240px'}}><div className="relative flex h-6 items-center justify-between border-b border-white/10 px-2 font-mono text-[9px] text-white/45">{Array.from({length: 5}, (_, i) => <span key={i}>{clock(duration * i / 4)}</span>)}</div><div className="absolute inset-x-0 bottom-2 top-8 cursor-pointer" onClick={e => { if (validDuration) { const rect = e.currentTarget.getBoundingClientRect(); seek((e.clientX-rect.left)/rect.width*duration); } }}>
              {validDuration && ordered.map(c => { const left = Math.max(0, Math.min(100,c.start/duration*100)); const width = Math.max(0, Math.min(100-left,(c.end-c.start)/duration*100)); return <button key={c.id} title={c.text || 'Empty cue'} aria-label={`Jump to cue ${ordered.indexOf(c)+1}: ${c.text || 'empty'}`} onClick={e => {e.stopPropagation(); setSelected(c.id); seek(c.start); }} style={{left:`${left}%`,width:`${width}%`}} className={`absolute inset-y-0 min-w-[2px] overflow-hidden whitespace-nowrap rounded px-1 text-left text-[10px] ${selected===c.id?'border border-cyan-200 bg-cyan-300/35 text-cyan-100':'border border-violet-300/30 bg-violet-400/20 text-white/70'}`}>{c.text}</button>; })}
              <div style={{left:`${validDuration ? Math.min(100,time/duration*100) : 0}%`}} className="pointer-events-none absolute -bottom-1 -top-1 z-10 w-px bg-cyan-200"><div className="absolute -left-[3px] -top-1 h-2 w-2 rounded-full bg-cyan-200"/></div>
            </div></div></div>
            <div className="mt-3 flex flex-wrap gap-4 text-xs text-white/50"><span className="flex items-center gap-2"><i className="h-2 w-2 rounded bg-cyan-300"/>Playhead</span><span className="flex items-center gap-2"><i className="h-2 w-2 rounded bg-violet-400"/>Subtitle cues</span><span>{cues.length} cue{cues.length===1?'':'s'}</span></div>
          </div>
        </div>
        <div className="space-y-5">
          <div className={panel}>
            <div className="mb-5 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] p-4">
              <h2 className="text-sm text-cyan-200">Automatic caption draft · optional</h2>
              <p className="mt-2 text-xs leading-5 text-white/60">Whisper tiny runs in your browser. The first run downloads public model/runtime files (about 46 MB in our desktop test), then recognizes speech locally. Use a short clip (max 3 min / 100 MB); desktop browsers recommended. Singing, busy music and accents may reduce accuracy. No media or caption text is sent to the model host.</p>
              <label className="mt-3 block text-xs text-white/55">Spoken language <select aria-label="Spoken language" className={`${field} mt-1`} value={language} disabled={recognizing} onChange={e => setLanguage(e.target.value)}>{['english','german','spanish','french','italian','portuguese','turkish','azerbaijani','russian','arabic','chinese','japanese','korean','ukrainian','dutch','polish'].map(l => <option key={l} value={l}>{l[0].toUpperCase()+l.slice(1)}</option>)}</select></label>
              <div className="mt-3 flex flex-wrap gap-2"><button className={primary} disabled={!source || !validDuration || recognizing} onClick={recognizeSpeech}>{recognizing ? 'Generating…' : 'Generate captions'}</button>{recognizing && <button className={secondary} onClick={() => cancelRecognition()}>Cancel</button>}</div>
              {!source && <p className="mt-2 text-xs text-white/45">Open authorized media to try automatic recognition; the bundled sample is silent.</p>}
              {recognitionProgress && <p role="status" className="mt-3 break-words text-xs leading-5 text-cyan-200">{recognitionProgress}</p>}
              {recognitionError && <p role="alert" className="mt-3 break-words text-xs leading-5 text-rose-200">{recognitionError}</p>}
              <a href="https://huggingface.co/Xenova/whisper-tiny" target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-white/50 underline hover:text-white">Model: Whisper tiny (Apache-2.0)</a>
            </div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg">Caption editor</h2><p className="mt-1 text-xs text-white/50">Set timestamps in seconds, or use the current playhead.</p></div><button className={primary} onClick={addCue} disabled={!validDuration}>+ Add cue</button></div>
            <div className="max-h-[520px] min-w-0 space-y-3 overflow-y-auto pr-1">
              {cues.length === 0 && <div className="rounded-lg border border-dashed border-white/15 px-4 py-10 text-center text-sm text-white/50">No subtitles yet. Add a cue or paste text below.</div>}
              {ordered.map((c, i) => <div key={c.id} className={`min-w-0 rounded-xl border p-3 transition ${selected === c.id ? 'border-cyan-300/40 bg-cyan-300/[0.04]' : 'border-white/10 bg-black/15'}`} onFocus={() => setSelected(c.id)}>
                <div className="mb-2 flex items-center justify-between"><span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-white/50">Cue {String(i+1).padStart(2,'0')}{activeCues.some(a=>a.id===c.id)&&<span className="rounded-full bg-emerald-400/10 px-2 py-1 text-emerald-300">Playing</span>}</span><div className="flex gap-2"><button className="rounded px-2 py-1 text-xs text-cyan-300 hover:bg-cyan-300/10" onClick={() => {setSelected(c.id);seek(c.start);}}>Jump</button><button aria-label={`Delete cue ${i+1}`} className="rounded px-2 py-1 text-xs text-rose-300 hover:bg-rose-300/10" onClick={() => removeCue(c.id)}>Delete</button></div></div>
                <textarea aria-label={`Cue ${i+1} text`} rows={2} className={`${field} resize-y`} value={c.text} onChange={e => changeCue(c.id, {text:e.target.value})} />
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="block min-w-0 text-xs text-white/45">Start (s)<div className="mt-1 flex min-w-0 gap-1"><input aria-label={`Cue ${i+1} start`} className={field} type="number" min="0" step="0.001" value={c.start} onChange={e => changeCue(c.id,{start:Number(e.target.value)})}/><button title="Set start to playhead" aria-label={`Set cue ${i+1} start to playhead`} className={secondary} onClick={() => changeCue(c.id,{start:Math.round(time*1000)/1000})}>↤</button></div></label><label className="block min-w-0 text-xs text-white/45">End (s)<div className="mt-1 flex min-w-0 gap-1"><input aria-label={`Cue ${i+1} end`} className={field} type="number" min="0" step="0.001" value={c.end} onChange={e => changeCue(c.id,{end:Number(e.target.value)})}/><button title="Set end to playhead" aria-label={`Set cue ${i+1} end to playhead`} className={secondary} onClick={() => changeCue(c.id,{end:Math.round(time*1000)/1000})}>↤</button></div></label></div>
              </div>)}
            </div>
            <div className="mt-5 border-t border-white/10 pt-4"><h3 className="text-sm">Paste multiple lines</h3><p className="mt-1 text-xs leading-5 text-white/50">One caption per line. Generate evenly spaced draft timings for the remaining duration, then fine-tune by ear. New cues are added to existing ones.</p><textarea value={draft} aria-label="Paste subtitle lines" onChange={e=>setDraft(e.target.value)} rows={3} className={`${field} mt-3 resize-y`} placeholder="A caption on each line…"/><button className={`${secondary} mt-3`} disabled={!validDuration || !draft.trim()} onClick={distributeLines}>Create timed cues</button></div>
          </div>
          <div className={panel}>
            <h2 className="text-lg">Export</h2><p className="mt-2 text-xs leading-5 text-white/55">SRT is widely supported by editing and video platforms; WebVTT is suited to HTML video captions. Exports contain text and timestamps, not the media file itself.</p>
            {errors.length>0&&<div role="alert" className="mt-3 rounded-lg border border-rose-300/25 bg-rose-400/10 p-3 text-xs text-rose-200">{errors[0]}{errors.length>1&&` (+${errors.length-1} more)`}</div>}
            {overlaps&&<div className="mt-3 rounded-lg border border-amber-300/25 bg-amber-400/10 p-3 text-xs text-amber-200">Some cues overlap. The preview shows them together; some media players may display them differently.</div>}
            {error&&<div role="alert" className="mt-3 rounded-lg border border-rose-300/25 bg-rose-400/10 p-3 text-xs text-rose-200">{error}</div>}
            <div className="mt-4 flex flex-wrap gap-2"><button className={primary} onClick={() => download('srt')} disabled={!cues.length||errors.length>0}>↓ Download SRT</button><button className={secondary} onClick={() => download('vtt')} disabled={!cues.length||errors.length>0}>↓ Download WebVTT</button></div>
            <p role="status" className="mt-3 min-h-5 text-xs text-emerald-200">{status}</p>
          </div>
        </div>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className={panel}><h3 className="mb-2 text-sm text-cyan-200">01 / Local media</h3><p className="text-sm leading-6 text-white/55">Browser-native playback and local Whisper inference keep media on the device, with no paid endpoint or remote file storage.</p></div>
        <div className={panel}><h3 className="mb-2 text-sm text-cyan-200">02 / Timing model</h3><p className="text-sm leading-6 text-white/55">Explicit start and end times drive the live preview, visual timeline and caption export from a single set of cues.</p></div>
        <div className={panel}><h3 className="mb-2 text-sm text-cyan-200">03 / Scope</h3><p className="text-sm leading-6 text-white/55">Speech recognition produces editable draft captions; it is not specialized for sung lyrics. Manual timing and SRT/VTT export work without downloading the model. Vocal isolation and video rendering are not included.</p></div>
      </div>
    </main>
  );
}
