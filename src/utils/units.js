// Price entry units. Storage and the board always use rupees per quintal
// (100 kg); the agent may type prices in the unit they actually trade in.
export const PRICE_UNITS = [
  { id: 'quintal', kgPerUnit: 100 },
  { id: 'kg', kgPerUnit: 1 },
  { id: 'dozen', kgPerUnit: null, defaultKgPerUnit: 5 },
  { id: 'panni15', kgPerUnit: 15 },
  { id: 'panni12', kgPerUnit: 12 },
  { id: 'custom', kgPerUnit: null, defaultKgPerUnit: 10 },
]

export function getUnit(unitId) {
  return PRICE_UNITS.find((u) => u.id === unitId) || PRICE_UNITS[0]
}

export function resolveKgPerUnit(unitId, enteredKgPerUnit) {
  const unit = getUnit(unitId)
  if (unit.kgPerUnit) return unit.kgPerUnit
  const entered = Number(enteredKgPerUnit)
  if (Number.isFinite(entered) && entered > 0) return entered
  return unit.defaultKgPerUnit
}

export function isValidKgPerUnit(unitId, enteredKgPerUnit) {
  const unit = getUnit(unitId)
  if (unit.kgPerUnit) return true
  const entered = Number(enteredKgPerUnit)
  return Number.isFinite(entered) && entered >= 0.1 && entered <= 1000
}

export function convertToPerQuintal(priceInUnit, kgPerUnit) {
  const price = Number(priceInUnit)
  const kg = Number(kgPerUnit)
  if (!Number.isFinite(price) || !Number.isFinite(kg) || kg <= 0) return NaN
  return Math.round((price * 100) / kg)
}

export function convertFromPerQuintal(pricePerQuintal, kgPerUnit) {
  const price = Number(pricePerQuintal)
  const kg = Number(kgPerUnit)
  if (!Number.isFinite(price) || !Number.isFinite(kg) || kg <= 0) return NaN
  return Math.round((price * kg) / 100)
}

export function sanitizeSourceUnit(value) {
  if (!value || typeof value !== 'object') return null
  const unit = getUnit(value.unit)
  if (unit.id === 'quintal') return null
  const kgPerUnit = Number(value.kgPerUnit)
  const enteredModal = Number(value.enteredModal)
  if (!Number.isFinite(kgPerUnit) || kgPerUnit <= 0 || kgPerUnit > 1000) return null
  if (!Number.isFinite(enteredModal) || enteredModal <= 0) return null
  return { unit: unit.id, kgPerUnit, enteredModal: Math.round(enteredModal) }
}
