/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        soc: {
          bg: '#0b1120',
          panel: '#111827',
          card: '#162032',
          border: '#1f2d45',
          accent: '#38bdf8',
        },
      },
    },
  },
  plugins: [],
};
