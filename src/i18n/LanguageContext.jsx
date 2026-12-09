import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { LANGUAGES, translations } from './translations'

const LANG_STORAGE_KEY = 'mandi_bhav_lang'

const LanguageContext = createContext(null)

function loadInitialLanguage() {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY)
    if (saved && translations[saved]) return saved
  } catch {
    // localStorage blocked; fall through to Hindi default
  }
  return 'hi'
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(loadInitialLanguage)

  const languageMeta = useMemo(
    () => LANGUAGES.find((l) => l.code === language) || LANGUAGES[0],
    [language],
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language)
    } catch {
      // Ignore storage errors; language still applies for this session
    }
    document.documentElement.lang = language
    document.documentElement.dir = languageMeta.dir
  }, [language, languageMeta])

  const t = useCallback(
    (key, vars) => {
      const template =
        translations[language]?.[key] ??
        translations.hi[key] ??
        translations.en[key] ??
        key
      if (!vars) return template
      return template.replace(/\{(\w+)\}/g, (match, name) =>
        vars[name] !== undefined ? String(vars[name]) : match,
      )
    },
    [language],
  )

  const value = useMemo(
    () => ({ language, setLanguage, languageMeta, languages: LANGUAGES, t }),
    [language, languageMeta, t],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return ctx
}
