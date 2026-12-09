import { describe, expect, it } from 'vitest'
import { parseVoiceIntent } from '../utils/voiceIntent'

describe('parseVoiceIntent', () => {
  it('understands a Hindi price question', () => {
    expect(parseVoiceIntent('टमाटर का भाव क्या है')).toEqual({
      type: 'price',
      vegetableId: 'tamatar',
      mandi: undefined,
      quantity: undefined,
    })
  })

  it('understands a roman Hindi price question with a mandi', () => {
    const intent = parseVoiceIntent('tamatar ka bhav kya hai raipur me')
    expect(intent.type).toBe('price')
    expect(intent.vegetableId).toBe('tamatar')
    expect(intent.mandi).toBe('Raipur')
  })

  it('understands where-to-sell with quantity', () => {
    const intent = parseVoiceIntent('mere paas 50 quintal pyaaz hai kahan bechun')
    expect(intent.type).toBe('sell')
    expect(intent.vegetableId).toBe('pyaaz')
    expect(intent.quantity).toBe(50)
  })

  it('understands where-to-sell in Devanagari with a number word', () => {
    const intent = parseVoiceIntent('मेरे पास पचास क्विंटल प्याज़ है कहाँ बेचूँ')
    expect(intent.type).toBe('sell')
    expect(intent.vegetableId).toBe('pyaaz')
    expect(intent.quantity).toBe(50)
  })

  it('understands an agent number request by mandi', () => {
    const intent = parseVoiceIntent('bhilai ke agent ka number do')
    expect(intent.type).toBe('agentNumber')
    expect(intent.mandi).toBe('Bhilai')
  })

  it('understands an agent number request by place', () => {
    const intent = parseVoiceIntent('कवर्धा के एजेंट का नंबर दो')
    expect(intent.type).toBe('agentNumber')
    expect(intent.place).toBe('Kawardha')
  })

  it('understands navigation, greeting and help', () => {
    expect(parseVoiceIntent('bhav dikhao')).toEqual({
      type: 'navigate',
      target: 'board',
    })
    expect(parseVoiceIntent('namaste').type).toBe('greeting')
    expect(parseVoiceIntent('madad karo').type).toBe('help')
  })

  it('returns unknown for unrelated input', () => {
    expect(parseVoiceIntent('aaj mausam kaisa hai')).toEqual({ type: 'unknown' })
    expect(parseVoiceIntent('')).toEqual({ type: 'unknown' })
  })
})

import { pickBestTranscript } from '../utils/voiceIntent'
import { pickVoice, splitNumberParts } from '../utils/voiceText'
import hi from '../i18n/lang/hi.js'

describe('both scripts parse equally', () => {
  it('price intent roman and Devanagari', () => {
    expect(parseVoiceIntent('tamatar ka bhav kya hai').type).toBe('price')
    expect(parseVoiceIntent('टमाटर का भाव क्या है').type).toBe('price')
  })
  it('sell intent roman and Devanagari', () => {
    expect(parseVoiceIntent('50 quintal pyaaz kahan bechun')).toMatchObject({ type: 'sell', quantity: 50 })
    expect(parseVoiceIntent('50 क्विंटल प्याज़ कहाँ बेचूँ')).toMatchObject({ type: 'sell', quantity: 50 })
  })
  it('agent number intent roman and Devanagari', () => {
    expect(parseVoiceIntent('Bhilai ke agent ka number do')).toMatchObject({ type: 'agentNumber', mandi: 'Bhilai' })
    expect(parseVoiceIntent('भिलाई के एजेंट का नंबर दो')).toMatchObject({ type: 'agentNumber', mandi: 'Bhilai' })
  })
  it('pickBestTranscript prefers an alternative that parses', () => {
    expect(pickBestTranscript(['kuch aur', 'टमाटर का भाव क्या है'])).toBe('टमाटर का भाव क्या है')
    expect(pickBestTranscript(['kuch aur'])).toBe('kuch aur')
    expect(pickBestTranscript([])).toBe('')
  })
})

describe('reply spacing', () => {
  it('Hindi price reply keeps spaces around numbers after bidi split', () => {
    const reply = hi['voice.priceReply']
      .replace('{veg}', 'टमाटर')
      .replace('{mandi}', hi['mandi.bhilai'])
      .replace('{modal}', '2,800')
      .replace('{min}', '2,400')
      .replace('{max}', '3,200')
      .replace('{trend}', hi['voice.trendUp'].replace('{pct}', '7.7'))
    expect(reply).toContain('भिलाई मंडी में 2,800 रुपये')
    expect(reply).toContain('दायरा 2,400 से 3,200 रुपये')
    const rejoined = splitNumberParts(reply).map((p) => p.text).join('')
    expect(rejoined).toBe(reply)
    expect(splitNumberParts(reply).filter((p) => p.isNumber).map((p) => p.text))
      .toEqual(['2,800', '2,400', '3,200', '7.7'])
  })
})

describe('pickVoice', () => {
  const voices = [
    { lang: 'en-US', localService: true },
    { lang: 'hi-IN', localService: false },
    { lang: 'hi-IN', localService: true },
  ]
  it('prefers exact locale and local service', () => {
    expect(pickVoice(voices, 'hi-IN')).toBe(voices[2])
  })
  it('falls back to same language, then null', () => {
    expect(pickVoice([{ lang: 'hi', localService: false }], 'hi-IN')?.lang).toBe('hi')
    expect(pickVoice(voices, 'ta-IN')).toBeNull()
    expect(pickVoice([], 'hi-IN')).toBeNull()
  })
})
