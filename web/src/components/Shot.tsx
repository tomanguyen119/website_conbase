import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { isMobileShot, shotSize, shotSrc, shotSrcSet, type ShotId } from '../content/shots';
import { useLocale } from '../i18n/context';

/** A real ConBase screenshot inside a neutral browser (or phone) frame. */
export function ShotFrame({ id, priority = false, sizes = '(min-width: 1240px) 1100px, 100vw', onOpen, caption = false, className = '' }: {
  id: ShotId; priority?: boolean; sizes?: string; onOpen?: () => void; caption?: boolean; className?: string;
}) {
  const { c } = useLocale();
  const t = c.shots[id];
  const { width, height } = shotSize(id);
  const img = (
    <img src={shotSrc(id)} srcSet={shotSrcSet(id)} sizes={sizes} width={width} height={height} alt={t.alt}
      loading={priority ? 'eager' : 'lazy'} decoding="async" {...(priority ? { fetchpriority: 'high' } : {})} className="block h-auto w-full" />
  );
  const mobile = isMobileShot(id);
  const frame = mobile ? (
    <div className="mx-auto w-full max-w-[300px] rounded-[2.2rem] border-[10px] border-navy bg-navy shadow-shot">
      <div className="overflow-hidden rounded-[1.5rem]">{img}</div>
    </div>
  ) : (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-shot">
      <div className="flex h-7 items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-3" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" /><span className="h-2.5 w-2.5 rounded-full bg-slate-300" /><span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
      </div>
      {img}
    </div>
  );
  return (
    <figure className={className}>
      {onOpen ? (
        <button type="button" onClick={onOpen} className="group relative block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded-xl" aria-label={`${c.ui.gallery.open}: ${t.alt}`}>
          {frame}
          <span className="pointer-events-none absolute right-3 top-10 inline-flex items-center gap-1 rounded-md bg-navy/80 px-2 py-1 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />{c.ui.gallery.open}
          </span>
        </button>
      ) : frame}
      {caption && <figcaption className="mt-3 text-sm leading-relaxed text-ink-muted">{t.caption}</figcaption>}
    </figure>
  );
}

/** Full-screen viewer with keyboard navigation; focus is trapped and restored. */
export function Lightbox({ ids, index, onClose, onIndex }: { ids: ShotId[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const { c } = useLocale();
  const ref = useRef<HTMLDivElement>(null);
  const id = ids[index];
  const go = useCallback((d: number) => onIndex((index + d + ids.length) % ids.length), [index, ids.length, onIndex]);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('button');
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus(); };
  }, [go, onClose]);
  const { width, height } = shotSize(id);
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={c.ui.gallery.viewer} className="fixed inset-0 z-[100] flex flex-col bg-navy/95 p-3 outline-none sm:p-6" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex items-center justify-between gap-4 text-white">
        <p className="text-sm text-white/80" aria-live="polite">{index + 1} {c.ui.gallery.of} {ids.length} — {c.shots[id].caption}</p>
        <button type="button" onClick={onClose} className="rounded-lg p-2 hover:bg-white/10" aria-label={c.ui.gallery.close}><X className="h-6 w-6" aria-hidden="true" /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-3" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
        <img src={shotSrc(id)} width={width} height={height} alt={c.shots[id].alt} className="max-h-full w-auto max-w-full rounded-lg object-contain shadow-2xl" />
        {ids.length > 1 && <>
          <button type="button" onClick={() => go(-1)} className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:left-2" aria-label={c.ui.gallery.prev}><ChevronLeft className="h-7 w-7" aria-hidden="true" /></button>
          <button type="button" onClick={() => go(1)} className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-2" aria-label={c.ui.gallery.next}><ChevronRight className="h-7 w-7" aria-hidden="true" /></button>
        </>}
      </div>
    </div>
  );
}

export function useLightbox(ids: ShotId[]) {
  const [open, setOpen] = useState<number | null>(null);
  const node = open === null ? null : <Lightbox ids={ids} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />;
  return { openAt: (i: number) => setOpen(i), node };
}

/** Grid of screenshots with captions; click opens the lightbox. */
export function Gallery({ ids }: { ids: ShotId[] }) {
  const { openAt, node } = useLightbox(ids);
  return (
    <>
      <div className="grid gap-8 md:grid-cols-2">
        {ids.map((id, i) => <ShotFrame key={id} id={id} caption onOpen={() => openAt(i)} sizes="(min-width: 768px) 560px, 100vw" />)}
      </div>
      {node}
    </>
  );
}
