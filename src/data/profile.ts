/**
 * profile.ts — Single source of truth for everything shown in the experience.
 */

export const profile = {
  name: 'Awadhi Shemliwa',
  fullName: 'Awadhi Sadi Shemliwa',
  role: 'MSc Data Science Student · Associate Data Scientist · Full-Stack Developer',
  /** One line under the name. */
  tagline: 'I clean real-world data, model it honestly, and build the product on top.',
  /** The ask — shown as a status chip in the hero. */
  seeking: 'Seeking a 2027–28 Data Science / ML placement',
  /** Where he is today (the CV and LinkedIn say London). `location` below stays
      Dar es Salaam on purpose — it is the beacon the simulator's globe lands on. */
  base: 'London, United Kingdom',
  location: {
    city: 'Dar es Salaam',
    region: 'Coastal Tanzania',
    country: 'Tanzania',
    // Dar es Salaam coordinates (used to place the glowing marker on the globe)
    lat: -6.7924,
    lng: 39.2083,
    airport: 'Julius Nyerere International Airport (DAR)',
  },
  /** Where Awadhi works today. */
  current: {
    company: 'SubCode Software',
    team: 'Binary Labs',
    title: 'Frontend Developer',
    focus: 'Part-time, remote — React and TypeScript front-ends on Python services.',
  },
  /** The degree he is studying for. */
  studying: {
    degree: 'MSc Data Science with Placement',
    school: "City St George's, University of London",
    period: 'Sep 2026 — Oct 2028 (expected)',
  },
  contacts: {
    email: 'awadhishemliwa@gmail.com',
    phone: '+44 7508 722571',
    /**
     * The site's own origin — NOT a contact link to display (linking the site
     * to itself is pointless, which is why it is no longer in the contact
     * lists). Keep it: src/lib/seo.ts derives SITE_URL from it, and every
     * canonical, og:url, sitemap entry, robots.txt Sitemap line and JSON-LD
     * @id is built on that, as is the CV header. Change the domain here and
     * all of them follow.
     */
    website: 'https://awadhishemliwa.abrdns.com',
    github: 'https://github.com/Awadhi-Sadi-Shemliwa',
    linkedin: 'https://www.linkedin.com/in/awadhi-shemliwa/',
    x: 'https://x.com/awadhi_sadi12',
    instagram: 'https://www.instagram.com/its_awadhi123/',
    /** PesaLens' own channel — the product Awadhi builds and runs. */
    pesalensInstagram: 'https://www.instagram.com/pesalens/',
  },
  // Headline dashboard stats
  stats: {
    projects: 8,
    /** Data-science projects (kept in step with src/data/feed.json by the UI). */
    dsProjects: 9,
    repos: 19,
    certifications: 1,
    yearsExperience: 3,
    clients: 5,
    commits: '1.2k',
  },
} as const;

/* ===== What Awadhi actually builds =====
   Deliberately scoped — each line says what it is and where it stops. */
export type Capability = {
  id: string;
  label: string;
  icon: string;
  blurb: string;
  stack: string[];
};

export const capabilities: Capability[] = [
  {
    id: 'websites',
    label: 'Static Websites',
    icon: 'Globe',
    blurb:
      'Marketing sites, landing pages and brochure sites — fast, responsive, animated and built to convert.',
    stack: ['HTML5', 'CSS3', 'React', 'Tailwind'],
  },
  {
    id: 'webapps',
    label: 'Web Apps',
    icon: 'LayoutDashboard',
    blurb:
      'Dynamic products with real backends: auth, dashboards, CRUD, payments and APIs that hold up in production.',
    stack: ['React', 'Django', 'FastAPI', 'PostgreSQL'],
  },
  {
    id: 'mobile',
    label: 'Mobile Applications',
    icon: 'Smartphone',
    blurb:
      'Cross-platform apps in React Native or Flutter, with the Python API behind them built and deployed by the same hands.',
    stack: ['React Native', 'Flutter', 'Django REST', 'FastAPI'],
  },
  {
    id: 'data',
    label: 'Data Cleaning & Analysis',
    icon: 'Table2',
    blurb:
      'Messy exports turned into trustworthy datasets — deduplication, type coercion, missing values, then EDA and clear visualisation.',
    stack: ['pandas', 'NumPy', 'SQL', 'matplotlib', 'seaborn'],
  },
  {
    id: 'ml',
    label: 'Model Training',
    icon: 'Brain',
    blurb:
      'Train/test splits, baseline models and honest evaluation. Small-scale for now — classic ML, not deep learning research.',
    stack: ['scikit-learn', 'pandas', 'Jupyter'],
  },
  {
    id: 'ai',
    label: 'AI Integration',
    icon: 'Sparkles',
    blurb:
      'LLMs wired into real products — retrieval, structured extraction and assistants that sit inside the app rather than beside it.',
    stack: ['LLM APIs', 'Python', 'FastAPI'],
  },
];

/* ===== The four lenses of data analysis =====
   Shown in the "snapshot" section on the landing page. The predictive card
   carries the PesaLens note because that is the lens the product actually runs
   on — live market data against the surplus in a statement. */
export type AnalysisLens = {
  id: string;
  label: string;
  /** The one question this lens answers. */
  question: string;
  emoji: string;
  points: string[];
  /** Optional real-world tie-in (currently PesaLens, on the predictive card). */
  note?: string;
};

export const analysisLenses: AnalysisLens[] = [
  {
    id: 'descriptive',
    label: 'Descriptive',
    question: 'What happened?',
    emoji: '\u{1F4CA}',
    points: [
      'Total sales were $50,000 last month.',
      '500 customers purchased products.',
      'Sales decreased by 10% against the previous month.',
    ],
  },
  {
    id: 'diagnostic',
    label: 'Diagnostic',
    question: 'Why did it happen?',
    emoji: '\u{1F50D}',
    points: [
      'Sales fell because fewer customers purchased.',
      'Loan defaults rose among low-income, high-DTI customers.',
      'Website traffic dropped on poor internet performance.',
    ],
  },
  {
    id: 'predictive',
    label: 'Predictive',
    question: 'What may happen?',
    emoji: '\u{1F52E}',
    points: [
      'Sales may increase by 15% next month.',
      'A customer may default on a loan.',
      'Demand for a product may rise next month.',
    ],
    note:
      'The lens PesaLens runs on — it matches live DSE and other stock data against the surplus in your bank statement, then projects what that holding is worth in a year.',
  },
  {
    id: 'prescriptive',
    label: 'Prescriptive',
    question: 'What should we do?',
    emoji: '\u{1F3AF}',
    points: [
      'Offer a 10% discount to lift sales.',
      'Reduce loan approval for high default risk.',
      'Increase stock — demand is expected to rise.',
    ],
  },
];

/* ===== Where he's worked ===== */
export type Role = {
  company: string;
  title: string;
  period: string;
  detail: string;
  current?: boolean;
};

export const experience: Role[] = [
  {
    company: 'SubCode Software (Binary Labs)',
    title: 'Frontend Developer',
    period: 'May 2026 — present',
    detail:
      'Part-time, remote. Building product interfaces in Binary Labs, SubCode’s engineering arm: React and TypeScript front-ends on top of Python services, with a growing role in the data work behind them.',
    current: true,
  },
  {
    company: 'PesaLens',
    title: 'Founder · Data & Full-Stack',
    period: '2025 — present',
    detail:
      'Built a parsing pipeline for statements from five Tanzanian providers (CRDB, NMB, NBC, M-Pesa, Airtel), designed the cleaning and categorisation layer, and shipped the full product: pipeline, analysis layer, API and interface.',
  },
  {
    company: 'Freelance · Dar es Salaam',
    title: 'Data Scientist & Full-Stack Developer',
    period: '2023 — present',
    detail:
      'Websites and internal systems for Tanzanian companies and communities: SHEHITA, SHEDA GS, Python Tanzania, PyCon Tanzania, PyData Tanzania and Django Girls TZ.',
  },
  {
    company: 'Actuarial & Risk Consulting',
    title: 'Data Analysis Support',
    period: 'Oct 2024 — Oct 2025',
    detail:
      'Processed and cleaned insurance datasets for actuarial and business risk assessments, and produced analytical reports that fed into risk evaluation decisions.',
  },
  {
    company: 'Softnet Tanzania',
    title: 'Software Developer',
    period: '2023 — 2024',
    detail:
      'Built data-driven React front-end components integrated with APIs, and supported debugging and performance work.',
  },
];

export type Skill = {
  name: string;
  level: number;
  group: 'Frontend' | 'Backend' | 'Data' | 'Design' | 'Tools';
};

export const skills: Skill[] = [
  { name: 'React + Vite', level: 92, group: 'Frontend' },
  { name: 'JavaScript / TS', level: 88, group: 'Frontend' },
  { name: 'HTML5 & CSS3', level: 95, group: 'Frontend' },
  { name: 'Tailwind CSS', level: 90, group: 'Frontend' },
  { name: 'Framer Motion / GSAP', level: 80, group: 'Frontend' },
  { name: 'Python', level: 86, group: 'Backend' },
  { name: 'Django', level: 82, group: 'Backend' },
  { name: 'FastAPI', level: 78, group: 'Backend' },
  { name: 'REST API design', level: 80, group: 'Backend' },
  { name: 'SQL / PostgreSQL', level: 72, group: 'Backend' },
  { name: 'pandas & NumPy', level: 82, group: 'Data' },
  { name: 'Data cleaning', level: 85, group: 'Data' },
  { name: 'Visualization', level: 78, group: 'Data' },
  { name: 'scikit-learn (train/test)', level: 65, group: 'Data' },
  { name: 'AI / LLM integration', level: 75, group: 'Data' },
  { name: 'Figma / UI', level: 78, group: 'Design' },
  { name: 'Git & GitHub', level: 85, group: 'Tools' },
];

export type Project = {
  id: string;
  title: string;
  blurb: string;
  url: string;
  tags: string[];
  accent: string;
  year: string;
  /** Real captured screenshot living in /public/projects */
  shot: string;
  /** Optional one-word category shown above the title */
  category?: string;
  /**
   * Whether the live site can be shown in an iframe. Most of these send
   * `X-Frame-Options: DENY`, so only the two that don't get a live preview —
   * the rest fall back to the screenshot plus an "Open site" link.
   */
  embeddable: boolean;
  /** Optional extra channel for the project (currently PesaLens' Instagram). */
  instagram?: string;
  /**
   * One line for the CV. The `blurb` above is written in the third person for
   * the site; a CV needs first-person-implicit phrasing, so it gets its own.
   * Consumed by scripts/cv/make-cv.py.
   */
  cvLine?: string;
};

export const projects: Project[] = [
  {
    id: 'pesalens',
    cvLine:
      'Built a financial-intelligence platform end to end — ingests raw CRDB, NMB, NBC, M-Pesa and Airtel statements, cleans and categorises every transaction, forecasts against live market data, and explains the result in plain language. Pipeline, analysis layer, API and interface.',
    title: 'PesaLens',
    blurb:
      'The clearest example of what Awadhi does: a financial-intelligence platform that ingests raw CRDB, NMB, NBC, M-Pesa and Airtel statements, cleans and categorises every transaction, then explains the result in plain language. Data pipeline, analysis layer, API and interface — all his.',
    url: 'https://pesalens.com',
    tags: ['React', 'Python', 'Data Pipeline', 'Fintech', 'AI'],
    accent: '#1eb53a',
    year: '2025',
    shot: '/projects/pesalens.webp',
    category: 'Flagship · Data × Full-Stack',
    embeddable: false,
    instagram: 'https://www.instagram.com/pesalens/',
  },
  {
    id: 'shehita',
    cvLine:
      'Designed and deployed a corporate site for a scheme-administration and compliance firm — responsive, conversion-focused, built to the client brief.',
    title: 'SHEHITA (T) Ltd',
    blurb:
      'Corporate site for a Tanzanian scheme-administration and compliance firm — responsive, conversion-focused and tailored to the client brief.',
    url: 'https://shehita.co.tz',
    tags: ['Corporate', 'Responsive', 'Brand'],
    accent: '#00a3dd',
    year: '2024',
    shot: '/projects/shehita.webp',
    category: 'Corporate Site',
    embeddable: true,
  },
  {
    id: 'shehita-system',
    cvLine:
      'Built the internal management system behind SHEHITA operations — authentication, records and day-to-day workflows.',
    title: 'SHEHITA System',
    blurb:
      'The internal management system running SHEHITA operations behind the scenes — authentication, records and day-to-day workflows. Login-gated, so the preview shows the front door.',
    url: 'https://system.shehita.co.tz',
    tags: ['Web App', 'Auth', 'CRUD'],
    accent: '#46e6ff',
    year: '2024',
    shot: '/projects/shehita-system.webp',
    category: 'Web Application',
    embeddable: false,
  },
  {
    id: 'shedags',
    cvLine:
      'Built a company site for a treated-utility-pole supplier working to TANESCO and REA standards, with traffic analytics.',
    title: 'SHEDA GS',
    blurb:
      'Company site for SHEDA General Supplies — treated utility poles built to TANESCO and REA standards, presented with a modern layout and traffic analytics.',
    url: 'https://shedags.co.tz',
    tags: ['Corporate', 'Analytics'],
    accent: '#fcd116',
    year: '2024',
    shot: '/projects/shedags.webp',
    category: 'Corporate Site',
    embeddable: true,
  },
  {
    id: 'pythontz',
    cvLine:
      'Built the home of the national Python community — the organisation that brought DjangoCon Africa to the continent twice.',
    title: 'Python Tanzania',
    blurb:
      'The home of the national Python community — the org that brought DjangoCon Africa to the continent twice, with its events, chapters and history in one place.',
    url: 'https://python.tz',
    tags: ['Django', 'Community', 'Events'],
    accent: '#1eb53a',
    year: '2025',
    shot: '/projects/pythontz.webp',
    category: 'Community',
    embeddable: false,
  },
  {
    id: 'pycontz',
    cvLine:
      'Built the conference site for the national Python gathering — schedule, speakers and ticketing.',
    title: 'PyCon Tanzania',
    blurb:
      'Conference site for the national Python gathering — schedule, speakers and ticketing for the sixth edition in Dar es Salaam.',
    url: 'https://pycon.tz',
    tags: ['Django', 'Conference', 'Ticketing'],
    accent: '#00a3dd',
    year: '2025',
    shot: '/projects/pycontz.webp',
    category: 'Conference',
    embeddable: false,
  },
  {
    id: 'pydatatz',
    cvLine:
      'Built the site for the Tanzanian data-science community — tutorials, talks and sprints across data, ML and the Python ecosystem.',
    title: 'PyData Tanzania',
    blurb:
      'The data-science track finding its own home — tutorials, talks and sprints across data, ML and the wider Python ecosystem. The project closest to where Awadhi is heading.',
    url: 'https://pydata.tz',
    tags: ['Django', 'Data Science', 'Community'],
    accent: '#f0762b',
    year: '2026',
    shot: '/projects/pydatatz.webp',
    category: 'Data Community',
    embeddable: false,
  },
  {
    id: 'djangogirls',
    cvLine:
      'Built the site for the free workshops that take women from zero to a deployed Django app.',
    title: 'Django Girls TZ',
    blurb:
      'A bright, welcoming site for the free workshops that take women from zero to a deployed Django app, with a mentor beside them the whole way.',
    url: 'https://djangogirls.tz',
    tags: ['Django', 'Community', 'Education'],
    accent: '#ff7a45',
    year: '2025',
    shot: '/projects/djangogirls.webp',
    category: 'Community',
    embeddable: false,
  },
];

/* ===== Tech stack (rendered as a premium logo grid) =====
   `icon` is a simple-icons slug served from cdn.simpleicons.org. */
export type Tech = { name: string; icon: string; color: string };
export type TechGroup = { label: string; items: Tech[] };

export const techStack: TechGroup[] = [
  {
    label: 'Frontend',
    items: [
      { name: 'React', icon: 'react', color: '61DAFB' },
      { name: 'TypeScript', icon: 'typescript', color: '3178C6' },
      { name: 'JavaScript', icon: 'javascript', color: 'F7DF1E' },
      { name: 'HTML5', icon: 'html5', color: 'E34F26' },
      { name: 'CSS3', icon: 'css', color: '663399' },
      { name: 'Tailwind CSS', icon: 'tailwindcss', color: '06B6D4' },
    ],
  },
  {
    label: 'Python & Backend',
    items: [
      { name: 'Python', icon: 'python', color: '3776AB' },
      { name: 'Django', icon: 'django', color: '092E20' },
      { name: 'FastAPI', icon: 'fastapi', color: '009688' },
      { name: 'PostgreSQL', icon: 'postgresql', color: '4169E1' },
      { name: 'Node.js', icon: 'nodedotjs', color: '5FA04E' },
    ],
  },
  {
    label: 'Data & AI',
    items: [
      { name: 'pandas', icon: 'pandas', color: '150458' },
      { name: 'NumPy', icon: 'numpy', color: '013243' },
      { name: 'scikit-learn', icon: 'scikitlearn', color: 'F7931E' },
      { name: 'Jupyter', icon: 'jupyter', color: 'F37626' },
      { name: 'Plotly', icon: 'plotly', color: '3F4F75' },
      { name: 'Claude', icon: 'anthropic', color: 'D97757' },
    ],
  },
  {
    label: 'Mobile & Tools',
    items: [
      { name: 'React Native', icon: 'react', color: '61DAFB' },
      { name: 'Flutter', icon: 'flutter', color: '02569B' },
      { name: 'Vite', icon: 'vite', color: '646CFF' },
      { name: 'Git', icon: 'git', color: 'F05032' },
      { name: 'GitHub', icon: 'github', color: 'FFFFFF' },
      { name: 'Figma', icon: 'figma', color: 'F24E1E' },
    ],
  },
];

/* ===== Clients & communities I've built for ===== */
export type Client = {
  name: string;
  kind: string;
  url: string;
  /** Two-letter monogram fallback shown in a flag-tinted tile */
  monogram: string;
  accent: string;
};

export const clients: Client[] = [
  { name: 'SHEHITA (T) Ltd', kind: 'Corporate services', url: 'https://shehita.co.tz', monogram: 'SH', accent: '#00a3dd' },
  { name: 'SHEDA GS', kind: 'General supply', url: 'https://shedags.co.tz', monogram: 'SG', accent: '#fcd116' },
  { name: 'PesaLens', kind: 'Fintech · Data', url: 'https://pesalens.com', monogram: 'PL', accent: '#1eb53a' },
  { name: 'Python Tanzania', kind: 'Tech community', url: 'https://python.tz', monogram: 'Py', accent: '#1eb53a' },
  { name: 'PyCon Tanzania', kind: 'Conference', url: 'https://pycon.tz', monogram: 'PC', accent: '#00a3dd' },
  { name: 'PyData Tanzania', kind: 'Data community', url: 'https://pydata.tz', monogram: 'PD', accent: '#f0762b' },
  { name: 'Django Girls TZ', kind: 'Non-profit', url: 'https://djangogirls.tz', monogram: 'DG', accent: '#ff7a45' },
];

export type Achievement = { title: string; detail: string; year: string };

export const achievements: Achievement[] = [
  { title: 'Started the MSc in Data Science', detail: "City St George's, University of London — placement-year route, finance and investment focus.", year: '2026' },
  { title: 'Published 9 data-science projects', detail: 'Finance, Formula 1, football and aviation: notebooks, interactive walkthroughs and films on GitHub.', year: '2026' },
  { title: 'Certified Associate Data Scientist', detail: 'DataCamp certification — Python, data manipulation, exploratory analysis, statistics and machine learning.', year: '2025' },
  { title: 'Shipped PesaLens', detail: 'A full data pipeline and product — statements in, financial clarity out.', year: '2025' },
  { title: 'Shipped 8 live sites', detail: 'Real clients and national tech communities across Tanzania.', year: '2025' },
  { title: 'BSc Computer Science, UDSM', detail: 'Cumulative GPA 3.4.', year: '2025' },
];

export const education = [
  {
    school: "City St George's, University of London",
    degree: 'MSc Data Science with Placement',
    period: 'Sep 2026 — Oct 2028 (expected)',
    note: 'Two-year programme including a placement year · final project in finance and investment',
  },
  {
    school: 'University of Dar es Salaam',
    degree: 'BSc Computer Science',
    period: '2022 — 2025',
    note: 'Cumulative GPA 3.4 · 3.1 → 3.5 → 3.5 by year',
  },
  {
    school: 'Shamsiye Sec. & High School',
    degree: 'A-Level — PCM (Physics, Chemistry, Math)',
    period: '2020 — 2022',
    note: 'Division I · 1.7 points',
  },
];

export type Certification = {
  title: string;
  issuer: string;
  year: string;
  detail: string;
  featured?: boolean;
  /** Awarded date, as printed on the certificate. */
  awarded?: string;
  /** The issuer's verification code, printed on the certificate. */
  credentialId?: string;
  /** Public copy of the certificate itself, served from /public. */
  file?: string;
};

export const certifications: Certification[] = [
  {
    title: 'Associate Data Scientist',
    issuer: 'DataCamp',
    year: '2025',
    detail:
      'Python, data manipulation and joining, exploratory analysis, statistics, and supervised and unsupervised machine learning.',
    featured: true,
    awarded: 'November 10, 2025',
    credentialId: 'DSA0010536311655',
    file: '/Awadhi-Shemliwa-Associate-Data-Scientist-DataCamp.pdf',
  },
];

export type Passion = {
  id: string;
  label: string;
  emoji: string;
  blurb: string;
  link?: { label: string; url: string };
};

export const passions: Passion[] = [
  {
    id: 'finance',
    label: 'Finance & investment',
    emoji: '📈',
    blurb: 'The main interest, and the focus of my MSc final project. PesaLens is where it started; the CAPE and credit-default projects are where it goes next.',
  },
  {
    id: 'f1',
    label: 'Formula 1',
    emoji: '🏎️',
    blurb: 'Sim racing on F1 25 and F1 26 (Zandvoort in 1:13 on a controller), and three F1 data projects.',
  },
  {
    id: 'football',
    label: 'Football',
    emoji: '⚽',
    blurb: 'Ranked Elite in EA FC from FC 24 to FC 26, and the subject of two data projects.',
  },
  {
    id: 'aviation',
    label: 'Aviation',
    emoji: '✈️',
    blurb: 'Once wanted to be a pilot. Now looking at the data decisions behind the next decade of aviation.',
  },
];

/** The blurbs the game's zones (Design Studio, Gaming, Football, The Feed) read by id.
    Kept separate from `passions` above, which is the short list the main page shows —
    the game looks these up by id, so every id it asks for must exist here. */
export const zonePassions: Passion[] = [
  {
    id: 'pesalens',
    label: 'PesaLens',
    emoji: '📊',
    blurb:
      'Where the two halves meet. I clean and model the transaction data, then build the product that shows people what it means.',
    link: { label: '@pesalens on Instagram', url: 'https://www.instagram.com/pesalens/' },
  },
  {
    id: 'instagram',
    label: 'Instagram',
    emoji: '📸',
    blurb: 'The personal feed: life, football, and what I am building this week.',
    link: { label: '@its_awadhi123', url: 'https://www.instagram.com/its_awadhi123/' },
  },
  {
    id: 'football',
    label: 'Football / FC',
    emoji: '⚽',
    blurb: 'Die-hard football fan, ranked Elite in EA FC from FC 24 to FC 26. The beautiful game shapes how I think about teamwork, tempo and the long game.',
  },
  {
    id: 'gaming',
    label: 'EA FC & F1 sim racing',
    emoji: '🎮',
    blurb: 'Sim racing on F1 25 and F1 26 (Zandvoort in 1:13 on a controller) and Elite in EA FC. Reflexes, strategy and a lot of late nights.',
  },
  {
    id: 'design',
    label: 'Design',
    emoji: '🎨',
    blurb: 'Passionate about UI/UX, motion and brand. I sweat the pixels so the product feels alive.',
  },
];

/** Skills as the CV groups them — what the About section shows. */
export const skillGroups: { label: string; items: string[] }[] = [
  { label: 'Data & ML', items: ['Python', 'pandas', 'NumPy', 'scikit-learn', 'SQL', 'Jupyter', 'matplotlib / seaborn', 'Plotly', 'Power BI'] },
  { label: 'Backend', items: ['Django', 'Django REST Framework', 'FastAPI', 'Node.js / Express', 'PostgreSQL', 'Supabase', 'REST API design'] },
  { label: 'Frontend', items: ['React', 'TypeScript', 'JavaScript', 'HTML5 / CSS3', 'Tailwind CSS', 'Vite', 'Framer Motion / GSAP'] },
  { label: 'AI & Tools', items: ['AI-assisted development (Claude Code)', 'React Native', 'Flutter', 'Git & GitHub', 'Netlify / Railway', 'Figma', 'Linux'] },
];

/** ISO 4217 code for every price below — Tanzanian Shilling. */
export const CURRENCY = 'TZS';
/** How that currency is written on the page. */
export const CURRENCY_LABEL = 'Tsh';

/** One rung of a pricing ladder. Three of these make a card; the middle is the one we sell. */
export type ServicePlan = { label: string; price: string };

export type Service = {
  tier: string;
  /** Headline price — always the middle plan, the one we actually want booked. */
  price: string;
  /** Machine-readable middle price for JSON-LD. Omitted when the tier is quote-only. */
  amount?: number;
  unit: string;
  /** Exactly three rungs when present; index 1 is the highlighted middle. */
  plans?: ServicePlan[];
  features: string[];
  featured?: boolean;
};

export const services: Service[] = [
  {
    tier: 'Landing Page',
    price: 'Tsh 100K',
    amount: 100000,
    unit: 'standard build',
    plans: [
      { label: 'Starter', price: '95K' },
      { label: 'Standard', price: '100K' },
      { label: 'Pro', price: '150K' },
    ],
    features: ['Single-page responsive site', 'Animations & polish', 'Contact form', '1 week delivery'],
  },
  {
    tier: 'Web App',
    price: 'Tsh 400K',
    amount: 400000,
    unit: 'standard build',
    plans: [
      { label: 'Starter', price: '380K' },
      { label: 'Standard', price: '400K' },
      { label: 'Pro', price: '600K' },
    ],
    features: ['React front-end', 'Django or FastAPI backend', 'Auth, dashboards & APIs', 'Deployment included'],
    featured: true,
  },
  {
    tier: 'Data & Analytics',
    price: 'Tsh 250K',
    amount: 250000,
    unit: 'standard scope',
    plans: [
      { label: 'Starter', price: '235K' },
      { label: 'Standard', price: '250K' },
      { label: 'Pro', price: '375K' },
    ],
    features: ['Data cleaning & wrangling', 'Exploratory analysis', 'Charts & dashboards', 'Baseline model + evaluation'],
  },
  {
    tier: 'Mobile App',
    price: 'Custom',
    unit: 'quote',
    features: ['React Native or Flutter', 'Python API behind it', 'Store-ready builds', 'Ongoing support'],
  },
];

/** The caption under a price — priced tiers name the currency, quote-only ones don't. */
export const serviceUnit = (s: Service) =>
  s.amount ? `${CURRENCY_LABEL} · ${s.unit}` : s.unit;
