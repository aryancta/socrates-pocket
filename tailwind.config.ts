import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: { '2xl': '1320px' }
    },
    extend: {
      colors: {
        ink: {
          50: '#f6f5ef',
          100: '#ece9d8',
          200: '#d6d1b1',
          300: '#b8b07d',
          400: '#8c844f',
          500: '#5e5832',
          600: '#3f3a20',
          700: '#2a2716',
          800: '#1b190e',
          900: '#0e0d07'
        },
        parchment: {
          50: '#fbf8ee',
          100: '#f3edd2',
          200: '#e7dba5'
        },
        socratic: {
          DEFAULT: '#7b3f00',
          light: '#c98b3f',
          dark: '#4a2300'
        },
        mastery: {
          red: '#dc2626',
          amber: '#f59e0b',
          green: '#16a34a'
        }
      },
      fontFamily: {
        display: ['Georgia', 'Cambria', 'serif'],
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(123,63,0,0.35)' },
          '50%': { boxShadow: '0 0 0 14px rgba(123,63,0,0)' }
        },
        'shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-6px)' },
          '75%': { transform: 'translateX(6px)' }
        }
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out',
        'pulse-glow': 'pulse-glow 1.6s ease-out infinite',
        'shake': 'shake 0.4s ease-in-out'
      }
    }
  },
  plugins: []
};
export default config;
