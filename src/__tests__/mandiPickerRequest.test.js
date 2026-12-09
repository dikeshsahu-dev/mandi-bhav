import { describe, expect, it } from 'vitest'
import {
  buildRegisteredMandiOptions,
  findMandiOption,
  searchMandiOptions,
} from '../utils/mandiOptions'
import {
  DEVELOPER_EMAIL_PLACEHOLDER,
  addMandiRequest,
  buildMandiRequestShareText,
  mandiRequestMailtoUrl,
  mandiRequestWhatsappUrl,
  normalizeMobile,
  sanitizeMandiRequests,
  validateMandiRequest,
} from '../utils/mandiRequests'

describe('registered mandi dropdown options', () => {
  it('flattens built-in + CG registered mandis with districts, deduped', () => {
    const options = buildRegisteredMandiOptions()
    const names = options.map((o) => o.name.toLowerCase())
    expect(new Set(names).size).toBe(names.length)
    // Built-in first
    expect(options.slice(0, 3).map((o) => o.name)).toEqual(['Bhilai', 'Raipur', 'Durg'])
    // Raipur/Durg appear once (built-in wins over CG list)
    expect(names.filter((n) => n === 'raipur')).toHaveLength(1)
    expect(names.filter((n) => n === 'durg')).toHaveLength(1)
    // CG registered mandis carry their district
    const kawardha = findMandiOption(options, 'Kawardha')
    expect(kawardha).toMatchObject({ district: 'Kabirdham', source: 'builtin' })
    // 17 built-in + 92 CG - 15 overlaps (seeded mandis in the CG list)
    expect(options).toHaveLength(94)
  })

  it('appends user-added mandis and skips duplicates', () => {
    const options = buildRegisteredMandiOptions({
      customMandis: [
        { name: 'Meri Mandi', place: 'Mera Gaon' },
        { name: 'raipur', place: 'Duplicate' },
        { name: 'Kawardha', place: 'Duplicate' },
      ],
    })
    expect(options).toHaveLength(95)
    expect(findMandiOption(options, 'Meri Mandi')).toMatchObject({
      district: 'Mera Gaon',
      source: 'user',
    })
  })

  it('searches by mandi and district name (typed combobox filtering)', () => {
    const options = buildRegisteredMandiOptions()
    expect(searchMandiOptions(options, 'kawardha').map((o) => o.name)).toEqual(['Kawardha'])
    const kabirdham = searchMandiOptions(options, 'kabirdham')
    expect(kabirdham.map((o) => o.name).sort()).toEqual(['Kawardha', 'Pandariya'])
    expect(searchMandiOptions(options, '')).toHaveLength(options.length)
    expect(searchMandiOptions(options, 'zzz-no-match')).toEqual([])
  })

  it('district-first: filtering options to one district gives only its mandis', () => {
    const options = buildRegisteredMandiOptions()
    const raipurDistrict = options.filter((o) => o.district === 'Raipur')
    expect(raipurDistrict.map((o) => o.name)).toContain('Raipur')
    expect(raipurDistrict.map((o) => o.name)).toContain('Arang')
    expect(raipurDistrict.every((o) => o.district === 'Raipur')).toBe(true)
  })
})

describe('missing-mandi request', () => {
  const valid = {
    mandiName: 'Gandai Sabji Mandi',
    place: 'Gandai',
    district: 'Khairagarh Chhuikhadan Gandai',
    role: 'farmer',
  }

  it('validates required fields and defaults state/role', () => {
    const checked = validateMandiRequest(valid)
    expect(checked.ok).toBe(true)
    expect(checked.values.state).toBe('Chhattisgarh')
    expect(validateMandiRequest({ ...valid, mandiName: '' }).errorCode).toBe('mandiName')
    expect(validateMandiRequest({ ...valid, place: ' ' }).errorCode).toBe('place')
    expect(validateMandiRequest({ ...valid, district: '' }).errorCode).toBe('district')
    expect(validateMandiRequest({ ...valid, role: 'bogus' }).values.role).toBe('farmer')
  })

  it('mobile is optional but must be a valid Indian number when given', () => {
    expect(normalizeMobile('')).toBe('')
    expect(normalizeMobile('98765 43210')).toBe('9876543210')
    expect(normalizeMobile('+91 98765-43210')).toBe('9876543210')
    expect(normalizeMobile('12345')).toBeNull()
    expect(validateMandiRequest({ ...valid, mobile: '12345' }).errorCode).toBe('mobile')
    expect(validateMandiRequest({ ...valid, mobile: '9876543210' }).ok).toBe(true)
  })

  it('saves requests with timestamp and sent/under-verification status', () => {
    const result = addMandiRequest([], { ...valid, role: 'agent', requesterName: 'Ramesh' })
    expect(result.ok).toBe(true)
    expect(result.request.status).toBe('sent')
    expect(result.request.createdAt).toBeGreaterThan(0)
    expect(result.requests).toHaveLength(1)
    const bad = addMandiRequest(result.requests, { mandiName: '' })
    expect(bad.ok).toBe(false)
    expect(bad.requests).toHaveLength(1)
  })

  it('sanitizes stored requests, dropping malformed entries', () => {
    const clean = sanitizeMandiRequests([
      { ...valid, id: 'a', createdAt: 1000 },
      { mandiName: '', place: '', district: '' },
      'garbage',
      null,
    ])
    expect(clean).toHaveLength(1)
    expect(clean[0].status).toBe('sent')
    expect(sanitizeMandiRequests('nope')).toEqual([])
  })

  it('builds WhatsApp share (no fixed number) and support email compose', () => {
    const { request } = addMandiRequest([], { ...valid, mobile: '9876543210' })
    const text = buildMandiRequestShareText(request)
    expect(text).toContain('Gandai Sabji Mandi')
    expect(text).toContain('Khairagarh Chhuikhadan Gandai')
    const wa = mandiRequestWhatsappUrl(request)
    expect(wa.startsWith('https://wa.me/?text=')).toBe(true)
    const mailto = mandiRequestMailtoUrl(request)
    expect(mailto.startsWith('https://mail.google.com/mail/?')).toBe(true)
    expect(decodeURIComponent(mailto.replaceAll('+', ' '))).toContain(`to=${DEVELOPER_EMAIL_PLACEHOLDER}`)
    expect(DEVELOPER_EMAIL_PLACEHOLDER).toBe('support@digimandi.in')
    expect(decodeURIComponent(mailto.replaceAll('+', ' '))).toContain('Gandai Sabji Mandi')
  })
})
