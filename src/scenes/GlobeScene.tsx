import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  GitBranch,
  Award,
  Clock,
  Github,
  Instagram,
  Linkedin,
  MousePointerClick,
  Sun,
  Moon,
} from 'lucide-react';
import Globe from '../components/globe/Globe';
import Counter from '../components/ui/Counter';
import { XIcon } from '../components/ui/XIcon';
import { useGame } from '../store/useGame';
import { profile } from '../data/profile';
import { useRepoCount } from '../lib/github';
import { sfx } from '../lib/sound';

const stat = (icon: JSX.Element, label: string, value: number, suffix = '') => ({
  icon,
  label,
  value,
  suffix,
});

/** `repos` comes in live from GitHub, so the HUD is built per render rather
    than once at module scope. */
const buildStats = (repos: number) => [
  stat(<Briefcase size={16} />, 'Projects', profile.stats.dsProjects + profile.stats.projects, ''),
  stat(<GitBranch size={16} />, 'Repositories', repos, ''),
  stat(<Award size={16} />, 'Certifications', profile.stats.certifications, ''),
  stat(<Clock size={16} />, 'Years Building', profile.stats.yearsExperience, ''),
];

export default function GlobeScene() {
  const stats = buildStats(useRepoCount());
  const setPhase = useGame((s) => s.setPhase);
  const setInteracted = useGame((s) => s.setInteracted);
  const [now, setNow] = useState(new Date());
  const [view, setView] = useState<'day' | 'night'>('day');

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const enter = () => {
    setInteracted();
    sfx.takeoff();
    setPhase('flight');
  };

  const cardV = {
    hidden: { opacity: 0, y: 18 },
    show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.25 + i * 0.1, duration: 0.6 } }),
  };

  return (
    <motion.div
      className="vignette scanlines absolute inset-0 overflow-hidden bg-ink"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 0.7 }}
    >
      {/* 3D layer — a vanilla WebGPU scene (see components/globe/earth-globe.ts),
          which brings its own canvas, lighting, starfield and drag controls. */}
      <div className="absolute inset-0">
        <Globe onEnter={enter} view={view} />
      </div>

      {/* Soft gradient so UI text stays readable over the planet */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink/85 via-transparent to-ink/40" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />

      {/* ===== DASHBOARD OVERLAY ===== */}
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 sm:p-8">
        {/* Top bar */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="flex items-start justify-between"
        >
          <div className="flex items-center gap-3">
            <img src="/logo-mark.webp" alt="" className="h-7 w-auto" />
            <div>
              <div className="font-display text-lg font-semibold leading-none tracking-tight text-white sm:text-2xl">
                {profile.name}
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.28em] text-glow/80">
                {profile.role}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Satellite view toggle */}
            <div className="glass pointer-events-auto flex items-center gap-1 rounded-full p-1">
              {(['day', 'night'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => {
                    sfx.click();
                    setView(v);
                  }}
                  onMouseEnter={() => sfx.hover()}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                    view === v ? 'bg-white text-ink' : 'text-white/60 hover:text-white'
                  }`}
                  aria-label={`${v} satellite view`}
                >
                  {v === 'day' ? <Sun size={13} /> : <Moon size={13} />}
                  {v === 'day' ? 'Satellite' : 'Night'}
                </button>
              ))}
            </div>

            <div className="glass pointer-events-auto hidden items-center gap-2 rounded-full px-4 py-2 sm:flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-tz-green" />
              <span className="font-mono text-[11px] text-white/70">
                {/* the visitor's own clock and zone (BST, GMT+3, EST…), not a fixed one */}
                {now.toLocaleTimeString('en-GB', { timeZoneName: 'short' })}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Middle-left: title + stat grid */}
        <div className="max-w-md">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.7 }}
            className="mb-4"
          >
            <h1 className="font-display text-xl font-semibold leading-[1.08] tracking-tight text-white sm:text-3xl lg:text-4xl">
              The world of a <span className="shimmer-text">data scientist</span> and
              full-stack developer, from Tanzania.
            </h1>
            <p className="mt-3 hidden max-w-sm text-sm leading-relaxed text-white/60 sm:block">
              Data cleaning, analysis and models — plus the React, Python, Django &amp; FastAPI
              product built on top. Spin the planet, find the glowing beacon over Dar es Salaam,
              then land and explore the Awadhi Zone.
            </p>
          </motion.div>

          <div className="grid grid-cols-4 gap-2 sm:max-w-sm sm:grid-cols-2 sm:gap-3">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                custom={i}
                variants={cardV}
                initial="hidden"
                animate="show"
                className="glass rounded-2xl p-2.5 sm:p-3.5"
              >
                <div className="mb-2 flex items-center gap-2 text-glow">{s.icon}</div>
                <div className="font-display text-lg font-semibold text-white sm:text-2xl lg:text-3xl">
                  <Counter value={s.value} suffix={s.suffix} />
                </div>
                <div className="mt-0.5 text-[9px] uppercase tracking-wide text-white/50 sm:text-[11px]">
                  {s.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom bar: socials + CTA hint */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="flex items-end justify-between gap-4"
        >
          <div className="pointer-events-auto flex items-center gap-2">
            {[
              { icon: <Github size={16} />, url: profile.contacts.github, label: 'GitHub' },
              { icon: <Linkedin size={16} />, url: profile.contacts.linkedin, label: 'LinkedIn' },
              { icon: <XIcon size={15} />, url: profile.contacts.x, label: 'X' },
              { icon: <Instagram size={16} />, url: profile.contacts.instagram, label: 'Instagram' },
            ].map((s, i) => (
              <a
                key={i}
                aria-label={s.label}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => sfx.hover()}
                className="glass flex h-10 w-10 items-center justify-center rounded-full text-white/70 transition hover:text-white hover:shadow-glow"
              >
                {s.icon}
              </a>
            ))}
          </div>

          <button
            onClick={enter}
            onMouseEnter={() => sfx.hover()}
            className="pointer-events-auto group mr-12 flex items-center gap-2 rounded-full bg-white px-4 py-2.5 sm:mr-14 text-[13px] font-semibold text-ink transition hover:scale-[1.03] hover:shadow-glow active:scale-95 sm:px-5 sm:py-3 sm:text-sm"
          >
            <MousePointerClick size={16} className="transition group-hover:rotate-12" />
            Begin the journey
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
