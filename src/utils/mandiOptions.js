import { MANDIS } from '../data/seedData'
import { flattenCgMandis } from '../data/chhattisgarhMandis'

// Built-in demo mandis and the district each sits in.
const BUILTIN_DISTRICTS = {
  Bhilai: 'Durg',
  Raipur: 'Raipur',
  Durg: 'Durg',
}

/**
 * Every mandi a user can pick from the dropdown:
 * built-in mandis first, then the Chhattisgarh registered (AGMARKNET
 * reporting) mandis with their district, then user-added mandis.
 * De-duplicated by name (case-insensitive); the earliest source wins so
 * Raipur/Durg keep their built-in entry and gain district info.
 */
export function buildRegisteredMandiOptions({ customMandis = [] } = {}) {
  const options = []
  const seen = new Set()

  const push = (option) => {
    const key = option.name.trim().toLowerCase()
    if (!key || seen.has(key)) return
    seen.add(key)
    options.push(option)
  }

  for (const name of MANDIS) {
    push({ name, district: BUILTIN_DISTRICTS[name] || '', source: 'builtin' })
  }
  for (const { market, district } of flattenCgMandis()) {
    push({ name: market, district, source: 'registered' })
  }
  for (const custom of customMandis) {
    const name = String(custom?.name || '').trim()
    if (!name) continue
    push({ name, district: String(custom?.place || '').trim(), source: 'user' })
  }
  return options
}

export function searchMandiOptions(options, query = '') {
  const needle = String(query || '').trim().toLowerCase()
  if (!needle) return options
  return options.filter(
    (option) =>
      option.name.toLowerCase().includes(needle) ||
      (option.district || '').toLowerCase().includes(needle),
  )
}

export function findMandiOption(options, name) {
  const key = String(name || '').trim().toLowerCase()
  if (!key) return null
  return options.find((option) => option.name.toLowerCase() === key) || null
}
