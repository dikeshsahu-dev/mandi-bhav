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
        page: '#FFFBEB',
        hairline: '#E5E0D5',
        ink: '#111827',
        muted: '#57534E',
        terminal: {
          kaala: '#111827',
          kaalaSoft: '#1F2937',
          peela: '#FACC15',
          peelaLight: '#FEF3C7',
          up: '#15803D',
          down: '#B91C1C',
        },
      },
    },
  },
  plugins: [],
}
