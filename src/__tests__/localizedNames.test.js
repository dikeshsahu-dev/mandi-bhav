import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import PriceCard from '../components/PriceCard'
import { VEGETABLE_ICON_KEYS } from '../components/VegetableIcon'
import { LANGUAGE_CODES, VEGETABLE_NAMES } from '../data/vegetableNames'
import { VEGETABLES } from '../data/seedData'
import { LanguageProvider } from '../i18n/LanguageContext'
import {
  districtName,
  localizeVegetableList,
  mandiName,
  matchesMandiSearch,
  matchesVegetableSearch,
  vegName,
} from '../utils/localizedNames'
import { buildDecisionShareText, buildPriceShareText, buildPricesCsv } from '../utils/productTools'
import { searchCgMandis } from '../data/chhattisgarhMandis'
import { filterAgents } from '../utils/agentDirectory'
import { AGENTS } from '../data/agents'

const seedVeg = (id) => VEGETABLES.find((veg) => veg.id === id)

describe('localized vegetable names', () => {
  it('covers every icon vegetable in all 14 languages with no empty names', () => {
    const iconKeys = VEGETABLE_ICON_KEYS.filter((key) => key !== 'generic')
    expect(Object.keys(VEGETABLE_NAMES).sort()).toEqual([...iconKeys].sort())
    expect(LANGUAGE_CODES).toHaveLength(14)
    for (const [key, names] of Object.entries(VEGETABLE_NAMES)) {
      for (const lang of LANGUAGE_CODES) {
        expect(names[lang], `${key}/${lang}`).toBeTruthy()
        expect(names[lang].trim(), `${key}/${lang}`).toBe(names[lang])
      }
    }
  })

  it('shows seeded vegetables in English Title Case when UI is English', () => {
    expect(VEGETABLES.map((veg) => vegName(veg, 'en'))).toEqual([
      'Tomato',
      'Potato',
      'Onion',
      'Okra',
      'Brinjal',
      'Cauliflower',
      'Green Chilli',
      'Spinach',
      'Carrot',
      'Bottle Gourd',
    ])
  })

  it('shows seeded vegetables in Devanagari when UI is Hindi', () => {
    expect(vegName(seedVeg('tamatar'), 'hi')).toBe('टमाटर')
    expect(vegName(seedVeg('aaloo'), 'hi')).toBe('आलू')
    expect(vegName(seedVeg('bhindi'), 'hi')).toBe('भिंडी')
    expect(vegName(seedVeg('gobhi'), 'hi')).toBe('गोभी')
  })

  it('localizes tomato in every supported language', () => {
    const tomato = seedVeg('tamatar')
    expect(LANGUAGE_CODES.map((lang) => vegName(tomato, lang))).toEqual([
      'Tomato',
      'टमाटर',
      'टमाटर',
      'टोमॅटो',
      'ଟମାଟୋ',
      'টমেটো',
      'ਟਮਾਟਰ',
      'ટમેટા',
      'టమోటా',
      'தக்காளி',
      'ಟೊಮೇಟೊ',
      'തക്കാളി',
      'বিলাহী',
      'ٹماٹر',
    ])
  })

  it('localizes a user-added known vegetable and keeps unknown entered names', () => {
    const known = { id: 'custom-1', hindi: 'tamatar', english: 'tomato', code: 'CUST' }
    expect(vegName(known, 'en')).toBe('Tomato')
    expect(vegName(known, 'ta')).toBe('தக்காளி')

    const knownByAlias = { id: 'custom-2', hindi: 'kathal', english: 'jackfruit', code: 'CUS2' }
    expect(vegName(knownByAlias, 'en')).toBe('Jackfruit')
    const trulyUnknown = { id: 'custom-3', hindi: 'nayi sabzi', english: 'new veggie', code: 'CUS3' }
    expect(vegName(trulyUnknown, 'en')).toBe('New Veggie')
    expect(vegName(trulyUnknown, 'hi')).toBe('nayi sabzi')
  })

  it('search still matches aliases in every script and by code', () => {
    const tomato = seedVeg('tamatar')
    for (const query of ['Tamatar', 'Tomato', 'टमाटर', 'தக்காளி', 'TMTR', 'tom']) {
      expect(matchesVegetableSearch(tomato, query), query).toBe(true)
    }
    expect(matchesVegetableSearch(tomato, 'aaloo')).toBe(false)
    expect(matchesVegetableSearch(seedVeg('pyaaz'), 'गोंदली')).toBe(true)
  })

  it('localizes agent specialization lists', () => {
    expect(localizeVegetableList('Tamatar, Gobhi', 'en')).toBe('Tomato, Cauliflower')
    expect(localizeVegetableList('Tamatar, Gobhi', 'hi')).toBe('टमाटर, गोभी')
  })
})

describe('localized mandi and district names', () => {
  it('shows Hindi mandi/district names for hi/cg/mr and English otherwise', () => {
    expect(mandiName('Bhilai', 'en')).toBe('Bhilai')
    expect(mandiName('Bhilai', 'hi')).toBe('भिलाई')
    expect(mandiName('Bhilai', 'cg')).toBe('भिलाई')
    expect(mandiName('Bhilai', 'ta')).toBe('Bhilai')
    expect(districtName('Durg', 'hi')).toBe('दुर्ग')
    expect(districtName('Durg', 'en')).toBe('Durg')
    expect(mandiName('My Village Mandi', 'hi')).toBe('My Village Mandi')
  })

  it('mandi search matches Hindi names too', () => {
    expect(matchesMandiSearch({ name: 'Bhilai', district: 'Durg' }, 'भिलाई')).toBe(true)
    expect(matchesMandiSearch({ name: 'Bhilai', district: 'Durg' }, 'दुर्ग')).toBe(true)
    expect(searchCgMandis('भिलाई').length).toBeGreaterThan(0)
  })

  it('agent search matches localized specialization', () => {
    expect(filterAgents(AGENTS, 'Tomato', 'All').length).toBeGreaterThan(0)
    expect(filterAgents(AGENTS, 'टमाटर', 'All').length).toBeGreaterThan(0)
  })
})

describe('localized share text and CSV', () => {
  const vegetable = seedVeg('tamatar')
  const entry = {
    id: 'tamatar-bhilai',
    vegetableId: 'tamatar',
    mandi: 'Bhilai',
    district: 'Durg',
    minPrice: 1500,
    modalPrice: 1800,
    maxPrice: 2100,
    agentName: 'Demo Agent',
    isDemo: true,
    source: 'demo',
    date: '2026-12-09',
    updatedAt: Date.UTC(2026, 11, 9, 6, 30),
  }

  it('English share and CSV use Tomato, not Tamatar', () => {
    const text = buildPriceShareText({ vegetable, entry, language: 'en' })
    expect(text).toContain('Tomato')
    expect(text).not.toContain('Tamatar')
    const csv = buildPricesCsv({ quotes: [entry], vegetables: [vegetable], language: 'en' })
    expect(csv).toContain('Vegetable,Mandi,District')
    expect(csv).toContain('Tomato,Bhilai,Durg')
    expect(csv).not.toContain('Tamatar')
    expect(csv).not.toContain('Vegetable English')
  })

  it('Hindi share, decision and CSV use Devanagari names and headers', () => {
    const text = buildPriceShareText({ vegetable, entry, language: 'hi' })
    expect(text).toContain('टमाटर')
    expect(text).toContain('भिलाई')
    const decision = buildDecisionShareText({
      vegetable,
      quantity: 10,
      originLabel: 'कुम्हारी तरफ',
      best: { mandi: 'Raipur', netPerQuintal: 1700, netRealization: 17000 },
      language: 'hi',
    })
    expect(decision).toContain('टमाटर')
    expect(decision).toContain('रायपुर')
    const csv = buildPricesCsv({ quotes: [entry], vegetables: [vegetable], language: 'hi' })
    expect(csv).toContain('सब्जी,मंडी,जिला')
    expect(csv).toContain('टमाटर,भिलाई,दुर्ग')
  })
})

describe('board card render follows selected language', () => {
  const vegetable = seedVeg('tamatar')
  const entry = {
    id: 'tamatar-bhilai',
    vegetableId: 'tamatar',
    mandi: 'Bhilai',
    minPrice: 1500,
    modalPrice: 1800,
    maxPrice: 2100,
    prevModalPrice: 1700,
    agentName: 'Demo Agent',
    isDemo: true,
    isVerified: false,
    source: 'demo',
    date: '2026-12-09',
    updatedAt: Date.now(),
    history7d: [1600, 1650, 1700, 1750, 1800],
  }

  function renderCard(language) {
    globalThis.window = {
      localStorage: {
        getItem: () => language,
        setItem: () => {},
      },
    }
    try {
      return renderToString(
        createElement(
          LanguageProvider,
          null,
          createElement(PriceCard, { vegetable, entry }),
        ),
      )
    } finally {
      delete globalThis.window
    }
  }

  it('English UI shows Tomato, never Tamatar', () => {
    const html = renderCard('en')
    expect(html).toContain('Tomato')
    expect(html).not.toContain('Tamatar')
  })

  it('Hindi UI shows टमाटर', () => {
    const html = renderCard('hi')
    expect(html).toContain('टमाटर')
    expect(html).not.toContain('Tamatar')
  })
})
