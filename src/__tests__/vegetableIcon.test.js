import { describe, expect, it } from 'vitest'
import {
  VEGETABLE_ICON_KEYS,
  resolveVegetableIconKey,
} from '../components/VegetableIcon'
import { VEGETABLES } from '../data/seedData'

describe('vegetable icon set', () => {
  it('covers at least 48 vegetables plus a generic fallback', () => {
    expect(VEGETABLE_ICON_KEYS.length).toBeGreaterThanOrEqual(49)
    expect(VEGETABLE_ICON_KEYS).toContain('generic')
    for (const key of [
      'tomato', 'potato', 'onion', 'okra', 'brinjal', 'cauliflower',
      'chilli', 'spinach', 'carrot', 'bottle-gourd', 'cabbage', 'peas',
      'beans', 'capsicum', 'cucumber', 'pumpkin', 'radish', 'beetroot',
      'garlic', 'ginger', 'lemon', 'coriander', 'methi', 'bitter-gourd',
      'ridge-gourd', 'snake-gourd', 'drumstick', 'raw-banana',
      'sweet-potato', 'arbi', 'yam', 'mushroom', 'corn', 'broccoli',
      'lettuce', 'spring-onion', 'mint', 'curry-leaves', 'raw-mango',
      'jackfruit', 'raw-papaya', 'parwal', 'kundru', 'cluster-beans',
      'long-beans', 'turnip', 'mustard-greens', 'bathua', 'chaulai',
    ]) {
      expect(VEGETABLE_ICON_KEYS).toContain(key)
    }
  })

  it('resolves every seed vegetable to a specific icon, never generic', () => {
    for (const veg of VEGETABLES) {
      expect(resolveVegetableIconKey(veg)).not.toBe('generic')
    }
    expect(resolveVegetableIconKey(VEGETABLES[0])).toBe('tomato')
  })

  it('matches English, Hindi roman and Devanagari names', () => {
    expect(resolveVegetableIconKey('Tomato')).toBe('tomato')
    expect(resolveVegetableIconKey('tamatar')).toBe('tomato')
    expect(resolveVegetableIconKey('टमाटर')).toBe('tomato')
    expect(resolveVegetableIconKey('Hari Mirchi')).toBe('chilli')
    expect(resolveVegetableIconKey('हरी मिर्च')).toBe('chilli')
    expect(resolveVegetableIconKey('Bhindi')).toBe('okra')
    expect(resolveVegetableIconKey('Patta Gobhi')).toBe('cabbage')
    expect(resolveVegetableIconKey('Phool Gobhi')).toBe('cauliflower')
  })

  it('matches user-added vegetables by name keywords', () => {
    expect(
      resolveVegetableIconKey({ id: 'karela-2', hindi: 'Karela', english: 'Bitter Gourd' }),
    ).toBe('bitter-gourd')
    expect(resolveVegetableIconKey('Karela (Bitter Gourd)')).toBe('bitter-gourd')
    expect(resolveVegetableIconKey('करेला ताज़ा')).toBe('bitter-gourd')
    expect(resolveVegetableIconKey('Fresh Cluster Beans 10kg')).toBe('cluster-beans')
    expect(resolveVegetableIconKey('Spring Onion Bunch')).toBe('spring-onion')
    expect(resolveVegetableIconKey('Sweet Potato')).toBe('sweet-potato')
    expect(resolveVegetableIconKey({ hindi: 'सहजन', english: 'Sahjan' })).toBe('drumstick')
  })

  it('falls back to the generic leaf for unknown vegetables', () => {
    expect(resolveVegetableIconKey('Dragon Fruit')).toBe('generic')
    expect(resolveVegetableIconKey('peanut')).toBe('generic')
    expect(resolveVegetableIconKey('')).toBe('generic')
    expect(resolveVegetableIconKey(null)).toBe('generic')
    expect(resolveVegetableIconKey({ id: 'xyz', hindi: 'Xyz', english: 'Xyz' })).toBe('generic')
  })
})
