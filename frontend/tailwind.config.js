/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14131A',
        bone: '#F5F3EE',
        panel: '#FFFFFF',
        violet: {
          DEFAULT: '#6C4CF1',
          dark: '#4C2FD1',
          light: '#EDE7FF',
        },
        coral: {
          DEFAULT: '#FF5A5F',
          dark: '#D93A3F',
          light: '#FFE3E4',
        },
        teal: {
          DEFAULT: '#00C2A8',
          dark: '#009684',
          light: '#D9FBF4',
        },
      },
      fontFamily: {
        display: ['"Archivo Black"', '"Space Grotesk"', 'sans-serif'],
        heading: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        brut: '5px 5px 0 0 #14131A',
        'brut-sm': '3px 3px 0 0 #14131A',
        'brut-lg': '8px 8px 0 0 #14131A',
        'brut-violet': '5px 5px 0 0 #6C4CF1',
        'brut-coral': '5px 5px 0 0 #FF5A5F',
        'brut-teal': '5px 5px 0 0 #00C2A8',
      },
      borderWidth: {
        3: '3px',
      },
    },
  },
  plugins: [],
};
