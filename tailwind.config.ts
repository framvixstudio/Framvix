/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#0B0B0C',
        charcoal: '#141416',
        elevated: '#1D1D20',
        ivory: '#F4F0E8',
        muted: '#A6A29A',
        copper: '#FF6347',
        'copper-soft': '#FF8B73',
        hairline: '#343437',
        bone: '#F2EFE8',
        ink: '#171716',
        vermilion: '#ED553B',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Manrope"', 'system-ui', '-apple-system', 'sans-serif'],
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
