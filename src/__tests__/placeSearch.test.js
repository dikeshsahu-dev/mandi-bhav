import { describe, expect, it, vi } from 'vitest'
import {
  buildGoogleMapsPlaceUrl,
  buildPlaceSearchUrl,
  parsePlaceSuggestions,
  resolveDistances,
  searchPlaces,
} from '../services/transport'
import { sanitizePlaceDetails } from '../utils/productTools'

const payload = [
  {
    name: 'Gandai',
    display_name: 'Gandai, Kabirdham, Chhattisgarh, India',
    lat: '21.65',
    lon: '81.35',
    address: { village: 'Gandai', state_district: 'Kabirdham', state: 'Chhattisgarh' },
  },
  {
    name: 'Gandai Duplicate',
    display_name: 'Gandai, Chhattisgarh, India',
    lat: '21.65001',
    lon: '81.35001',
    address: { state: 'Chhattisgarh' },
  },
  { name: 'Outside India', lat: '51.5', lon: '-0.12', address: {} },
]

describe('place autocomplete', () => {
  it('builds Nominatim search URL with India and Chhattisgarh bias, limit 5', () => {
    const url = buildPlaceSearchUrl('Gandai')
    expect(url).toContain('nominatim.openstreetmap.org/search')
    expect(url).toContain('limit=5')
    expect(url).toContain('countrycodes=in')
    expect(decodeURIComponent(url.replace(/\+/g, ' '))).toContain('Gandai, Chhattisgarh, India')
  })

  it('parses suggestions with name, district, state and coordinates, deduped', () => {
    const suggestions = parsePlaceSuggestions(payload)
    expect(suggestions).toHaveLength(1)
    expect(suggestions[0]).toMatchObject({
      name: 'Gandai',
      district: 'Kabirdham',
      state: 'Chhattisgarh',
      lat: 21.65,
      lng: 81.35,
    })
  })

  it('searchPlaces uses mocked fetch, no real network', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: true, json: async () => payload }))
    const results = await searchPlaces('Gandai', fetchImpl)
    expect(fetchImpl).toHaveBeenCalledTimes(1)
    expect(results[0].name).toBe('Gandai')
    expect(await searchPlaces('Ga', fetchImpl)).toEqual([])
  })

  it('builds Google Maps link with exact coordinates', () => {
    expect(buildGoogleMapsPlaceUrl({ name: 'Gandai', lat: 21.65, lng: 81.35 })).toBe(
      'https://www.google.com/maps/search/?api=1&query=21.65%2C81.35',
    )
  })

  it('sanitizes stored place details', () => {
    expect(sanitizePlaceDetails({ name: 'Gandai', lat: 21.65, lng: 81.35 })).toMatchObject({
      name: 'Gandai',
    })
    expect(sanitizePlaceDetails({ name: 'X', lat: 999, lng: 0 })).toBeNull()
    expect(sanitizePlaceDetails(null)).toBeNull()
  })

  it('distance calculation uses selected coordinates without re-geocoding', async () => {
    const fetchImpl = vi.fn(async (url) => {
      if (String(url).includes('nominatim')) throw new Error('must not geocode')
      return {
        ok: true,
        json: async () => ({ routes: [{ distance: 42000, duration: 3600 }] }),
      }
    })
    const storage = {
      getItem: () => null,
      setItem: () => {},
    }
    const result = await resolveDistances({
      place: 'Gandai',
      mandis: ['Raipur'],
      fetchImpl,
      storage,
      originCoords: { lat: 21.65, lng: 81.35 },
    })
    expect(result.status).toBe('ok')
    expect(result.distances.Raipur.distanceKm).toBe(42)
    expect(fetchImpl.mock.calls.every(([url]) => !String(url).includes('nominatim'))).toBe(true)
  })
})
