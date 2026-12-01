/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['class'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk Variable"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Space Grotesk Variable"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        // shadcn tokens (channel format → supports /opacity)
        border: 'hsl(var(--border) / <alpha-value>)',
        input: 'hsl(var(--input) / <alpha-value>)',
        ring: 'hsl(var(--ring) / <alpha-value>)',
        background: 'hsl(var(--background) / <alpha-value>)',
        foreground: 'hsl(var(--foreground) / <alpha-value>)',
        primary: {
          DEFAULT: 'hsl(var(--primary) / <alpha-value>)',
          foreground: 'hsl(var(--primary-foreground) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary) / <alpha-value>)',
          foreground: 'hsl(var(--secondary-foreground) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted) / <alpha-value>)',
          foreground: 'hsl(var(--muted-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent) / <alpha-value>)',
          foreground: 'hsl(var(--accent-foreground) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive) / <alpha-value>)',
          foreground: 'hsl(var(--destructive-foreground) / <alpha-value>)',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover) / <alpha-value>)',
          foreground: 'hsl(var(--popover-foreground) / <alpha-value>)',
        },
        card: {
          DEFAULT: 'hsl(var(--card) / <alpha-value>)',
          foreground: 'hsl(var(--card-foreground) / <alpha-value>)',
        },
        // custom brand
        ink: '#05070d',
        panel: '#0a0e1a',
        // Flag accents. Theme-aware: the raw flag hexes in dark, deepened
        // shades in light so they stay legible as text/icons on a pale ground.
        // (The literal flag hexes live on in .tz-flag-bar / .tz-flag-stripe.)
        tz: {
          green: 'rgb(var(--tz-green-rgb) / <alpha-value>)',
          black: '#000000',
          blue: 'rgb(var(--tz-blue-rgb) / <alpha-value>)',
          yellow: 'rgb(var(--tz-yellow-rgb) / <alpha-value>)',
        },
        glow: 'rgb(var(--glow-rgb) / <alpha-value>)', // flag-blue luminous accent
        ember: 'rgb(var(--tz-yellow-rgb) / <alpha-value>)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        glow: '0 0 40px -5px rgba(46,197,255,0.45)',
        ember: '0 0 50px -8px rgba(252,209,22,0.45)',
        flag: '0 0 0 1px rgba(30,181,58,0.25), 0 18px 50px -16px rgba(0,163,221,0.4)',
      },
      keyframes: {
        floaty: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        bouncey: {
          '0%,100%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-14px) scale(1.06)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.6)', opacity: '0.8' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        scan: {
          '0%,100%': { opacity: '0.25' },
          '50%': { opacity: '0.6' },
        },
      },
      animation: {
        floaty: 'floaty 4s ease-in-out infinite',
        bouncey: 'bouncey 1.4s ease-in-out infinite',
        pulseRing: 'pulseRing 2s ease-out infinite',
        shimmer: 'shimmer 3s linear infinite',
        scan: 'scan 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
