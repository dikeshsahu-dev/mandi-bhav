export const DARK_MODE_KEY = 'mandi_bhav_dark_mode'

export function resolveDarkMode(savedValue, prefersDark = false) {
  if (savedValue === '1') return true
  if (savedValue === '0') return false
  return Boolean(prefersDark)
}

export function loadDarkMode({
  storage = typeof window !== 'undefined' ? window.localStorage : null,
  matchMedia = typeof window !== 'undefined' ? window.matchMedia : null,
} = {}) {
  let savedValue = null
  try {
    savedValue = storage?.getItem(DARK_MODE_KEY) ?? null
  } catch {
    savedValue = null
  }

  if (savedValue === '1' || savedValue === '0') {
    return resolveDarkMode(savedValue)
  }

  try {
    return resolveDarkMode(
      savedValue,
      matchMedia?.('(prefers-color-scheme: dark)')?.matches,
    )
  } catch {
    return false
  }
}

export function hasSavedDarkMode(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  try {
    const savedValue = storage?.getItem(DARK_MODE_KEY)
    return savedValue === '1' || savedValue === '0'
  } catch {
    return false
  }
}

export function saveDarkMode(
  darkMode,
  storage = typeof window !== 'undefined' ? window.localStorage : null,
) {
  try {
    storage?.setItem(DARK_MODE_KEY, darkMode ? '1' : '0')
  } catch {
    // Storage can be blocked; the selected theme still applies this session.
  }
}
