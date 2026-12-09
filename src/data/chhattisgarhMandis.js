// Chhattisgarh mandi directory.
// Market names are AGMARKNET reporting-market names, grouped by district.
// Chhattisgarh has 187 APMC mandis in total (official figure); this is the
// list of reporting markets and may not be exhaustive.
export const CG_TOTAL_APMC_MANDIS = 187

export const CHHATTISGARH_MANDIS = [
  { district: 'Balod', markets: ['Balod', 'Dondi', 'Dondilohara', 'Gurur'] },
  { district: 'Balodabazar', markets: ['Balodabazar', 'Bhatapara', 'Kasdol'] },
  { district: 'Balrampur', markets: ['Kusmee', 'Rajpur', 'Ramanujganj'] },
  { district: 'Bastar', markets: ['Jagdalpur', 'Tokapal', 'Bastar', 'Devda'] },
  { district: 'Bijapur', markets: ['Bharamgarh', 'Bhopalpattnam', 'Bijapur'] },
  { district: 'Bilaspur', markets: ['Bilaspur', 'Bilha', 'Kota', 'Ratanpur', 'Tiphra'] },
  { district: 'Dantewada', markets: ['Gidam'] },
  { district: 'Dhamtari', markets: ['Dhamtari', 'Kurud', 'Nagari'] },
  { district: 'Durg', markets: ['Durg'] },
  { district: 'Gariyaband', markets: ['Gariyaband', 'Rajim'] },
  { district: 'Gourela Pendra Marwahi', markets: ['Pendraroad'] },
  { district: 'Janjgeer-Champa', markets: ['Champa', 'Naila', 'Akaltara'] },
  { district: 'Jashpur', markets: ['Jashpur', 'Kotba', 'Pathalgaon'] },
  { district: 'Kabirdham', markets: ['Kawardha', 'Pandariya'] },
  {
    district: 'Kanker',
    markets: [
      'Kanker',
      'Amoda',
      'Bardewri',
      'Charama',
      'Dudhawa',
      'Korar',
      'Lakhanpuri',
      'Narharpur',
      'Sarona',
      'Bhanupratappur',
    ],
  },
  { district: 'Khairagarh Chhuikhadan Gandai', markets: ['Gandai', 'Kheragarh'] },
  {
    district: 'Kondagaon',
    markets: [
      'Kondagaon',
      'Dhanora',
      'Gamhari',
      'Hirapur',
      'Keshkal',
      'Makdi',
      'Pharasgaon',
      'Vishrampur',
    ],
  },
  { district: 'Korba', markets: ['Katghora'] },
  { district: 'Koriya', markets: ['Baikunthpur'] },
  { district: 'Mahasamund', markets: ['Mahasamund', 'Bagbahra', 'Basana', 'Bhavarpur'] },
  { district: 'Mungeli', markets: ['Mungeli', 'Lormi', 'Pathriya'] },
  { district: 'Narayanpur', markets: ['Narayanpur'] },
  { district: 'Raigarh', markets: ['Raigarh', 'Dharamjaygarh', 'Gharghoda', 'Salihabhata'] },
  { district: 'Raipur', markets: ['Raipur', 'Abhanpur', 'Arang', 'Navapara', 'Neora', 'Kharora'] },
  { district: 'Rajnandgaon', markets: ['Rajnandgaon', 'Dongargaon'] },
  { district: 'Sakti', markets: ['Sakti', 'Baradwar'] },
  { district: 'Sarangarh Bilaigarh', markets: ['Sarangarh', 'Baramkela', 'Sariya'] },
  { district: 'Sukma', markets: ['Sukma', 'Doranpal'] },
  { district: 'Surajpur', markets: ['Surajpur', 'Pratappur'] },
  { district: 'Surguja', markets: ['Ambikapur', 'Raghunathpur', 'Udaypur'] },
]

export function flattenCgMandis(source = CHHATTISGARH_MANDIS) {
  return source.flatMap(({ district, markets }) =>
    markets.map((market) => ({ market, district })),
  )
}

export function cgDistrictNames(source = CHHATTISGARH_MANDIS) {
  return source.map(({ district }) => district)
}

export function cgMandiCounts(source = CHHATTISGARH_MANDIS) {
  return {
    mandis: source.reduce((sum, entry) => sum + entry.markets.length, 0),
    districts: source.length,
  }
}

export function searchCgMandis({ query = '', district = 'All' } = {}, source = CHHATTISGARH_MANDIS) {
  const needle = String(query || '').trim().toLowerCase()
  return flattenCgMandis(source).filter((entry) => {
    if (district && district !== 'All' && entry.district !== district) return false
    if (!needle) return true
    return (
      entry.market.toLowerCase().includes(needle) ||
      entry.district.toLowerCase().includes(needle)
    )
  })
}
