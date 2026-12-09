import {
  DISTRICT_HINDI_NAMES,
  LANGUAGE_CODES,
  MARKET_HINDI_NAMES,
  ORIGIN_NAMES,
  SEED_VEGETABLE_KEYS,
  VEGETABLE_ALIASES,
  VEGETABLE_NAMES,
} from '../data/vegetableNames'
import { MANDI_DETAILS } from '../data/seedData'

export { LANGUAGE_CODES }

const DEVANAGARI_LANGS = new Set(['hi', 'cg', 'mr'])

export function normalizeName(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[()[\]{}.,/\\|_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function titleCaseEnglish(value) {
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((word) =>
      word
        .split('-')
        .map((part) =>
          part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : part,
        )
        .join('-'),
    )
    .join(' ')
}

// Every searchable term for a canonical vegetable: all 14 localized names,
// input aliases, the canonical key and any seed id that maps to it.
function canonicalTerms(key) {
  const localized = VEGETABLE_NAMES[key] ? Object.values(VEGETABLE_NAMES[key]) : []
  const aliases = VEGETABLE_ALIASES[key] || []
  const seedIds = Object.entries(SEED_VEGETABLE_KEYS)
    .filter(([, canonical]) => canonical === key)
    .map(([seedId]) => seedId)
  return [key, ...seedIds, ...localized, ...aliases]
}

const EXACT_TERM_TO_KEY = new Map()
for (const key of Object.keys(VEGETABLE_NAMES)) {
  for (const term of canonicalTerms(key)) {
    const normalized = normalizeName(term)
    if (normalized && !EXACT_TERM_TO_KEY.has(normalized)) {
      EXACT_TERM_TO_KEY.set(normalized, key)
    }
  }
}

// Longest-first so specific names win ("patta gobhi" cabbage before
// "gobhi" cauliflower, "spring onion" before "onion").
const TERM_INDEX = [...EXACT_TERM_TO_KEY.entries()]
  .map(([term, key]) => ({ term, key }))
  .sort((a, b) => b.term.length - a.term.length)

function keyForText(text) {
  const normalized = normalizeName(text)
  if (!normalized) return null
  if (VEGETABLE_NAMES[normalized]) return normalized
  if (SEED_VEGETABLE_KEYS[normalized]) return SEED_VEGETABLE_KEYS[normalized]
  if (EXACT_TERM_TO_KEY.has(normalized)) return EXACT_TERM_TO_KEY.get(normalized)
  const padded = ` ${normalized} `
  for (const { term, key } of TERM_INDEX) {
    if (term.length < 3) continue
    const isLatin = [...term].every((ch) => ch.charCodeAt(0) < 128)
    const hit = isLatin ? padded.includes(` ${term} `) : normalized.includes(term)
    if (hit) return key
  }
  return null
}

function vegetableFields(veg) {
  if (!veg || typeof veg !== 'object') return []
  return [
    veg.id,
    veg.vegetableId,
    veg.english,
    veg.vegetableEnglish,
    veg.hindi,
    veg.vegetableHindi,
    veg.hindiDevanagari,
    veg.name,
    veg.vegetableLabel,
    veg.vegLabel,
    veg.label,
  ].filter(Boolean)
}

export function canonicalVegetableKey(veg) {
  if (typeof veg === 'string') return keyForText(veg)
  if (!veg || typeof veg !== 'object') return null
  const id = String(veg.id || veg.vegetableId || '').trim().toLowerCase()
  if (VEGETABLE_NAMES[id]) return id
  if (SEED_VEGETABLE_KEYS[id]) return SEED_VEGETABLE_KEYS[id]
  for (const field of vegetableFields(veg)) {
    const key = keyForText(field)
    if (key) return key
  }
  return null
}

/**
 * Display name of a vegetable in the selected UI language.
 * Accepts a vegetable object, an availability request, a govt commodity
 * string, or a plain name in any language. Known vegetables localize in
 * all 14 languages; user-added vegetables keep the entered name, showing
 * the English name (Title Case) when the UI language is English.
 */
export function vegName(veg, language = 'hi') {
  const lang = LANGUAGE_CODES.includes(language) ? language : 'hi'
  const key = canonicalVegetableKey(veg)
  if (key) {
    const localized = VEGETABLE_NAMES[key][lang] || VEGETABLE_NAMES[key].en
    return lang === 'en' ? titleCaseEnglish(localized) : localized
  }
  if (typeof veg === 'string') {
    return lang === 'en' ? titleCaseEnglish(veg) : veg
  }
  const english = veg?.english || veg?.vegetableEnglish || ''
  const hindi = veg?.hindi || veg?.vegetableHindi || ''
  const devanagari = veg?.hindiDevanagari || ''
  if (lang === 'en') return titleCaseEnglish(english || hindi || veg?.name || '')
  if (DEVANAGARI_LANGS.has(lang)) {
    return devanagari || hindi || titleCaseEnglish(english)
  }
  return titleCaseEnglish(english) || hindi || devanagari || veg?.name || ''
}

export function vegSearchTerms(veg) {
  const terms = new Set()
  const key = canonicalVegetableKey(veg)
  if (key) {
    for (const term of canonicalTerms(key)) terms.add(normalizeName(term))
  }
  if (veg && typeof veg === 'object') {
    for (const field of [...vegetableFields(veg), veg.code]) {
      if (field) terms.add(normalizeName(field))
    }
  } else if (veg) {
    terms.add(normalizeName(veg))
  }
  return [...terms].filter(Boolean)
}

/**
 * Search matching stays language-agnostic: a query in any language or
 * script (Tamatar, Tomato, टमाटर, தக்காளி, code TMTR) matches the same
 * vegetable, while the displayed name follows the selected UI language.
 */
export function matchesVegetableSearch(veg, query) {
  const needle = normalizeName(query)
  if (!needle) return true
  return vegSearchTerms(veg).some((term) => term.includes(needle))
}

export function localizeVegetableList(text, language = 'hi') {
  return String(text || '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => vegName(part, language))
    .join(', ')
}

function translatedOrNull(translate, key) {
  if (typeof translate !== 'function') return null
  const value = translate(key)
  return value && value !== key ? value : null
}

/**
 * Display name of a mandi/market. Hindi for hi/cg/mr where a Hindi name
 * is known, the i18n mandi.* translation when the caller passes t(),
 * otherwise the English name. User-added mandis keep their entered name.
 */
export function mandiName(name, language = 'hi', translate) {
  const raw = String(name?.name || name || '').trim()
  if (!raw) return ''
  const fromI18n = translatedOrNull(translate, `mandi.${raw.toLowerCase()}`)
  if (fromI18n) return fromI18n
  if (DEVANAGARI_LANGS.has(language)) {
    const detail = MANDI_DETAILS[raw]
    if (detail?.hindi) return detail.hindi.replace(/\s*मंडी\s*$/, '')
    if (MARKET_HINDI_NAMES[raw]) return MARKET_HINDI_NAMES[raw]
  }
  return raw
}

export function districtName(name, language = 'hi') {
  const raw = String(name || '').trim()
  if (!raw) return ''
  if (DEVANAGARI_LANGS.has(language) && DISTRICT_HINDI_NAMES[raw]) {
    return DISTRICT_HINDI_NAMES[raw]
  }
  return raw
}

export function originName(origin, language = 'hi', translate) {
  if (!origin) return ''
  if (typeof origin === 'string') return origin
  const fromI18n = translatedOrNull(translate, `origin.${origin.id}`)
  // The bundled origin.* keys only cover the oldest origins; prefer the
  // full origin table for Hindi so new collection points localize too.
  const table = ORIGIN_NAMES[origin.id]
  if (DEVANAGARI_LANGS.has(language) && table?.hi) return table.hi
  if (fromI18n) return fromI18n
  if (language === 'en' && table?.en) return table.en
  return origin.label || table?.en || ''
}

export function mandiSearchTerms(option) {
  const name = String(option?.name || option?.market || option || '')
  const district = String(option?.district || '')
  return [
    name,
    district,
    MARKET_HINDI_NAMES[name],
    DISTRICT_HINDI_NAMES[district],
    MANDI_DETAILS[name]?.hindi,
    MANDI_DETAILS[name]?.market,
  ]
    .filter(Boolean)
    .map(normalizeName)
}

export function matchesMandiSearch(option, query) {
  const needle = normalizeName(query)
  if (!needle) return true
  return mandiSearchTerms(option).some((term) => term.includes(needle))
}
