/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FEFDFB',
          100: '#FAF6EE',
          200: '#F3ECE0',
          300: '#E8DEC9',
        },
        sage: {
          50: '#F2F9F4',
          100: '#E2F3E7',
          200: '#C5E6CF',
          300: '#9BD4AE',
          400: '#68B984',
          500: '#439A64',
          600: '#317C4E',
          700: '#27623E',
          800: '#214E33',
          900: '#1B402A',
        },
        amberwarm: {
          50: '#FFF9EC',
          100: '#FEEFC7',
          500: '#D9822B',
          600: '#B8651B',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Nunito"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(45, 90, 62, 0.06), 0 2px 6px -1px rgba(45, 90, 62, 0.03)',
        card: '0 1px 3px rgba(33, 78, 51, 0.05), 0 8px 24px -6px rgba(33, 78, 51, 0.06)',
      },
    },
  },
  plugins: [],
};
