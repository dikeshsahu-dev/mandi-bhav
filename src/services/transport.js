// Transportation distance layers, honest by source:
// 1. Google Maps Distance Matrix, only with the user's own API key.
// 2. OpenStreetMap Nominatim geocoding + OSRM road routing, no key needed.
// 3. Existing dispatch estimates, labelled as estimates.
// A distance is only ever labelled with the source that actually produced it.

export const GOOGLE_MAPS_KEY_STORAGE_KEY = 'mandi_bhav_google_maps_key_v1'
export const TRANSPORT_CACHE_STORAGE_KEY = 'mandi_bhav_transport_cache_v1'

import { MANDI_DETAILS } from '../data/seedData'

// Approximate mandi locations (city/market area), used as routing
// destinations for every seeded Chhattisgarh mandi.
export const MANDI_COORDS = Object.fromEntries(
  Object.values(MANDI_DETAILS).map((mandi) => [
    mandi.name,
    {
      lat: mandi.lat,
      lng: mandi.lng,
      label: `${mandi.market}, ${mandi.name}, Chhattisgarh`,
    },
  ]),
)

const cleanText = (value, max = 160) =>
  typeof value === 'string' ? value.trim().slice(0, max) : String(value ?? '').trim().slice(0, max)

// Freight per quintal derived from the existing dispatch estimate table
// (8 km -> Rs35, 24 km -> Rs75, 56 km -> Rs145, 78 km -> Rs195),
// so real distances price consistently with the estimates they replace.
export function freightPerQuintalFromDistance(distanceKm) {
  const km = Math.max(0, Number(distanceKm) || 0)
  return Math.max(25, Math.round(15 + 2.3 * km))
}

export function buildGoogleDirectionsUrl({ origin, mandi }) {
  const destination = MANDI_COORDS[mandi]?.label || `${mandi} Mandi, Chhattisgarh`
  const params = new URLSearchParams({ api: '1', destination })
  const from = cleanText(origin)
  if (from) params.set('origin', from)
  return `https://www.google.com/maps/dir/?${params.toString()}`
}

export function buildNominatimUrl(place) {
  const query = `${cleanText(place)}, Chhattisgarh, India`
  const params = new URLSearchParams({
    format: 'jsonv2',
    limit: '1',
    countrycodes: 'in',
    q: query,
  })
  return `https://nominatim.openstreetmap.org/search?${params.toString()}`
}

export function buildOsrmUrl(from, to) {
  return `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false`
}

function validCoords(lat, lng) {
  const la = Number(lat)
  const ln = Number(lng)
  if (!Number.isFinite(la) || !Number.isFinite(ln)) return null
  if (la < 6 || la > 38 || ln < 68 || ln > 98) return null // India bounding box
  return { lat: la, lng: ln }
}

export function parseNominatimResult(payload) {
  if (!Array.isArray(payload) || payload.length === 0) return null
  return validCoords(payload[0]?.lat, payload[0]?.lon)
}

export function parseOsrmRoute(payload) {
  const route = payload?.routes?.[0]
  const meters = Number(route?.distance)
  const seconds = Number(route?.duration)
  if (!Number.isFinite(meters) || meters <= 0) return null
  return {
    distanceKm: Math.round((meters / 1000) * 10) / 10,
    durationMin: Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds / 60) : null,
  }
}

function toDistanceEntry(route, source) {
  return {
    distanceKm: route.distanceKm,
    durationMin: route.durationMin ?? null,
    freightPerQuintal: freightPerQuintalFromDistance(route.distanceKm),
    source,
  }
}

// --- Cache (geocode + routes per place), sanitized on read ---

function defaultStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadTransportCache(storage = defaultStorage()) {
  try {
    const parsed = JSON.parse(storage?.getItem(TRANSPORT_CACHE_STORAGE_KEY) || 'null')
    if (!parsed || typeof parsed !== 'object') return {}
    const clean = {}
    for (const [place, entry] of Object.entries(parsed)) {
      if (!entry || typeof entry !== 'object' || !entry.distances) continue
      const distances = {}
      for (const [mandi, d] of Object.entries(entry.distances)) {
        const km = Number(d?.distanceKm)
        if (Number.isFinite(km) && km > 0 && km < 2000) {
          distances[mandi] = toDistanceEntry(
            { distanceKm: km, durationMin: Number(d.durationMin) || null },
            d.source === 'google' ? 'google' : 'osm',
          )
        }
      }
      if (Object.keys(distances).length > 0) {
        clean[place] = { distances, source: entry.source === 'google' ? 'google' : 'osm', fetchedAt: Number(entry.fetchedAt) || null }
      }
    }
    return clean
  } catch {
    return {}
  }
}

function saveTransportCache(cache, storage = defaultStorage()) {
  try {
    storage?.setItem(TRANSPORT_CACHE_STORAGE_KEY, JSON.stringify(cache))
  } catch {
    // Cache is optional.
  }
}

const cacheKeyFor = (place, source, coords) => `${source}:${cleanText(place).toLowerCase()}${coords ? `@${Number(coords.lat).toFixed(4)},${Number(coords.lng).toFixed(4)}` : ''}`

// --- Layer 2: OpenStreetMap + OSRM, no key ---

export async function fetchOsmDistances({ place, mandis, fetchImpl = globalThis.fetch, originCoords } = {}) {
  const from = cleanText(place)
  if (!from) return { status: 'no-place', distances: {} }
  if (typeof fetchImpl !== 'function') return { status: 'network-error', distances: {} }
  try {
    // Selected place coordinates are used directly, no re-geocoding.
    let origin = validCoords(originCoords?.lat, originCoords?.lng)
    if (!origin) {
      const geoResponse = await fetchImpl(buildNominatimUrl(from), {
        headers: { Accept: 'application/json' },
      })
      if (!geoResponse.ok) return { status: 'network-error', distances: {} }
      origin = parseNominatimResult(await geoResponse.json())
    }
    if (!origin) return { status: 'place-not-found', distances: {} }

    const distances = {}
    for (const mandi of mandis) {
      const dest = MANDI_COORDS[mandi]
      if (!dest) continue
      try {
        const routeResponse = await fetchImpl(buildOsrmUrl(origin, dest), {
          headers: { Accept: 'application/json' },
        })
        if (!routeResponse.ok) continue
        const route = parseOsrmRoute(await routeResponse.json())
        if (route) distances[mandi] = toDistanceEntry(route, 'osm')
      } catch {
        // One mandi failing does not sink the others.
      }
    }
    if (Object.keys(distances).length === 0) return { status: 'network-error', distances: {} }
    return { status: 'ok', distances }
  } catch {
    return { status: 'network-error', distances: {} }
  }
}

// --- Layer 1: Google Maps Distance Matrix, user's own key ---

export function parseGoogleDistanceMatrix(response, mandis) {
  const elements = response?.rows?.[0]?.elements
  if (!Array.isArray(elements)) return {}
  const distances = {}
  mandis.forEach((mandi, index) => {
    const element = elements[index]
    const meters = Number(element?.distance?.value)
    if (element?.status !== 'OK' || !Number.isFinite(meters) || meters <= 0) return
    const seconds = Number(element?.duration?.value)
    distances[mandi] = toDistanceEntry(
      {
        distanceKm: Math.round((meters / 1000) * 10) / 10,
        durationMin: Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds / 60) : null,
      },
      'google',
    )
  })
  return distances
}

let mapsApiPromise = null

export function loadGoogleMapsApi(apiKey) {
  if (typeof window === 'undefined') return Promise.reject(new Error('no-window'))
  if (window.google?.maps?.DistanceMatrixService) return Promise.resolve(window.google.maps)
  if (mapsApiPromise) return mapsApiPromise
  mapsApiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`
    script.async = true
    script.onload = () => {
      if (window.google?.maps?.DistanceMatrixService) resolve(window.google.maps)
      else reject(new Error('maps-load-failed'))
    }
    script.onerror = () => {
      mapsApiPromise = null
      reject(new Error('maps-load-failed'))
    }
    document.head.appendChild(script)
  })
  return mapsApiPromise
}

export async function fetchGoogleDistances({ apiKey, place, mandis, serviceFactory, originCoords } = {}) {
  const from = cleanText(place)
  if (!cleanText(apiKey, 300)) return { status: 'no-key', distances: {} }
  if (!from) return { status: 'no-place', distances: {} }
  try {
    const service = serviceFactory
      ? serviceFactory()
      : new (await loadGoogleMapsApi(cleanText(apiKey, 300))).DistanceMatrixService()
    const destinations = mandis.map(
      (mandi) => MANDI_COORDS[mandi]?.label || `${mandi} Mandi, Chhattisgarh`,
    )
    const response = await new Promise((resolve, reject) => {
      service.getDistanceMatrix(
        {
          origins: [validCoords(originCoords?.lat, originCoords?.lng) ? `${originCoords.lat},${originCoords.lng}` : `${from}, Chhattisgarh, India`],
          destinations,
          travelMode: 'DRIVING',
          unitSystem: 0, // metric
        },
        (result, status) => {
          if (status === 'OK' && result) resolve(result)
          else reject(new Error(status || 'google-error'))
        },
      )
    })
    const distances = parseGoogleDistanceMatrix(response, mandis)
    if (Object.keys(distances).length === 0) return { status: 'empty', distances: {} }
    return { status: 'ok', distances }
  } catch (error) {
    const message = String(error?.message || '')
    return {
      status: message.includes('REQUEST_DENIED') || message.includes('OVER_QUERY_LIMIT')
        ? 'invalid-key'
        : 'network-error',
      distances: {},
    }
  }
}

// --- Source selection: Google (own key) -> OSM -> estimate ---

export async function resolveDistances({
  place,
  mandis,
  googleKey = '',
  fetchImpl = globalThis.fetch,
  googleServiceFactory,
  storage,
  originCoords,
} = {}) {
  const from = cleanText(place)
  if (!from) return { source: 'estimate', status: 'no-place', distances: {} }
  const cache = loadTransportCache(storage)

  if (cleanText(googleKey, 300)) {
    const cachedGoogle = cache[cacheKeyFor(from, 'google', originCoords)]
    if (cachedGoogle) return { source: 'google', status: 'ok', distances: cachedGoogle.distances }
    const google = await fetchGoogleDistances({
      originCoords,
      apiKey: googleKey,
      place: from,
      mandis,
      serviceFactory: googleServiceFactory,
    })
    if (google.status === 'ok') {
      cache[cacheKeyFor(from, 'google', originCoords)] = { distances: google.distances, source: 'google', fetchedAt: Date.now() }
      saveTransportCache(cache, storage)
      return { source: 'google', status: 'ok', distances: google.distances }
    }
    // Fall through to OSM, keeping the honest Google status for display.
    const osm = await fetchOsmDistances({ place: from, mandis, fetchImpl, originCoords })
    if (osm.status === 'ok') {
      cache[cacheKeyFor(from, 'osm', originCoords)] = { distances: osm.distances, source: 'osm', fetchedAt: Date.now() }
      saveTransportCache(cache, storage)
      return { source: 'osm', status: 'ok', googleStatus: google.status, distances: osm.distances }
    }
    return { source: 'estimate', status: osm.status, googleStatus: google.status, distances: {} }
  }

  const cachedOsm = cache[cacheKeyFor(from, 'osm', originCoords)]
  if (cachedOsm) return { source: 'osm', status: 'ok', distances: cachedOsm.distances }
  const osm = await fetchOsmDistances({ place: from, mandis, fetchImpl, originCoords })
  if (osm.status === 'ok') {
    cache[cacheKeyFor(from, 'osm', originCoords)] = { distances: osm.distances, source: 'osm', fetchedAt: Date.now() }
    saveTransportCache(cache, storage)
    return { source: 'osm', status: 'ok', distances: osm.distances }
  }
  return { source: 'estimate', status: osm.status, distances: {} }
}

// --- Google key storage, device only ---

export function loadGoogleMapsKey() {
  try {
    return cleanText(window.localStorage.getItem(GOOGLE_MAPS_KEY_STORAGE_KEY) || '', 300)
  } catch {
    return ''
  }
}

export function saveGoogleMapsKey(apiKey) {
  const key = cleanText(apiKey, 300)
  try {
    if (key) window.localStorage.setItem(GOOGLE_MAPS_KEY_STORAGE_KEY, key)
    else window.localStorage.removeItem(GOOGLE_MAPS_KEY_STORAGE_KEY)
  } catch {
    // The key remains only in memory for this session if storage is blocked.
  }
  return key
}

export function clearGoogleMapsKey() {
  return saveGoogleMapsKey('')
}

// --- Place autocomplete: Nominatim suggestions + Google Maps link ---
// Suggestions come from OpenStreetMap Nominatim (India, Chhattisgarh bias).
// Selecting one stores exact coordinates, so distance calculation never
// needs to geocode the typed name again. The Google Maps link opens the
// selected place on Google Maps for the user.

export function buildPlaceSearchUrl(query) {
  const params = new URLSearchParams({
    format: 'jsonv2',
    limit: '5',
    countrycodes: 'in',
    addressdetails: '1',
    // Chhattisgarh bounding box bias (left, top, right, bottom), not strict.
    viewbox: '80.2,24.1,84.4,17.8',
    q: `${cleanText(query)}, Chhattisgarh, India`,
  })
  return `https://nominatim.openstreetmap.org/search?${params.toString()}`
}

export function parsePlaceSuggestions(payload) {
  if (!Array.isArray(payload)) return []
  const seen = new Set()
  const suggestions = []
  for (const item of payload) {
    const coords = validCoords(item?.lat, item?.lon)
    if (!coords) continue
    const address = item?.address || {}
    const name = cleanText(
      item?.name || address.village || address.town || address.city || address.hamlet || '',
      80,
    )
    const district = cleanText(
      address.state_district || address.county || address.district || '',
      60,
    )
    const state = cleanText(address.state || '', 60)
    const label = cleanText(item?.display_name || [name, district, state].filter(Boolean).join(', '), 160)
    if (!name && !label) continue
    const key = `${coords.lat.toFixed(4)},${coords.lng.toFixed(4)}`
    if (seen.has(key)) continue
    seen.add(key)
    suggestions.push({
      name: name || label.split(',')[0].trim(),
      district,
      state,
      label,
      lat: coords.lat,
      lng: coords.lng,
    })
    if (suggestions.length >= 5) break
  }
  return suggestions
}

export async function searchPlaces(query, fetchImpl = globalThis.fetch) {
  const text = cleanText(query)
  if (text.length < 3 || typeof fetchImpl !== 'function') return []
  try {
    const response = await fetchImpl(buildPlaceSearchUrl(text), {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) return []
    return parsePlaceSuggestions(await response.json())
  } catch {
    return []
  }
}

export function buildGoogleMapsPlaceUrl(place) {
  const coords = validCoords(place?.lat, place?.lng)
  const query = coords
    ? `${coords.lat},${coords.lng}`
    : `${cleanText(place?.name || place)}, Chhattisgarh, India`
  const params = new URLSearchParams({ api: '1', query })
  return `https://www.google.com/maps/search/?${params.toString()}`
}
