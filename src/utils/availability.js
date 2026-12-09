import { getUnit } from './units'

export const AVAILABILITY_KEY = 'mandi_bhav_availability_v1'
export const AVAILABILITY_EVENT = 'mandi-bhav-availability'

function cleanText(value, maxLength = 60) {
  return String(value || '').trim().replace(/\s+/g, ' ').slice(0, maxLength)
}

export function sanitizeAvailabilityRequests(value) {
  if (!Array.isArray(value)) return []
  const result = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const vegetableHindi = cleanText(item.vegetableHindi, 40)
    const vegetableEnglish = cleanText(item.vegetableEnglish, 40)
    const quantity = Number(item.quantity)
    const place = cleanText(item.place)
    if (vegetableHindi.length < 2 || !(quantity > 0) || place.length < 2) continue
    const createdAt = Number(item.createdAt)
    result.push({
      id: cleanText(item.id, 60) || `avail-${createdAt || result.length}`,
      vegetableId: cleanText(item.vegetableId, 40) || null,
      vegetableHindi,
      vegetableEnglish: vegetableEnglish || vegetableHindi,
      quantity,
      unit: getUnit(item.unit).id,
      place,
      farmerName: cleanText(item.farmerName),
      createdAt: Number.isFinite(createdAt) && createdAt > 0 ? createdAt : Date.now(),
      seen: item.seen === true,
    })
    if (result.length >= 50) break
  }
  return result.sort((a, b) => b.createdAt - a.createdAt)
}

export function loadAvailabilityRequests() {
  try {
    const raw = window.localStorage.getItem(AVAILABILITY_KEY)
    return raw ? sanitizeAvailabilityRequests(JSON.parse(raw)) : []
  } catch {
    return []
  }
}

export function saveAvailabilityRequests(requests) {
  const clean = sanitizeAvailabilityRequests(requests)
  try {
    window.localStorage.setItem(AVAILABILITY_KEY, JSON.stringify(clean))
  } catch {
    // Storage blocked; in-memory state still updates via the event below
  }
  try {
    window.dispatchEvent(new CustomEvent(AVAILABILITY_EVENT, { detail: clean }))
  } catch {
    // Non-browser environment (tests)
  }
  return clean
}

export function addAvailabilityRequest(requests, request) {
  const entry = {
    ...request,
    id: `avail-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
    seen: false,
  }
  return saveAvailabilityRequests([entry, ...requests])
}

export function markRequestSeen(requests, id) {
  return saveAvailabilityRequests(
    requests.map((request) => (request.id === id ? { ...request, seen: true } : request)),
  )
}

export function markAllRequestsSeen(requests) {
  return saveAvailabilityRequests(requests.map((request) => ({ ...request, seen: true })))
}

export function unreadCount(requests) {
  return requests.filter((request) => !request.seen).length
}
