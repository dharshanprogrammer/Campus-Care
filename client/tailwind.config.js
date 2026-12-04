/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#06090f',
          900: '#0b101b',
          850: '#101726',
          800: '#151f33',
          750: '#1b2740',
          700: '#223252',
          600: '#334870',
        },
        navy: {
          950: '#06090f',
          900: '#0b101b',
          800: '#151f33',
        },
        cobalt: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        cyan: {
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
        },
        enterprise: {
          border: 'rgba(255, 255, 255, 0.08)',
          'border-light': 'rgba(15, 23, 42, 0.08)',
          surface: '#0d1322',
          card: '#10182b',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        'enterprise-subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.05), 0 1px 3px 1px rgba(0, 0, 0, 0.05)',
        'enterprise-card': '0 4px 20px -2px rgba(0, 0, 0, 0.25)',
        'enterprise-glow': '0 0 35px -5px rgba(37, 99, 235, 0.18)',
      },
      backgroundImage: {
        'grid-pattern': 'radial-gradient(rgba(148, 163, 184, 0.15) 1px, transparent 1px)',
        'grid-pattern-dark': 'radial-gradient(rgba(148, 163, 184, 0.07) 1px, transparent 1px)',
      }
    },
  },
  plugins: [],
}
