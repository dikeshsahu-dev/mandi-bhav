import { describe, expect, it, vi } from 'vitest'
import {
  buildGoogleDirectionsUrl,
  buildNominatimUrl,
  buildOsrmUrl,
  fetchGoogleDistances,
  fetchOsmDistances,
  freightPerQuintalFromDistance,
  parseGoogleDistanceMatrix,
  parseNominatimResult,
  parseOsrmRoute,
  resolveDistances,
} from '../services/transport'
import { analyzeMandiLot } from '../utils/agentEngine'
import { createInitialSeedData } from '../data/seedData'

const MANDIS = ['Bhilai', 'Durg', 'Raipur']

function memoryStorage() {
  const map = new Map()
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  }
}

function jsonResponse(payload, ok = true, status = 200) {
  return { ok, status, json: async () => payload }
}

function osmFetch({ geocode = [{ lat: '21.25', lon: '81.30' }], routeKm = 30 } = {}) {
  return vi.fn(async (url) => {
    if (String(url).includes('nominatim')) return jsonResponse(geocode)
    if (String(url).includes('osrm')) {
      return jsonResponse({ routes: [{ distance: routeKm * 1000, duration: 2700 }] })
    }
    throw new Error('unexpected url ' + url)
  })
}

describe('transport URL building', () => {
  it('builds a key-free Google Maps directions link with origin and mandi destination', () => {
    const url = buildGoogleDirectionsUrl({ origin: 'Utai', mandi: 'Raipur' })
    expect(url).toContain('https://www.google.com/maps/dir/?')
    expect(url).toContain('api=1')
    expect(decodeURIComponent(url.replaceAll('+', ' '))).toContain('origin=Utai')
    expect(decodeURIComponent(url.replaceAll('+', ' '))).toContain('Dumartarai Thok Mandi, Raipur')
  })

  it('omits origin when no place is saved', () => {
    const url = buildGoogleDirectionsUrl({ origin: '', mandi: 'Durg' })
    expect(url).not.toContain('origin=')
    expect(decodeURIComponent(url.replaceAll('+', ' '))).toContain('Krishi Upaj Mandi Samiti Durg, Durg, Chhattisgarh')
  })

  it('builds India-bounded Nominatim and OSRM URLs', () => {
    const geo = buildNominatimUrl('Patan')
    expect(geo).toContain('nominatim.openstreetmap.org/search')
    expect(geo).toContain('countrycodes=in')
    expect(decodeURIComponent(geo.replaceAll('+', ' '))).toContain('Patan, Chhattisgarh, India')
    const route = buildOsrmUrl({ lat: 21.25, lng: 81.3 }, { lat: 21.19, lng: 81.35 })
    expect(route).toBe(
      'https://router.project-osrm.org/route/v1/driving/81.3,21.25;81.35,21.19?overview=false',
    )
  })
})

describe('freight from distance', () => {
  it('matches the existing estimate table closely', () => {
    expect(freightPerQuintalFromDistance(8)).toBe(33)
    expect(freightPerQuintalFromDistance(24)).toBe(70)
    expect(freightPerQuintalFromDistance(56)).toBe(144)
    expect(freightPerQuintalFromDistance(78)).toBe(194)
    expect(freightPerQuintalFromDistance(0)).toBe(25)
  })
})

describe('OSM parsing and fetching', () => {
  it('parses geocode and route payloads, rejecting out-of-India coords', () => {
    expect(parseNominatimResult([{ lat: '21.25', lon: '81.30' }])).toEqual({ lat: 21.25, lng: 81.3 })
    expect(parseNominatimResult([{ lat: '51.5', lon: '-0.12' }])).toBeNull()
    expect(parseNominatimResult([])).toBeNull()
    expect(parseOsrmRoute({ routes: [{ distance: 45600, duration: 3600 }] })).toEqual({
      distanceKm: 45.6,
      durationMin: 60,
    })
    expect(parseOsrmRoute({ routes: [] })).toBeNull()
  })

  it('fetches real distances for all mandis with osm source labels', async () => {
    const result = await fetchOsmDistances({ place: 'Utai', mandis: MANDIS, fetchImpl: osmFetch() })
    expect(result.status).toBe('ok')
    expect(Object.keys(result.distances)).toEqual(MANDIS)
    expect(result.distances.Bhilai).toMatchObject({ distanceKm: 30, durationMin: 45, source: 'osm' })
    expect(result.distances.Bhilai.freightPerQuintal).toBe(freightPerQuintalFromDistance(30))
  })

  it('reports place-not-found and network-error honestly', async () => {
    const notFound = await fetchOsmDistances({
      place: 'Nowhere',
      mandis: MANDIS,
      fetchImpl: osmFetch({ geocode: [] }),
    })
    expect(notFound).toEqual({ status: 'place-not-found', distances: {} })
    const offline = await fetchOsmDistances({
      place: 'Utai',
      mandis: MANDIS,
      fetchImpl: vi.fn(async () => { throw new Error('offline') }),
    })
    expect(offline).toEqual({ status: 'network-error', distances: {} })
  })
})

describe('Google Distance Matrix', () => {
  it('parses OK elements and skips failed ones', () => {
    const distances = parseGoogleDistanceMatrix(
      {
        rows: [{
          elements: [
            { status: 'OK', distance: { value: 32400 }, duration: { value: 2700 } },
            { status: 'ZERO_RESULTS' },
            { status: 'OK', distance: { value: 70100 }, duration: { value: 5400 } },
          ],
        }],
      },
      MANDIS,
    )
    expect(distances.Bhilai).toMatchObject({ distanceKm: 32.4, durationMin: 45, source: 'google' })
    expect(distances.Durg).toBeUndefined()
    expect(distances.Raipur.distanceKm).toBe(70.1)
  })

  it('uses injected service and reports invalid key on REQUEST_DENIED', async () => {
    const okService = () => ({
      getDistanceMatrix: (request, callback) => {
        expect(request.origins[0]).toContain('Utai')
        expect(request.destinations).toHaveLength(3)
        callback(
          { rows: [{ elements: MANDIS.map(() => ({ status: 'OK', distance: { value: 40000 }, duration: { value: 3600 } })) }] },
          'OK',
        )
      },
    })
    const ok = await fetchGoogleDistances({
      apiKey: 'test-key', place: 'Utai', mandis: MANDIS, serviceFactory: okService,
    })
    expect(ok.status).toBe('ok')
    expect(ok.distances.Raipur.source).toBe('google')

    const deniedService = () => ({
      getDistanceMatrix: (request, callback) => callback(null, 'REQUEST_DENIED'),
    })
    const denied = await fetchGoogleDistances({
      apiKey: 'bad-key', place: 'Utai', mandis: MANDIS, serviceFactory: deniedService,
    })
    expect(denied).toEqual({ status: 'invalid-key', distances: {} })
  })
})

describe('distance source selection', () => {
  it('prefers Google with a key, falls back to OSM, then estimate', async () => {
    const storage = memoryStorage()
    const googleServiceFactory = () => ({
      getDistanceMatrix: (request, callback) =>
        callback(
          { rows: [{ elements: MANDIS.map(() => ({ status: 'OK', distance: { value: 50000 }, duration: { value: 4200 } })) }] },
          'OK',
        ),
    })
    const google = await resolveDistances({
      place: 'Utai', mandis: MANDIS, googleKey: 'k', fetchImpl: osmFetch(), googleServiceFactory, storage,
    })
    expect(google.source).toBe('google')
    expect(google.distances.Bhilai.distanceKm).toBe(50)

    const osm = await resolveDistances({
      place: 'Patan', mandis: MANDIS, fetchImpl: osmFetch(), storage,
    })
    expect(osm.source).toBe('osm')

    const estimate = await resolveDistances({
      place: 'Kumhari',
      mandis: MANDIS,
      fetchImpl: vi.fn(async () => { throw new Error('offline') }),
      storage,
    })
    expect(estimate).toMatchObject({ source: 'estimate', status: 'network-error', distances: {} })

    const noPlace = await resolveDistances({ place: '', mandis: MANDIS, storage })
    expect(noPlace).toMatchObject({ source: 'estimate', status: 'no-place' })
  })

  it('falls back to OSM with honest googleStatus when the key is rejected', async () => {
    const result = await resolveDistances({
      place: 'Arang',
      mandis: MANDIS,
      googleKey: 'bad',
      fetchImpl: osmFetch(),
      googleServiceFactory: () => ({
        getDistanceMatrix: (request, callback) => callback(null, 'REQUEST_DENIED'),
      }),
      storage: memoryStorage(),
    })
    expect(result.source).toBe('osm')
    expect(result.googleStatus).toBe('invalid-key')
  })

  it('caches distances per place and source', async () => {
    const storage = memoryStorage()
    const fetchImpl = osmFetch()
    await resolveDistances({ place: 'Utai', mandis: MANDIS, fetchImpl, storage })
    const callsAfterFirst = fetchImpl.mock.calls.length
    const second = await resolveDistances({ place: 'Utai', mandis: MANDIS, fetchImpl, storage })
    expect(second.source).toBe('osm')
    expect(fetchImpl.mock.calls.length).toBe(callsAfterFirst)
  })
})

describe('engine route overrides', () => {
  it('uses real distance and freight when provided, estimate otherwise', () => {
    const quotes = createInitialSeedData()
    const base = analyzeMandiLot({
      quotes, vegetableId: 'tamatar', lotQuintals: 10, originId: 'durg-farm',
    })
    const bhilaiBase = base.rows.find((row) => row.mandi === 'Bhilai')
    expect(bhilaiBase.distanceSource).toBe('estimate')
    expect(bhilaiBase.distanceKm).toBe(5)

    const real = analyzeMandiLot({
      quotes,
      vegetableId: 'tamatar',
      lotQuintals: 10,
      originId: 'durg-farm',
      routeOverrides: {
        Bhilai: { distanceKm: 100, durationMin: 150, freightPerQuintal: freightPerQuintalFromDistance(100), source: 'osm' },
      },
    })
    const bhilaiReal = real.rows.find((row) => row.mandi === 'Bhilai')
    expect(bhilaiReal.distanceKm).toBe(100)
    expect(bhilaiReal.durationMin).toBe(150)
    expect(bhilaiReal.distanceSource).toBe('osm')
    expect(bhilaiReal.freightPerQuintal).toBe(245)
    expect(bhilaiReal.freightTotal).toBe(2450)
    expect(bhilaiReal.netRealization).toBeLessThan(bhilaiBase.netRealization)
    const durgReal = real.rows.find((row) => row.mandi === 'Durg')
    expect(durgReal.distanceSource).toBe('estimate')
  })
})
