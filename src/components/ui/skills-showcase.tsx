import { useState } from 'react';
import { cn } from '@/lib/utils';

type Skill = { name: string; level: number };

const fallback: Skill[] = [
  { name: 'React + Vite', level: 92 },
  { name: 'JavaScript / TS', level: 88 },
  { name: 'HTML & CSS', level: 95 },
  { name: 'UI / Motion', level: 80 },
  { name: 'Node.js', level: 62 },
];

/** Elegant hover-to-reveal expertise list (adapted, flag-blue accent). */
export function Skills({
  skills = fallback,
  label = 'Expertise',
}: {
  skills?: Skill[];
  label?: string;
}) {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="flex w-full max-w-md flex-col">
      <div className="mb-8 flex items-center gap-4">
        <div className="h-px w-12 bg-foreground/20" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
          {label}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        {skills.map((skill, index) => (
          <div
            key={skill.name}
            className="group relative"
            onMouseEnter={() => setHovered(index)}
            onMouseLeave={() => setHovered(null)}
          >
            <div
              className={cn(
                'relative -mx-4 flex cursor-pointer items-center justify-between rounded-lg px-4 py-4',
                'transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                hovered === index ? 'bg-foreground/[0.04]' : 'bg-transparent'
              )}
            >
              <div className="relative flex items-center gap-4">
                <div
                  className={cn(
                    'h-5 w-0.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                    hovered === index ? 'scale-y-100 bg-accent opacity-100' : 'scale-y-50 bg-border opacity-0'
                  )}
                />
                <span
                  className={cn(
                    'text-base font-medium tracking-tight transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                    hovered === index ? 'translate-x-0 text-foreground' : '-translate-x-5 text-muted-foreground'
                  )}
                >
                  {skill.name}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative h-1 w-16 shrink-0 overflow-hidden rounded-full bg-border/50 sm:w-24">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent/80 to-accent transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                      width: hovered === index ? `${skill.level}%` : '0%',
                      transitionDelay: hovered === index ? '100ms' : '0ms',
                    }}
                  />
                  <div
                    className={cn(
                      'absolute inset-0 bg-gradient-to-r from-transparent via-foreground/20 to-transparent transition-transform duration-700 ease-out',
                      hovered === index ? 'translate-x-full' : '-translate-x-full'
                    )}
                    style={{ transitionDelay: hovered === index ? '300ms' : '0ms' }}
                  />
                </div>
                <div className="relative w-10 overflow-hidden">
                  <span
                    className={cn(
                      'block text-right font-mono text-sm tabular-nums transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
                      hovered === index
                        ? 'translate-y-0 text-foreground opacity-100 blur-0'
                        : 'translate-y-3 text-muted-foreground/40 opacity-0 blur-sm'
                    )}
                  >
                    {skill.level}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-3 border-t border-border/30 pt-6">
        <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent/60" />
        <p className="text-[11px] tracking-wide text-muted-foreground">Hover to explore</p>
      </div>
    </div>
  );
}
