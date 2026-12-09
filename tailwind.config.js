/** @type {import('tailwindcss').Config} */

const NOTO_SCRIPT_FONTS = [
  'Noto Sans Devanagari',
  'Noto Sans Bengali',
  'Noto Sans Gurmukhi',
  'Noto Sans Gujarati',
  'Noto Sans Oriya',
  'Noto Sans Tamil',
  'Noto Sans Telugu',
  'Noto Sans Kannada',
  'Noto Sans Malayalam',
  'Noto Nastaliq Urdu',
]

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Fraunces', ...NOTO_SCRIPT_FONTS, 'Georgia', 'serif'],
        sans: ['Inter', ...NOTO_SCRIPT_FONTS, 'system-ui', '-apple-system', 'sans-serif'],
        mono: [
          'IBM Plex Mono',
          ...NOTO_SCRIPT_FONTS,
          'ui-monospace',
          'SFMono-Regular',
          'monospace',
        ],
      },
      colors: {
        page: '#F0F9FF',
        hairline: '#E4E7EC',
        ink: '#101828',
        muted: '#475467',
        terminal: {
          green: '#0B2A4A',
          greenDark: '#08203A',
          marigold: '#F97316',
          marigoldLight: '#FFF1E6',
          up: '#15803D',
          down: '#B91C1C',
        },
      },
    },
  },
  plugins: [],
}
