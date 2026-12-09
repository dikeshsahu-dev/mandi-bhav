import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { LANGUAGES, baseTranslations, languageLoaders } from './translations'

const LANG_STORAGE_KEY = 'mandi_bhav_lang'

const LanguageContext = createContext(null)

function loadInitialLanguage() {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY)
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved
  } catch {
    // localStorage blocked; fall through to Hindi default
  }
  return 'hi'
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(loadInitialLanguage)
  const [dictionaries, setDictionaries] = useState(baseTranslations)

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

  // Load the selected language dictionary on demand; Hindi/English are
  // bundled, the other twelve arrive as small chunks. Until a chunk
  // lands, t() falls back to Hindi so the UI never shows raw keys.
  useEffect(() => {
    if (dictionaries[language]) return undefined
    let cancelled = false
    languageLoaders[language]?.()
      .then((mod) => {
        if (!cancelled) {
          setDictionaries((prev) => ({ ...prev, [language]: mod.default }))
        }
      })
      .catch(() => {
        // Chunk failed (offline first visit); Hindi fallback stays active
      })
    return () => {
      cancelled = true
    }
  }, [language, dictionaries])

  const t = useCallback(
    (key, vars) => {
      const template =
        dictionaries[language]?.[key] ??
        dictionaries.hi[key] ??
        dictionaries.en[key] ??
        key
      if (!vars) return template
      return template.replace(/\{(\w+)\}/g, (match, name) =>
        vars[name] !== undefined ? String(vars[name]) : match,
      )
    },
    [language, dictionaries],
  )

  const value = useMemo(
    () => ({ language, setLanguage, languageMeta, languages: LANGUAGES, t }),
    [language, languageMeta, t],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- context hook belongs with provider
export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return ctx
}
