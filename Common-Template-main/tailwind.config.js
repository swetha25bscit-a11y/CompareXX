/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eefaf6',
          100: '#d5f2e7',
          200: '#afe5d2',
          300: '#7ad1b6',
          400: '#45b797',
          500: '#219b7b',
          600: '#147d64',
          700: '#126452',
          800: '#115043',
          900: '#104238',
          950: '#072520',
        },
        slate: {
          850: '#141c2b',
          925: '#0c1220',
          950: '#070b14',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.03)',
        soft: '0 8px 30px rgba(15, 23, 42, 0.06)',
        glow: '0 0 0 1px rgba(33, 155, 123, 0.16), 0 8px 24px rgba(33, 155, 123, 0.14)',
      },
    },
  },
  plugins: [],
};
