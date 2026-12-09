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
