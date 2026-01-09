/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom colors for the digital twin theme (Deep Grey Blue)
        primary: '#00a8ff',
        'tech-bg': '#0a0e17',
        'tech-card': '#0d1423',
        'tech-text': '#a4bad6',
        'tech-highlight': '#00a8ff',
        'tech-glow': '#37e6ff',
      },
      fontFamily: {
        sans: ['Rajdhani', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
