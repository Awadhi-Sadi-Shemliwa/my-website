#!/usr/bin/env node
/**
 * sync-feed.mjs — builds src/data/feed.json from the data-science repos.
 *
 * Every project folder in the repos listed below becomes a card on the site:
 * title and headline result from its README, thumbnail from video/poster.jpg
 * (or the first figure), the film from video/*.mp4 or *_hq.mp4, the interactive
 * walkthrough and notebook, and the LinkedIn write-up from LinkedIn_post.md.
 *
 * Add a new project folder to any repo (or a new repo to REPOS) and it appears
 * on the site the next time this runs — daily via .github/workflows/sync-feed.yml,
 * or by hand:  node scripts/sync-feed.mjs
 *
 * No dependencies. Uses GITHUB_TOKEN (or `gh auth token`) when available to
 * dodge the unauthenticated rate limit; works without it too.
 */
import { execSync } from 'node:child_process';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const USER = 'Awadhi-Sadi-Shemliwa';
/** repo -> the label shown on the filter chips */
const REPOS = {
  FINANCE: 'Finance',
  F1: 'Formula 1',
  FOOTBALL: 'Football',
  AIRLINES: 'Aviation',
};

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'feed.json');

function token() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execSync('gh auth token', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
}
const TOKEN = token();
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'portfolio-feed-sync',
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function api(path) {
  const r = await fetch(`https://api.github.com/${path}`, { headers });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`GitHub ${r.status} for ${path}`);
  return r.json();
}
async function raw(repo, branch, path) {
  const r = await fetch(
    `https://raw.githubusercontent.com/${USER}/${repo}/${branch}/${path.split('/').map(encodeURIComponent).join('/')}`,
  );
  return r.ok ? r.text() : '';
}

const stripMd = (s) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');

/** Whole sentences only, up to ~n chars, so a card never ends mid-thought. */
function clipSentences(s, n) {
  // split after . ! ? only when a new sentence starts (space + capital), so "0.78" and "11th." stay whole
  const parts = s.split(/(?<=[.!?])\s+(?=[A-Z])/).map((p, i, a) => (i < a.length - 1 ? p + ' ' : p));
  let out = '';
  for (const part of parts) {
    if ((out + part).length > n && out) break;
    out += part;
  }
  return clip(out.trim(), n + 60);
}

/** First real paragraph under an optional heading matcher. */
function paragraphs(md) {
  return md
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function pickResult(md) {
  const paras = paragraphs(md);
  // "**Result:** ..." line, as most of the project READMEs open with
  const bold = paras.find((p) => /^\*\*Result[^*]*\*\*/i.test(p));
  if (bold) return clipSentences(stripMd(bold).replace(/^Result:?\s*/i, ''), 200);
  // "## Headline result" section (the older projects)
  const idx = md.search(/^#{2,3}\s*headline result/im);
  if (idx >= 0) {
    const after = md.slice(idx).split('\n').slice(1).join('\n');
    const first = paragraphs(after)[0];
    if (first) return clipSentences(stripMd(first), 190);
  }
  return '';
}

function pickSummary(md) {
  const paras = paragraphs(md.replace(/^# .*$/m, ''));
  const p = paras.find(
    (x) =>
      !x.startsWith('#') &&
      !x.startsWith('!') &&
      !x.startsWith('|') &&
      !x.startsWith('-') &&
      !/^\*\*Result/i.test(x) &&
      !/^🎬/.test(x) &&
      stripMd(x).length > 40,
  );
  return p ? clip(stripMd(p), 200) : '';
}

function pickTitle(md, folder) {
  const h1 = md.match(/^#\s+(.+)$/m)?.[1];
  if (!h1) return folder.replace(/-/g, ' ');
  // "FINANCE — Credit Default Analysis" -> "Credit Default Analysis"
  return stripMd(h1).replace(/^[A-Z0-9]+\s*[—:-]\s*/, '');
}

/** Pull the project's LinkedIn write-up, if it ships one. Placeholders are ignored. */
function pickPost(md) {
  const text = md
    .replace(/^#.*$/gm, '')
    .replace(/\[link to [^\]]*\]/gi, '')
    .trim();
  const first = paragraphs(text).find((p) => stripMd(p).length > 60);
  return first ? clip(stripMd(first), 320) : '';
}

const items = [];

for (const [repo, domain] of Object.entries(REPOS)) {
  const meta = await api(`repos/${USER}/${repo}`);
  if (!meta) {
    console.warn(`skip ${repo}: not found`);
    continue;
  }
  const branch = meta.default_branch;
  const pages = (await api(`repos/${USER}/${repo}/pages`))?.html_url?.replace(/\/$/, '');
  const pagesBase = pages ?? `https://${USER.toLowerCase()}.github.io/${repo}`;
  const root = (await api(`repos/${USER}/${repo}/contents`)) ?? [];
  // The repo README's table is the curated title + one-line summary per project:
  // | [Title](folder/) | What it covers |
  const table = {};
  for (const m of (await raw(repo, branch, 'README.md')).matchAll(/\|\s*\[([^\]]+)\]\(([^)]+?)\/?\)\s*\|\s*([^|\n]+)\|/g)) {
    table[decodeURIComponent(m[2]).replace(/\/$/, '')] = { title: m[1].trim(), covers: stripMd(m[3]) };
  }

  for (const dir of root.filter((e) => e.type === 'dir' && !e.name.startsWith('.'))) {
    const folder = dir.name;
    const files = (await api(`repos/${USER}/${repo}/contents/${encodeURIComponent(folder)}`)) ?? [];
    const names = files.map((f) => f.name);
    const readme = await raw(repo, branch, `${folder}/README.md`);
    if (!readme) continue;

    const sub = async (d) =>
      files.some((f) => f.type === 'dir' && f.name === d)
        ? ((await api(`repos/${USER}/${repo}/contents/${folder}/${d}`)) ?? []).map((f) => f.name)
        : [];
    const videoDir = await sub('video');
    const figures = (await sub('figures')).filter((n) => /\.(png|jpe?g|webp)$/i.test(n)).sort();

    const base = `${pagesBase}/${encodeURI(folder)}`;
    const mp4 = videoDir.find((n) => /\.mp4$/i.test(n))
      ? `${base}/video/${videoDir.find((n) => /\.mp4$/i.test(n))}`
      : names.find((n) => /\.mp4$/i.test(n))
        ? `${base}/${names.find((n) => /\.mp4$/i.test(n))}`
        : null;
    const poster = videoDir.includes('poster.jpg')
      ? `${base}/video/poster.jpg`
      : figures[0]
        ? `${base}/figures/${figures[0]}`
        : null;
    const walk = names.find((n) => /(animation|walkthrough)\.html$/i.test(n));
    const filmPage = names.find((n) => /_hq\.html$/i.test(n));
    const notebook = names.find((n) => /\.ipynb$/i.test(n));
    const postMd = names.includes('LinkedIn_post.md') ? await raw(repo, branch, `${folder}/LinkedIn_post.md`) : '';

    const commit = await api(`repos/${USER}/${repo}/commits?path=${encodeURIComponent(folder)}&per_page=1`);
    const date = commit?.[0]?.commit?.committer?.date ?? meta.pushed_at;

    items.push({
      id: `${repo}/${folder}`.toLowerCase(),
      domain,
      repo,
      title: table[folder]?.title ?? pickTitle(readme, folder),
      summary: table[folder]?.covers ?? pickSummary(readme),
      result: (() => {
        const r = pickResult(readme);
        return r.startsWith('|') ? '' : r;
      })(),
      date,
      poster,
      video: mp4,
      filmPage: filmPage ? `${base}/${filmPage}` : null,
      walkthrough: walk ? `${base}/${walk}` : null,
      notebook: notebook ? `https://github.com/${USER}/${repo}/blob/${branch}/${encodeURI(folder)}/${notebook}` : null,
      code: `https://github.com/${USER}/${repo}/tree/${branch}/${encodeURI(folder)}`,
      post: pickPost(postMd),
    });
    console.log(`+ ${repo}/${folder}`);
  }
}

items.sort((a, b) => b.date.localeCompare(a.date));

// Keep the old snapshot if the API gave us nothing (rate-limited, offline)
if (items.length === 0 && existsSync(OUT)) {
  console.warn('No items fetched; keeping existing feed.json');
  process.exit(0);
}
const body = JSON.stringify({ updated: new Date().toISOString().slice(0, 10), domains: Object.values(REPOS), items }, null, 2) + '\n';
// Avoid churn: only rewrite when something other than the date changed
const prev = existsSync(OUT) ? readFileSync(OUT, 'utf8') : '';
const strip = (s) => s.replace(/"updated": "[^"]*"/, '');
if (strip(prev) === strip(body)) {
  console.log('Feed unchanged.');
} else {
  writeFileSync(OUT, body);
  console.log(`Wrote ${items.length} projects to src/data/feed.json`);
}
