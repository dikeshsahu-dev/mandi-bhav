// Pure helpers for voice reply rendering and speech voice selection.

// Split reply text into plain and number parts for bidi isolation.
// The number pattern must NOT swallow surrounding spaces: an earlier
// pattern with \s inside ate the space after numbers, rendering
// "2,800रुपये" instead of "2,800 रुपये" in Devanagari replies.
const NUMBER_PATTERN = /(₹?\d(?:[\d,]*\d)?(?:\.\d+)?%?)/g

export function splitNumberParts(text) {
  return String(text)
    .split(NUMBER_PATTERN)
    .filter((part) => part !== '')
    .map((part) => ({ text: part, isNumber: /\d/.test(part) }))
}

// Pick the best text-to-speech voice for a locale such as hi-IN.
// Exact language+region match first, then same language, preferring
// on-device (localService) voices. Returns null when nothing matches,
// so the caller can still set utterance.lang and let the browser choose.
export function pickVoice(voices, locale) {
  if (!Array.isArray(voices) || !locale) return null
  const target = String(locale).toLowerCase().replace('_', '-')
  const language = target.split('-')[0]
  const norm = (voice) => String(voice.lang || '').toLowerCase().replace('_', '-')
  const exact = voices.filter((voice) => norm(voice) === target)
  const sameLanguage = voices.filter((voice) => norm(voice).split('-')[0] === language)
  for (const pool of [exact, sameLanguage]) {
    if (pool.length === 0) continue
    return pool.find((voice) => voice.localService) || pool[0]
  }
  return null
}
