import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Instagram, MonitorPlay, X } from 'lucide-react';
import type { Project } from '../../data/profile';
import { sfx } from '../../lib/sound';

/** Screenshots are captured at 1440px wide; the live iframe renders at the same
 *  width and is scaled down to whatever the card actually is. */
const PREVIEW_WIDTH = 1440;
const PREVIEW_HEIGHT = 900;

/**
 * A project card.
 *
 * The preview is the captured `.webp` by default. Only projects that actually
 * permit framing get a "Live preview" button — most of these sites send
 * `X-Frame-Options: DENY`, and an iframe that can never load is worse than an
 * honest screenshot, so the rest link straight out instead.
 */
export function ProjectCard({ project: p }: { project: Project }) {
  const [live, setLive] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.33);

  // Keep the embedded page at desktop width and shrink it to fit the card.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setScale(entry.contentRect.width / PREVIEW_WIDTH),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-gradient-to-b from-muted/70 to-muted/20 transition duration-300 hover:-translate-y-1.5"
      style={{ borderColor: `${p.accent}33` }}
    >
      {/* preview */}
      <div ref={frameRef} className="relative aspect-[16/10] overflow-hidden bg-card/70 sm:aspect-[16/7]">
        {live ? (
          <>
            <iframe
              src={p.url}
              title={`${p.title} — live preview`}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-popups"
              onLoad={() => setLoaded(true)}
              className="absolute left-0 top-0 origin-top-left border-0"
              style={{
                width: `${PREVIEW_WIDTH}px`,
                height: `${PREVIEW_HEIGHT}px`,
                transform: `scale(${scale})`,
              }}
            />
            {!loaded && (
              // The real site can take a few seconds — say so rather than
              // showing an empty card and looking broken.
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-card/90 text-[11px] text-muted-foreground">
                <span
                  className="h-3 w-3 animate-spin rounded-full border-2 border-border"
                  style={{ borderTopColor: p.accent }}
                />
                Loading the live site…
              </div>
            )}
          </>
        ) : (
          <a href={p.url} target="_blank" rel="noreferrer" onMouseEnter={() => sfx.hover()}>
            <img
              src={p.shot}
              alt={`${p.title} homepage`}
              loading="lazy"
              decoding="async"
              width={1440}
              height={630}
              className="h-full w-full object-cover object-top transition duration-[1.4s] ease-out group-hover:scale-[1.07]"
            />
          </a>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-90" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-80" style={{ background: p.accent }} />

        <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-card/80 px-2.5 py-1 text-[10px] font-medium text-foreground/90 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.accent }} /> Live
        </span>

        <div className="absolute right-3 top-3 flex items-center gap-2">
          {p.embeddable && (
            <button
              onClick={() => {
                sfx.click();
                setLoaded(false);
                setLive((v) => !v);
              }}
              onMouseEnter={() => sfx.hover()}
              className="flex items-center gap-1.5 rounded-full border bg-card/80 px-2.5 py-1.5 text-[10px] font-medium text-foreground/90 backdrop-blur transition hover:bg-card/90"
              style={{ borderColor: `${p.accent}66` }}
              aria-label={live ? 'Show screenshot' : 'Load live preview'}
            >
              {live ? <X size={12} /> : <MonitorPlay size={12} />}
              {live ? 'Close' : 'Live preview'}
            </button>
          )}
          <a
            href={p.url}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => sfx.hover()}
            className="flex h-8 w-8 items-center justify-center rounded-full border bg-card/70 backdrop-blur transition hover:rotate-45"
            style={{ borderColor: `${p.accent}66`, color: p.accent }}
            aria-label={`Open ${p.title}`}
          >
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>

      {/* content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 flex min-w-0 items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
          <span className="truncate" style={{ color: p.accent }}>{p.category}</span>
          <span className="shrink-0">{p.year}</span>
        </div>

        <a href={p.url} target="_blank" rel="noreferrer" className="font-display text-lg font-semibold text-foreground hover:underline xl:text-xl">
          {p.title}
        </a>
        <p className="mt-2 line-clamp-4 text-[13px] leading-relaxed text-muted-foreground">{p.blurb}</p>

        {/* pinned to the bottom so every card in a row lines its tags up, rather
            than each leaving a different-sized hole underneath */}
        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {p.tags.map((t) => (
            <span key={t} className="rounded-full px-2.5 py-1 text-[10px]" style={{ background: `${p.accent}1f`, color: p.accent }}>
              {t}
            </span>
          ))}
        </div>

        {p.instagram && (
          <a
            href={p.instagram}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => sfx.hover()}
            className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium transition hover:bg-muted/70"
            style={{ borderColor: `${p.accent}55`, color: p.accent }}
          >
            <Instagram size={13} /> Follow @pesalens
          </a>
        )}
      </div>
    </div>
  );
}
