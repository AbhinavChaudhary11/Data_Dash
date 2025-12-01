/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'pastel-pink': '#FFF7FB',
        'pastel-mint': '#F7FEFF',
        'pastel-cream': '#FEF9F3',
        'accent-mint': '#A2D5C6',
        'accent-rose': '#FFD6E0',
        'accent-lavender': '#C7D2FE',
        'muted-text': '#6B7280',
      },
      borderRadius: {
        '2xl': '1rem',
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.08)',
        'medium': '0 4px 12px rgba(0, 0, 0, 0.1)',
      },
    },
  },
  plugins: [],
}
