/**
 * github.ts — the Repositories stat, read from GitHub instead of hardcoded.
 *
 * `profile.stats.repos` stays as the honest fallback so the tile always has a
 * number to render (and to animate from) before the network answers.
 */
import { useEffect, useState } from 'react';
import { profile } from '../data/profile';

const GH_USER = 'Awadhi-Sadi-Shemliwa';
const CACHE_KEY = 'awadhi-gh-repos';
/** Unauthenticated GitHub allows 60 requests/hour/IP — one call a day is plenty. */
const TTL_MS = 12 * 60 * 60 * 1000;

type Cached = { count: number; at: number };

function readCache(): number | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { count, at } = JSON.parse(raw) as Cached;
    if (typeof count !== 'number' || Date.now() - at > TTL_MS) return null;
    return count;
  } catch {
    return null;
  }
}

function writeCache(count: number) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ count, at: Date.now() } satisfies Cached));
  } catch {
    /* private mode / quota — the fallback still renders */
  }
}

/**
 * Live public-repository count for the profile owner. Returns the fallback
 * immediately, then the real number once GitHub replies. Every failure is
 * swallowed: a rate limit or an offline visitor just keeps the fallback.
 */
export function useRepoCount(): number {
  const [count, setCount] = useState<number>(() => readCache() ?? profile.stats.repos);

  useEffect(() => {
    if (readCache() !== null) return;

    const ctrl = new AbortController();
    fetch(`https://api.github.com/users/${GH_USER}`, {
      signal: ctrl.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: { public_repos?: number }) => {
        if (typeof data.public_repos !== 'number') return;
        writeCache(data.public_repos);
        setCount(data.public_repos);
      })
      .catch(() => {
        /* keep the fallback */
      });

    return () => ctrl.abort();
  }, []);

  return count;
}
