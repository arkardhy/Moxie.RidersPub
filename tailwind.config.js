/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        jakarta: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        'rich-black': '#071114',
        'smoky-black': '#16110E',
        'khaki': '#C2B9A2',
        'lion': '#B79C85',
        'bone': '#D3CCB6',
      },
    },
  },
  plugins: [],
};