import { useEffect, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { FeedItem } from '../../lib/feed';

/**
 * Click-to-play film. Nothing downloads until it opens (the card shows only a
 * poster), then the file streams from the repo's GitHub Pages.
 * Esc or backdrop closes it; focus moves in on open and back to the trigger on close.
 */
export function VideoModal({ item, onClose }: { item: FeedItem; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      // keep Tab inside the dialog
      if (e.key === 'Tab') {
        const nodes = document.querySelectorAll<HTMLElement>('[data-modal] button, [data-modal] a, [data-modal] video');
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus();
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} — film`}
      data-modal
    >
      <button
        aria-label="Close film"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/60 backdrop-blur-sm"
        tabIndex={-1}
      />
      <div className="glass-strong relative w-full max-w-4xl overflow-hidden rounded-3xl p-3 shadow-2xl sm:p-4">
        <div className="mb-3 flex items-center justify-between gap-3 px-1">
          <h3 className="truncate font-display text-base font-semibold text-foreground sm:text-lg">{item.title}</h3>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close"
            className="btn-fx neu-sm flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-foreground"
          >
            <X size={16} />
          </button>
        </div>
        <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
          {item.video ? (
            <video
              src={item.video}
              poster={item.poster ?? undefined}
              controls
              autoPlay
              playsInline
              preload="auto"
              className="h-full w-full"
            />
          ) : item.filmPage ? (
            <iframe src={item.filmPage} title={item.title} className="h-full w-full border-0" allow="autoplay; fullscreen" />
          ) : null}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 px-1 text-xs text-muted-foreground">
          <span className="line-clamp-1 flex-1">{item.summary}</span>
          {item.filmPage && (
            <a href={item.filmPage} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
              Open full page <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
