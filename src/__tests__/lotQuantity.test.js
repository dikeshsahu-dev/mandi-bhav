import { describe, expect, it } from 'vitest'
import { validateLotQuantity } from '../utils/lotQuantity'

describe('lot quantity validation', () => {
  it('accepts quantities inside the supported range', () => {
    expect(validateLotQuantity('1')).toEqual({ valid: true, quantity: 1, error: null })
    expect(validateLotQuantity(25)).toEqual({ valid: true, quantity: 25, error: null })
    expect(validateLotQuantity('500')).toEqual({ valid: true, quantity: 500, error: null })
    expect(validateLotQuantity('12.5').valid).toBe(true)
  })

  it('never silently corrects an invalid quantity', () => {
    expect(validateLotQuantity('')).toMatchObject({ valid: false, error: 'empty' })
    expect(validateLotQuantity(0)).toMatchObject({ valid: false, error: 'too-small' })
    expect(validateLotQuantity(-5)).toMatchObject({ valid: false, error: 'too-small' })
    expect(validateLotQuantity(501)).toMatchObject({ valid: false, error: 'too-large' })
    expect(validateLotQuantity('abc')).toMatchObject({ valid: false, error: 'not-a-number' })
    expect(validateLotQuantity(Number.NaN).valid).toBe(false)
    expect(validateLotQuantity(Number.POSITIVE_INFINITY).valid).toBe(false)
  })
})
