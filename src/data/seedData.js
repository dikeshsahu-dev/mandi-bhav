export const MANDIS = ['Bhilai', 'Raipur', 'Durg']

export const MANDI_DETAILS = {
  Bhilai: {
    name: 'Bhilai',
    hindi: 'भिलाई मंडी',
    market: 'Power House Sabji Mandi',
  },
  Raipur: {
    name: 'Raipur',
    hindi: 'रायपुर मंडी',
    market: 'Dumartarai Thok Mandi',
  },
  Durg: {
    name: 'Durg',
    hindi: 'दुर्ग मंडी',
    market: 'Krishi Upaj Mandi',
  },
}

export const DISPATCH_ORIGINS = [
  {
    id: 'durg-farm',
    label: 'Durg Farm Gate',
    routes: {
      Durg: { distanceKm: 12, freightPerQuintal: 45 },
      Bhilai: { distanceKm: 24, freightPerQuintal: 75 },
      Raipur: { distanceKm: 56, freightPerQuintal: 145 },
    },
  },
  {
    id: 'bhilai-yard',
    label: 'Bhilai Collection Yard',
    routes: {
      Bhilai: { distanceKm: 8, freightPerQuintal: 35 },
      Durg: { distanceKm: 18, freightPerQuintal: 65 },
      Raipur: { distanceKm: 44, freightPerQuintal: 120 },
    },
  },
  {
    id: 'raipur-outskirts',
    label: 'Raipur Ring Road',
    routes: {
      Raipur: { distanceKm: 10, freightPerQuintal: 40 },
      Bhilai: { distanceKm: 42, freightPerQuintal: 115 },
      Durg: { distanceKm: 54, freightPerQuintal: 140 },
    },
  },
  {
    id: 'rajnandgaon',
    label: 'Rajnandgaon Cluster',
    routes: {
      Durg: { distanceKm: 32, freightPerQuintal: 95 },
      Bhilai: { distanceKm: 46, freightPerQuintal: 130 },
      Raipur: { distanceKm: 78, freightPerQuintal: 195 },
    },
  },
]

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

const DEMO_AGENTS = {
  Bhilai: {
    agentName: 'Ramesh Sahu',
    verifiedIdLabel: 'Aadhaar XXXX-XXXX-4821',
  },
  Raipur: {
    agentName: 'Vikram Dewangan',
    verifiedIdLabel: 'Mandi License CG-RP-XXXX-1094',
  },
  Durg: {
    agentName: 'Anita Deshmukh',
    verifiedIdLabel: 'Aadhaar XXXX-XXXX-7392',
  },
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
  tamatar: 'Bhilai',
  aaloo: 'Bhilai',
  pyaaz: 'Raipur',
  bhindi: 'Raipur',
  baingan: 'Durg',
  gobhi: 'Raipur',
  mirchi: 'Bhilai',
  palak: 'Durg',
  gajar: 'Bhilai',
  lauki: 'Durg',
}

export function createInitialSeedData() {
  const today = getTodayISO()
  const baseTime = new Date(`${today}T07:30:00`).getTime()
  const entries = []

  VEGETABLES.forEach((veg, vegIndex) => {
    MANDIS.forEach((mandi, mandiIndex) => {
      const cfg = SEED_MATRIX[veg.id][mandi]
      const todayMid = Math.round((cfg.min + cfg.max) / 2)
      const history7d = [...cfg.prev6, todayMid]
      const agent = DEMO_AGENTS[mandi]
      const isFeatured = DEFAULT_FEATURED_MANDI[veg.id] === mandi
      const updatedAt =
        baseTime + vegIndex * 60000 + (isFeatured ? 45000 : mandiIndex * 10000)

      entries.push({
        id: `${veg.id}-${mandi}`,
        vegetableId: veg.id,
        mandi,
        minPrice: cfg.min,
        modalPrice: todayMid,
        maxPrice: cfg.max,
        history7d,
        date: today,
        updatedAt,
        agentName: agent.agentName,
        isVerified: true,
        verifiedIdLabel: agent.verifiedIdLabel,
        isDemo: true,
      })
    })
  })

  return entries
}
