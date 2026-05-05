import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary:   '#0d0d1a',
          secondary: '#12122a',
          card:      '#1a1a35',
          hover:     '#22223d',
        },
        accent: {
          blue:   '#4f9cf9',
          cyan:   '#00d4ff',
          orange: '#ff6b35',
          green:  '#00ff88',
          red:    '#ff4757',
          purple: '#a855f7',
          yellow: '#ffd700',
        },
        text: {
          primary:   '#f0f0ff',
          secondary: '#8888aa',
          muted:     '#555577',
        },
        border: '#2a2a4a',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      boxShadow: {
        glow:          '0 0 20px rgba(79,156,249,0.3)',
        'glow-cyan':   '0 0 20px rgba(0,212,255,0.4)',
        'glow-orange': '0 0 20px rgba(255,107,53,0.4)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'float':      'float 6s ease-in-out infinite',
        'spin-slow':  'spin 8s linear infinite',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%':     { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}
export default config
