import { useMemo, useState } from 'react';
import { ArrowUpRight, BarChart3, BookOpen, Code2, Linkedin, Play, Sparkles } from 'lucide-react';
import { useFeed, type FeedItem } from '../../lib/feed';
import { LINKEDIN_PROFILE, linkedinUrlFor } from '../../data/linkedin';
import { VideoModal } from './VideoModal';
import { SiteButton } from './SiteButton';

const ACCENT: Record<string, string> = {
  Finance: '#d9a441',
  'Formula 1': '#e5604f',
  Football: '#4cc86e',
  Aviation: '#5aa9e6',
};
const accentOf = (d: string) => ACCENT[d] ?? '#d9a05b';

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

/* ---------- one project card ---------- */
function ProjectFeedCard({ item, onPlay }: { item: FeedItem; onPlay: (i: FeedItem) => void }) {
  const accent = accentOf(item.domain);
  const canPlay = !!(item.video || item.filmPage);
  const link = 'btn-fx neu-sm inline-flex items-center gap-1.5 rounded-[12px] px-3 py-2 text-xs font-semibold text-foreground';

  return (
    <article className="bento group flex h-full flex-col !p-0">
      {/* poster */}
      <div className="relative aspect-[16/9] overflow-hidden" style={{ background: `linear-gradient(135deg, ${accent}33, ${accent}0d)` }}>
        {item.poster ? (
          <img
            src={item.poster}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center" style={{ color: accent }}>
            <BarChart3 size={44} strokeWidth={1.4} className="opacity-70" />
          </div>
        )}
        <span className="glass absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: accent }} />
          {item.domain}
        </span>
        {item.fresh && (
          <span className="glass absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground">
            <Sparkles size={10} /> New
          </span>
        )}
        {canPlay && (
          <button
            onClick={() => onPlay(item)}
            aria-label={`Play film: ${item.title}`}
            className="btn-fx glass absolute bottom-3 right-3 flex h-12 w-12 items-center justify-center rounded-full text-foreground"
          >
            <Play size={18} className="ml-0.5 fill-current" />
          </button>
        )}
      </div>

      {/* body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{fmt(item.date)}</div>
        <h3 className="font-display text-lg font-semibold leading-snug text-foreground">{item.title}</h3>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{item.summary}</p>

        {item.result && (
          <div className="neu-inset mt-4 rounded-2xl px-3.5 py-3 text-[12.5px] leading-relaxed text-foreground/85">
            <span className="mr-1.5 font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: accent }}>
              Result
            </span>
            {/* the clamp lives on an inner block with no padding, so a clipped fifth line can't peek out below it */}
            <span className="line-clamp-5">{item.result.charAt(0).toUpperCase() + item.result.slice(1)}</span>
          </div>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {canPlay && (
            <button onClick={() => onPlay(item)} className={link}>
              <Play size={12} className="fill-current" /> Watch
            </button>
          )}
          {item.walkthrough && (
            <a href={item.walkthrough} target="_blank" rel="noreferrer" className={link}>
              <Sparkles size={12} /> Walkthrough
            </a>
          )}
          {item.notebook && (
            <a href={item.notebook} target="_blank" rel="noreferrer" className={link}>
              <BookOpen size={12} /> Notebook
            </a>
          )}
          <a href={item.code} target="_blank" rel="noreferrer" className={link}>
            <Code2 size={12} /> Code
          </a>
        </div>
      </div>
    </article>
  );
}

/* ---------- Projects: filterable grid + film modal ---------- */
export function ProjectsFeed() {
  const { items, domains } = useFeed();
  const [domain, setDomain] = useState<string>('All');
  const [playing, setPlaying] = useState<FeedItem | null>(null);

  const shown = useMemo(() => (domain === 'All' ? items : items.filter((i) => i.domain === domain)), [items, domain]);
  const chips = ['All', ...domains];

  return (
    <>
      <div className="mb-8 flex flex-wrap gap-2.5" role="group" aria-label="Filter projects by domain">
        {chips.map((c) => {
          const n = c === 'All' ? items.length : items.filter((i) => i.domain === c).length;
          return (
            <button
              key={c}
              aria-pressed={domain === c}
              onClick={() => setDomain(c)}
              className="btn-fx neu-sm rounded-full px-4 py-2 text-[13px] font-semibold text-foreground"
            >
              {c} <span className="ml-1 font-mono text-[11px] text-muted-foreground">{n}</span>
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <div className="neu-inset rounded-3xl p-10 text-center text-sm text-muted-foreground">
          Nothing in this category yet. New projects appear here automatically as they reach GitHub.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((it) => (
            <ProjectFeedCard key={it.id} item={it} onPlay={setPlaying} />
          ))}
        </div>
      )}

      {playing && <VideoModal item={playing} onClose={() => setPlaying(null)} />}
    </>
  );
}

/* ---------- LinkedIn: latest write-ups ---------- */
export function LinkedInFeed() {
  const { items } = useFeed();
  const posts = items.filter((i) => i.post).slice(0, 4);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-2">
        {posts.map((p) => (
          <a
            key={p.id}
            href={linkedinUrlFor(p.id)}
            target="_blank"
            rel="noreferrer"
            className="bento btn-fx group flex h-full flex-col !rounded-3xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="chip">{p.domain}</span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">{fmt(p.date)}</span>
            </div>
            <p className="line-clamp-6 flex-1 text-[13.5px] leading-relaxed text-foreground/85">{p.post}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
              <Linkedin size={13} /> Read on LinkedIn <ArrowUpRight size={13} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </a>
        ))}
      </div>

      <div className="glass flex flex-col justify-between gap-5 rounded-3xl p-6">
        <div>
          <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl neu-sm text-accent">
            <Linkedin size={20} />
          </div>
          <h3 className="font-display text-xl font-semibold text-foreground">I post every project there first.</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Each analysis goes out as a short film and a plain-English write-up. They land here automatically
            when they reach GitHub — no copy-pasting.
          </p>
        </div>
        <SiteButton href={LINKEDIN_PROFILE} external variant="primary">
          <Linkedin size={16} /> Follow on LinkedIn
        </SiteButton>
      </div>
    </div>
  );
}
