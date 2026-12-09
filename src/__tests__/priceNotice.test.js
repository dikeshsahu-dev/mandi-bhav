import { describe, expect, it } from 'vitest'
import {
  NOTICE_DISMISSED_KEY,
  loadDismissedStamp,
  saveDismissal,
  shouldShowNotice,
  todayStamp,
} from '../utils/priceNotice'

function fakeStorage() {
  const map = new Map()
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, value),
  }
}

describe('price notice dismissal', () => {
  it('stamps the local calendar date', () => {
    expect(todayStamp(new Date(2026, 11, 9, 23, 59))).toBe('2026-12-09')
    expect(todayStamp(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05')
  })

  it('shows when never dismissed', () => {
    expect(shouldShowNotice(null, new Date(2026, 11, 9))).toBe(true)
    expect(shouldShowNotice(undefined, new Date(2026, 11, 9))).toBe(true)
  })

  it('hides on the day it was dismissed and returns next day', () => {
    expect(shouldShowNotice('2026-12-09', new Date(2026, 11, 9, 18, 0))).toBe(false)
    expect(shouldShowNotice('2026-12-09', new Date(2026, 11, 10, 0, 1))).toBe(true)
    expect(shouldShowNotice('2026-12-08', new Date(2026, 11, 9, 9, 0))).toBe(true)
  })

  it('saves and loads the dismissal stamp', () => {
    const storage = fakeStorage()
    expect(loadDismissedStamp(storage)).toBeNull()
    const stamp = saveDismissal(storage, new Date(2026, 11, 9, 14, 0))
    expect(stamp).toBe('2026-12-09')
    expect(storage.getItem(NOTICE_DISMISSED_KEY)).toBe('2026-12-09')
    expect(loadDismissedStamp(storage)).toBe('2026-12-09')
    expect(shouldShowNotice(loadDismissedStamp(storage), new Date(2026, 11, 9))).toBe(false)
  })

  it('survives blocked storage', () => {
    const blocked = {
      getItem: () => { throw new Error('blocked') },
      setItem: () => { throw new Error('blocked') },
    }
    expect(loadDismissedStamp(blocked)).toBeNull()
    expect(saveDismissal(blocked, new Date(2026, 11, 9))).toBe('2026-12-09')
  })
})
