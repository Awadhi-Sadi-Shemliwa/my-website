import { motion } from 'framer-motion';
import {
  ExternalLink,
  Instagram,
  Trophy,
  GraduationCap,
  BadgeCheck,
  Mail,
  Phone,
  Github,
  Linkedin,
  Check,
  Star,
  Gamepad2,
  Palette,
} from 'lucide-react';
import type { ZoneId } from '../../store/useGame';
import {
  profile,
  projects,
  achievements,
  education,
  certifications,
  services,
  // serviceUnit, // used by the hidden prices
  zonePassions,
  skills,
} from '../../data/profile';
import { XIcon } from '../ui/XIcon';
import { sfx } from '../../lib/sound';
import { Skills } from '@/components/ui/skills-showcase';
// import { PriceLadder, PriceSolo } from '@/components/ui/price-ladder'; // hidden prices

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

function Grid({ children }: { children: React.ReactNode }) {
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {children}
    </motion.div>
  );
}

function passion(id: string) {
  const found = zonePassions.find((p) => p.id === id);
  // never let a missing id take the whole game down
  return found ?? { id, label: id, emoji: '✨', blurb: '' };
}

export default function ZoneContent({ zone, accent }: { zone: ZoneId; accent: string }) {
  switch (zone) {
    /* ---------------- PROJECTS ---------------- */
    case 'projects':
      return (
        <>
          <p className="mb-6 text-sm leading-relaxed text-white/65">
            Real, live work shipped for companies and communities across Tanzania. Tap any card to
            open the live demo.
          </p>
          <Grid>
            {projects.map((p) => (
              <motion.a
                key={p.id}
                variants={item}
                href={p.url}
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => sfx.hover()}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:-translate-y-1"
                style={{ boxShadow: `inset 0 0 0 1px ${p.accent}11` }}
              >
                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-20 blur-2xl transition group-hover:opacity-40" style={{ background: p.accent }} />
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-white">{p.title}</h3>
                  <span className="text-[10px] font-mono text-white/40">{p.year}</span>
                </div>
                <p className="mb-3 text-[13px] leading-relaxed text-white/60">{p.blurb}</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.tags.map((t) => (
                    <span key={t} className="rounded-full px-2 py-0.5 text-[10px]" style={{ background: `${p.accent}22`, color: p.accent }}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs font-medium transition group-hover:gap-2" style={{ color: p.accent }}>
                  Visit live <ExternalLink size={13} />
                </div>
              </motion.a>
            ))}
          </Grid>
        </>
      );

    /* ---------------- DESIGN ---------------- */
    case 'design': {
      const d = passion('design');
      const designSkills = skills.filter((s) => s.group === 'Design' || s.group === 'Frontend');
      return (
        <div className="space-y-6">
          <div className="flex items-start gap-3">
            <Palette className="mt-1 shrink-0" style={{ color: accent }} />
            <p className="text-sm leading-relaxed text-white/70">{d.blurb}</p>
          </div>
          <div className="bento">
            <Skills
              label="Craft & tooling"
              skills={designSkills.map((s) => ({ name: s.name, level: s.level }))}
            />
          </div>
          <blockquote className="rounded-2xl border-l-2 p-4 text-sm italic text-white/70" style={{ borderColor: accent, background: `${accent}11` }}>
            "I sweat the pixels so the product feels alive. Motion, contrast and rhythm are
            features — not decoration."
          </blockquote>
        </div>
      );
    }

    /* ---------------- GAMING ---------------- */
    case 'gaming': {
      const g = passion('gaming');
      return (
        <div className="space-y-6">
          <div className="flex items-start gap-3">
            <Gamepad2 className="mt-1 shrink-0" style={{ color: accent }} />
            <p className="text-sm leading-relaxed text-white/70">{g.blurb}</p>
          </div>
          <Grid>
            {[
              { k: 'Since', v: 'FIFA 13', s: 'first kickoff' },
              { k: 'Mode', v: 'FUT', s: 'Ultimate Team online' },
              { k: 'Title', v: 'EA FC', s: 'current main' },
              { k: 'Style', v: 'Tiki-taka', s: 'possession + counters' },
            ].map((c) => (
              <motion.div key={c.k} variants={item} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center">
                <div className="text-[10px] uppercase tracking-widest text-white/40">{c.k}</div>
                <div className="my-1 font-display text-2xl font-bold" style={{ color: accent }}>
                  {c.v}
                </div>
                <div className="text-[11px] text-white/50">{c.s}</div>
              </motion.div>
            ))}
          </Grid>
          <p className="text-center text-xs text-white/40">
            Competitive instincts from the pitch carry straight into how I ship under pressure. 🎮
          </p>
        </div>
      );
    }

    /* ---------------- FOOTBALL ---------------- */
    case 'football': {
      const f = passion('football');
      return (
        <div className="space-y-6 text-center">
          <div className="text-6xl">⚽</div>
          <p className="mx-auto max-w-md text-sm leading-relaxed text-white/70">{f.blurb}</p>
          <div className="mx-auto grid max-w-md grid-cols-3 gap-3">
            {[
              { n: 'Teamwork', e: '🤝' },
              { n: 'Tempo', e: '⏱️' },
              { n: 'Long game', e: '🎯' },
            ].map((x) => (
              <div key={x.n} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="text-2xl">{x.e}</div>
                <div className="mt-1 text-[12px] text-white/70">{x.n}</div>
              </div>
            ))}
          </div>
          <p className="text-xs italic text-white/45">"The beautiful game taught me to read the field before I touch the ball."</p>
        </div>
      );
    }

    /* ---------------- SOCIAL ---------------- */
    case 'social': {
      const ig = passion('instagram');
      const pl = passion('pesalens');
      return (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-white/65">
            Where I post: the personal feed, the product feed, LinkedIn, X and GitHub.
          </p>
          <a
            href={profile.contacts.instagram}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => sfx.hover()}
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-gradient-to-r from-pink-500/15 to-transparent p-5 transition hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-4">
              <Instagram size={30} className="text-pink-300" />
              <div>
                <div className="font-display text-lg font-semibold text-white">@its_awadhi123</div>
                <div className="text-[13px] text-white/55">{ig.blurb}</div>
              </div>
            </div>
            <ExternalLink size={18} className="text-white/40 transition group-hover:text-white" />
          </a>
          <a
            href={profile.contacts.pesalensInstagram}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => sfx.hover()}
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-gradient-to-r from-tz-green/15 to-transparent p-5 transition hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-4">
              <Instagram size={30} className="text-tz-green" />
              <div>
                <div className="font-display text-lg font-semibold text-white">@pesalens</div>
                <div className="text-[13px] text-white/55">{pl.blurb}</div>
              </div>
            </div>
            <ExternalLink size={18} className="text-white/40 transition group-hover:text-white" />
          </a>
          <a
            href={profile.contacts.linkedin}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => sfx.hover()}
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-gradient-to-r from-tz-blue/15 to-transparent p-5 transition hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-4">
              <Linkedin size={30} className="text-tz-blue" />
              <div>
                <div className="font-display text-lg font-semibold text-white">LinkedIn</div>
                <div className="text-[13px] text-white/55">Every project, written up in plain English.</div>
              </div>
            </div>
            <ExternalLink size={18} className="text-white/40 transition group-hover:text-white" />
          </a>
          <a
            href={profile.contacts.x}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => sfx.hover()}
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-gradient-to-r from-white/10 to-transparent p-5 transition hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-4">
              <XIcon size={28} className="text-white/80" />
              <div>
                <div className="font-display text-lg font-semibold text-white">X</div>
                <div className="text-[13px] text-white/55">@awadhi_sadi12</div>
              </div>
            </div>
            <ExternalLink size={18} className="text-white/40 transition group-hover:text-white" />
          </a>
          <a
            href={profile.contacts.github}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => sfx.hover()}
            className="group flex items-center justify-between rounded-2xl border border-white/10 bg-gradient-to-r from-white/10 to-transparent p-5 transition hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-4">
              <Github size={30} className="text-white/80" />
              <div>
                <div className="font-display text-lg font-semibold text-white">GitHub</div>
                <div className="text-[13px] text-white/55">Where the code actually lives.</div>
              </div>
            </div>
            <ExternalLink size={18} className="text-white/40 transition group-hover:text-white" />
          </a>
        </div>
      );
    }

    /* ---------------- ACHIEVEMENTS ---------------- */
    case 'achievements':
      return (
        <motion.div variants={stagger} initial="hidden" animate="show" className="relative space-y-4 pl-6">
          <div className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px bg-white/15" />
          {achievements.map((a) => (
            <motion.div key={a.title} variants={item} className="relative">
              <span className="absolute -left-[22px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full" style={{ background: accent }}>
                <Trophy size={9} className="text-black" />
              </span>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white">{a.title}</h3>
                  <span className="font-mono text-[10px] text-white/40">{a.year}</span>
                </div>
                <p className="mt-1 text-[13px] text-white/60">{a.detail}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      );

    /* ---------------- CERTS & EDUCATION ---------------- */
    case 'certs':
      return (
        <div className="space-y-7">
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/40">
              <GraduationCap size={14} /> Education
            </h3>
            <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-3">
              {education.map((e) => (
                <motion.div key={e.school + e.degree} variants={item} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-white">{e.degree}</h4>
                    <span className="font-mono text-[10px] text-white/40">{e.period}</span>
                  </div>
                  <div className="text-[13px] text-white/55">{e.school}</div>
                  <div className="mt-1 text-[12px]" style={{ color: accent }}>
                    {e.note}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/40">
              <BadgeCheck size={14} /> Certifications
            </h3>
            <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {certifications.map((c) => (
                <motion.a
                  key={c.title}
                  variants={item}
                  href={c.file}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
                >
                  <BadgeCheck size={18} style={{ color: accent }} />
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-white">{c.title}</div>
                    <div className="text-[11px] text-white/45">
                      {c.issuer} · {c.awarded ?? c.year}
                    </div>
                    {c.credentialId && (
                      <div className="truncate font-mono text-[9px] uppercase tracking-wide text-white/30">
                        ID {c.credentialId}
                      </div>
                    )}
                  </div>
                </motion.a>
              ))}
            </motion.div>
          </div>
        </div>
      );

    /* ---------------- PRICING ---------------- */
    case 'pricing':
      return (
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-white/65">
            Need a website or web app? Here's where to start. Every project is tailored — these are
            starting points, not limits.
          </p>
          <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {services.map((s) => (
              <motion.div
                key={s.tier}
                variants={item}
                className="relative rounded-2xl border p-5"
                style={{
                  borderColor: s.featured ? accent : 'rgba(255,255,255,0.1)',
                  background: s.featured ? `${accent}12` : 'rgba(255,255,255,0.03)',
                }}
              >
                {s.featured && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-black" style={{ background: accent }}>
                    <Star size={9} className="mr-0.5 inline" /> Popular
                  </span>
                )}
                <div className="mb-4 text-[15px] font-semibold text-white">{s.tier}</div>
                {/* Prices hidden for now. To bring them back: uncomment this block
                    and the serviceUnit and PriceLadder/PriceSolo imports at the top.
                <div className="my-1">
                  {s.plans ? (
                    <PriceLadder plans={s.plans} tone="overlay" accent={accent} />
                  ) : (
                    <PriceSolo price={s.price} tone="overlay" />
                  )}
                </div>
                <div className="mb-4 text-[11px] uppercase tracking-wide text-white/40">
                  {serviceUnit(s)}
                </div>
                */}
                <ul className="space-y-2">
                  {s.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-[12px] text-white/65">
                      <Check size={14} className="mt-0.5 shrink-0" style={{ color: accent }} />
                      {f}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
          <a
            href={`mailto:${profile.contacts.email}`}
            className="block rounded-full bg-white py-3 text-center text-sm font-semibold text-ink transition hover:scale-[1.01] hover:shadow-glow"
          >
            Request a quote →
          </a>
        </div>
      );

    /* ---------------- CONTACT ---------------- */
    case 'contact':
      return (
        <div className="space-y-5 text-center">
          <p className="mx-auto max-w-md text-sm leading-relaxed text-white/65">
            You've reached the Control Tower. Let's build something the world remembers — reach out
            on any channel below.
          </p>
          <motion.div variants={stagger} initial="hidden" animate="show" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { icon: <Mail size={18} />, label: profile.contacts.email, url: `mailto:${profile.contacts.email}` },
              { icon: <Phone size={18} />, label: profile.contacts.phone, url: `tel:${profile.contacts.phone.replace(/\s/g, '')}` },
              { icon: <Linkedin size={18} />, label: 'LinkedIn', url: profile.contacts.linkedin },
              { icon: <Github size={18} />, label: 'GitHub', url: profile.contacts.github },
              { icon: <XIcon size={17} />, label: '@awadhi_sadi12', url: profile.contacts.x },
              { icon: <Instagram size={18} />, label: '@its_awadhi123', url: profile.contacts.instagram },
              { icon: <Instagram size={18} />, label: '@pesalens', url: profile.contacts.pesalensInstagram },
            ].map((c) => (
              <motion.a
                key={c.label}
                variants={item}
                href={c.url}
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => sfx.hover()}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left transition hover:-translate-y-0.5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${accent}22`, color: accent }}>
                  {c.icon}
                </span>
                <span className="truncate text-[13px] text-white/80">{c.label}</span>
              </motion.a>
            ))}
          </motion.div>
          <a
            href="/Awadhi-Shemliwa-CV.pdf"
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => sfx.hover()}
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:scale-[1.03] hover:shadow-glow"
          >
            ⬇ Download CV
          </a>
          <p className="font-mono text-[11px] uppercase tracking-[0.25em]" style={{ color: accent }}>
            {profile.base} · from {profile.location.country} 🇹🇿
          </p>
        </div>
      );

    default:
      return null;
  }
}
