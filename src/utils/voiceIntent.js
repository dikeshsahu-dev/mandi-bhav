// Pure intent parser for the voice agent.
// Understands Hindi (Devanagari + roman) and English questions like
// "tamatar ka bhav kya hai", "50 quintal pyaaz kahan bechun",
// "bhilai ke agent ka number do".

const VEGETABLE_ALIASES = {
  tamatar: ['tamatar', 'tamaatar', 'tomato', 'टमाटर'],
  aaloo: ['aaloo', 'aalu', 'alu', 'potato', 'आलू'],
  pyaaz: ['pyaaz', 'pyaz', 'piyaz', 'onion', 'प्याज़', 'प्याज'],
  bhindi: ['bhindi', 'okra', 'lady finger', 'ladyfinger', 'भिंडी', 'भिन्डी'],
  baingan: ['baingan', 'bengan', 'brinjal', 'eggplant', 'बैंगन'],
  gobhi: ['gobhi', 'gobi', 'phool gobhi', 'cauliflower', 'गोभी', 'फूलगोभी'],
  mirchi: ['mirchi', 'mirch', 'hari mirchi', 'chilli', 'chili', 'मिर्च', 'हरी मिर्च'],
  palak: ['palak', 'spinach', 'पालक'],
  gajar: ['gajar', 'carrot', 'गाजर'],
  lauki: ['lauki', 'ghiya', 'bottle gourd', 'लौकी', 'घिया'],
}

const MANDI_ALIASES = {
  Bhilai: ['bhilai', 'भिलाई'],
  Raipur: ['raipur', 'रायपुर'],
  Durg: ['durg', 'दुर्ग'],
}

const PLACE_ALIASES = {
  Bhilai: ['bhilai', 'भिलाई'],
  Raipur: ['raipur', 'रायपुर'],
  Durg: ['durg', 'दुर्ग'],
  Kumhari: ['kumhari', 'कुम्हारी'],
  Patan: ['patan', 'पाटन'],
  Arang: ['arang', 'आरंग'],
  Rajnandgaon: ['rajnandgaon', 'राजनांदगांव', 'राजनाँदगाँव'],
  Kawardha: ['kawardha', 'kavardha', 'कवर्धा'],
  Bemetara: ['bemetara', 'बेमेतरा'],
  Utai: ['utai', 'उतई'],
  Abhanpur: ['abhanpur', 'अभनपुर'],
  Simga: ['simga', 'सिमगा'],
}

const NUMBER_WORDS = {
  ek: 1,
  do: 2,
  teen: 3,
  tin: 3,
  char: 4,
  chaar: 4,
  paanch: 5,
  panch: 5,
  chhe: 6,
  saat: 7,
  aath: 8,
  nau: 9,
  das: 10,
  dus: 10,
  bees: 20,
  bis: 20,
  pachees: 25,
  pachis: 25,
  tees: 30,
  chaalees: 40,
  chalis: 40,
  pachaas: 50,
  pachas: 50,
  saath: 60,
  sattar: 70,
  assi: 80,
  nabbe: 90,
  sau: 100,
  'एक': 1,
  'दो': 2,
  'तीन': 3,
  'चार': 4,
  'पाँच': 5,
  'पांच': 5,
  'दस': 10,
  'बीस': 20,
  'पच्चीस': 25,
  'तीस': 30,
  'चालीस': 40,
  'पचास': 50,
  'सौ': 100,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  ten: 10,
  twenty: 20,
  twentyfive: 25,
  thirty: 30,
  forty: 40,
  fifty: 50,
  hundred: 100,
}

const DEVANAGARI_DIGITS = '०१२३४५६७८९'

function normalize(transcript) {
  let text = String(transcript || '').toLowerCase().trim()
  text = text.replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)))
  text = text.replace(/[?!.,।]/g, ' ').replace(/\s+/g, ' ')
  return text
}

function containsAny(text, phrases) {
  return phrases.some((p) => text.includes(p))
}

function findVegetableId(text) {
  for (const [id, aliases] of Object.entries(VEGETABLE_ALIASES)) {
    if (containsAny(text, aliases)) return id
  }
  return undefined
}

function findMandi(text) {
  for (const [mandi, aliases] of Object.entries(MANDI_ALIASES)) {
    if (containsAny(text, aliases)) return mandi
  }
  return undefined
}

function findPlace(text) {
  for (const [place, aliases] of Object.entries(PLACE_ALIASES)) {
    if (containsAny(text, aliases)) return place
  }
  return undefined
}

function findQuantity(text) {
  const digitMatch = text.match(/(\d+)\s*(quintal|quintals|क्विंटल|कुंटल|qtl)?/)
  if (digitMatch && digitMatch[2]) {
    return Number(digitMatch[1])
  }
  const words = text.split(' ')
  for (let i = 0; i < words.length; i += 1) {
    if (NUMBER_WORDS[words[i]] !== undefined) {
      const nearQuintal = words
        .slice(Math.max(0, i - 2), i + 3)
        .some((w) => ['quintal', 'quintals', 'क्विंटल', 'कुंटल'].includes(w))
      if (nearQuintal) return NUMBER_WORDS[words[i]]
    }
  }
  if (digitMatch && /\d+/.test(text)) {
    // A bare number with a sell/price question is most likely quintals.
    return Number(digitMatch[1])
  }
  return undefined
}

// Choose the recognition alternative that parses to a known intent;
// fall back to the first (most confident) alternative.
export function pickBestTranscript(alternatives) {
  const list = (alternatives || []).filter((a) => a && a.trim())
  if (list.length === 0) return ''
  return list.find((a) => parseVoiceIntent(a).type !== 'unknown') || list[0]
}

export function parseVoiceIntent(transcript) {
  const text = normalize(transcript)
  if (!text) return { type: 'unknown' }

  const vegetableId = findVegetableId(text)
  const mandi = findMandi(text)
  const place = findPlace(text)

  const isGreeting = containsAny(text, [
    'namaste',
    'namaskar',
    'नमस्ते',
    'नमस्कार',
    'ram ram',
    'राम राम',
    'hello',
    'salaam',
    'सलाम',
  ])
  if (isGreeting && !vegetableId) {
    return { type: 'greeting' }
  }

  const isHelp = containsAny(text, [
    'madad',
    'मदद',
    'sahayata',
    'सहायता',
    'help',
    'kya kar sakte',
    'क्या कर सकते',
    'kya pooch',
    'क्या पूछ',
  ])
  if (isHelp) {
    return { type: 'help' }
  }

  const wantsNumber = containsAny(text, [
    'number',
    'नंबर',
    'नम्बर',
    'phone',
    'फोन',
    'mobile',
    'मोबाइल',
    'call kar',
    'कॉल कर',
    'sampark',
    'संपर्क',
  ])
  if (wantsNumber) {
    return { type: 'agentNumber', mandi, place }
  }

  const wantsSell = containsAny(text, [
    'kahan bech',
    'kaha bech',
    'कहाँ बेच',
    'कहां बेच',
    'bechun',
    'bechu',
    'बेचूँ',
    'बेचूं',
    'bechna hai',
    'बेचना है',
    'munafa',
    'मुनाफ़ा',
    'मुनाफा',
    'where to sell',
    'where should i sell',
    'sell my',
    'bechne',
    'बेचने',
  ])
  if (wantsSell && vegetableId) {
    return {
      type: 'sell',
      vegetableId,
      mandi,
      quantity: findQuantity(text),
    }
  }

  const navTargets = [
    {
      target: 'compare',
      phrases: ['compare', 'tulna', 'तुलना', 'comparison'],
    },
    {
      target: 'directory',
      phrases: ['directory', 'agent list', 'एजेंट सूची', 'agent suchi', 'agents dikhao'],
    },
    {
      target: 'terminal',
      phrases: ['agent desk', 'एजेंट डेस्क', 'terminal'],
    },
    {
      target: 'board',
      phrases: [
        'bhav dikhao',
        'भाव दिखाओ',
        'bhav dikha',
        'prices dikhao',
        'show prices',
        'aaj ke bhav',
        'आज के भाव',
        'board kholo',
        'board',
      ],
    },
  ]
  if (!vegetableId) {
    for (const { target, phrases } of navTargets) {
      if (containsAny(text, phrases)) {
        return { type: 'navigate', target }
      }
    }
  }

  if (vegetableId) {
    return { type: 'price', vegetableId, mandi, quantity: findQuantity(text) }
  }

  return { type: 'unknown' }
}
