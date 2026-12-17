/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#FBF8F6',
        charcoal: '#FFFFFF',
        elevated: '#FFFDFB',
        ivory: '#302B36',
        muted: '#817887',
        copper: '#F07D64',
        'copper-soft': '#FFA38D',
        hairline: '#EEE6E8',
        bone: '#FFF6F1',
        ink: '#302B36',
        vermilion: '#EF806C',
      },
      fontFamily: {
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans: ['"Nunito"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.19em',
        widest2: '0.32em',
      },
      transitionTimingFunction: {
        cinematic: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
