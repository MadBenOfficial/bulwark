import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#050505',
        panel: '#0d0d0c',
        paper: '#f2f2ec',
        muted: '#9a9a90',
        line: '#26261f',
        acid: '#c6f135',
        danger: '#ff3b2f',
        warn: '#ffb01f',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      boxShadow: {
        hard: '6px 6px 0 0 #050505',
        'hard-acid': '6px 6px 0 0 #c6f135',
        'hard-paper': '5px 5px 0 0 #f2f2ec',
        'hard-sm': '3px 3px 0 0 #050505',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        flashin: {
          '0%': { backgroundColor: 'rgba(198,241,53,0.35)' },
          '100%': { backgroundColor: 'transparent' },
        },
        pulsechip: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
        'marquee-fast': 'marquee 16s linear infinite',
        flashin: 'flashin 1.6s ease-out forwards',
        pulsechip: 'pulsechip 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
