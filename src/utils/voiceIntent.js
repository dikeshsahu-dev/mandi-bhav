// Pure intent parser for the voice/text agent.
//
// Language-agnostic by design: the farmer may ask in ANY of the 14 app
// languages (native script or roman transliteration), however he likes.
// The parser only extracts intent + entities; the reply is always built
// from the templates of the language selected in the UI (VoiceAgent).
//
// Examples that must all work: "tamatar ka bhav kya hai",
// "టమోటా ధర ఎంత", "தக்காளி விலை என்ன", "ٹماٹر کا بھاؤ کیا ہے",
// "50 quintal pyaaz kahan bechun", "भिलाई के एजेंट का नंबर दो".

const VEGETABLE_ALIASES = {
  tamatar: [
    'tamatar', 'tamaatar', 'tomato', 'thakkali', 'takkali',
    'टमाटर', 'टोमॅटो', 'টমেটো', 'ટામેટા', 'ટમેટા', 'ਟਮਾਟਰ',
    'ଟମାଟୋ', 'టమోటా', 'தக்காளி', 'ಟೊಮೇಟೊ', 'തക്കാളി', 'ٹماٹر',
  ],
  aaloo: [
    'aaloo', 'aalu', 'alu', 'potato', 'batata', 'bataka', 'bangaladumpa',
    'urulaikizhangu', 'alugadde',
    'आलू', 'बटाटा', 'আলু', 'બટાકા', 'ਆਲੂ', 'ଆଳୁ', 'బంగాళదుంప',
    'உருளைக்கிழங்கு', 'ಆಲೂಗಡ್ಡೆ', 'ഉരുളക്കിഴങ്ങ്', 'آلو',
  ],
  pyaaz: [
    'pyaaz', 'pyaz', 'piyaz', 'onion', 'kanda', 'dungli', 'ullipaya',
    'vengayam', 'eerulli', 'ulli',
    'प्याज़', 'प्याज', 'कांदा', 'পেঁয়াজ', 'পিয়াঁজ', 'ડુંગળી', 'પ્યાજ',
    'ਪਿਆਜ਼', 'ପିଆଜ', 'ఉల్లిపాయ', 'ఉల్లి', 'வெங்காயம்', 'ಈರುಳ್ಳಿ',
    'ഉള്ളി', 'پیاز',
  ],
  bhindi: [
    'bhindi', 'okra', 'lady finger', 'ladyfinger', 'bendakaya',
    'vendaikkai', 'bende',
    'भिंडी', 'भिन्डी', 'भेंडी', 'ঢেঁড়স', 'ભીંડા', 'ભીંડી', 'ਭਿੰਡੀ',
    'ଭେଣ୍ଡି', 'బెండకాయ', 'வெண்டைக்காய்', 'ಬೆಂಡೆಕಾಯಿ', 'വെണ്ടയ്ക്ക',
    'بھنڈی',
  ],
  baingan: [
    'baingan', 'bengan', 'brinjal', 'eggplant', 'vange', 'ringan',
    'vankaya', 'kathirikkai', 'badanekayi', 'begun',
    'बैंगन', 'वांगे', 'বেগুন', 'રીંગણ', 'ਬੈਂਗਣ', 'ବାଇଗଣ', 'వంకాయ',
    'கத்தரிக்காய்', 'ಬದನೆಕಾಯಿ', 'വഴുതനങ്ങ', 'بینگن',
  ],
  gobhi: [
    'gobhi', 'gobi', 'phool gobhi', 'cauliflower', 'phulkopi', 'hookosu',
    'गोभी', 'फूलगोभी', 'फ्लॉवर', 'ফুলকপি', 'કોબી', 'ફ્લાવર',
    'ਫੁੱਲ ਗੋਭੀ', 'ଫୁଲକୋବି', 'కాలీఫ్లవర్', 'காலிஃபிளவர்', 'ಹೂಕೋಸು',
    'കോളിഫ്ലവർ', 'پھول گوبھی',
  ],
  mirchi: [
    'mirchi', 'mirch', 'hari mirchi', 'chilli', 'chili', 'lonka', 'marchu',
    'milagai', 'menasinakayi', 'mulaku',
    'मिर्च', 'हरी मिर्च', 'मिरची', 'লঙ্কা', 'મરચું', 'ਮਿਰਚ', 'ଲଙ୍କା',
    'మిర్చి', 'మిరపకాయ', 'மிளகாய்', 'ಮೆಣಸಿನಕಾಯಿ', 'മുളക്', 'مرچ',
  ],
  palak: [
    'palak', 'spinach', 'palong', 'palakura', 'cheera',
    'पालक', 'পালং', 'પાલક', 'ਪਾਲਕ', 'ପାଳଙ୍ଗ', 'పాలకూర',
    'பசலைக்கீரை', 'ಪಾಲಕ್', 'ചീര', 'پالک',
  ],
  gajar: [
    'gajar', 'carrot',
    'गाजर', 'গাজর', 'ગાજર', 'ਗਾਜਰ', 'ଗାଜର', 'క్యారెట్', 'கேரட்',
    'ಕ್ಯಾರೆಟ್', 'കാരറ്റ്', 'گاجر',
  ],
  lauki: [
    'lauki', 'ghiya', 'bottle gourd', 'dudhi', 'sorakaya', 'suraikkai',
    'लौकी', 'घिया', 'दुधी', 'লাউ', 'દૂધી', 'ਘੀਆ', 'ଲାଉ', 'సొరకాయ',
    'சுரைக்காய்', 'ಸೋರೆಕಾಯಿ', 'ചുരയ്ക്ക', 'لوکی',
  ],
}

const MANDI_ALIASES = {
  Bhilai: [
    'bhilai', 'भिलाई', 'ভিলাই', 'ભિલાઈ', 'ਭਿਲਾਈ', 'ଭିଲାଇ',
    'భిలాయ్', 'பிலாய்', 'ಭಿಲಾಯಿ', 'ഭിലായ്', 'بھلائی',
  ],
  Raipur: [
    'raipur', 'रायपुर', 'রায়পুর', 'રાયપુર', 'ਰਾਏਪੁਰ', 'ରାୟପୁର',
    'రాయ్‌పూర్', 'రాయపూర్', 'ராய்ப்பூர்', 'ರಾಯಪುರ', 'റായ്പൂർ', 'رائے پور',
  ],
  Durg: [
    'durg', 'दुर्ग', 'দুর্গ', 'દુર્ગ', 'ਦੁਰਗ', 'ଦୁର୍ଗ',
    'దుర్గ్', 'துர்க்', 'ದುರ್ಗ', 'ദുർഗ്', 'درگ',
  ],

  Rajnandgaon: ['rajnandgaon', 'राजनांदगांव', 'राजनाँदगाँव'],
  Bilaspur: ['bilaspur', 'बिलासपुर'],
  Korba: ['korba', 'कोरबा'],
  Raigarh: ['raigarh', 'रायगढ़'],
  Ambikapur: ['ambikapur', 'अंबिकापुर', 'अम्बिकापुर'],
  Jagdalpur: ['jagdalpur', 'जगदलपुर'],
  Dhamtari: ['dhamtari', 'धमतरी'],
  Mahasamund: ['mahasamund', 'महासमुंद'],
  Kawardha: ['kawardha', 'kavardha', 'कवर्धा'],
  Balod: ['balod', 'बालोद'],
  Kanker: ['kanker', 'कांकेर'],
  Champa: ['champa', 'चांपा'],
  Balodabazar: ['balodabazar', 'बलौदाबाजार'],
  Gandai: ['gandai', 'गंडई'],
}

const PLACE_ALIASES = {
  ...MANDI_ALIASES,
  Kumhari: ['kumhari', 'कुम्हारी'],
  Patan: ['patan', 'पाटन'],
  Arang: ['arang', 'आरंग'],
  Bemetara: ['bemetara', 'बेमेतरा'],
  Utai: ['utai', 'उतई'],
  Abhanpur: ['abhanpur', 'अभनपुर'],
  Simga: ['simga', 'सिमगा'],
}

// Intent keywords across all 14 languages: native script + roman forms
// farmers commonly type. Matching is substring-based on normalized text.
const GREETING_WORDS = [
  'namaste', 'namaskar', 'namaskaram', 'vanakkam', 'hello', 'salaam',
  'ram ram', 'sat sri akal',
  'नमस्ते', 'नमस्कार', 'राम राम', 'सलाम', 'নমস্কার', 'নমস্কাৰ',
  'નમસ્તે', 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ', 'ନମସ୍କାର', 'నమస్కారం', 'வணக்கம்',
  'ನಮಸ್ಕಾರ', 'നമസ്കാരം', 'السلام', 'سلام',
]

const HELP_WORDS = [
  'madad', 'madat', 'sahayata', 'sahayam', 'udhavi', 'help',
  'kya kar sakte', 'kya pooch',
  'मदद', 'मदत', 'सहायता', 'क्या कर सकते', 'क्या पूछ', 'সাহায্য',
  'સહાય', 'મદદ', 'ਮਦਦ', 'ସାହାଯ୍ୟ', 'సహాయం', 'உதவி', 'ಸಹಾಯ',
  'സഹായം', 'সহায়', 'مدد',
]

const NUMBER_WORDS_INTENT = [
  'number', 'phone', 'mobile', 'call kar', 'sampark', 'contact',
  'नंबर', 'नम्बर', 'फोन', 'मोबाइल', 'कॉल कर', 'संपर्क',
  'নম্বর', 'নম্বৰ', 'નંબર', 'ਫੋਨ', 'ਨੰਬਰ', 'ନମ୍ବର', 'నంబర్',
  'ఫోన్', 'எண்', 'போன்', 'ಸಂಖ್ಯೆ', 'ಫೋನ್', 'നമ്പർ', 'ഫോൺ',
  'نمبر', 'فون',
]

const AGENT_WORDS = [
  'agent', 'एजेंट', 'এজেন্ট', 'એજન્ટ', 'ਏਜੰਟ', 'ଏଜେଣ୍ଟ',
  'ఏజెంట్', 'முகவர்', 'ಏಜೆಂಟ್', 'ഏജന്റ്', 'ایجنٹ',
]

const SELL_WORDS = [
  'bech', 'sell', 'bikri', 'vech', 'amma', 'virka', 'marata', 'vilkka',
  'munafa', 'where to sell', 'where should i sell',
  'बेच', 'विक्री', 'विकाय', 'विकू', 'विका', 'विकणे', 'मुनाफ़ा', 'मुनाफा', 'বিক্রি', 'বিক্ৰী',
  'વેચ', 'વેચાણ', 'ਵੇਚ', 'ବିକ୍ରି', 'అమ్మ', 'விற்க', 'விற்பனை',
  'ಮಾರಾಟ', 'ವಿಕ್ರಯ', 'വിൽക്ക', 'വിൽപ്പന', 'بیچ', 'فروخت',
]

const PRICE_WORDS = [
  'bhav', 'bhaav', 'daam', 'dam', 'kimat', 'keemat', 'rate', 'price',
  'dhara', 'vilai', 'bele', 'vila', 'dar',
  'भाव', 'दाम', 'कीमत', 'रेट', 'दर', 'किंमत', 'দাম', 'দর',
  'ભાવ', 'કિંમત', 'ਭਾਅ', 'ਦਰ', 'ଦର', 'ମୂଲ୍ୟ', 'ధర', 'రేటు',
  'விலை', 'ಬೆಲೆ', 'ದರ', 'വില', 'بھاؤ', 'قیمت',
]

const NAV_TARGETS = [
  {
    target: 'compare',
    phrases: [
      'compare', 'tulna', 'comparison', 'polika', 'oppidu', 'holike',
      'तुलना', 'तुलना दाखवा', 'তুলনা', 'સરખામણી', 'ਤੁਲਨਾ', 'ତୁଳନା',
      'పోలిక', 'ஒப்பீடு', 'ಹೋಲಿಕೆ', 'താരതമ്യം', 'موازنہ',
    ],
  },
  {
    target: 'directory',
    phrases: [
      'directory', 'agent list', 'agent suchi', 'agents dikhao',
      'एजेंट सूची', 'एजेंट यादी', 'তালিকা', 'યાદી', 'ਸੂਚੀ', 'ତାଲିକା',
      'జాబితా', 'பட்டியல்', 'ಪಟ್ಟಿ', 'പട്ടിക', 'فہرست',
    ],
  },
  {
    target: 'terminal',
    phrases: [
      'agent desk', 'terminal',
      'एजेंट डेस्क', 'এজেন্ট ডেস্ক', 'એજન્ટ ડેસ્ક', 'ਏਜੰਟ ਡੈਸਕ',
      'ଏଜେଣ୍ଟ ଡେସ୍କ', 'ఏజెంట్ డెస్క్', 'முகவர் மேசை', 'ಏಜೆಂಟ್ ಡೆಸ್ಕ್',
      'ഏജന്റ് ഡെസ്ക്', 'ایجنٹ ڈیسک',
    ],
  },
  {
    target: 'board',
    phrases: [
      'bhav dikhao', 'bhav dikha', 'prices dikhao', 'show prices',
      'aaj ke bhav', 'board kholo', 'board', 'dhara chupinchu',
      'भाव दिखाओ', 'आज के भाव', 'भाव दाखवा', 'দাম দেখাও', 'ભાવ બતાવો',
      'ਭਾਅ ਦਿਖਾਓ', 'ଦର ଦେଖାନ୍ତୁ', 'ధర చూపించు', 'விலை காட்டு',
      'ಬೆಲೆ ತೋರಿಸು', 'വില കാണിക്കൂ', 'بھاؤ دکھاؤ',
    ],
  },
]

const NUMBER_WORDS = {
  ek: 1, do: 2, teen: 3, tin: 3, char: 4, chaar: 4, paanch: 5,
  panch: 5, chhe: 6, saat: 7, aath: 8, nau: 9, das: 10, dus: 10,
  bees: 20, bis: 20, pachees: 25, pachis: 25, tees: 30, chaalees: 40,
  chalis: 40, pachaas: 50, pachas: 50, saath: 60, sattar: 70,
  assi: 80, nabbe: 90, sau: 100,
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पाँच': 5, 'पांच': 5,
  'दस': 10, 'दहा': 10, 'बीस': 20, 'वीस': 20, 'पच्चीस': 25,
  'तीस': 30, 'चालीस': 40, 'पचास': 50, 'पन्नास': 50, 'सौ': 100,
  'দশ': 10, 'বিশ': 20, 'পঞ্চাশ': 50, 'একশো': 100,
  'દસ': 10, 'વીસ': 20, 'પચાસ': 50, 'સો': 100,
  'ਦਸ': 10, 'ਵੀਹ': 20, 'ਪੰਜਾਹ': 50, 'ਸੌ': 100,
  'ଦଶ': 10, 'କୋଡ଼ିଏ': 20, 'ପଚାଶ': 50, 'ଶହେ': 100,
  'పది': 10, 'ఇరవై': 20, 'యాభై': 50, 'వంద': 100,
  'பத்து': 10, 'இருபது': 20, 'ஐம்பது': 50, 'நூறு': 100,
  'ಹತ್ತು': 10, 'ಇಪ್ಪತ್ತು': 20, 'ಐವತ್ತು': 50, 'ನೂರು': 100,
  'പത്ത്': 10, 'ഇരുപത്': 20, 'അമ്പത്': 50, 'നൂറ്': 100,
  'دس': 10, 'بیس': 20, 'پچاس': 50, 'سو': 100,
  one: 1, two: 2, three: 3, four: 4, five: 5, ten: 10, twenty: 20,
  twentyfive: 25, thirty: 30, forty: 40, fifty: 50, hundred: 100,
}

// Indic digit blocks, each string is 0-9 in that script.
const DIGIT_BLOCKS = [
  '०१२३४५६७८९', // Devanagari
  '০১২৩৪৫৬৭৮৯', // Bengali / Assamese
  '૦૧૨૩૪૫૬૭૮૯', // Gujarati
  '੦੧੨੩੪੫੬੭੮੯', // Gurmukhi
  '୦୧୨୩୪୫୬୭୮୯', // Odia
  '౦౧౨౩౪౫౬౭౮౯', // Telugu
  '௦௧௨௩௪௫௬௭௮௯', // Tamil
  '೦೧೨೩೪೫೬೭೮೯', // Kannada
  '൦൧൨൩൪൫൬൭൮൯', // Malayalam
  '۰۱۲۳۴۵۶۷۸۹', // Urdu (Arabic-Indic extended)
  '٠١٢٣٤٥٦٧٨٩', // Arabic-Indic
]

const DIGIT_MAP = new Map()
for (const block of DIGIT_BLOCKS) {
  ;[...block].forEach((digit, value) => DIGIT_MAP.set(digit, String(value)))
}

export function normalizeDigits(text) {
  return [...String(text || '')]
    .map((ch) => DIGIT_MAP.get(ch) ?? ch)
    .join('')
}

function normalize(transcript) {
  let text = normalizeDigits(String(transcript || '').toLowerCase().trim())
  text = text.replace(/[?!.,।؟،]/g, ' ').replace(/\s+/g, ' ')
  return text
}

function containsAny(text, phrases) {
  return phrases.some((p) => text.includes(p))
}

function findVegetableId(text) {
  // Longest alias first so e.g. "phool gobhi" wins over shorter overlaps.
  let best
  let bestLength = 0
  for (const [id, aliases] of Object.entries(VEGETABLE_ALIASES)) {
    for (const alias of aliases) {
      if (alias.length > bestLength && text.includes(alias)) {
        best = id
        bestLength = alias.length
      }
    }
  }
  return best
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

const QUINTAL_WORDS = [
  'quintal', 'quintals', 'qtl',
  'क्विंटल', 'कुंटल', 'কুইন্টাল', 'ક્વિન્ટલ', 'ਕੁਇੰਟਲ', 'କୁଇଣ୍ଟାଲ',
  'క్వింటాల్', 'குவிண்டால்', 'ಕ್ವಿಂಟಾಲ್', 'ക്വിന്റൽ', 'کوئنٹل',
]

const KG_WORDS = [
  'kg', 'kilo', 'kilogram',
  'किलो', 'কেজি', 'કિલો', 'ਕਿਲੋ', 'କିଲୋ', 'కిలో', 'கிலோ',
  'ಕಿಲೋ', 'കിലോ', 'کلو',
]

const OTHER_UNIT_WORDS = [
  'panni', 'dozen', 'पन्नी', 'दर्जन', 'ডজন', 'ડઝન', 'ਦਰਜਨ',
  'ଡଜନ', 'డజను', 'டஜன்', 'ಡಜನ್', 'ഡസൻ', 'درجن',
]

function findQuantity(text) {
  const digitMatch = text.match(/(\d+(?:\.\d+)?)/)
  const hasQuintal = containsAny(text, QUINTAL_WORDS)
  const hasKg = containsAny(text, KG_WORDS)
  const hasOtherUnit = containsAny(text, OTHER_UNIT_WORDS)

  if (digitMatch) {
    const value = Number(digitMatch[1])
    if (hasKg && !hasQuintal) {
      // Engine works in quintals; 500 kg = 5 quintal.
      return Math.max(1, Math.round(value / 100))
    }
    if (hasQuintal || hasOtherUnit || value > 0) {
      // A bare number with a sell/price question is most likely quintals.
      return value
    }
  }

  const words = text.split(' ')
  for (let i = 0; i < words.length; i += 1) {
    if (NUMBER_WORDS[words[i]] !== undefined) {
      const nearUnit = words
        .slice(Math.max(0, i - 2), i + 3)
        .some(
          (w) =>
            QUINTAL_WORDS.includes(w) ||
            KG_WORDS.includes(w) ||
            OTHER_UNIT_WORDS.includes(w),
        )
      if (nearUnit) {
        const value = NUMBER_WORDS[words[i]]
        return hasKg && !hasQuintal
          ? Math.max(1, Math.round(value / 100))
          : value
      }
    }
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

  if (containsAny(text, GREETING_WORDS) && !vegetableId) {
    return { type: 'greeting' }
  }

  if (containsAny(text, HELP_WORDS)) {
    return { type: 'help' }
  }

  const wantsNumber =
    containsAny(text, NUMBER_WORDS_INTENT) ||
    (containsAny(text, AGENT_WORDS) &&
      !vegetableId &&
      !containsAny(text, SELL_WORDS) &&
      !containsAny(text, ['desk', 'terminal', 'directory', 'डेस्क', 'ডেস্ক', 'ડેસ્ક', 'ਡੈਸਕ', 'ଡେସ୍କ', 'డెస్క్', 'மேசை', 'ಡೆಸ್ಕ್', 'ഡെസ്ക്', 'ڈیسک']))
  if (wantsNumber) {
    return { type: 'agentNumber', mandi, place }
  }

  if (containsAny(text, SELL_WORDS) && vegetableId) {
    return {
      type: 'sell',
      vegetableId,
      mandi,
      quantity: findQuantity(text),
    }
  }

  if (!vegetableId) {
    for (const { target, phrases } of NAV_TARGETS) {
      if (containsAny(text, phrases)) {
        return { type: 'navigate', target }
      }
    }
  }

  // Any vegetable mention, with or without an explicit price word, in
  // any language, is a price question. Full freedom to ask.
  if (vegetableId) {
    return { type: 'price', vegetableId, mandi, quantity: findQuantity(text) }
  }

  return { type: 'unknown' }
}

export { PRICE_WORDS }
