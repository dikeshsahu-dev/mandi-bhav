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
        page: '#FFFFFF',
        hairline: '#DDDDDD',
        ink: '#1A1A1A',
        muted: '#595959',
        igod: {
          primary: '#147CBD',
          primaryDark: '#0B5F94',
          borderBlue: '#5B9CC4',
          accent: '#F7941E',
          tint: '#EAF6FD',
          tintMid: '#D6EEFA',
          footer: '#263645',
          up: '#15803D',
          down: '#B91C1C',
        },
      },
    },
  },
  plugins: [],
}
