// Sample registered vegetable agents for the demo directory.
// Phone numbers are obviously sample numbers (90000 000xx series).
// Real agents register themselves and their number is shown only with consent.

export const AGENTS = [
  {
    id: 'agent-01',
    name: 'Ramesh Sahu',
    place: 'Bhilai',
    placeType: 'Shahar',
    mandi: 'Bhilai',
    phone: '90000 00001',
    verified: true,
    languages: ['Hindi', 'Chhattisgarhi'],
    specialization: 'Tamatar, Gobhi',
  },
  {
    id: 'agent-02',
    name: 'Vikram Dewangan',
    place: 'Raipur',
    placeType: 'Shahar',
    mandi: 'Raipur',
    phone: '90000 00002',
    verified: true,
    languages: ['Hindi', 'Chhattisgarhi'],
    specialization: 'Pyaaz, Aaloo',
  },
  {
    id: 'agent-03',
    name: 'Anita Deshmukh',
    place: 'Durg',
    placeType: 'Shahar',
    mandi: 'Durg',
    phone: '90000 00003',
    verified: true,
    languages: ['Hindi', 'Marathi'],
    specialization: 'Bhindi, Hari Mirchi',
  },
  {
    id: 'agent-04',
    name: 'Suresh Yadav',
    place: 'Kumhari',
    placeType: 'Kasba',
    mandi: 'Bhilai',
    phone: '90000 00004',
    verified: true,
    languages: ['Hindi', 'Chhattisgarhi'],
    specialization: 'Baingan, Lauki',
  },
  {
    id: 'agent-05',
    name: 'Manoj Verma',
    place: 'Patan',
    placeType: 'Gaon',
    mandi: 'Durg',
    phone: '90000 00005',
    verified: false,
    languages: ['Chhattisgarhi', 'Hindi'],
    specialization: 'Aaloo, Gajar',
  },
  {
    id: 'agent-06',
    name: 'Sunita Patel',
    place: 'Arang',
    placeType: 'Kasba',
    mandi: 'Raipur',
    phone: '90000 00006',
    verified: true,
    languages: ['Hindi', 'Chhattisgarhi'],
    specialization: 'Palak, Gobhi',
  },
  {
    id: 'agent-07',
    name: 'Rajesh Kumar',
    place: 'Rajnandgaon',
    placeType: 'Shahar',
    mandi: 'Rajnandgaon',
    phone: '90000 00007',
    verified: true,
    languages: ['Hindi', 'Chhattisgarhi'],
    specialization: 'Pyaaz, Tamatar',
  },
  {
    id: 'agent-08',
    name: 'Deepak Sahu',
    place: 'Kawardha',
    placeType: 'Kasba',
    mandi: 'Kawardha',
    phone: '90000 00008',
    verified: true,
    languages: ['Hindi', 'Chhattisgarhi'],
    specialization: 'Hari Mirchi, Bhindi',
  },
  {
    id: 'agent-09',
    name: 'Kavita Sharma',
    place: 'Bemetara',
    placeType: 'Kasba',
    mandi: 'Durg',
    phone: '90000 00009',
    verified: false,
    languages: ['Hindi'],
    specialization: 'Gajar, Palak',
  },
  {
    id: 'agent-10',
    name: 'Anil Dewangan',
    place: 'Utai',
    placeType: 'Gaon',
    mandi: 'Durg',
    phone: '90000 00010',
    verified: true,
    languages: ['Chhattisgarhi'],
    specialization: 'Lauki, Baingan',
  },
  {
    id: 'agent-11',
    name: 'Priya Verma',
    place: 'Abhanpur',
    placeType: 'Kasba',
    mandi: 'Raipur',
    phone: '90000 00011',
    verified: true,
    languages: ['Hindi', 'Odia'],
    specialization: 'Tamatar, Bhindi',
  },
  {
    id: 'agent-12',
    name: 'Harish Chandra',
    place: 'Simga',
    placeType: 'Gaon',
    mandi: 'Raipur',
    phone: '90000 00012',
    verified: true,
    languages: ['Hindi', 'Chhattisgarhi'],
    specialization: 'Aaloo, Pyaaz',
  },
  {
    id: 'agent-13', name: 'Sunita Patel', place: 'Bilaspur', placeType: 'Shahar',
    mandi: 'Bilaspur', phone: '90000 00013', verified: true,
    languages: ['Hindi', 'Chhattisgarhi'], specialization: 'Tamatar, Palak',
  },
  {
    id: 'agent-14', name: 'Harish Chandra', place: 'Ambikapur', placeType: 'Shahar',
    mandi: 'Ambikapur', phone: '90000 00014', verified: true,
    languages: ['Hindi'], specialization: 'Pyaaz, Aaloo',
  },
  {
    id: 'agent-15', name: 'Priya Verma', place: 'Jagdalpur', placeType: 'Shahar',
    mandi: 'Jagdalpur', phone: '90000 00015', verified: true,
    languages: ['Hindi', 'Halbi'], specialization: 'Baingan, Bhindi',
  },
  {
    id: 'agent-16', name: 'Kavita Sharma', place: 'Raigarh', placeType: 'Shahar',
    mandi: 'Raigarh', phone: '90000 00016', verified: true,
    languages: ['Hindi', 'Odia'], specialization: 'Aaloo, Gajar',
  },
  {
    id: 'agent-17', name: 'Bhuvan Lal', place: 'Gandai', placeType: 'Kasba',
    mandi: 'Gandai', phone: '90000 00017', verified: true,
    languages: ['Chhattisgarhi', 'Hindi'], specialization: 'Bhindi, Gobhi, Lauki',
  },
]

export function phoneDigits(phone) {
  return String(phone || '').replace(/\D/g, '')
}

export function findAgentForMandi(mandi) {
  const inMandi = AGENTS.filter((a) => a.mandi === mandi)
  return inMandi.find((a) => a.verified) || null
}

export function findAgentByPlace(place) {
  if (!place) return null
  const needle = String(place).trim().toLowerCase()
  const matches = AGENTS.filter((a) => a.place.toLowerCase() === needle)
  return matches.find((a) => a.verified) || null
}
