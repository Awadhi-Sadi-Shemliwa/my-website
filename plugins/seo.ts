/**
 * seo.ts — build-time SEO emission for a client-rendered SPA.
 *
 * The app is a single HTML shell with client routing, so without this every
 * route would ship the landing page's <title>, description and OG tags. After
 * the bundle is written we take dist/index.html — which already carries the
 * hashed asset tags — and stamp a route-specific <head> into a copy per route.
 * Same JS, so hydration is unchanged; crawlers and unfurlers get real metadata.
 *
 * robots.txt and sitemap.xml are generated here rather than checked into
 * public/ so the origin stays written down in exactly one place (src/lib/seo).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { ROUTES, headTagsFor, robotsTxt, sitemapXml } from '../src/lib/seo';

/** Everything between these markers in index.html is owned by this plugin. */
const START = '<!-- seo:start -->';
const END = '<!-- seo:end -->';

function withHead(shell: string, path: string): string {
  const from = shell.indexOf(START);
  const to = shell.indexOf(END);
  if (from === -1 || to === -1) {
    throw new Error(`[seo] ${START} / ${END} markers missing from index.html`);
  }
  return (
    shell.slice(0, from + START.length) +
    '\n    ' +
    headTagsFor(path) +
    '\n    ' +
    shell.slice(to)
  );
}

export function seo(): Plugin {
  let outDir = 'dist';

  return {
    name: 'awadhi-seo',
    apply: 'build',

    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },

    closeBundle() {
      const indexPath = join(outDir, 'index.html');
      const shell = readFileSync(indexPath, 'utf8');

      for (const route of ROUTES) {
        const html = withHead(shell, route.path);
        // '/' overwrites the shell itself; '/simulator' -> dist/simulator.html.
        // Deliberately a flat file rather than simulator/index.html: a directory
        // makes Netlify 301 /simulator -> /simulator/, which would send every
        // sitemap URL through a redirect to a page that canonicalises straight
        // back to the slash-less form.
        const target =
          route.path === '/' ? indexPath : join(outDir, `${route.path.slice(1)}.html`);
        writeFileSync(target, html, 'utf8');
      }

      writeFileSync(join(outDir, 'sitemap.xml'), sitemapXml(), 'utf8');
      writeFileSync(join(outDir, 'robots.txt'), robotsTxt(), 'utf8');

      this.info?.(
        `[seo] wrote ${ROUTES.length} route documents, sitemap.xml and robots.txt`
      );
    },
  };
}
