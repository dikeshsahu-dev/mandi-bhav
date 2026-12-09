/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Fraunces', 'Noto Sans Devanagari', 'Georgia', 'serif'],
        sans: ['Inter', 'Noto Sans Devanagari', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['IBM Plex Mono', 'Noto Sans Devanagari', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        cream: '#FAF7F0',
        hairline: '#E5DFD3',
        ink: '#1C1917',
        muted: '#78716C',
        terminal: {
          green: '#14532D',
          greenDark: '#0F3F22',
          amber: '#D97706',
          amberLight: '#FEF3C7',
          up: '#15803D',
          down: '#B91C1C',
        },
      },
    },
  },
  plugins: [],
}
