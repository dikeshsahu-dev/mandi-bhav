import { describe, expect, it } from 'vitest'
import {
  DARK_MODE_KEY,
  hasSavedDarkMode,
  loadDarkMode,
  resolveDarkMode,
  saveDarkMode,
} from '../utils/theme'

function storageWith(value) {
  const store = new Map(value === undefined ? [] : [[DARK_MODE_KEY, value]])
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, next) => store.set(key, String(next)),
    store,
  }
}

describe('dark mode preference', () => {
  it('uses the saved choice before the system preference', () => {
    expect(resolveDarkMode('1', false)).toBe(true)
    expect(resolveDarkMode('0', true)).toBe(false)
    expect(loadDarkMode({ storage: storageWith('1'), matchMedia: () => ({ matches: false }) })).toBe(true)
    expect(loadDarkMode({ storage: storageWith('0'), matchMedia: () => ({ matches: true }) })).toBe(false)
  })

  it('uses prefers-color-scheme when no choice is saved', () => {
    expect(loadDarkMode({ storage: storageWith(), matchMedia: () => ({ matches: true }) })).toBe(true)
    expect(loadDarkMode({ storage: storageWith(), matchMedia: () => ({ matches: false }) })).toBe(false)
    expect(hasSavedDarkMode(storageWith())).toBe(false)
  })

  it('persists an explicit toggle choice', () => {
    const storage = storageWith()
    saveDarkMode(true, storage)
    expect(storage.store.get(DARK_MODE_KEY)).toBe('1')
    expect(hasSavedDarkMode(storage)).toBe(true)
    saveDarkMode(false, storage)
    expect(storage.store.get(DARK_MODE_KEY)).toBe('0')
  })
})
