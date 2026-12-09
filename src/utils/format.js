export function getMidPrice(minPrice, maxPrice) {
  return (Number(minPrice) + Number(maxPrice)) / 2
}

export function getChangePercent(entry) {
  if (!entry || !Array.isArray(entry.history7d) || entry.history7d.length < 2) {
    return 0
  }
  const yesterday = Number(entry.history7d[entry.history7d.length - 2])
  const storedModal = Number(entry.modalPrice)
  const today =
    Number.isFinite(storedModal) && storedModal > 0
      ? storedModal
      : getMidPrice(entry.minPrice, entry.maxPrice)
  if (!yesterday || Number.isNaN(yesterday)) return 0
  return Number((((today - yesterday) / yesterday) * 100).toFixed(1))
}

export function formatINR(amount) {
  const num = Number(amount)
  if (Number.isNaN(num)) return '₹0'
  const abs = Math.abs(num)
  const formatted = Number.isInteger(abs)
    ? abs.toLocaleString('en-IN')
    : abs.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 1 })
  return `${num < 0 ? '-' : ''}₹${formatted}`
}

export function formatSignedINR(amount) {
  const num = Number(amount)
  if (Number.isNaN(num) || num === 0) return '₹0'
  const prefix = num > 0 ? '+' : '-'
  const formatted = Math.round(Math.abs(num)).toLocaleString('en-IN')
  return `${prefix}₹${formatted}`
}

export function formatChangePct(pct) {
  const num = Number(pct)
  if (Number.isNaN(num) || Math.abs(num) < 0.05) return '0.0%'
  return `${num > 0 ? '+' : ''}${num.toFixed(1)}%`
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return ''
  const parts = String(isoDate).split('-')
  if (parts.length !== 3) return isoDate
  const [year, month, day] = parts
  if (!year || !month || !day) return isoDate
  return `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`
}

export function formatDateDMY(date = new Date()) {
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${date.getFullYear()}`
}

const istPartsFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

function istParts(date = new Date()) {
  return Object.fromEntries(
    istPartsFormatter.formatToParts(date).map((part) => [part.type, part.value]),
  )
}

export function formatIstDateDMY(date = new Date()) {
  const parts = istParts(date)
  return `${parts.day}/${parts.month}/${parts.year}`
}

export function formatIstTime(date = new Date(), { seconds = true } = {}) {
  const parts = istParts(date)
  const base = `${parts.hour}:${parts.minute}`
  return seconds ? `${base}:${parts.second}` : base
}

export function maskGovId(idType, rawValue) {
  const cleaned = String(rawValue || '').trim()
  if (idType === 'aadhaar') {
    const digits = cleaned.replace(/\D/g, '')
    const last4 = digits.slice(-4).padStart(4, 'X')
    return `Aadhaar XXXX-XXXX-${last4}`
  }
  const compact = cleaned.replace(/\s+/g, '-').toUpperCase()
  const last4 = compact.slice(-4)
  const prefixMatch = compact.match(/^[A-Z]{2}-[A-Z]{2}/)
  if (prefixMatch) {
    return `Mandi License ${prefixMatch[0]}-XXXX-${last4}`
  }
  return `Mandi License XXXX-${last4}`
}
