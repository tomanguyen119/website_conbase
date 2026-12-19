import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { track } from '../lib/analytics';

/** The ConBase brand film (public/media). Nothing downloads until the visitor presses play; never autoplays with sound. */
export function BrandVideo({ title, playLabel, duration }: { title: string; playLabel: string; duration: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const start = () => {
    setStarted(true);
    track('play_video', { video_title: title });
    void ref.current?.play().catch(() => {});
  };
  return (
    <div className="relative overflow-hidden rounded-2xl bg-navy shadow-2xl ring-1 ring-white/10" data-testid="brand-video">
      <video ref={ref} className="block aspect-video w-full" poster="/media/conbase-tvc-poster.webp" preload="none" playsInline
        controls={started} aria-label={title} width={1280} height={720}>
        <source src="/media/conbase-tvc.mp4" type="video/mp4" />
      </video>
      {!started && (
        <button type="button" onClick={start}
          className="group absolute inset-0 flex items-center justify-center bg-navy/20 transition hover:bg-navy/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-accent">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-white shadow-xl transition group-hover:scale-105 sm:h-24 sm:w-24">
            <Play className="ml-1 h-9 w-9 fill-current sm:h-11 sm:w-11" aria-hidden="true" />
          </span>
          <span className="absolute bottom-4 left-4 rounded-full bg-navy/80 px-3 py-1 text-sm font-semibold text-white">{playLabel} · {duration}<span className="sr-only"> – {title}</span></span>
        </button>
      )}
    </div>
  );
}
