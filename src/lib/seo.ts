/**
 * seo.ts — every piece of route metadata, in one place.
 *
 * Imported from two very different places:
 *   1. the app, via `useRouteSeo()` (src/lib/useSeo.ts), for client-side nav;
 *   2. `vite.config.ts` -> `plugins/seo.ts`, at build time, to stamp real
 *      per-route <head> blocks into dist/.
 *
 * So it must stay free of React and of browser globals, and import nothing but
 * plain data.
 */
import {
  profile,
  projects,
  services,
  // CURRENCY, // used by the hidden prices
  skills,
  capabilities,
  certifications,
  education,
} from '../data/profile';

/** The one place the live origin is spelled out (see profile.contacts.website). */
export const SITE_URL = profile.contacts.website.replace(/\/$/, '');
export const SITE_NAME = 'Awadhi Zone';
export const OG_IMAGE = `${SITE_URL}/og-image.png`;
export const OG_IMAGE_ALT =
  'Awadhi Sadi Shemliwa — MSc Data Science student and associate data scientist, London';
export const LOCALE = 'en_US';

/**
 * Search-engine ownership verification.
 *
 * Google Search Console -> Add property -> HTML tag: paste only the `content`
 * value here (not the whole tag), rebuild and redeploy, then hit Verify.
 * Bing Webmaster Tools works the same way and also covers DuckDuckGo, Yahoo
 * and Ecosia. Leave a value empty and its tag is simply not emitted.
 *
 * These stay in the site permanently — removing one un-verifies the property.
 */
export const GOOGLE_SITE_VERIFICATION = '';
export const BING_SITE_VERIFICATION = '';

export type RouteSeo = {
  path: '/' | '/simulator' | '/game';
  title: string;
  description: string;
  ogType: 'profile' | 'website';
  changefreq: 'weekly' | 'monthly';
  priority: string;
};

export const ROUTES: RouteSeo[] = [
  {
    path: '/',
    title:
      'Awadhi Shemliwa — MSc Data Science Student & Associate Data Scientist (London)',
    description:
      'Awadhi Sadi Shemliwa is an MSc Data Science student at City St George’s, University of London, a DataCamp-certified Associate Data Scientist and full-stack developer, seeking a 2027–28 data science / ML placement. Nine data-science projects across finance, Formula 1, football and aviation, plus PesaLens.',
    ogType: 'profile',
    changefreq: 'weekly',
    priority: '1.0',
  },
  {
    path: '/simulator',
    title: 'Simulator — Fly into the Awadhi Zone | Awadhi Shemliwa',
    description:
      'A cinematic WebGL flight into Dar es Salaam: spin the globe, find the beacon over Tanzania and land in the Awadhi Zone — the interactive portfolio of associate data scientist and full-stack developer Awadhi Shemliwa.',
    ogType: 'website',
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    path: '/game',
    title: 'The Awadhi Zone — Drive-through 3D Portfolio | Awadhi Shemliwa',
    description:
      'Drive through a game-like 3D city built with React Three Fiber and explore the projects, data work, skills and contact details of Awadhi Shemliwa, associate data scientist and full-stack developer from Tanzania, now studying in London.',
    ogType: 'website',
    changefreq: 'monthly',
    priority: '0.7',
  },
];

export function routeFor(path: string): RouteSeo {
  const clean = path.replace(/\/+$/, '') || '/';
  return ROUTES.find((r) => r.path === clean) ?? ROUTES[0];
}

export function canonicalFor(path: string): string {
  const route = routeFor(path);
  return route.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.path}`;
}

/* ===================== JSON-LD ===================== */

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const SCHOOL_ID = `${SITE_URL}/#university`;

const person = () => ({
  '@type': 'Person',
  '@id': PERSON_ID,
  name: profile.name,
  alternateName: profile.fullName,
  url: `${SITE_URL}/`,
  image: OG_IMAGE,
  email: `mailto:${profile.contacts.email}`,
  telephone: profile.contacts.phone,
  jobTitle: ['MSc Data Science Student', 'Associate Data Scientist', 'Full-Stack Developer'],
  description: ROUTES[0].description,
  nationality: { '@type': 'Country', name: profile.location.country },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'London',
    addressCountry: 'GB',
  },
  affiliation: { '@id': SCHOOL_ID },
  // Degrees already finished — the current one is `affiliation` above.
  alumniOf: education.filter((e) => e.school !== profile.studying.school).map((e) => ({
    '@type': 'EducationalOrganization',
    name: e.school,
  })),
  hasCredential: certifications.map((c) => ({
    '@type': 'EducationalOccupationalCredential',
    name: c.title,
    credentialCategory: 'certificate',
    recognizedBy: { '@type': 'Organization', name: c.issuer },
    dateCreated: c.year,
    description: c.detail,
    ...(c.credentialId ? { identifier: c.credentialId } : {}),
    ...(c.file ? { url: `${SITE_URL}${c.file}` } : {}),
  })),
  knowsAbout: Array.from(
    new Set([...capabilities.map((c) => c.label), ...skills.map((s) => s.name)])
  ),
  knowsLanguage: ['en', 'sw'],
  sameAs: [
    profile.contacts.linkedin,
    profile.contacts.x,
    profile.contacts.github,
    profile.contacts.instagram,
    profile.contacts.pesalensInstagram,
  ],
});

/** Where he is studying — its own graph node so `affiliation` resolves. */
const university = () => ({
  '@type': 'CollegeOrUniversity',
  '@id': SCHOOL_ID,
  name: profile.studying.school,
});

const website = () => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  alternateName: `${profile.fullName} — Portfolio`,
  description: ROUTES[0].description,
  inLanguage: 'en',
  publisher: { '@id': PERSON_ID },
  copyrightHolder: { '@id': PERSON_ID },
});

const projectList = () => ({
  '@type': 'ItemList',
  '@id': `${SITE_URL}/#projects`,
  name: 'Projects shipped live',
  numberOfItems: projects.length,
  itemListElement: projects.map((p, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    item: {
      '@type': 'CreativeWork',
      name: p.title,
      url: p.url,
      description: p.blurb,
      image: `${SITE_URL}${p.shot}`,
      dateCreated: p.year,
      keywords: p.tags.join(', '),
      creator: { '@id': PERSON_ID },
    },
  })),
});

const offerCatalog = () => ({
  '@type': 'OfferCatalog',
  '@id': `${SITE_URL}/#services`,
  name: 'Services',
  provider: { '@id': PERSON_ID },
  itemListElement: services.map((s) => ({
    '@type': 'Offer',
    name: s.tier,
    description: s.features.join(' · '),
    // Prices hidden for now — uncomment with the CURRENCY import to restore.
    // ...(s.amount
    //   ? {
    //       priceSpecification: {
    //         '@type': 'PriceSpecification',
    //         price: String(s.amount),
    //         priceCurrency: CURRENCY,
    //         valueAddedTaxIncluded: false,
    //         description: `${s.price} ${s.unit}`,
    //       },
    //     }
    //   : {}),
    itemOffered: { '@type': 'Service', name: s.tier, serviceType: s.tier },
  })),
});

const webApp = (route: RouteSeo) => ({
  '@type': 'WebApplication',
  '@id': `${SITE_URL}${route.path}#app`,
  name: route.title.split(' | ')[0],
  url: `${SITE_URL}${route.path}`,
  description: route.description,
  applicationCategory: 'BrowserApplication',
  operatingSystem: 'Any modern browser with WebGL',
  browserRequirements: 'Requires JavaScript and WebGL',
  author: { '@id': PERSON_ID },
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
});

const breadcrumbs = (route: RouteSeo) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    {
      '@type': 'ListItem',
      position: 2,
      name: route.path === '/simulator' ? 'Simulator' : 'The Awadhi Zone',
      item: `${SITE_URL}${route.path}`,
    },
  ],
});

/** The full @graph for a route — one script tag, cross-linked by @id. */
export function jsonLdFor(path: string) {
  const route = routeFor(path);
  const graph: Record<string, unknown>[] = [person(), university(), website()];

  if (route.path === '/') {
    graph.push(
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: route.title,
        description: route.description,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': PERSON_ID },
        mainEntity: { '@id': PERSON_ID },
        primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE },
      },
      projectList(),
      offerCatalog()
    );
  } else {
    graph.push(
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}${route.path}#webpage`,
        url: `${SITE_URL}${route.path}`,
        name: route.title,
        description: route.description,
        inLanguage: 'en',
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': PERSON_ID },
        primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE },
      },
      webApp(route),
      breadcrumbs(route)
    );
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/* ===================== <head> rendering ===================== */

const esc = (v: string) =>
  v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * The whole managed <head> block for a route, as a string. The build plugin
 * splices this between the SEO markers in index.html.
 */
export function headTagsFor(path: string): string {
  const route = routeFor(path);
  const canonical = canonicalFor(path);
  const ld = JSON.stringify(jsonLdFor(path)).replace(/</g, '\\u003c');

  const verification = [
    GOOGLE_SITE_VERIFICATION
      ? `<meta name="google-site-verification" content="${esc(GOOGLE_SITE_VERIFICATION)}" />`
      : '',
    BING_SITE_VERIFICATION
      ? `<meta name="msvalidate.01" content="${esc(BING_SITE_VERIFICATION)}" />`
      : '',
  ].filter(Boolean);

  return [
    `<title>${esc(route.title)}</title>`,
    ...verification,
    `<meta name="description" content="${esc(route.description)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    `<meta name="author" content="${esc(profile.fullName)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    `<meta property="og:type" content="${route.ogType}" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:locale" content="${LOCALE}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:type" content="image/png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(OG_IMAGE_ALT)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(route.title)}" />`,
    `<meta name="twitter:description" content="${esc(route.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<meta name="twitter:image:alt" content="${esc(OG_IMAGE_ALT)}" />`,
    `<script type="application/ld+json">${ld}</script>`,
  ].join('\n    ');
}

/** robots.txt, generated so the origin is never written down twice. */
export function robotsTxt(): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    '# Texture maps carry no indexable content',
    'Disallow: /textures/',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');
}

/** sitemap.xml over the three real routes plus the CV. */
export function sitemapXml(lastmod = new Date().toISOString().slice(0, 10)): string {
  const url = (loc: string, priority: string, changefreq: string) =>
    `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n` +
    `    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;

  const entries = ROUTES.map((r) =>
    url(r.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${r.path}`, r.priority, r.changefreq)
  );
  entries.push(url(`${SITE_URL}/Awadhi-Shemliwa-CV.pdf`, '0.5', 'monthly'));

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join('\n') +
    '\n</urlset>\n'
  );
}
