// UI translations for Mandi Bhav, split per language so the first load
// only ships Hindi + English. Other languages load on demand as chunks.
// Missing keys fall back to Hindi, then English (see LanguageContext).
import en from './lang/en.js'
import hi from './lang/hi.js'

export const LANGUAGES = [
  { code: 'hi', label: 'हिन्दी', speech: 'hi-IN', dir: 'ltr' },
  { code: 'en', label: 'English', speech: 'en-IN', dir: 'ltr' },
  { code: 'cg', label: 'छत्तीसगढ़ी', speech: 'hi-IN', dir: 'ltr' },
  { code: 'mr', label: 'मराठी', speech: 'mr-IN', dir: 'ltr' },
  { code: 'or', label: 'ଓଡ଼ିଆ', speech: 'or-IN', dir: 'ltr' },
  { code: 'bn', label: 'বাংলা', speech: 'bn-IN', dir: 'ltr' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ', speech: 'pa-IN', dir: 'ltr' },
  { code: 'gu', label: 'ગુજરાતી', speech: 'gu-IN', dir: 'ltr' },
  { code: 'te', label: 'తెలుగు', speech: 'te-IN', dir: 'ltr' },
  { code: 'ta', label: 'தமிழ்', speech: 'ta-IN', dir: 'ltr' },
  { code: 'kn', label: 'ಕನ್ನಡ', speech: 'kn-IN', dir: 'ltr' },
  { code: 'ml', label: 'മലയാളം', speech: 'ml-IN', dir: 'ltr' },
  { code: 'as', label: 'অসমীয়া', speech: 'as-IN', dir: 'ltr' },
  { code: 'ur', label: 'اردو', speech: 'ur-IN', dir: 'rtl' },
]

export const baseTranslations = { hi, en }

export const languageLoaders = {
  cg: () => import('./lang/cg.js'),
  mr: () => import('./lang/mr.js'),
  or: () => import('./lang/or.js'),
  bn: () => import('./lang/bn.js'),
  pa: () => import('./lang/pa.js'),
  gu: () => import('./lang/gu.js'),
  te: () => import('./lang/te.js'),
  ta: () => import('./lang/ta.js'),
  kn: () => import('./lang/kn.js'),
  ml: () => import('./lang/ml.js'),
  as: () => import('./lang/as.js'),
  ur: () => import('./lang/ur.js'),
}
