/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'Segoe UI', 'sans-serif'] },
      colors: {
        navy: { 950: '#0a1230', 900: '#0f1b3d', 800: '#16254f', 700: '#1f3166' },
        brand: { 50: '#f3effe', 100: '#e7defd', 500: '#7c5cf0', 600: '#6a45e8', 700: '#5732cc' },
      },
      boxShadow: { soft: '0 4px 24px -6px rgba(15, 27, 61, 0.10)' },
    },
  },
  plugins: [],
};
