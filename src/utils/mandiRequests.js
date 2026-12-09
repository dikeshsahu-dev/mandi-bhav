import { whatsappShareUrl } from './productTools'

export const MANDI_REQUESTS_KEY = 'mandi_bhav_mandi_requests_v1'

// Placeholder only. There is no published DigiMandi developer inbox yet, so
// the email compose opens with this clearly-labelled placeholder address and
// the user can replace it. Never put a real personal email/number here.
export const SUPPORT_EMAIL = 'support@digimandi.in'
// Backwards-compatible alias for older imports.
export const DEVELOPER_EMAIL_PLACEHOLDER = SUPPORT_EMAIL

export const MANDI_REQUEST_ROLES = ['farmer', 'agent', 'visitor']
export const MANDI_REQUEST_STATUS = 'sent'

function cleanText(value, maxLength = 80) {
  return String(value || '').trim().replace(/\s+/g, ' ').slice(0, maxLength)
}

/** Normalise an optional Indian mobile number; '' when blank, null when invalid. */
export function normalizeMobile(value) {
  const raw = String(value || '').replace(/[\s()-]/g, '')
  if (!raw) return ''
  const digits = raw.startsWith('+91') ? raw.slice(3) : raw.startsWith('91') && raw.length === 12 ? raw.slice(2) : raw
  return /^[6-9]\d{9}$/.test(digits) ? digits : null
}

export function validateMandiRequest(input = {}) {
  const values = {
    mandiName: cleanText(input.mandiName, 60),
    place: cleanText(input.place, 60),
    district: cleanText(input.district, 60),
    state: cleanText(input.state, 60) || 'Chhattisgarh',
    role: MANDI_REQUEST_ROLES.includes(input.role) ? input.role : 'farmer',
    requesterName: cleanText(input.requesterName, 60),
    mobile: normalizeMobile(input.mobile),
    note: cleanText(input.note, 240),
  }
  if (values.mandiName.length < 2) return { ok: false, errorCode: 'mandiName', values }
  if (values.place.length < 2) return { ok: false, errorCode: 'place', values }
  if (values.district.length < 2) return { ok: false, errorCode: 'district', values }
  if (values.mobile === null) return { ok: false, errorCode: 'mobile', values }
  return { ok: true, values }
}

export function sanitizeMandiRequests(value) {
  if (!Array.isArray(value)) return []
  const result = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const checked = validateMandiRequest(item)
    if (!checked.ok) continue
    const createdAt = Number(item.createdAt)
    result.push({
      ...checked.values,
      id: cleanText(item.id, 60) || `mandi-req-${createdAt || result.length}`,
      status: MANDI_REQUEST_STATUS,
      createdAt:
        Number.isFinite(createdAt) && createdAt > 0 ? createdAt : Date.now(),
    })
    if (result.length >= 30) break
  }
  return result.sort((a, b) => b.createdAt - a.createdAt)
}

export function loadMandiRequests() {
  try {
    const raw = window.localStorage.getItem(MANDI_REQUESTS_KEY)
    return raw ? sanitizeMandiRequests(JSON.parse(raw)) : []
  } catch {
    return []
  }
}

export function saveMandiRequests(requests) {
  const clean = sanitizeMandiRequests(requests)
  try {
    window.localStorage.setItem(MANDI_REQUESTS_KEY, JSON.stringify(clean))
  } catch {
    // Storage blocked; the request still shows for this session.
  }
  return clean
}

export function addMandiRequest(requests, input) {
  const checked = validateMandiRequest(input)
  if (!checked.ok) return { ok: false, errorCode: checked.errorCode, requests }
  const entry = {
    ...checked.values,
    id: `mandi-req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status: MANDI_REQUEST_STATUS,
    createdAt: Date.now(),
  }
  return { ok: true, request: entry, requests: saveMandiRequests([entry, ...requests]) }
}

const ROLE_LABELS = { farmer: 'Kisaan', agent: 'Mandi Agent', visitor: 'Darshak' }

export function buildMandiRequestShareText(request) {
  const lines = [
    'DigiMandi (Sabji ka Sensex) — Nayi mandi jodne ka anurodh',
    `Mandi: ${request.mandiName}`,
    `Jagah: ${request.place}, Jila: ${request.district}, Rajya: ${request.state}`,
    `Anurodh karne wala: ${ROLE_LABELS[request.role] || request.role}${request.requesterName ? ` (${request.requesterName})` : ''}`,
  ]
  if (request.mobile) lines.push(`Mobile: ${request.mobile}`)
  if (request.note) lines.push(`Note: ${request.note}`)
  lines.push('Kripya is mandi ko jaanch karke platform par uplabdh karayein.')
  return lines.join('\n')
}

export function mandiRequestWhatsappUrl(request) {
  // Share sheet without a fixed number: the user picks who receives it.
  return whatsappShareUrl(buildMandiRequestShareText(request))
}

// Primary contact route: opens Gmail compose directly in a new tab with
// the support address, subject and body prefilled.
export function gmailComposeUrl(subject = 'DigiMandi Support', body = '') {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: SUPPORT_EMAIL,
    su: subject,
    body,
  })
  return `https://mail.google.com/mail/?${params.toString()}`
}

export function mandiRequestEmailUrl(request) {
  const subject = `DigiMandi: Nayi Mandi Jodein — ${request.mandiName}, ${request.district}`
  return gmailComposeUrl(subject, buildMandiRequestShareText(request))
}

// Backwards-compatible name; now returns the Gmail compose link.
export const mandiRequestMailtoUrl = mandiRequestEmailUrl
