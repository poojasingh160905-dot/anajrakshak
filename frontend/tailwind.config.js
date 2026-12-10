/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#06110d',
          900: '#0b1c15',
          800: '#10291f',
          700: '#16382b',
          600: '#1f4d3b',
        },
        gold: {
          300: '#f3d97d',
          400: '#e5c158',
          500: '#d4aa38',
        },
        sage: {
          200: '#cbe0d4',
          300: '#9cb8aa',
          400: '#729483',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
