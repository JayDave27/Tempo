/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1A3C34',
          light: '#E8F0ED',
          dark: '#0F2A21',
        },
        surface: '#FFFFFF',
        background: '#F8FAF9',
        border: '#E5E7EB',
        'text-primary': '#1A1A1A',
        'text-muted': '#6B7280',
        'session-deep': '#C5E1D4',
        'session-creative': '#E2D4F7',
        'session-admin': '#D0E1F9',
        'session-learning': '#E8F0B3',
        'session-meetings': '#FAD4D4',
        'quality-high': '#1A3C34',
        'quality-medium': '#F59E0B',
        'quality-low': '#EF4444',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
