import { MANDIS, VEGETABLES } from '../data/seedData'
import { canonicalVegetableKey, normalizeName, vegSearchTerms } from './localizedNames'

export const CUSTOM_MANDIS_KEY = 'mandi_bhav_custom_mandis'
export const CUSTOM_VEGETABLES_KEY = 'mandi_bhav_custom_vegetables'

function cleanText(value, maxLength = 60) {
  return String(value || '').trim().replace(/\s+/g, ' ').slice(0, maxLength)
}

export function sanitizeCustomMandis(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set(MANDIS.map((m) => m.toLowerCase()))
  const result = []
  for (const item of value) {
    const name = cleanText(item?.name)
    const place = cleanText(item?.place)
    if (name.length < 2 || seen.has(name.toLowerCase())) continue
    seen.add(name.toLowerCase())
    result.push({ name, place, custom: true })
    if (result.length >= 20) break
  }
  return result
}

export function vegetableCodeFromEnglish(englishName, existingCodes = []) {
  const letters = String(englishName || '').toUpperCase().replace(/[^A-Z]/g, '')
  const base = (letters.slice(0, 3) || 'VEG').padEnd(3, 'X')
  const taken = new Set(existingCodes.map((c) => String(c).toUpperCase()))
  if (!taken.has(base)) return base
  for (let n = 2; n < 100; n += 1) {
    const candidate = `${base}${n}`
    if (!taken.has(candidate)) return candidate
  }
  return `${base}99`
}

export function sanitizeCustomVegetables(value) {
  if (!Array.isArray(value)) return []
  const seenIds = new Set(VEGETABLES.map((v) => v.id))
  const seenNames = new Set(VEGETABLES.flatMap((v) => vegSearchTerms(v)))
  const codes = VEGETABLES.map((v) => v.code)
  const result = []
  for (const item of value) {
    const hindi = cleanText(item?.hindi, 40)
    const english = cleanText(item?.english, 40)
    if (hindi.length < 2 || english.length < 2) continue
    if (seenNames.has(normalizeName(hindi)) || seenNames.has(normalizeName(english))) continue
    let id = cleanText(item?.id, 40).toLowerCase().replace(/[^a-z0-9-]/g, '')
    if (!id || seenIds.has(id)) {
      id = english.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom-veg'
      let suffix = 2
      const baseId = id
      while (seenIds.has(id)) {
        id = `${baseId}-${suffix}`
        suffix += 1
      }
    }
    const code = vegetableCodeFromEnglish(english, codes)
    codes.push(code)
    seenIds.add(id)
    for (const term of vegSearchTerms({ hindi, english })) seenNames.add(term)
    if (canonicalVegetableKey({ hindi, english })) {
      for (const term of vegSearchTerms(english)) seenNames.add(term)
    }
    result.push({
      id,
      code,
      hindi,
      english,
      hindiDevanagari: hindi,
      perishability: 0.5,
      custom: true,
    })
    if (result.length >= 30) break
  }
  return result
}

function loadJson(key) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage blocked; custom entries still apply for this session
  }
}

export function loadCustomMandis() {
  return sanitizeCustomMandis(loadJson(CUSTOM_MANDIS_KEY))
}

export function saveCustomMandis(mandis) {
  saveJson(CUSTOM_MANDIS_KEY, sanitizeCustomMandis(mandis))
}

export function loadCustomVegetables() {
  return sanitizeCustomVegetables(loadJson(CUSTOM_VEGETABLES_KEY))
}

export function saveCustomVegetables(vegetables) {
  saveJson(CUSTOM_VEGETABLES_KEY, sanitizeCustomVegetables(vegetables))
}
