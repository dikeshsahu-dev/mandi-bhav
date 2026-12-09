/**
 * Lot-quantity rules for the Agent Desk.
 *
 * Quantity is never silently corrected: an empty, zero, negative or
 * over-limit value is reported back to the farmer so the decision is
 * always computed for the lot size they actually entered.
 */

export const MIN_LOT_QUINTALS = 1
export const MAX_LOT_QUINTALS = 500

/**
 * Validate a raw quantity input.
 * @param {unknown} value Raw input value from the form.
 * @returns {{ valid: boolean, quantity: number|null, error: string|null }}
 *   `error` is a stable code: 'empty' | 'not-a-number' | 'too-small' | 'too-large'.
 */
export function validateLotQuantity(value) {
  if (value === '' || value === null || value === undefined) {
    return { valid: false, quantity: null, error: 'empty' }
  }
  const quantity = Number(value)
  if (!Number.isFinite(quantity)) {
    return { valid: false, quantity: null, error: 'not-a-number' }
  }
  if (quantity < MIN_LOT_QUINTALS) {
    return { valid: false, quantity: null, error: 'too-small' }
  }
  if (quantity > MAX_LOT_QUINTALS) {
    return { valid: false, quantity: null, error: 'too-large' }
  }
  return { valid: true, quantity, error: null }
}
