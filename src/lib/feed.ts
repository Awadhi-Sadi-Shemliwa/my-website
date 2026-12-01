/**
 * feed.ts — the data-science projects, from the GitHub repos.
 *
 * `src/data/feed.json` is a snapshot written by scripts/sync-feed.mjs (a scheduled
 * GitHub Action keeps it fresh), so the page renders instantly with no network.
 * On top of that, `useFeed` does one cheap, cached check of the repos and adds a
 * lightweight card for any project folder newer than the snapshot — so a project
 * pushed this morning shows up before the next rebuild.
 */
import { useEffect, useState } from 'react';
import snapshot from '../data/feed.json';

export type FeedItem = {
  id: string;
  domain: string;
  repo: string;
  title: string;
  summary: string;
  result: string;
  date: string;
  poster: string | null;
  video: string | null;
  filmPage: string | null;
  walkthrough: string | null;
  notebook: string | null;
  code: string;
  post: string;
  /** true when added at runtime from the live repo, before the snapshot caught up */
  fresh?: boolean;
};

type Feed = { updated: string; domains: string[]; items: FeedItem[] };

const USER = 'Awadhi-Sadi-Shemliwa';
const CACHE_KEY = 'awadhi-feed-live';
const TTL_MS = 6 * 60 * 60 * 1000;

const base = snapshot as Feed;

type Live = { at: number; items: FeedItem[] };

function readCache(): Live | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Live;
    return Date.now() - v.at < TTL_MS ? v : null;
  } catch {
    return null;
  }
}

const strip = (s: string) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Find project folders that the snapshot does not know about yet. */
async function fetchNew(signal: AbortSignal): Promise<FeedItem[]> {
  const known = new Set(base.items.map((i) => i.id));
  const domainFor: Record<string, string> = {
    FINANCE: 'Finance',
    F1: 'Formula 1',
    FOOTBALL: 'Football',
    AIRLINES: 'Aviation',
  };
  const out: FeedItem[] = [];
  for (const [repo, domain] of Object.entries(domainFor)) {
    const r = await fetch(`https://api.github.com/repos/${USER}/${repo}/contents`, {
      signal,
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!r.ok) throw new Error(String(r.status));
    const entries = (await r.json()) as { name: string; type: string }[];
    for (const e of entries) {
      const id = `${repo}/${e.name}`.toLowerCase();
      if (e.type !== 'dir' || e.name.startsWith('.') || known.has(id)) continue;
      const md = await fetch(`https://raw.githubusercontent.com/${USER}/${repo}/HEAD/${encodeURIComponent(e.name)}/README.md`, { signal });
      if (!md.ok) continue;
      const text = await md.text();
      const title = strip(text.match(/^#\s+(.+)$/m)?.[1] ?? e.name).replace(/^[A-Z0-9]+\s*[—:-]\s*/, '');
      const summary = text
        .replace(/^#.*$/gm, '')
        .split(/\n\s*\n/)
        .map(strip)
        .find((p) => p.length > 40 && !p.startsWith('|'));
      out.push({
        id,
        domain,
        repo,
        title,
        summary: (summary ?? '').slice(0, 200),
        result: '',
        date: new Date().toISOString(),
        poster: null,
        video: null,
        filmPage: null,
        walkthrough: null,
        notebook: null,
        code: `https://github.com/${USER}/${repo}/tree/HEAD/${encodeURIComponent(e.name)}`,
        post: '',
        fresh: true,
      });
    }
  }
  return out;
}

export function useFeed(): { items: FeedItem[]; domains: string[]; updated: string } {
  const [extra, setExtra] = useState<FeedItem[]>(() => readCache()?.items ?? []);

  useEffect(() => {
    if (readCache()) return;
    const ctrl = new AbortController();
    // Idle-time: never compete with first paint or input.
    const run = () =>
      fetchNew(ctrl.signal)
        .then((items) => {
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), items } satisfies Live));
          } catch {
            /* private mode */
          }
          setExtra(items);
        })
        .catch(() => {
          /* offline or rate-limited — the snapshot is already on screen */
        });
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
    const t = ric ? ric(run) : window.setTimeout(run, 1500);
    return () => {
      ctrl.abort();
      if (!ric) window.clearTimeout(t);
    };
  }, []);

  return {
    items: [...extra, ...base.items],
    domains: base.domains,
    updated: base.updated,
  };
}
