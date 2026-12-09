import { MANDIS, MANDI_DETAILS } from '../data/seedData'
import { flattenCgMandis } from '../data/chhattisgarhMandis'
import { matchesMandiSearch } from './localizedNames'

// Built-in demo mandis carry their district in MANDI_DETAILS.

/**
 * Every mandi a user can pick from the dropdown:
 * built-in mandis first, then the Chhattisgarh registered (AGMARKNET
 * reporting) mandis with their district, then user-added mandis.
 * De-duplicated by name (case-insensitive); the earliest source wins so
 * Built-in mandis keep their entry and gain district info.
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
    push({ name, district: MANDI_DETAILS[name]?.district || '', source: 'builtin' })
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
  if (!String(query || '').trim()) return options
  return options.filter((option) => matchesMandiSearch(option, query))
}

export function findMandiOption(options, name) {
  const key = String(name || '').trim().toLowerCase()
  if (!key) return null
  return options.find((option) => option.name.toLowerCase() === key) || null
}
