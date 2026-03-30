import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        'cyber-black':   '#0A0A0F',
        'cyber-surface': '#0D0D1A',
        'cyber-card':    '#111120',
        'cyber-green':   '#00FF41',
        'cyber-blue':    '#00D4FF',
        'cyber-purple':  '#B86EFF',
      },
      fontFamily: {
        pixel: ['var(--font-pixel)', 'monospace'],
        mono:  ['var(--font-mono)',  'monospace'],
      },
      animation: {
        'blink':       'blink 1s step-end infinite',
        'neon-pulse':  'neon-pulse 2.5s ease-in-out infinite',
        'float':       'float 6s ease-in-out infinite',
        'spin-slow':   'spin 8s linear infinite',
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0' },
        },
        'neon-pulse': {
          '0%, 100%': { boxShadow: '0 0 8px #00FF41, 0 0 16px #00FF41' },
          '50%':      { boxShadow: '0 0 20px #00FF41, 0 0 40px #00FF41, 0 0 60px rgba(0,255,65,0.4)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
      },
      dropShadow: {
        'neon-green':  '0 0 8px #00FF41',
        'neon-blue':   '0 0 8px #00D4FF',
        'neon-purple': '0 0 8px #B86EFF',
      },
    },
  },
  plugins: [],
}

export default config
