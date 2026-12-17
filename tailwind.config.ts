import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#FAF5EC',
          200: '#F3E9D8',
          300: '#E7D5BA',
        },
        burgundy: {
          50: '#FAF2F4',
          100: '#F3E1E6',
          200: '#E4C1CB',
          400: '#A6546A',
          500: '#7D2E46',
          600: '#652236',
          700: '#4E1929',
        },
        gold: {
          300: '#DFC99B',
          400: '#C9A96E',
          500: '#B08D4F',
          600: '#8E6F3A',
        },
        ink: {
          400: '#6E6259',
          600: '#423933',
          800: '#261F1B',
          900: '#181310',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        paper: '0 10px 35px -10px rgba(38, 31, 27, 0.12), 0 2px 10px -2px rgba(38, 31, 27, 0.05)',
        envelope: '0 20px 50px -12px rgba(78, 25, 41, 0.18)',
      },
    },
  },
  plugins: [],
};

export default config;
