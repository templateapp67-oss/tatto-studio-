/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      colors: {
        ink: {
          50: '#f6f5f3',
          100: '#e9e7e2',
          200: '#d2cec5',
          300: '#a8a298',
          400: '#807a70',
          500: '#5c574f',
          600: '#3f3a34',
          700: '#2b2722',
          800: '#1a1815',
          900: '#0f0e0c',
          950: '#070605',
        },
        bone: {
          50: '#fbfaf7',
          100: '#f3efe7',
          200: '#e6dfd1',
          300: '#d3c8b3',
        },
        accent: {
          gold: '#c8a96a',
          rust: '#a04a32',
          clay: '#b8745a',
        },
      },
      letterSpacing: {
        'widest-2': '0.25em',
        'widest-3': '0.35em',
      },
      animation: {
        'fade-up': 'fadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fadeIn 0.5s ease-out both',
        'scale-in': 'scaleIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        'slow-zoom': 'slowZoom 18s ease-out infinite alternate',
        'shimmer': 'shimmer 2.4s linear infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        slowZoom: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.08)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        'soft': '0 1px 2px rgba(15,14,12,0.04), 0 8px 24px rgba(15,14,12,0.06)',
        'card': '0 1px 2px rgba(15,14,12,0.04), 0 12px 40px rgba(15,14,12,0.08)',
        'lift': '0 2px 6px rgba(15,14,12,0.06), 0 24px 60px rgba(15,14,12,0.12)',
        'inset-line': 'inset 0 -1px 0 rgba(15,14,12,0.06)',
      },
    },
  },
  plugins: [],
};
