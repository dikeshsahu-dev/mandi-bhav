/**
 * Direct mandi / vegetable search parsing.
 *
 * A farmer may type a mandi, a vegetable, or both together, in any
 * supported language or script. Parsing resolves that free text to a
 * known mandi option and vegetable; display names are always rendered
 * afterwards in the selected app language.
 */
import {
  mandiSearchTerms,
  normalizeName,
  vegSearchTerms,
} from './localizedNames'

const RECENT_KEY = 'mandi_bhav_recent_searches'

function termInQuery(query, term) {
  if (!term || term.length < 2) return false
  const isLatin = [...term].every((ch) => ch.charCodeAt(0) < 128)
  return isLatin ? ` ${query} `.includes(` ${term} `) : query.includes(term)
}

function bestInQuery(query, items, termsFor) {
  let best = null
  for (const item of items) {
    const terms = termsFor(item)
    terms.forEach((term, index) => {
      if (!termInQuery(query, term)) return
      // Name terms outrank district/alias terms of the same length.
      const score = term.length * 10 - index
      if (!best || score > best.score) best = { item, score }
    })
  }
  return best?.item || null
}

/**
 * Parse a free-text query in any language/script.
 * "Raipur Tamatar", "टमाटर रायपुर" and "Tomato Raipur" all resolve to
 * the same mandi + vegetable pair; either side may be absent.
 */
export function parseSearchQuery(query, { mandiOptions = [], vegetables = [] } = {}) {
  const normalized = normalizeName(query)
  if (!normalized) return { mandi: null, vegetable: null }
  return {
    mandi: bestInQuery(normalized, mandiOptions, mandiSearchTerms),
    vegetable: bestInQuery(normalized, vegetables, vegSearchTerms),
  }
}

function suggestionScore(query, terms) {
  let best = 0
  terms.forEach((term, index) => {
    if (!term || !term.includes(query)) return
    let score = 50
    if (term === query) score = 100
    else if (term.startsWith(query)) score = 80
    score -= index
    if (score > best) best = score
  })
  return best
}

export function getSearchSuggestions(
  query,
  { mandiOptions = [], vegetables = [], limit = 6 } = {},
) {
  const normalized = normalizeName(query)
  if (!normalized) return { mandis: [], vegetables: [] }
  const mandis = mandiOptions
    .map((option) => ({ option, score: suggestionScore(normalized, mandiSearchTerms(option)) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ option }) => option)
  const vegs = vegetables
    .map((vegetable) => ({
      vegetable,
      score: suggestionScore(normalized, vegSearchTerms(vegetable)),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ vegetable }) => vegetable)
  return { mandis, vegetables: vegs }
}

export function loadRecentSearches(storage = globalThis.localStorage) {
  try {
    const parsed = JSON.parse(storage?.getItem(RECENT_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function saveRecentSearch(label, storage = globalThis.localStorage) {
  const clean = String(label || '').trim()
  if (!clean) return loadRecentSearches(storage)
  const next = [clean, ...loadRecentSearches(storage).filter((item) => item !== clean)].slice(0, 5)
  try {
    storage?.setItem(RECENT_KEY, JSON.stringify(next))
  } catch {
    // Recent searches are a convenience only; never break search for them.
  }
  return next
}
