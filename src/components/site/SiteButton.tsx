import type { MouseEvent, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'neu' | 'glass';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-primary text-primary-foreground font-semibold shadow-[0_6px_18px_-6px_rgb(var(--glow-shadow))]',
  neu: 'neu-sm text-foreground font-semibold',
  glass: 'glass text-foreground font-semibold',
};

/** Emits a circular ripple from exactly where the pointer landed. */
function ripple(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height) * 0.6;
  const dot = document.createElement('span');
  dot.className = 'ripple';
  dot.style.width = dot.style.height = `${size}px`;
  dot.style.left = `${e.clientX - rect.left - size / 2}px`;
  dot.style.top = `${e.clientY - rect.top - size / 2}px`;
  el.appendChild(dot);
  dot.addEventListener('animationend', () => dot.remove(), { once: true });
}

type Common = {
  variant?: Variant;
  className?: string;
  children: ReactNode;
};

/** A button or link with the full response stack: hover lift, press squash, ripple. */
export function SiteButton(
  props: Common &
    (
      | ({ href: string; external?: boolean } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'>)
      | ({ href?: undefined } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>)
    ),
) {
  const { variant = 'neu', className, children, ...rest } = props;
  const cls = cn(
    'btn-fx inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[14px] px-5 py-3 text-sm',
    VARIANT[variant],
    className,
  );
  if ('href' in rest && rest.href !== undefined) {
    const { external, ...a } = rest as { external?: boolean } & React.AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        {...a}
        className={cls}
        onMouseDown={ripple}
        {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <button type="button" {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)} className={cls} onMouseDown={ripple}>
      {children}
    </button>
  );
}
