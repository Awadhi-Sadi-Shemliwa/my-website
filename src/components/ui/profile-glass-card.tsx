import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { motion, type Variants } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight, Github, Globe, Instagram, MapPin } from 'lucide-react';
import { profile } from '../../data/profile';
import { useRepoCount } from '../../lib/github';

type Highlight = { title: string; description: string };
type SocialLink = { label: string; handle: string; href: string; icon: LucideIcon };

const highlights: Highlight[] = [
  {
    title: 'Right now',
    description: `${profile.current.title} at ${profile.current.company} (${profile.current.team}) — React front-ends against Python services, pulling steadily toward data science.`,
  },
  {
    title: 'Flagship — PesaLens',
    description:
      'Where the data work and the full-stack build meet: raw bank and mobile-money statements cleaned, categorised and explained. Pipeline, API and interface all his — follow @pesalens on Instagram.',
  },
  {
    title: 'What he can build',
    description:
      'Static websites · dynamic web apps · mobile apps (React Native / Flutter) · data cleaning, analysis and simple-scale model training.',
  },
];

const socialLinks: SocialLink[] = [
  { label: 'GitHub', handle: 'Awadhi-Sadi-Shemliwa', href: profile.contacts.github, icon: Github },
  { label: 'Instagram', handle: '@its_awadhi123', href: profile.contacts.instagram, icon: Instagram },
  { label: 'PesaLens', handle: '@pesalens', href: profile.contacts.pesalensInstagram, icon: Instagram },
  { label: 'Website', handle: 'awadhishemliwa.abrdns.com', href: profile.contacts.website, icon: Globe },
];

// Theme-aware flag tones — these are rendered as *text*, so they follow the
// deepened light-mode shades rather than the raw flag hexes (see index.css).
const flag = ['var(--tz-green)', 'var(--tz-yellow)', 'var(--tz-blue)'];

/** Fills the right column so it reaches the (much taller) left one with real
    content instead of a gap. Since the snapshot section dropped its duplicate
    tiles, this is the only place the headline numbers appear on the landing
    page. `repos` arrives live from GitHub. */
const statTiles = (repos: number) => [
  { n: `${profile.stats.projects}+`, l: 'Live projects', c: flag[0] },
  { n: `${repos}`, l: 'Repositories', c: flag[2] },
  { n: `${profile.stats.certifications}`, l: 'Certifications', c: flag[1] },
  { n: `${profile.stats.yearsExperience}y`, l: 'Building', c: flag[0] },
];

const listVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, staggerChildren: 0.08 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

/** Premium glass "insight" bento — adapted to Awadhi, flag-tinted. */
export function ProfileGlassCard({ onCta }: { onCta?: () => void }) {
  const stats = statTiles(useRepoCount());

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      // 'some' rather than a fraction: at 360px wide this card is ~2500px tall,
      // so on a short viewport 25% of it is never on screen at once and the
      // reveal would never fire — leaving the whole section invisible.
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-3xl border border-border/50 bg-background/45 p-8 backdrop-blur-2xl md:p-12"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-tz-green/[0.07] via-transparent to-tz-blue/[0.05]" />
      {/* flag stripe */}
      <div className="tz-flag-bar absolute inset-x-0 top-0 h-1 opacity-70" />

      <div className="relative grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* left */}
        <div className="space-y-6">
          <Badge
            variant="outline"
            className="inline-flex items-center gap-2 rounded-full border-border/50 bg-background/55 px-4 py-1.5 text-xs uppercase tracking-[0.3em] text-foreground/70 backdrop-blur"
          >
            🇹🇿 Portfolio Insight
          </Badge>

          <div className="space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              {profile.fullName} — Associate Data Scientist & Full-Stack Developer
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-foreground/70">
              A DataCamp-certified Associate Data Scientist from Dar es Salaam who cleans messy
              real-world data, runs statistics and machine-learning workflows, and turns the
              results into visualisations people can act on. He is also the full-stack developer who builds the product on
              top of it: React and TypeScript on the front, Python with Django and FastAPI behind
              it, and AI integrated rather than bolted on. The analysis and the websites, web apps
              and mobile apps it feeds, from one pair of hands.
            </p>
          </div>

          <div className="grid gap-3">
            {highlights.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.1 * index }}
                whileHover={{ y: -4 }}
                className="group relative overflow-hidden rounded-2xl border border-border/40 bg-background/60 p-4 backdrop-blur transition-all hover:border-accent/40 hover:shadow-lg"
              >
                <span className="absolute left-0 top-0 h-full w-1" style={{ background: ['#1eb53a', '#fcd116', '#00a3dd'][index % 3] }} />
                <div className="relative space-y-2 pl-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-foreground/40">
                    {item.title}
                  </p>
                  <p className="text-sm leading-relaxed text-foreground/70">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <Button size="lg" onClick={onCta} className="h-12 gap-2 rounded-full px-8 text-sm uppercase tracking-[0.2em]">
            View my work <ArrowUpRight className="h-4 w-4" />
          </Button>
        </div>

        {/* right — profile card */}
        <div className="relative">
          <div className="absolute inset-0 rounded-[32px] bg-gradient-to-b from-tz-blue/15 via-transparent to-transparent blur-3xl" />
          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[28px] border border-border/50 bg-background/60 p-8 backdrop-blur-xl">
            <div className="flex flex-col items-center text-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="relative mb-6"
              >
                <div className="absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-tz-green/25 blur-2xl" />
                <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-border/40 bg-gradient-to-br from-tz-green/20 via-background to-tz-blue/20 shadow-[0_25px_60px_hsl(var(--foreground)/0.25)]">
                  {/* logo-mark inverts the white signature in light mode — without
                      it this reads as a blank disc on the pale card */}
                  <img src="/logo-mark.webp" alt={profile.fullName} className="logo-mark w-32" />
                </div>
              </motion.div>

              <h3 className="text-2xl font-semibold tracking-tight text-foreground">{profile.fullName}</h3>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.35em] text-foreground/45">
                Assoc. Data Scientist · Full-Stack Dev
              </p>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-foreground/70">
                Shipping products from Dar es Salaam — and reading the data that tells him whether
                they worked.
              </p>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-center gap-2 text-tz-green">
                <span className="h-2 w-2 animate-pulse rounded-full bg-tz-green" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Available for work
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {stats.map((s) => (
                  <div
                    key={s.l}
                    className="rounded-2xl border border-border/50 bg-background/40 p-3 text-center"
                  >
                    <div className="font-display text-2xl font-bold" style={{ color: s.c }}>
                      {s.n}
                    </div>
                    <div className="text-[10px] uppercase tracking-wide text-muted-foreground/75">
                      {s.l}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <MapPin size={15} className="text-tz-yellow" /> {profile.location.city},{' '}
                {profile.location.country} 🇹🇿
              </div>
            </div>

            <motion.div
              variants={listVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-80px' }}
              className="mt-6 flex flex-col gap-2.5"
            >
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <motion.a
                    key={social.label}
                    variants={itemVariants}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-2xl border border-border/40 bg-background/70 px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:bg-background/80"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-border/40 bg-background/70 text-foreground/80">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{social.label}</p>
                        <p className="text-xs text-foreground/60">{social.handle}</p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-foreground/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </motion.a>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
