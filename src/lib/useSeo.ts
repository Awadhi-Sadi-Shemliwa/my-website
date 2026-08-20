/**
 * useSeo.ts — keeps the <head> honest during client-side navigation.
 *
 * The build stamps correct static tags into each route's HTML (plugins/seo.ts),
 * which is what crawlers and link unfurlers read. This hook covers the other
 * half: once React Router takes over, the tags from the *entry* route would
 * otherwise stay frozen for the rest of the visit.
 */
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { canonicalFor, routeFor, OG_IMAGE, OG_IMAGE_ALT, SITE_NAME } from './seo';

type MetaKey = { name: string } | { property: string };

/** Find-or-create a <meta>, so we never duplicate what the build already wrote. */
function upsertMeta(key: MetaKey, content: string) {
  const attr = 'name' in key ? 'name' : 'property';
  const value = 'name' in key ? key.name : key.property;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${value}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, value);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

export function useRouteSeo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const route = routeFor(pathname);
    // Canonical is always the clean path, so the ?to= / ?scene= / ?zone= deep
    // links collapse onto one indexable URL each instead of splitting signal.
    const canonical = canonicalFor(pathname);

    document.title = route.title;
    upsertCanonical(canonical);
    upsertMeta({ name: 'description' }, route.description);
    upsertMeta({ property: 'og:type' }, route.ogType);
    upsertMeta({ property: 'og:site_name' }, SITE_NAME);
    upsertMeta({ property: 'og:url' }, canonical);
    upsertMeta({ property: 'og:title' }, route.title);
    upsertMeta({ property: 'og:description' }, route.description);
    upsertMeta({ property: 'og:image' }, OG_IMAGE);
    upsertMeta({ property: 'og:image:alt' }, OG_IMAGE_ALT);
    upsertMeta({ name: 'twitter:card' }, 'summary_large_image');
    upsertMeta({ name: 'twitter:title' }, route.title);
    upsertMeta({ name: 'twitter:description' }, route.description);
    upsertMeta({ name: 'twitter:image' }, OG_IMAGE);
  }, [pathname]);
}
