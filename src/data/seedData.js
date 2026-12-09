// DigiMandi demo seed data for the whole of Chhattisgarh.
//
// Data story (agent-first): in the real product, prices are entered by
// verified mandi agents themselves. AGMARKNET / data.gov.in is only an
// optional cross-check. This demo seed therefore models agent-entered
// prices: AGMARKNET market and commodity naming, min/modal/max per
// quintal, a named demo agent per mandi, and a DEMO label on every quote.
// Nothing here is live official data.

export const MANDI_SEED = [
  { name: 'Bhilai', district: 'Durg', region: 'Central', hindi: 'भिलाई मंडी', market: 'Power House Sabji Mandi', lat: 21.1938, lng: 81.3509, factor: 1.0, agentName: 'Ramesh Sahu' },
  { name: 'Raipur', district: 'Raipur', region: 'Central', hindi: 'रायपुर मंडी', market: 'Dumartarai Thok Mandi', lat: 21.2042, lng: 81.6745, factor: 1.06, agentName: 'Vikram Dewangan' },
  { name: 'Durg', district: 'Durg', region: 'Central', hindi: 'दुर्ग मंडी', market: 'Krishi Upaj Mandi Samiti Durg', lat: 21.1904, lng: 81.2849, factor: 0.94, agentName: 'Anita Deshmukh' },
  { name: 'Rajnandgaon', district: 'Rajnandgaon', region: 'Central', hindi: 'राजनांदगांव मंडी', market: 'Krishi Upaj Mandi Samiti Rajnandgaon', lat: 21.1, lng: 81.03, factor: 0.96, agentName: 'Rajesh Kumar' },
  { name: 'Bilaspur', district: 'Bilaspur', region: 'North-Central', hindi: 'बिलासपुर मंडी', market: 'Krishi Upaj Mandi Samiti Bilaspur', lat: 22.0797, lng: 82.1409, factor: 1.03, agentName: 'Sunita Patel' },
  { name: 'Korba', district: 'Korba', region: 'North-Central', hindi: 'कोरबा मंडी', market: 'Krishi Upaj Mandi Samiti Katghora', lat: 22.3595, lng: 82.7501, factor: 1.05, agentName: 'Deepak Sahu' },
  { name: 'Raigarh', district: 'Raigarh', region: 'East', hindi: 'रायगढ़ मंडी', market: 'Krishi Upaj Mandi Samiti Raigarh', lat: 21.8974, lng: 83.395, factor: 1.02, agentName: 'Kavita Sharma' },
  { name: 'Ambikapur', district: 'Surguja', region: 'North', hindi: 'अंबिकापुर मंडी', market: 'Krishi Upaj Mandi Samiti Ambikapur', lat: 23.1185, lng: 83.1971, factor: 1.08, agentName: 'Harish Chandra' },
  { name: 'Jagdalpur', district: 'Bastar', region: 'South', hindi: 'जगदलपुर मंडी', market: 'Krishi Upaj Mandi Samiti Jagdalpur', lat: 19.0748, lng: 82.0311, factor: 1.07, agentName: 'Priya Verma' },
  { name: 'Dhamtari', district: 'Dhamtari', region: 'Central', hindi: 'धमतरी मंडी', market: 'Krishi Upaj Mandi Samiti Dhamtari', lat: 20.7069, lng: 81.5497, factor: 0.95, agentName: 'Manoj Verma' },
  { name: 'Mahasamund', district: 'Mahasamund', region: 'East', hindi: 'महासमुंद मंडी', market: 'Krishi Upaj Mandi Samiti Mahasamund', lat: 21.1097, lng: 82.0983, factor: 0.97, agentName: 'Anil Dewangan' },
  { name: 'Kawardha', district: 'Kabirdham', region: 'West', hindi: 'कवर्धा मंडी', market: 'Krishi Upaj Mandi Samiti Kawardha', lat: 22.0167, lng: 81.25, factor: 0.93, agentName: 'Suresh Yadav' },
  { name: 'Balod', district: 'Balod', region: 'West', hindi: 'बालोद मंडी', market: 'Krishi Upaj Mandi Samiti Balod', lat: 20.732, lng: 81.2, factor: 0.92, agentName: 'Geeta Bai' },
  { name: 'Kanker', district: 'Kanker', region: 'South-Central', hindi: 'कांकेर मंडी', market: 'Krishi Upaj Mandi Samiti Kanker', lat: 20.2747, lng: 81.4911, factor: 0.94, agentName: 'Ramlal Netam' },
  { name: 'Champa', district: 'Janjgeer-Champa', region: 'North-Central', hindi: 'चांपा मंडी', market: 'Krishi Upaj Mandi Samiti Champa', lat: 22.0389, lng: 82.6519, factor: 1.0, agentName: 'Pooja Gupta' },
  { name: 'Balodabazar', district: 'Balodabazar', region: 'Central', hindi: 'बलौदाबाजार मंडी', market: 'Krishi Upaj Mandi Samiti Balodabazar', lat: 21.659, lng: 82.16, factor: 0.98, agentName: 'Naresh Sahu' },
  { name: 'Gandai', district: 'Khairagarh Chhuikhadan Gandai', region: 'West', hindi: 'गंडई मंडी', market: 'Krishi Upaj Mandi Samiti Gandai', lat: 21.65, lng: 80.98, factor: 0.9, agentName: 'Bhuvan Lal' },
]

export const MANDIS = MANDI_SEED.map((mandi) => mandi.name)

export const MANDI_DETAILS = Object.fromEntries(
  MANDI_SEED.map((mandi) => [mandi.name, mandi]),
)

// Regional collection points across Chhattisgarh. Route distance is a
// deterministic road estimate from coordinates (haversine x 1.25); when the
// farmer saves a village, the transport service replaces it with real
// OpenStreetMap/Google distance. Freight follows the same formula as the
// transport service so estimates and real distances price consistently.
const ORIGIN_POINTS = [
  { id: 'durg-farm', label: 'Durg-Bhilai Collection Point', lat: 21.19, lng: 81.32 },
  { id: 'raipur-outskirts', label: 'Raipur Ring Road', lat: 21.25, lng: 81.63 },
  { id: 'rajnandgaon', label: 'Rajnandgaon Cluster', lat: 21.1, lng: 81.03 },
  { id: 'bilaspur-yard', label: 'Bilaspur Collection Yard', lat: 22.08, lng: 82.14 },
  { id: 'raigarh-yard', label: 'Raigarh Collection Yard', lat: 21.9, lng: 83.4 },
  { id: 'ambikapur-yard', label: 'Ambikapur Collection Yard', lat: 23.12, lng: 83.2 },
  { id: 'jagdalpur-yard', label: 'Jagdalpur Collection Yard', lat: 19.07, lng: 82.03 },
  { id: 'dhamtari-yard', label: 'Dhamtari Collection Yard', lat: 20.71, lng: 81.55 },
  { id: 'kawardha-yard', label: 'Kawardha Collection Yard', lat: 22.02, lng: 81.25 },
]

function haversineKm(a, b) {
  const rad = (deg) => (deg * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}

export function estimateRoute(originPoint, mandi) {
  const detail = MANDI_DETAILS[mandi]
  if (!originPoint || !detail) return { distanceKm: 30, freightPerQuintal: 90 }
  const distanceKm = Math.max(5, Math.round(haversineKm(originPoint, detail) * 1.25))
  return {
    distanceKm,
    freightPerQuintal: Math.max(25, Math.round(15 + 2.3 * distanceKm)),
  }
}

export const DISPATCH_ORIGINS = ORIGIN_POINTS.map((origin) => ({
  ...origin,
  routes: Object.fromEntries(
    MANDIS.map((mandi) => [mandi, estimateRoute(origin, mandi)]),
  ),
}))

export const VEGETABLES = [
  {
    id: 'tamatar',
    code: 'TMTR',
    hindi: 'Tamatar',
    hindiDevanagari: 'टमाटर',
    english: 'Tomato',
    unit: 'quintal',
    perishability: 0.75,
  },
  {
    id: 'aaloo',
    code: 'AALU',
    hindi: 'Aaloo',
    hindiDevanagari: 'आलू',
    english: 'Potato',
    unit: 'quintal',
    perishability: 0.15,
  },
  {
    id: 'pyaaz',
    code: 'PYAZ',
    hindi: 'Pyaaz',
    hindiDevanagari: 'प्याज़',
    english: 'Onion',
    unit: 'quintal',
    perishability: 0.1,
  },
  {
    id: 'bhindi',
    code: 'BHND',
    hindi: 'Bhindi',
    hindiDevanagari: 'भिंडी',
    english: 'Okra',
    unit: 'quintal',
    perishability: 0.7,
  },
  {
    id: 'baingan',
    code: 'BNGN',
    hindi: 'Baingan',
    hindiDevanagari: 'बैंगन',
    english: 'Brinjal',
    unit: 'quintal',
    perishability: 0.55,
  },
  {
    id: 'gobhi',
    code: 'GBHI',
    hindi: 'Gobhi',
    hindiDevanagari: 'गोभी',
    english: 'Cauliflower',
    unit: 'quintal',
    perishability: 0.65,
  },
  {
    id: 'mirchi',
    code: 'MRCH',
    hindi: 'Hari Mirchi',
    hindiDevanagari: 'हरी मिर्च',
    english: 'Green Chilli',
    unit: 'quintal',
    perishability: 0.85,
  },
  {
    id: 'palak',
    code: 'PLAK',
    hindi: 'Palak',
    hindiDevanagari: 'पालक',
    english: 'Spinach',
    unit: 'quintal',
    perishability: 0.95,
  },
  {
    id: 'gajar',
    code: 'GAJR',
    hindi: 'Gajar',
    hindiDevanagari: 'गाजर',
    english: 'Carrot',
    unit: 'quintal',
    perishability: 0.35,
  },
  {
    id: 'lauki',
    code: 'LUKI',
    hindi: 'Lauki',
    hindiDevanagari: 'लौकी',
    english: 'Bottle Gourd',
    unit: 'quintal',
    perishability: 0.45,
  },
]

export function getTodayISO() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}


// Seed matrix in INR per quintal (1 quintal = 100 kg)
const SEED_MATRIX = {
  tamatar: {
    Bhilai: { min: 2400, max: 3200, prev6: [2200, 2300, 2400, 2500, 2500, 2600] },
    Raipur: { min: 2600, max: 3400, prev6: [2500, 2600, 2600, 2700, 2800, 2800] },
    Durg: { min: 2200, max: 2800, prev6: [2100, 2200, 2200, 2300, 2400, 2400] },
  },
  aaloo: {
    Bhilai: { min: 1800, max: 2400, prev6: [1900, 1900, 2000, 2000, 2000, 2000] },
    Raipur: { min: 2000, max: 2600, prev6: [2100, 2100, 2200, 2100, 2200, 2200] },
    Durg: { min: 1700, max: 2200, prev6: [1800, 1900, 1900, 1900, 1900, 1900] },
  },
  pyaaz: {
    Bhilai: { min: 2800, max: 3600, prev6: [3600, 3500, 3500, 3400, 3400, 3400] },
    Raipur: { min: 3000, max: 3800, prev6: [3700, 3700, 3600, 3600, 3600, 3600] },
    Durg: { min: 2700, max: 3400, prev6: [3300, 3300, 3200, 3200, 3200, 3300] },
  },
  bhindi: {
    Bhilai: { min: 3400, max: 4400, prev6: [3300, 3400, 3500, 3500, 3600, 3700] },
    Raipur: { min: 3200, max: 4000, prev6: [3200, 3300, 3400, 3400, 3500, 3500] },
    Durg: { min: 3600, max: 4600, prev6: [3500, 3600, 3600, 3800, 3800, 3900] },
  },
  baingan: {
    Bhilai: { min: 2000, max: 2800, prev6: [2600, 2600, 2500, 2500, 2500, 2600] },
    Raipur: { min: 2200, max: 3000, prev6: [2800, 2800, 2700, 2700, 2700, 2800] },
    Durg: { min: 1900, max: 2600, prev6: [2400, 2400, 2400, 2400, 2400, 2500] },
  },
  gobhi: {
    Bhilai: { min: 2600, max: 3600, prev6: [2400, 2500, 2600, 2700, 2800, 2900] },
    Raipur: { min: 2400, max: 3200, prev6: [2300, 2400, 2400, 2500, 2600, 2600] },
    Durg: { min: 2800, max: 3800, prev6: [2600, 2700, 2800, 2900, 3000, 3100] },
  },
  mirchi: {
    Bhilai: { min: 4800, max: 6200, prev6: [4600, 4800, 4900, 5000, 5100, 5200] },
    Raipur: { min: 4400, max: 5600, prev6: [4500, 4600, 4600, 4700, 4800, 4800] },
    Durg: { min: 5000, max: 6400, prev6: [4800, 4900, 5100, 5200, 5300, 5400] },
  },
  palak: {
    Bhilai: { min: 1600, max: 2200, prev6: [2200, 2200, 2100, 2100, 2000, 2100] },
    Raipur: { min: 1800, max: 2400, prev6: [2300, 2300, 2200, 2200, 2200, 2300] },
    Durg: { min: 1500, max: 2000, prev6: [2000, 2000, 2000, 1900, 1900, 1900] },
  },
  gajar: {
    Bhilai: { min: 3000, max: 3800, prev6: [3200, 3200, 3300, 3300, 3300, 3400] },
    Raipur: { min: 2800, max: 3600, prev6: [3100, 3100, 3100, 3200, 3200, 3300] },
    Durg: { min: 3200, max: 4000, prev6: [3300, 3400, 3400, 3500, 3500, 3500] },
  },
  lauki: {
    Bhilai: { min: 1400, max: 2000, prev6: [1500, 1500, 1600, 1600, 1600, 1600] },
    Raipur: { min: 1600, max: 2200, prev6: [1600, 1700, 1700, 1700, 1800, 1800] },
    Durg: { min: 1300, max: 1800, prev6: [1400, 1400, 1400, 1500, 1500, 1500] },
  },
}

// Featured default mandi per vegetable when viewing "All Mandis" before any user edits
const DEFAULT_FEATURED_MANDI = {
  tamatar: 'Bilaspur',
  aaloo: 'Raigarh',
  pyaaz: 'Ambikapur',
  bhindi: 'Gandai',
  baingan: 'Jagdalpur',
  gobhi: 'Raipur',
  mirchi: 'Korba',
  palak: 'Dhamtari',
  gajar: 'Rajnandgaon',
  lauki: 'Gandai',
}

// AGMARKNET-reported example modal prices (per quintal) used as demo seed
// values for Gandai, from public reports dated 5 Dec 2026. Still labelled
// DEMO in the app; never presented as live official data.
const GANDAI_REPORTED_MODAL = {
  bhindi: 2500,
  gobhi: 3000,
  lauki: 900,
  aaloo: 1200,
  tamatar: 1300,
}

function hashCode(text) {
  let hash = 0
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0
  }
  return hash
}

const round50 = (value) => Math.max(100, Math.round(value / 50) * 50)

// Deterministic demo quote for mandis outside the hand-written matrix:
// base modal (Bhilai) x mandi factor x small per-vegetable variation.
function generatedQuote(veg, mandiDetail) {
  const base = SEED_MATRIX[veg.id].Bhilai
  const baseModal = (base.min + base.max) / 2
  const reported = mandiDetail.name === 'Gandai' ? GANDAI_REPORTED_MODAL[veg.id] : null
  const variation = 1 + ((hashCode(`${veg.id}-${mandiDetail.name}`) % 13) - 6) / 100
  const modal = reported || round50(baseModal * mandiDetail.factor * variation)
  const min = round50(modal * 0.86)
  const max = round50(modal * 1.14)
  const drift = ((hashCode(`${mandiDetail.name}-${veg.id}`) % 7) - 3) / 100
  const prev6 = Array.from({ length: 6 }, (_, i) =>
    round50(modal * (1 - drift * (6 - i))),
  )
  return { min, max, modal, prev6 }
}

export function createInitialSeedData() {
  const today = getTodayISO()
  const baseTime = new Date(`${today}T07:30:00`).getTime()
  const entries = []

  VEGETABLES.forEach((veg, vegIndex) => {
    MANDI_SEED.forEach((mandiDetail, mandiIndex) => {
      const mandi = mandiDetail.name
      const hand = SEED_MATRIX[veg.id][mandi]
      const cfg = hand
        ? { ...hand, modal: Math.round((hand.min + hand.max) / 2) }
        : generatedQuote(veg, mandiDetail)
      const history7d = [...cfg.prev6, cfg.modal]
      const isFeatured = DEFAULT_FEATURED_MANDI[veg.id] === mandi
      const updatedAt =
        baseTime + vegIndex * 120000 + (isFeatured ? 60000 : mandiIndex * 1000)

      entries.push({
        id: `${veg.id}-${mandi}`,
        vegetableId: veg.id,
        mandi,
        district: mandiDetail.district,
        minPrice: cfg.min,
        modalPrice: cfg.modal,
        maxPrice: cfg.max,
        history7d,
        date: today,
        updatedAt,
        agentName: mandiDetail.agentName,
        isVerified: true,
        verifiedIdLabel: `Mandi License CG-${mandi.slice(0, 2).toUpperCase()}-XXXX-${1000 + mandiIndex}`,
        isDemo: true,
      })
    })
  })

  return entries
}
