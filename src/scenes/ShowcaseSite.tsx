import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  Download,
  Briefcase,
  Github,
  Instagram,
  LayoutDashboard,
  Smartphone,
  Table2,
  Brain,
  Globe2,
  Mail,
  Phone,
  Globe,
  Trophy,
  GraduationCap,
  BadgeCheck,
  Check,
  Star,
  ArrowUp,
  ChevronDown,
  MapPin,
  Sparkles,
  Gamepad2,
  Menu,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  profile,
  projects,
  capabilities,
  experience,
  achievements,
  education,
  certifications,
  services,
  serviceUnit,
  passions,
  skills,
  techStack,
  clients,
  analysisLenses,
} from '../data/profile';
import { ProjectCard } from '../components/ui/project-card';
import { sfx } from '../lib/sound';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BlurText } from '@/components/ui/blur-text';
import { Skills } from '@/components/ui/skills-showcase';
import { ShuffleGrid } from '@/components/ui/shuffle-grid';
import { ProfileGlassCard } from '@/components/ui/profile-glass-card';
import { PriceLadder, PriceSolo } from '@/components/ui/price-ladder';
import BrandBackdrop from '../components/brand/BrandBackdrop';
import ThemeToggle from '../components/ui/ThemeToggle';
import MobileNav from '../components/ui/MobileNav';

/* ---------- helpers ---------- */
function Reveal({
  children,
  delay = 0,
  y = 28,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Full-width section with the exact same backdrop as the footer:
    the scrolling name watermark + the aurora glow. */
function AuroraSection({
  id,
  children,
}: {
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-20 lg:py-24">
      <BrandBackdrop variant="ambient" />
      <div className="aurora pointer-events-none absolute inset-0" />
      <div className="relative mx-auto max-w-6xl 2xl:max-w-7xl">{children}</div>
    </section>
  );
}

function SectionHead({ index, title, kicker }: { index: string; title: string; kicker: string }) {
  return (
    <Reveal className="mb-10">
      <div className="mb-2 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-accent/80 sm:text-[11px] sm:tracking-[0.35em]">
        <span className="tz-flag-bar h-2 w-8 rounded-full" />
        {index} — {kicker}
      </div>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-6xl">
        {title}
      </h2>
    </Reveal>
  );
}

/** A single tech logo tile — loads from cdn.simpleicons.org, falls back to
    a flag-tinted monogram if the icon (or network) is unavailable. */
function TechTile({ name, icon, color }: { name: string; icon: string; color: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group relative flex flex-col items-center gap-2 rounded-2xl border border-border/50 bg-background/40 px-2 py-3 text-center transition-colors hover:border-border sm:gap-2.5 sm:px-3 sm:py-4"
    >
      <span
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 blur-xl transition group-hover:opacity-30"
        style={{ background: `#${color}` }}
      />
      <div className="relative flex h-10 w-10 items-center justify-center">
        {failed ? (
          <span className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-foreground" style={{ background: `#${color}33`, color: `#${color}` }}>
            {name.slice(0, 2)}
          </span>
        ) : (
          <img
            src={`https://cdn.simpleicons.org/${icon}/${color}`}
            alt={name}
            loading="lazy"
            onError={() => setFailed(true)}
            className="h-9 w-9 object-contain transition group-hover:scale-110"
          />
        )}
      </div>
      <span className="relative text-[11px] font-medium leading-tight text-muted-foreground sm:text-[12px]">
        {name}
      </span>
    </motion.div>
  );
}

/** Maps the icon name stored in `capabilities` onto a lucide component. */
const CAPABILITY_ICONS: Record<string, typeof Globe2> = {
  Globe: Globe2,
  LayoutDashboard,
  Smartphone,
  Table2,
  Brain,
  Sparkles,
};

const NAV = [
  { id: 'about', label: 'About' },
  { id: 'capabilities', label: 'Services' },
  { id: 'experience', label: 'Experience' },
  { id: 'stack', label: 'Stack' },
  { id: 'work', label: 'Work' },
  { id: 'clients', label: 'Clients' },
  { id: 'hire', label: 'Hire' },
];

const flag = ['#1eb53a', '#fcd116', '#00a3dd'];
// Same tones, but for text: the raw flag yellow is unreadable on a light ground.
const flagInk = ['var(--tz-green)', 'var(--tz-yellow)', 'var(--tz-blue)'];

export default function ShowcaseSite() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll({ container: scrollRef });
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const heroY = useTransform(scrollYProgress, [0, 0.15], [0, -60]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => setShowTop(el.scrollTop > 600);
    el.addEventListener('scroll', onScroll);
    const to = new URLSearchParams(window.location.search).get('to');
    if (to) {
      const target = document.getElementById(to);
      if (target) requestAnimationFrame(() => el.scrollTo({ top: target.offsetTop - 80 }));
    }
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const goSimulator = () => {
    sfx.click();
    navigate('/simulator');
  };
  const enterGame = () => {
    sfx.click();
    navigate('/game');
  };
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    const root = scrollRef.current;
    if (el && root) root.scrollTo({ top: el.offsetTop - 80, behavior: 'smooth' });
  };

  return (
    <motion.div
      className="absolute inset-0 bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* scroll progress */}
      <motion.div
        className="tz-flag-bar fixed left-0 top-0 z-[80] h-0.5 origin-left"
        style={{ scaleX: bar, width: '100%' }}
      />

      {/* sticky nav */}
      <div className="fixed inset-x-0 top-0 z-[70] flex items-center justify-between gap-2 px-3 py-2.5 sm:px-8 sm:py-3">
        <a
          href="/"
          className="glass flex shrink-0 items-center rounded-full px-3 py-1.5 transition hover:shadow-glow sm:px-4"
        >
          {/* the handwritten signature carries the name — no typed duplicate */}
          <img
            src="/logo-mark.webp"
            alt={profile.fullName}
            className="logo-mark h-8 w-auto sm:h-10"
          />
        </a>

        {/* desktop / tablet nav */}
        <nav className="glass hidden items-center gap-0.5 rounded-full px-2 py-1.5 lg:flex">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => scrollTo(n.id)}
              onMouseEnter={() => sfx.hover()}
              className="rounded-full px-3 py-1.5 text-[12px] font-medium tracking-wide text-muted-foreground transition hover:bg-muted hover:text-foreground xl:px-4"
            >
              {n.label}
            </button>
          ))}
          <button
            onClick={goSimulator}
            onMouseEnter={() => sfx.hover()}
            title="Simulator — an example of my ability to vibecode"
            className="ml-1 flex items-center gap-1.5 rounded-full bg-tz-blue/15 px-3 py-1.5 text-[12px] font-semibold tracking-wide text-tz-blue transition hover:bg-tz-blue/25"
          >
            <Globe2 size={13} /> Simulator
          </button>
          <button
            onClick={enterGame}
            onMouseEnter={() => sfx.hover()}
            className="flex items-center gap-1.5 rounded-full bg-tz-yellow/15 px-3 py-1.5 text-[12px] font-semibold tracking-wide text-tz-yellow transition hover:bg-tz-yellow/25"
          >
            <Gamepad2 size={13} /> Game
          </button>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <a
            href={`mailto:${profile.contacts.email}`}
            className="hidden rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:shadow-glow sm:inline-block"
          >
            Let's talk
          </a>
          {/* mobile / tablet menu trigger */}
          <button
            onClick={() => {
              sfx.click();
              setMenuOpen(true);
            }}
            aria-label="Open menu"
            className="glass flex h-9 w-9 items-center justify-center rounded-full text-foreground/80 transition hover:text-foreground lg:hidden"
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      <MobileNav
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        items={NAV}
        onNavigate={scrollTo}
        onSimulator={goSimulator}
        onGame={enterGame}
      />

      {/* scroll container (sits above the flag; transparent so it shows through) */}
      <div ref={scrollRef} className="scroll-thin absolute inset-0 z-10 overflow-y-auto">
        {/* ===== HERO ===== */}
        <section className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-4 py-24 sm:px-6">
          <BrandBackdrop variant="logo" />
          <div className="grid-bg absolute inset-0 opacity-20" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(60% 50% at 50% 50%, transparent, hsl(var(--background) / 0.6))',
            }}
          />

          <motion.div style={{ y: heroY }} className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center">
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 180 }}
              className="mb-7"
            >
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-border bg-gradient-to-br from-tz-green/25 via-background to-tz-blue/25 shadow-flag sm:h-28 sm:w-28">
                <span className="absolute -inset-1 rounded-full bg-tz-green/20 blur-xl" />
                <img
                  src="/logo-mark.webp"
                  alt={profile.fullName}
                  className="logo-mark relative w-20 sm:w-24"
                />
              </div>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.6 }}
              className="mb-3 font-mono text-[11px] uppercase tracking-[0.4em] text-muted-foreground/75 sm:text-sm sm:tracking-[0.5em]"
            >
              Hi, I'm
            </motion.p>

            {/* The page's only <h1>. Both lines render as spans inside it so the
                name is one real heading for crawlers and screen readers. */}
            <h1 className="flex flex-col items-center" aria-label={`${profile.fullName} — ${profile.role}`}>
              <BlurText
                as="span"
                text="AWADHI"
                animateBy="letters"
                delay={90}
                className="justify-center font-display text-[19vw] font-bold uppercase leading-[0.8] tracking-tighter sm:text-[13vw] xl:text-[9rem]"
                style={{ color: 'var(--name-green)' }}
              />
              {/* Without this the heading's text content reads "AWADHISHEMLIWA" */}
              <span className="sr-only"> </span>
              <BlurText
                as="span"
                text="SHEMLIWA"
                animateBy="letters"
                delay={90}
                className="justify-center font-display text-[14vw] font-bold uppercase leading-[0.8] tracking-tighter sm:text-[10vw] xl:text-[7rem]"
                style={{ color: 'var(--name-blue)' }}
              />
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.7 }}
              className="mt-6 flex flex-col items-center gap-5"
            >
              <Badge variant="outline" className="gap-2 rounded-full border-border/60 bg-background/50 px-4 py-1.5 text-[11px] uppercase tracking-[0.3em] text-muted-foreground backdrop-blur">
                <Sparkles size={12} className="text-tz-yellow" /> {profile.role}
              </Badge>
              <p className="max-w-2xl text-[15px] leading-relaxed text-muted-foreground sm:text-lg">
                {profile.tagline} DataCamp-certified Associate Data Scientist in Dar es Salaam —
                cleaning, analysing and modelling the data underneath — and the full-stack developer who
                builds the product on top: React on the front, Python, Django and FastAPI behind
                it, AI woven through.
              </p>
              <div className="mt-1 flex w-full flex-col items-center gap-2">
                <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center">
                  <Button size="lg" onClick={() => scrollTo('work')} className="gap-2">
                    View my work <ArrowUpRight size={16} />
                  </Button>
                  {/* the flag yellow stays bright in both themes — it's a fill,
                      and black on #fcd116 reads at ~11:1 either way */}
                  <Button
                    size="lg"
                    onClick={goSimulator}
                    className="gap-2 bg-[#fcd116] text-[#05070d] hover:bg-[#fcd116]/90"
                  >
                    <Gamepad2 size={18} /> Simulator &amp; game
                  </Button>
                  <a href="/Awadhi-Shemliwa-CV.pdf" target="_blank" rel="noreferrer">
                    <Button size="lg" variant="outline" className="w-full gap-2 sm:w-auto">
                      <Download size={16} /> Download CV
                    </Button>
                  </a>
                </div>
                <p className="text-center font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground/70">
                  an example of my ability to vibecode
                </p>
              </div>
              {/* social row */}
              <div className="mt-2 flex gap-3">
                {[
                  { icon: Github, href: profile.contacts.github },
                  { icon: Instagram, href: profile.contacts.instagram },
                  { icon: Mail, href: `mailto:${profile.contacts.email}` },
                ].map((s, i) => (
                  <motion.a
                    key={i}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                  >
                    <s.icon className="h-5 w-5" />
                  </motion.a>
                ))}
              </div>
            </motion.div>
          </motion.div>

        </section>

        {/* ===== ABOUT (glass bento) ===== */}
        <AuroraSection id="about">
          <SectionHead index="01" kicker="Who I am" title="The full picture." />
          <ProfileGlassCard onCta={() => scrollTo('work')} />
        </AuroraSection>

        {/* ===== WHAT I BUILD ===== */}
        <AuroraSection id="capabilities">
          <SectionHead index="02" kicker="What I build" title="Websites, apps — and the data underneath." />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((c, i) => {
              const Icon = CAPABILITY_ICONS[c.icon] ?? Globe2;
              return (
                <Reveal key={c.id} delay={(i % 3) * 0.06}>
                  <div className="bento h-full">
                    <div className="tz-flag-bar absolute inset-x-0 top-0 h-1 opacity-60" />
                    <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-tz-green/15 text-tz-green">
                      <Icon size={20} />
                    </span>
                    <h3 className="font-display text-lg font-semibold text-foreground">{c.label}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{c.blurb}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {c.stack.map((t) => (
                        <span key={t} className="rounded-full bg-muted px-2.5 py-1 text-[10px] text-muted-foreground">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </AuroraSection>

        {/* ===== EXPERIENCE ===== */}
        <AuroraSection id="experience">
          <SectionHead index="03" kicker="Where I work" title="Currently at Subcode Africa." />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {experience.map((r, i) => (
              <Reveal key={r.company} delay={i * 0.06}>
                <div
                  className="bento h-full"
                  style={r.current ? { borderColor: 'rgba(30,181,58,0.45)' } : undefined}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-tz-blue/15 text-tz-blue">
                      <Briefcase size={17} />
                    </span>
                    {r.current ? (
                      <span className="flex items-center gap-1.5 rounded-full bg-tz-green/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-tz-green">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-tz-green" /> Current
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/65">{r.period}</span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground">{r.title}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{r.company}</p>
                  <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{r.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </AuroraSection>

        {/* ===== SNAPSHOT (bento) ===== */}
        <AuroraSection id="snapshot">
          <SectionHead index="04" kicker="At a glance" title="The snapshot." />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* the four lenses of analysis — the numbers themselves live once,
                up in "The full picture" */}
            <Reveal className="lg:col-span-4">
              <div className="bento h-full">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground/70">
                    How I read data
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">
                    what → why → what may happen → what to do
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {analysisLenses.map((lens, i) => (
                    <div
                      key={lens.id}
                      className="relative overflow-hidden rounded-2xl border border-border/50 bg-background/40 p-4"
                    >
                      <span
                        className="absolute inset-x-0 top-0 h-0.5"
                        style={{ background: flagInk[i % 3] }}
                      />
                      <div className="mb-1 flex items-center gap-2">
                        <span aria-hidden className="text-base">{lens.emoji}</span>
                        <span className="font-display text-lg font-semibold text-foreground">
                          {lens.label}
                        </span>
                      </div>
                      <div
                        className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wide"
                        style={{ color: flagInk[i % 3] }}
                      >
                        {lens.question}
                      </div>
                      <ul className="space-y-1.5">
                        {lens.points.map((point) => (
                          <li
                            key={point}
                            className="flex gap-2 text-[12.5px] leading-relaxed text-muted-foreground"
                          >
                            <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-current opacity-50" />
                            {point}
                          </li>
                        ))}
                      </ul>
                      {lens.note && (
                        <p className="mt-3 rounded-xl border border-border/50 bg-background/60 p-2.5 text-[11.5px] leading-relaxed text-muted-foreground/90">
                          <span className="font-semibold text-foreground">PesaLens · </span>
                          {lens.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* availability + location — a full-width banner, so the two tall
                cards below it can pair off at matching heights */}
            <Reveal delay={0.05} className="lg:col-span-4">
              <div className="bento flex h-full flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-8">
                <div className="tz-flag-bar absolute inset-x-0 top-0 h-1 opacity-70" />
                <div className="md:max-w-3xl">
                  <div className="mb-3 flex items-center gap-2 text-tz-green">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-tz-green" />
                    <span className="text-xs font-semibold uppercase tracking-wide">Available for work</span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Websites, web apps, mobile apps and data work — remote-friendly. Currently{' '}
                    {profile.current.title} at {profile.current.company} ({profile.current.team}),
                    and open to freelance and data projects alongside it.
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
                  <MapPin size={15} className="text-tz-yellow" /> {profile.location.city},{' '}
                  {profile.location.country} 🇹🇿
                </div>
              </div>
            </Reveal>

            {/* skills (hover component) */}
            <Reveal className="lg:col-span-2">
              <div className="bento flex h-full items-center justify-center">
                <Skills
                  label="Expertise"
                  skills={[
                    ...skills.filter((s) => s.group === 'Frontend').slice(0, 3),
                    ...skills.filter((s) => s.group === 'Backend').slice(0, 3),
                    ...skills.filter((s) => s.group === 'Data').slice(0, 3),
                  ].map((s) => ({ name: s.name, level: s.level }))}
                />
              </div>
            </Reveal>

            {/* gallery (shuffle grid) */}
            <Reveal delay={0.05} className="lg:col-span-2">
              <div className="bento flex h-full flex-col p-3">
                <div className="relative w-full flex-1 min-h-[300px] sm:min-h-[380px]">
                  <ShuffleGrid />
                  <div className="absolute bottom-3 left-3 z-10 rounded-full bg-background/70 px-3 py-1 text-[11px] font-medium text-foreground/90 backdrop-blur">
                    ✦ Crafting for the world
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </AuroraSection>

        {/* ===== TECH STACK (logo grid) ===== */}
        <AuroraSection id="stack">
          <SectionHead index="05" kicker="My toolkit" title="The stack I build with." />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {techStack.map((group, gi) => (
              <Reveal key={group.label} delay={gi * 0.08}>
                <div className="bento h-full">
                  <div className="mb-5 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: flag[gi % 3] }} />
                    <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground/80">
                      {group.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    {group.items.map((t) => (
                      <TechTile key={t.name} {...t} />
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </AuroraSection>

        {/* ===== WORK (screenshot-led project cards) ===== */}
        <AuroraSection id="work">
          <SectionHead index="06" kicker="Selected work" title="Projects shipped live." />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {projects.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 0.06}>
                <ProjectCard project={p} />
              </Reveal>
            ))}
          </div>
        </AuroraSection>

        {/* ===== CLIENTS / WORKED WITH ===== */}
        <AuroraSection id="clients">
          <SectionHead index="07" kicker="Trusted by" title="Brands & communities I've built for." />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {clients.map((c, i) => (
              <Reveal key={c.name} delay={(i % 3) * 0.06}>
                <a
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  onMouseEnter={() => sfx.hover()}
                  className="bento group flex h-full items-center gap-4 !p-5 transition hover:-translate-y-1"
                  style={{ borderColor: `${c.accent}30` }}
                >
                  <span
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-display text-xl font-bold transition group-hover:scale-105"
                    style={{ background: `${c.accent}1f`, color: c.accent, boxShadow: `inset 0 0 0 1px ${c.accent}40` }}
                  >
                    {c.monogram}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-foreground">{c.name}</div>
                    <div className="text-[12px] text-muted-foreground/75">{c.kind}</div>
                  </div>
                  <ArrowUpRight size={15} className="ml-auto shrink-0 text-muted-foreground/60 transition group-hover:text-muted-foreground" />
                </a>
              </Reveal>
            ))}
          </div>
        </AuroraSection>

        {/* ===== LIFE (bento) ===== */}
        <AuroraSection id="life">
          <SectionHead index="08" kicker="Beyond the code" title="The things I love." />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {passions.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 0.07}>
                <div className="bento group h-full transition hover:-translate-y-1.5">
                  <span className="absolute left-0 top-0 h-full w-1" style={{ background: flag[i % 3] }} />
                  <div className="mb-3 text-4xl transition group-hover:scale-110">{p.emoji}</div>
                  <h3 className="font-display text-xl font-semibold text-foreground">{p.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.blurb}</p>
                  {p.link && (
                    <a href={p.link.url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-accent transition hover:gap-2">
                      {p.link.label} <ArrowUpRight size={13} />
                    </a>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </AuroraSection>

        {/* ===== PATH (achievements + education + certs) ===== */}
        <AuroraSection>
          <SectionHead index="09" kicker="The journey" title="Achievements & education." />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Reveal>
              <div className="bento h-full">
                <h3 className="mb-5 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground/70">
                  <Trophy size={14} className="text-tz-yellow" /> Milestones
                </h3>
                <div className="relative space-y-4 pl-6">
                  <div className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px bg-muted" />
                  {achievements.map((a) => (
                    <div key={a.title} className="relative">
                      <span className="absolute -left-[22px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-tz-yellow">
                        <Trophy size={9} className="text-black" />
                      </span>
                      <div className="rounded-2xl border border-border/50 bg-background/40 p-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-foreground">{a.title}</h4>
                          <span className="font-mono text-[10px] text-muted-foreground/70">{a.year}</span>
                        </div>
                        <p className="mt-1 text-[13px] text-muted-foreground">{a.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="bento h-full">
                <h3 className="mb-5 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground/70">
                  <GraduationCap size={14} className="text-tz-green" /> Education
                </h3>
                <div className="space-y-3">
                  {education.map((e) => (
                    <div key={e.degree} className="rounded-2xl border border-border/50 bg-background/40 p-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-foreground">{e.degree}</h4>
                        <span className="font-mono text-[10px] text-muted-foreground/70">{e.period}</span>
                      </div>
                      <div className="text-[13px] text-muted-foreground">{e.school}</div>
                      <div className="mt-1 text-[12px] text-accent">{e.note}</div>
                    </div>
                  ))}
                </div>
                <h3 className="mb-4 mt-7 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground/70">
                  <BadgeCheck size={14} className="text-tz-blue" /> Certifications
                </h3>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {certifications.map((c) => {
                    const body = (
                      <>
                        <BadgeCheck size={16} className="shrink-0 text-accent" />
                        <div className="min-w-0">
                          <div className="truncate text-[12px] font-medium text-foreground">{c.title}</div>
                          <div className="text-[10px] text-muted-foreground/75">
                            {c.issuer} · {c.awarded ?? c.year}
                          </div>
                          {c.credentialId && (
                            <div className="truncate font-mono text-[9px] uppercase tracking-wide text-muted-foreground/55">
                              ID {c.credentialId}
                            </div>
                          )}
                        </div>
                        {c.file && <ArrowUpRight size={13} className="ml-auto shrink-0 text-muted-foreground/60" />}
                      </>
                    );
                    const cls =
                      'flex items-center gap-2.5 rounded-xl border border-border/50 bg-background/40 p-3';
                    return c.file ? (
                      <a
                        key={c.title}
                        href={c.file}
                        target="_blank"
                        rel="noreferrer"
                        title={`View the ${c.title} certificate`}
                        className={`${cls} transition-colors hover:border-accent/50 hover:bg-background/60`}
                      >
                        {body}
                      </a>
                    ) : (
                      <div key={c.title} className={cls}>{body}</div>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          </div>
        </AuroraSection>

        {/* ===== HIRE / PRICING (bento) ===== */}
        <AuroraSection id="hire">
          <SectionHead index="10" kicker="Work with me" title="Plans & pricing." />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {services.map((s, i) => (
              <Reveal key={s.tier} delay={i * 0.08}>
                <div
                  className="bento h-full"
                  style={{
                    borderColor: s.featured ? '#1eb53a' : undefined,
                    boxShadow: s.featured ? '0 0 50px -10px rgba(30,181,58,0.4)' : undefined,
                  }}
                >
                  {s.featured && (
                    <span className="absolute -top-0 right-4 rounded-b-lg bg-tz-green px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-black">
                      <Star size={10} className="mr-1 inline" /> Popular
                    </span>
                  )}
                  <div className="text-sm font-medium text-muted-foreground">{s.tier}</div>
                  <div className="my-1">
                    {s.plans ? (
                      <PriceLadder plans={s.plans} />
                    ) : (
                      <PriceSolo price={s.price} />
                    )}
                  </div>
                  <div className="mb-5 text-[11px] uppercase tracking-wide text-muted-foreground/70">
                    {serviceUnit(s)}
                  </div>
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
        </AuroraSection>

        {/* ===== CONTACT / FOOTER ===== */}
        <section className="relative overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
          <BrandBackdrop variant="ambient" />
          <div className="aurora absolute inset-0" />
          <Reveal className="relative mx-auto max-w-3xl text-center">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-6xl">
              Let's build something <span className="shimmer-text">unforgettable.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-muted-foreground">
              A website, a web app, a mobile build, or a pile of messy data that needs cleaning and
              a story pulled out of it — my inbox is open.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              {[
                { icon: <Mail size={16} />, label: profile.contacts.email, url: `mailto:${profile.contacts.email}` },
                { icon: <Phone size={16} />, label: profile.contacts.phone, url: `tel:${profile.contacts.phone.replace(/\s/g, '')}` },
                { icon: <Github size={16} />, label: 'GitHub', url: profile.contacts.github },
                { icon: <Instagram size={16} />, label: '@its_awadhi123', url: profile.contacts.instagram },
                { icon: <Instagram size={16} />, label: '@pesalens', url: profile.contacts.pesalensInstagram },
                
              ].map((c) => (
                <a
                  key={c.label}
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  onMouseEnter={() => sfx.hover()}
                  className="glass flex items-center gap-2 rounded-full px-5 py-3 text-sm text-foreground/85 transition hover:-translate-y-0.5 hover:text-foreground"
                >
                  {c.icon} {c.label}
                </a>
              ))}
            </div>
            <button
              onClick={goSimulator}
              className="mt-12 inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-medium text-foreground/80 transition hover:bg-muted hover:text-foreground sm:px-6"
            >
              <Globe2 size={16} /> Launch the simulator
            </button>
            <div className="mt-12 font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground/60">
              © {new Date().getFullYear()} {profile.fullName} · React + Python, built in Dar es Salaam 🇹🇿
            </div>
          </Reveal>
        </section>
      </div>

      {showTop && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
          className="glass fixed bottom-4 left-4 z-[80] flex h-10 w-10 items-center justify-center rounded-full text-foreground/80 transition hover:text-foreground hover:shadow-glow sm:h-11 sm:w-11"
          aria-label="Back to top"
        >
          <ArrowUp size={18} />
        </motion.button>
      )}
    </motion.div>
  );
}
