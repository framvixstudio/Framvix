/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#FFFAF4',
        charcoal: '#F7F0FF',
        elevated: '#FFFFFF',
        ivory: '#2C2730',
        muted: '#776F7B',
        copper: '#9A78CA',
        'copper-soft': '#EE987D',
        hairline: '#ECE3E9',
      },
      fontFamily: {
        serif: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.14em',
        widest2: '0.2em',
      },
      transitionTimingFunction: {
        cinematic: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
        playful: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
