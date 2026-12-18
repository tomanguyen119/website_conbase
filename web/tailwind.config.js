/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#0B3D91', 50: '#EEF3FB', 100: '#D6E2F5', 200: '#ADC4EA', 600: '#0B3D91', 700: '#0A3580', 800: '#082653', 900: '#061B3B' },
        accent: { DEFAULT: '#FF8A00', 50: '#FFF4E5', 600: '#E67A00', 700: '#9A4F00' },
        navy: '#082653',
        canvas: '#F2F4F8',
        ink: { DEFAULT: '#1E293B', muted: '#475569', soft: '#64748B' },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Manrope Variable"', 'Manrope', '"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      maxWidth: { site: '1240px' },
      boxShadow: { card: '0 1px 2px rgba(8,38,83,.06), 0 8px 24px -12px rgba(8,38,83,.18)', shot: '0 24px 60px -20px rgba(8,38,83,.35)' },
    },
  },
  plugins: [],
};
