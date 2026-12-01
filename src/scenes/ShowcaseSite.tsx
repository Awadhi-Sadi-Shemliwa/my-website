import { useEffect, useRef, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import {
  ArrowUp,
  ArrowUpRight,
  BadgeCheck,
  Briefcase,
  // Check, // used by the hidden pricing section
  Download,
  Gamepad2,
  GraduationCap,
  Github,
  Globe2,
  Home,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  Phone,
  // Star, // used by the hidden pricing section
  FolderGit2,
  Newspaper,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  profile,
  projects,
  experience,
  education,
  certifications,
  // services, // used by the hidden pricing section
  // serviceUnit,
  passions,
  skillGroups,
} from '../data/profile';
import { ProjectCard } from '../components/ui/project-card';
// import { PriceLadder, PriceSolo } from '@/components/ui/price-ladder'; // hidden pricing section
import ThemeToggle from '../components/ui/ThemeToggle';
import MobileNav from '../components/ui/MobileNav';
import { XIcon } from '../components/ui/XIcon';
import { Avatar } from '../components/site/Avatar';
import { SiteButton } from '../components/site/SiteButton';
import { ProjectsFeed, LinkedInFeed } from '../components/site/FeedSection';
import { useFeed } from '../lib/feed';
import { sfx } from '../lib/sound';

/* ---------- helpers ---------- */

/** Short, early reveal: content is already in the DOM and visible to crawlers;
    this only softens its arrival, and never makes anyone wait on input. */
function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 0.3, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Section({
  id,
  kicker,
  title,
  lead,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  lead?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="relative px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-6xl 2xl:max-w-7xl">
        <Reveal className="mb-9 max-w-2xl">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.3em] text-accent">{kicker}</div>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">{title}</h2>
          {lead && <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{lead}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

/** Desktop nav: five visible destinations (per navigation.md), never hidden. */
const NAV = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'experience', label: 'Experience' },
  { id: 'websites', label: 'Websites' },
];
/** Secondary destinations — these live behind the mobile "More" drawer. */
const MORE = [
  { id: 'about', label: 'About' },
  { id: 'websites', label: 'Websites' },
  // { id: 'hire', label: 'Work with me' }, // plans & pricing hidden for now
  { id: 'contact', label: 'Contact' },
];
/** Mobile bottom tab bar: four primary tabs + More. */
const TABS = [
  { id: 'top', label: 'Home', icon: Home },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'linkedin', label: 'LinkedIn', icon: Newspaper },
  { id: 'experience', label: 'Journey', icon: Briefcase },
];

const CV = '/Awadhi-Shemliwa-CV.pdf';

export default function ShowcaseSite() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('top');
  const { items } = useFeed();

  const { scrollYProgress } = useScroll({ container: scrollRef });

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => setShowTop(el.scrollTop > 600);
    el.addEventListener('scroll', onScroll, { passive: true });

    // which section is in view -> highlights the nav / tab
    const ids = ['about', 'projects', 'linkedin', 'experience', 'websites', 'hire', 'contact'];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { root: el, rootMargin: '-35% 0px -55% 0px' },
    );
    ids.forEach((id) => {
      const s = document.getElementById(id);
      if (s) io.observe(s);
    });

    const to = new URLSearchParams(window.location.search).get('to');
    if (to) {
      const target = document.getElementById(to);
      if (target) requestAnimationFrame(() => el.scrollTo({ top: target.offsetTop - 80 }));
    }
    return () => {
      el.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, []);

  const scrollTo = (id: string) => {
    const root = scrollRef.current;
    if (!root) return;
    if (id === 'top') return root.scrollTo({ top: 0, behavior: 'smooth' });
    const el = document.getElementById(id);
    if (el) root.scrollTo({ top: el.offsetTop - 72, behavior: 'smooth' });
  };
  const goSimulator = () => {
    sfx.click();
    navigate('/simulator');
  };
  const enterGame = () => {
    sfx.click();
    navigate('/game');
  };

  const stats = [
    { n: items.length, l: 'Data-science projects' },
    { n: 4, l: 'Domains: finance, F1, football, aviation' },
    { n: profile.stats.projects, l: 'Live sites shipped' },
    { n: `${profile.stats.yearsExperience}y`, l: 'Building for real clients' },
  ];

  return (
    <div className="absolute inset-0 bg-background">
      {/* scroll progress — a plain transform, no spring to compute */}
      <motion.div
        className="fixed left-0 top-0 z-[80] h-0.5 origin-left bg-accent"
        style={{ scaleX: scrollYProgress, width: '100%' }}
      />

      {/* ===== top nav (glass: it floats over content) ===== */}
      <div className="fixed inset-x-0 top-0 z-[70] flex items-center justify-between gap-2 px-3 py-2.5 sm:px-8 sm:py-3">
        <button
          onClick={() => scrollTo('top')}
          aria-label="Back to top"
          className="btn-fx glass flex shrink-0 items-center rounded-full px-3 py-1.5 sm:px-4"
        >
          <img src="/logo-mark.webp" alt={profile.fullName} className="logo-mark h-8 w-auto sm:h-9" />
        </button>

        <nav aria-label="Primary" className="glass hidden items-center gap-1 rounded-full px-2 py-1.5 md:flex">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => scrollTo(n.id)}
              aria-current={active === n.id ? 'true' : undefined}
              className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${
                active === n.id ? 'neu-inset text-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={goSimulator}
            title="Simulator — an example of my ability to vibecode"
            className="btn-fx glass hidden items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-semibold text-foreground xl:flex"
          >
            <Globe2 size={13} /> Simulator
          </button>
          <button
            onClick={enterGame}
            className="btn-fx glass hidden items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-semibold text-foreground xl:flex"
          >
            <Gamepad2 size={13} /> Game
          </button>
          <ThemeToggle />
          <SiteButton href={CV} external variant="primary" className="hidden !rounded-full !px-4 !py-2 sm:inline-flex">
            <Download size={14} /> CV
          </SiteButton>
        </div>
      </div>

      <MobileNav
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        items={MORE}
        onNavigate={scrollTo}
        onSimulator={goSimulator}
        onGame={enterGame}
      />

      {/* ===== mobile bottom tab bar: always visible, in thumb reach ===== */}
      <nav
        aria-label="Primary"
        className="glass fixed inset-x-3 bottom-3 z-[75] flex items-center justify-between rounded-[22px] px-2 py-1.5 md:hidden"
        style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}
      >
        {TABS.map((t) => {
          const on = (t.id === 'top' && active === 'top') || active === t.id;
          return (
            <button
              key={t.id}
              onClick={() => scrollTo(t.id)}
              aria-current={on ? 'true' : undefined}
              className={`flex min-w-[3.6rem] flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5 text-[10px] font-semibold transition-colors ${
                on ? 'neu-inset text-foreground' : 'text-muted-foreground'
              }`}
            >
              <t.icon size={18} />
              {t.label}
            </button>
          );
        })}
        <button
          onClick={() => {
            sfx.click();
            setMenuOpen(true);
          }}
          aria-label="More"
          className="flex min-w-[3.6rem] flex-col items-center gap-0.5 rounded-2xl px-2 py-1.5 text-[10px] font-semibold text-muted-foreground"
        >
          <Menu size={18} />
          More
        </button>
      </nav>

      {/* ===== scroll container ===== */}
      <div ref={scrollRef} className="scroll-thin absolute inset-0 z-10 overflow-y-auto pb-20 md:pb-0">
        {/* ===== HERO ===== */}
        <header className="relative overflow-hidden px-4 pb-10 pt-28 sm:px-6 sm:pt-32 lg:pb-16">
          <div className="aurora pointer-events-none absolute inset-0" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.25fr_1fr] 2xl:max-w-7xl">
            <div>
              <div className="glass mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-foreground">
                <span className="h-2 w-2 animate-pulse rounded-full bg-tz-green" /> {profile.seeking}
              </div>

              <h1 className="font-display text-[3.1rem] font-bold leading-[0.95] tracking-tight text-foreground sm:text-7xl xl:text-[5.5rem]">
                Awadhi
                <br />
                <span style={{ color: 'var(--name-green)' }}>Shemliwa</span>
              </h1>

              <p className="mt-4 font-display text-lg font-medium text-accent sm:text-xl">
                MSc Data Science · Associate Data Scientist · Full-Stack Developer
              </p>
              <p className="mt-4 max-w-xl text-[15.5px] leading-relaxed text-muted-foreground sm:text-lg">
                {profile.tagline} Nine published projects across finance, Formula 1, football and aviation,
                plus a financial-data product I built end to end.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <SiteButton variant="primary" onClick={() => scrollTo('projects')} className="!px-7">
                  See the projects <ArrowUpRight size={16} />
                </SiteButton>
                <SiteButton href={CV} external variant="neu">
                  <Download size={16} /> Download CV
                </SiteButton>
                <SiteButton href={profile.contacts.linkedin} external variant="neu">
                  <Linkedin size={16} /> LinkedIn
                </SiteButton>
              </div>

              <div className="mt-6 flex items-center gap-3">
                {[
                  { icon: Github, href: profile.contacts.github, label: 'GitHub' },
                  { icon: Linkedin, href: profile.contacts.linkedin, label: 'LinkedIn' },
                  { icon: XIcon, href: profile.contacts.x, label: 'X' },
                  { icon: Instagram, href: profile.contacts.instagram, label: 'Instagram' },
                  { icon: Mail, href: `mailto:${profile.contacts.email}`, label: 'Email' },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target={s.href.startsWith('mailto') ? undefined : '_blank'}
                    rel="noreferrer"
                    aria-label={s.label}
                    className="btn-fx neu-sm flex h-11 w-11 items-center justify-center rounded-full text-foreground"
                  >
                    <s.icon size={18} />
                  </a>
                ))}
                <span className="ml-1 hidden items-center gap-1.5 text-sm text-muted-foreground sm:flex">
                  <MapPin size={14} className="text-accent" /> {profile.base}
                </span>
              </div>
            </div>

            {/* portrait: neumorphic ring + glass chips floating over it */}
            <div className="relative mx-auto flex h-[19rem] w-[19rem] items-center justify-center sm:h-[24rem] sm:w-[24rem]">
              <div className="neu absolute inset-0 rounded-full" />
              <div className="neu-inset absolute inset-5 rounded-full" />
              <Avatar size={270} className="max-sm:!h-[220px] max-sm:!w-[220px]" />
              {[
                { t: 'Finance', cls: 'left-0 top-8' },
                { t: 'Formula 1', cls: 'right-0 top-16' },
                { t: 'Football', cls: 'bottom-14 left-0' },
                { t: 'Aviation', cls: 'bottom-6 right-4' },
              ].map((c) => (
                <span
                  key={c.t}
                  className={`glass absolute ${c.cls} rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-foreground`}
                >
                  {c.t}
                </span>
              ))}
            </div>
          </div>

          {/* proof strip */}
          <div className="relative mx-auto mt-12 grid max-w-6xl grid-cols-2 gap-4 lg:grid-cols-4 2xl:max-w-7xl">
            {stats.map((s) => (
              <div key={s.l} className="neu rounded-3xl p-5">
                <div className="font-display text-3xl font-bold text-foreground sm:text-4xl">{s.n}</div>
                <div className="mt-1 text-[12.5px] leading-snug text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </div>
        </header>

        {/* ===== ABOUT ===== */}
        <Section id="about" kicker="About" title="Data first, product always.">
          <div className="grid gap-5 lg:grid-cols-5">
            <Reveal className="lg:col-span-3">
              <div className="bento h-full">
                <p className="text-[15.5px] leading-relaxed text-foreground/85">
                  I’m an MSc Data Science student at City St George’s, University of London, looking for a data
                  science or machine learning placement. I’m a DataCamp-certified Associate Data Scientist and a
                  full-stack developer who has spent three years shipping data products and web platforms for real
                  clients in Tanzania.
                </p>
                <p className="mt-4 text-[15.5px] leading-relaxed text-foreground/85">
                  I clean and model real-world data with statistics, supervised and unsupervised machine learning,
                  and visualisation people can act on, then build the products that sit on top of it. My main
                  interest is finance and investment; I’m equally keen on aviation, football and Formula 1.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {passions.map((p) => (
                    <div key={p.id} className="neu-inset rounded-2xl p-3 text-center" title={p.blurb}>
                      <div className="text-2xl" aria-hidden>{p.emoji}</div>
                      <div className="mt-1 text-[12px] font-semibold text-foreground">{p.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.05} className="lg:col-span-2">
              <div className="bento h-full">
                <div className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  <GraduationCap size={14} className="text-accent" /> Now studying
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground">{profile.studying.degree}</h3>
                <p className="text-sm text-muted-foreground">{profile.studying.school}</p>
                <p className="mt-1 text-[12px] text-accent">{profile.studying.period}</p>

                <div className="my-5 h-px bg-border" />

                {certifications.map((c) => (
                  <a
                    key={c.title}
                    href={c.file}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-fx neu-sm flex items-center gap-3 rounded-2xl p-3"
                  >
                    <BadgeCheck size={20} className="shrink-0 text-tz-green" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-foreground">{c.title}</div>
                      <div className="text-[11px] text-muted-foreground">
                        {c.issuer} · {c.awarded ?? c.year}
                      </div>
                    </div>
                    <ArrowUpRight size={14} className="ml-auto shrink-0 text-muted-foreground" />
                  </a>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.05} className="mt-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {skillGroups.map((g) => (
                <div key={g.label} className="bento">
                  <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-accent">{g.label}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.items.map((i) => (
                      <span key={i} className="neu-sm rounded-full px-2.5 py-1 text-[11.5px] font-medium text-foreground/85">
                        {i}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </Section>

        {/* ===== PROJECTS (auto-synced from GitHub) ===== */}
        <Section
          id="projects"
          kicker="Data science projects"
          title="Real data, honest results."
          lead="Each one starts from a business question, tests a hypothesis, and ends with a film, an interactive walkthrough and the full notebook. New ones appear here automatically."
        >
          <ProjectsFeed />
        </Section>

        {/* ===== LINKEDIN ===== */}
        <Section
          id="linkedin"
          kicker="On LinkedIn"
          title="The write-ups, in plain English."
          lead="How I explain each project to people who don’t read notebooks."
        >
          <LinkedInFeed />
        </Section>

        {/* ===== EXPERIENCE ===== */}
        <Section id="experience" kicker="Experience & education" title="Where I’ve built things.">
          <div className="grid gap-5 lg:grid-cols-5">
            <div className="relative lg:col-span-3">
              <div className="absolute bottom-3 left-[19px] top-3 w-px bg-border" aria-hidden />
              <ol className="space-y-4">
                {experience.map((r, i) => (
                  <li key={r.company} className="relative pl-12">
                    <span
                      className={`absolute left-0 top-4 flex h-10 w-10 items-center justify-center rounded-full ${r.current ? 'neu-inset text-tz-green' : 'neu-sm text-accent'}`}
                    >
                      <Briefcase size={16} />
                    </span>
                    <Reveal delay={Math.min(i, 3) * 0.04}>
                      <div className="bento">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <h3 className="font-display text-lg font-semibold text-foreground">{r.title}</h3>
                          <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">{r.period}</span>
                        </div>
                        <p className="text-sm text-accent">{r.company}</p>
                        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{r.detail}</p>
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>

            <Reveal delay={0.05} className="lg:col-span-2">
              <div className="bento">
                <div className="mb-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  <GraduationCap size={14} className="text-accent" /> Education
                </div>
                <div className="space-y-3">
                  {education.map((e) => (
                    <div key={e.degree} className="neu-inset rounded-2xl p-4">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-sm font-semibold text-foreground">{e.degree}</h4>
                        <span className="shrink-0 font-mono text-[10px] text-muted-foreground">{e.period}</span>
                      </div>
                      <div className="text-[12.5px] text-muted-foreground">{e.school}</div>
                      <div className="mt-1 text-[12px] text-accent">{e.note}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </Section>

        {/* ===== WEBSITES (the 8 live sites) ===== */}
        <Section
          id="websites"
          kicker="Websites & products"
          title="Shipped for real clients."
          lead="The product side: sites, systems and platforms for Tanzanian companies and communities, plus PesaLens."
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {projects.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 0.03}>
                <ProjectCard project={p} />
              </Reveal>
            ))}
          </div>
        </Section>

        {/* ===== WORK WITH ME — plans & pricing, hidden for now.
            To bring it back: delete this comment wrapper, and restore the imports
            (Check, Star, services, serviceUnit, PriceLadder, PriceSolo), the
            'hire' entry in MORE, and (optional) the 'hire' id in the observer list.
        <Section id="hire" kicker="Work with me" title="Plans & pricing.">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {services.map((s, i) => (
              <Reveal key={s.tier} delay={i * 0.04}>
                <div className={`bento h-full ${s.featured ? 'ring-1 ring-tz-green/50' : ''}`}>
                  {s.featured && (
                    <span className="absolute right-4 top-0 rounded-b-lg bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                      <Star size={10} className="mr-1 inline" /> Popular
                    </span>
                  )}
                  <div className="text-sm font-medium text-muted-foreground">{s.tier}</div>
                  <div className="my-1">{s.plans ? <PriceLadder plans={s.plans} /> : <PriceSolo price={s.price} />}</div>
                  <div className="mb-5 text-[11px] uppercase tracking-wide text-muted-foreground">{serviceUnit(s)}</div>
                  <ul className="space-y-2.5">
                    {s.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-[13px] text-muted-foreground">
                        <Check size={15} className="mt-0.5 shrink-0 text-tz-green" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
        ===== */}

        {/* ===== CONTACT ===== */}
        <section id="contact" className="relative overflow-hidden px-4 pb-24 pt-16 sm:px-6 sm:pb-28 sm:pt-24">
          <div className="aurora pointer-events-none absolute inset-0" />
          <Reveal className="relative mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Let’s talk about your <span style={{ color: 'var(--name-blue)' }}>placement</span> or your data.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
              Looking for a 2027–28 data science or machine learning placement — and open to freelance
              data and web work meanwhile. My inbox is open.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <SiteButton href={`mailto:${profile.contacts.email}`} variant="primary">
                <Mail size={16} /> {profile.contacts.email}
              </SiteButton>
              <SiteButton href={`tel:${profile.contacts.phone.replace(/\s/g, '')}`} variant="neu">
                <Phone size={16} /> {profile.contacts.phone}
              </SiteButton>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <SiteButton href={profile.contacts.linkedin} external variant="neu"><Linkedin size={16} /> LinkedIn</SiteButton>
              <SiteButton href={profile.contacts.github} external variant="neu"><Github size={16} /> GitHub</SiteButton>
              <SiteButton href={profile.contacts.x} external variant="neu"><XIcon size={15} /> X</SiteButton>
              <SiteButton href={profile.contacts.instagram} external variant="neu"><Instagram size={16} /> @its_awadhi123</SiteButton>
              <SiteButton href={profile.contacts.pesalensInstagram} external variant="neu"><Instagram size={16} /> @pesalens</SiteButton>
              <SiteButton href={CV} external variant="neu"><Download size={16} /> CV (PDF)</SiteButton>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-3">
              <SiteButton onClick={goSimulator} variant="glass"><Globe2 size={16} /> Launch the simulator</SiteButton>
              <SiteButton onClick={enterGame} variant="glass"><Gamepad2 size={16} /> Play the game</SiteButton>
            </div>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
              an example of my ability to vibecode
            </p>
            <div className="mt-12 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              © {new Date().getFullYear()} {profile.fullName} · {profile.base}
            </div>
          </Reveal>
        </section>
      </div>

      {showTop && (
        <button
          onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
          className="btn-fx glass fixed bottom-24 right-4 z-[80] flex h-11 w-11 items-center justify-center rounded-full text-foreground md:bottom-6"
          aria-label="Back to top"
        >
          <ArrowUp size={18} />
        </button>
      )}
    </div>
  );
}
