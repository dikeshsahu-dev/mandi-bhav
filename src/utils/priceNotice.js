// Formal price-change notice: shown on the entry screen, and once per day
// as a dismissible banner at the top of the board after role selection.
// Dismissal is date-stamped in localStorage; the notice returns next day.

export const NOTICE_DISMISSED_KEY = 'mandi_bhav_price_notice_dismissed'

// Local calendar date stamp, e.g. "2026-12-09". Local (not UTC) so the
// notice reappears on the user's next morning, not at UTC midnight.
export function todayStamp(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function shouldShowNotice(dismissedStamp, now = new Date()) {
  return dismissedStamp !== todayStamp(now)
}

export function loadDismissedStamp(storage) {
  try {
    const store = storage || window.localStorage
    return store.getItem(NOTICE_DISMISSED_KEY)
  } catch {
    return null
  }
}

export function saveDismissal(storage, now = new Date()) {
  const stamp = todayStamp(now)
  try {
    const store = storage || window.localStorage
    store.setItem(NOTICE_DISMISSED_KEY, stamp)
  } catch {
    // Storage blocked; banner still hides for this session via state.
  }
  return stamp
}
