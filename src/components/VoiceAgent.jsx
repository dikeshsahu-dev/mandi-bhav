import { useCallback, useEffect, useRef, useState } from 'react'
import { findAgentByPlace, findAgentForMandi, phoneDigits } from '../data/agents'
import { DISPATCH_ORIGINS, VEGETABLES } from '../data/seedData'
import { useLanguage } from '../i18n/LanguageContext'
import { analyzeMandiLot } from '../utils/agentEngine'
import { getChangePercent, getMidPrice } from '../utils/format'
import { parseVoiceIntent, pickBestTranscript } from '../utils/voiceIntent'
import { pickVoice, splitNumberParts } from '../utils/voiceText'
import { CloseIcon, MicIcon, PhoneIcon, VolumeIcon } from './Icons'
import Ltr from './Ltr'

function getRecognitionCtor() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

function formatSpokenNumber(value) {
  return Math.round(Number(value) || 0).toLocaleString('en-IN')
}

function renderBidiText(text) {
  return splitNumberParts(text).map((part, index) =>
    part.isNumber ? <Ltr key={index}>{part.text}</Ltr> : part.text,
  )
}

// Voices often load asynchronously; wait briefly for voiceschanged so a
// Hindi reply is not spoken with the default English voice.
function loadVoices(synth) {
  const voices = synth.getVoices()
  if (voices.length > 0) return Promise.resolve(voices)
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(synth.getVoices()), 600)
    synth.addEventListener(
      'voiceschanged',
      () => {
        window.clearTimeout(timer)
        resolve(synth.getVoices())
      },
      { once: true },
    )
  })
}

export default function VoiceAgent({
  quotes,
  onShowBoard,
  onShowTerminal,
  onNavigateTab,
  originId,
}) {
  const { t, language, languageMeta } = useLanguage()
  const [open, setOpen] = useState(false)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [reply, setReply] = useState('')
  const [callAgent, setCallAgent] = useState(null)
  const [typed, setTyped] = useState('')
  const [notice, setNotice] = useState('')

  const activeRef = useRef(false)
  const recognitionRef = useRef(null)
  const micButtonRef = useRef(null)
  const noSpeechCountRef = useRef(0)
  const tRef = useRef(t)
  const speechLangRef = useRef(languageMeta.speech)
  const languageRef = useRef(language)
  const quotesRef = useRef(quotes)

  tRef.current = t
  speechLangRef.current = languageMeta.speech
  languageRef.current = language
  quotesRef.current = quotes

  const recognitionSupported = Boolean(getRecognitionCtor())
  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

  const speak = useCallback(
    async (text) => {
      if (!ttsSupported || !text) return
      const synth = window.speechSynthesis
      synth.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = speechLangRef.current
      utterance.rate = 0.95
      utterance.pitch = 1
      const voice = pickVoice(await loadVoices(synth), speechLangRef.current)
      if (voice) utterance.voice = voice
      await new Promise((resolve) => {
        let settled = false
        const done = () => {
          if (settled) return
          settled = true
          setSpeaking(false)
          resolve()
        }
        utterance.onend = done
        utterance.onerror = done
        setSpeaking(true)
        synth.speak(utterance)
        // Safety net: some browsers never fire onend for long text.
        window.setTimeout(done, Math.max(4000, text.length * 220))
      })
    },
    [ttsSupported],
  )

  const listenOnce = useCallback(
    () =>
      new Promise((resolve) => {
        const Ctor = getRecognitionCtor()
        if (!Ctor) {
          resolve({ error: 'unsupported' })
          return
        }
        const recognition = new Ctor()
        recognitionRef.current = recognition
        recognition.lang = speechLangRef.current
        recognition.interimResults = true
        recognition.maxAlternatives = 3
        recognition.continuous = false
        let settled = false
        const done = (result) => {
          if (settled) return
          settled = true
          setListening(false)
          resolve(result)
        }
        recognition.onresult = (event) => {
          const results = Array.from(event.results || [])
          const finalResult = results.find((result) => result.isFinal)
          if (!finalResult) {
            // Live interim transcript while the farmer is still speaking.
            const interim = results
              .map((result) => result[0]?.transcript || '')
              .join(' ')
              .trim()
            if (interim) setTranscript(interim)
            return
          }
          const alternatives = Array.from(finalResult).map(
            (alternative) => alternative.transcript,
          )
          done({ transcript: pickBestTranscript(alternatives) })
        }
        recognition.onerror = (event) => {
          done({ error: event.error || 'no-speech' })
        }
        recognition.onend = () => {
          done({ error: 'no-speech' })
        }
        setListening(true)
        try {
          recognition.start()
        } catch {
          done({ error: 'no-speech' })
        }
      }),
    [],
  )

  const vegDisplayName = useCallback((veg) => {
    const lang = languageRef.current
    if (lang === 'en') return veg.english
    if (['hi', 'cg', 'mr'].includes(lang)) return veg.hindiDevanagari
    return veg.hindi
  }, [])

  // Mandi and origin names in the selected language's script, so a Hindi
  // reply says भिलाई, not Bhilai. Falls back to the raw name if a
  // user-added mandi has no translation.
  const placeDisplayName = useCallback((name) => {
    const key = `mandi.${String(name).toLowerCase()}`
    const translated = tRef.current(key)
    return translated === key ? name : translated
  }, [])

  const originDisplayName = useCallback((origin) => {
    const key = `origin.${origin.id}`
    const translated = tRef.current(key)
    return translated === key ? origin.label : translated
  }, [])

  const processQuestion = useCallback(
    (question) => {
      const translate = tRef.current
      const intent = parseVoiceIntent(question)
      setCallAgent(null)

      if (intent.type === 'greeting') {
        return translate('voice.greeting')
      }
      if (intent.type === 'help') {
        return `${translate('voice.help')} ${translate('voice.anyLanguageHint')}`
      }
      if (intent.type === 'navigate') {
        onNavigateTab(intent.target)
        return translate('voice.opening', { screen: translate(`tab.${intent.target}`) })
      }
      if (intent.type === 'agentNumber') {
        const agent = intent.place
          ? findAgentByPlace(intent.place)
          : intent.mandi
            ? findAgentForMandi(intent.mandi)
            : null
        if (agent) {
          setCallAgent(agent)
          return translate('voice.agentReply', {
            place: placeDisplayName(agent.place),
            name: agent.name,
            phone: phoneDigits(agent.phone).split('').join(' '),
          })
        }
        onNavigateTab('directory')
        return `${translate('voice.agentNotFound')} ${translate(
          'directory.numberAfterVerification',
        )}`
      }
      if (intent.type === 'sell') {
        const veg = VEGETABLES.find((v) => v.id === intent.vegetableId)
        const qty = intent.quantity || 25
        const result = analyzeMandiLot({
          quotes: quotesRef.current,
          vegetableId: intent.vegetableId,
          lotQuintals: qty,
          originId: originId || DISPATCH_ORIGINS[0].id,
        })
        if (veg && result) {
          onShowTerminal(intent.vegetableId, qty)
          return `${translate('voice.sellReply', {
            qty,
            veg: vegDisplayName(veg),
            mandi: placeDisplayName(result.best.mandi),
            netPerQ: formatSpokenNumber(result.best.netPerQuintal),
            total: formatSpokenNumber(result.best.netRealization),
          })} ${translate('voice.originNote', { origin: originDisplayName(result.origin) })}`
        }
        return translate('voice.notUnderstood')
      }
      if (intent.type === 'price') {
        const veg = VEGETABLES.find((v) => v.id === intent.vegetableId)
        const vegQuotes = quotesRef.current.filter(
          (q) => q.vegetableId === intent.vegetableId,
        )
        const entry = intent.mandi
          ? vegQuotes.find((q) => q.mandi === intent.mandi)
          : [...vegQuotes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0]
        if (veg && entry) {
          const modal = Math.round(getMidPrice(entry.minPrice, entry.maxPrice))
          const pct = getChangePercent(entry)
          const trend =
            pct > 0.04
              ? translate('voice.trendUp', { pct: Math.abs(pct).toFixed(1) })
              : pct < -0.04
                ? translate('voice.trendDown', { pct: Math.abs(pct).toFixed(1) })
                : translate('voice.trendSteady')
          onShowBoard(veg.hindi, entry.mandi)
          return translate('voice.priceReply', {
            veg: vegDisplayName(veg),
            mandi: placeDisplayName(entry.mandi),
            modal: formatSpokenNumber(modal),
            min: formatSpokenNumber(entry.minPrice),
            max: formatSpokenNumber(entry.maxPrice),
            trend,
          })
        }
        return translate('voice.notUnderstood')
      }
      return translate('voice.notUnderstood')
    },
    [onNavigateTab, onShowBoard, onShowTerminal, originId, vegDisplayName, placeDisplayName, originDisplayName],
  )

  const stopConversation = useCallback(() => {
    activeRef.current = false
    setListening(false)
    setSpeaking(false)
    try {
      recognitionRef.current?.abort()
    } catch {
      // Recognition already stopped
    }
    if (ttsSupported) window.speechSynthesis.cancel()
  }, [ttsSupported])

  const startConversation = useCallback(async () => {
    setOpen(true)
    setNotice('')
    if (!recognitionSupported) {
      setNotice(tRef.current('voice.unsupported'))
      const greeting = tRef.current('voice.greeting')
      setReply(greeting)
      await speak(greeting)
      return
    }
    if (activeRef.current) return
    activeRef.current = true
    noSpeechCountRef.current = 0
    const greeting = tRef.current('voice.greeting')
    setReply(greeting)
    await speak(greeting)

    while (activeRef.current) {
      const result = await listenOnce()
      if (!activeRef.current) break

      if (result.error === 'not-allowed' || result.error === 'service-not-allowed') {
        setNotice(tRef.current('voice.micDenied'))
        setReply('')
        activeRef.current = false
        break
      }
      if (result.error || !result.transcript?.trim()) {
        noSpeechCountRef.current += 1
        const guidance = tRef.current('voice.noSpeech')
        setReply(guidance)
        await speak(guidance)
        if (noSpeechCountRef.current >= 2) {
          activeRef.current = false
          break
        }
        continue
      }

      noSpeechCountRef.current = 0
      setTranscript(result.transcript)
      const answer = processQuestion(result.transcript)
      setReply(answer)
      await speak(answer)
    }
    setListening(false)
  }, [listenOnce, processQuestion, recognitionSupported, speak])

  const handleMicButton = () => {
    if (open && activeRef.current) {
      stopConversation()
      setOpen(false)
      return
    }
    if (open && !activeRef.current) {
      startConversation()
      return
    }
    startConversation()
  }

  const askQuestion = async (question, fallbackQuestion) => {
    const cleanQuestion = question.trim()
    if (!cleanQuestion) return
    setNotice('')
    setTranscript(cleanQuestion)
    // Intent parsing is language-agnostic (all 14 languages, native
    // script or roman); the reply always uses the selected UI language.
    // Example buttons keep a Hindi fallback as a safety net only.
    const answer =
      parseVoiceIntent(cleanQuestion).type === 'unknown' && fallbackQuestion
        ? processQuestion(fallbackQuestion)
        : processQuestion(cleanQuestion)
    setReply(answer)
    await speak(answer)
  }

  const handleTypedSubmit = async (e) => {
    e.preventDefault()
    const question = typed
    setTyped('')
    await askQuestion(question)
  }

  useEffect(
    () => () => {
      activeRef.current = false
      try {
        recognitionRef.current?.abort()
      } catch {
        // Recognition already stopped
      }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    },
    [],
  )

  return (
    <>
      {open ? (
        <div
          role="dialog"
          aria-label={t('voice.title')}
          className="voice-sheet fixed z-40 sm:left-auto sm:right-5 sm:w-[384px] bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] overflow-hidden shadow-[0_8px_30px_rgba(16,24,40,0.18)]"
        >
          <div className="bg-[#0B2A4A] text-white px-4 py-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-semibold text-sm">
              <VolumeIcon className="w-4 h-4 text-[#0B2A4A]" />
              {t('voice.title')}
            </span>
            <button
              type="button"
              onClick={() => {
                stopConversation()
                setOpen(false)
                window.requestAnimationFrame(() => micButtonRef.current?.focus())
              }}
              aria-label={t('voice.closePanel')}
              className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-[4px] text-white/85 hover:text-white hover:bg-[#08203A] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3 max-h-[62dvh] overflow-y-auto overscroll-contain">
            {listening ? (
              <p
                role="status"
                className="inline-flex items-center gap-2 text-base font-semibold text-[#0B2A4A]"
              >
                <span
                  className="voice-listening-dot w-3 h-3 rounded-full bg-[#F97316] shrink-0"
                  aria-hidden="true"
                />
                {t('voice.listening')}
              </p>
            ) : null}

            {notice ? (
              <p role="alert" className="text-sm text-[#B91C1C] leading-relaxed">
                {notice}
              </p>
            ) : null}

            {transcript ? (
              <div>
                <span className="section-label block">{t('voice.youSaid')}</span>
                <p className="text-lg font-medium text-[#101828] leading-snug mt-1">
                  {transcript}
                </p>
              </div>
            ) : null}

            {reply ? (
              <div aria-live="polite" aria-atomic="true">
                <span className="section-label block">{t('voice.agentSays')}</span>
                <p className="text-lg text-[#101828] leading-relaxed mt-1">{renderBidiText(reply)}</p>
              </div>
            ) : null}

            {callAgent ? (
              <a
                href={`tel:+91${phoneDigits(callAgent.phone)}`}
                aria-label={`${t('voice.callNow')}: ${callAgent.name}, ${callAgent.phone}`}
                className="min-h-[56px] px-4 rounded-[3px] bg-[#0B2A4A] hover:bg-[#08203A] text-white text-base font-semibold flex items-center justify-center gap-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
              >
                <PhoneIcon className="w-5 h-5" />
                <span>
                  {t('voice.callNow')}: {callAgent.name} · <Ltr>{callAgent.phone}</Ltr>
                </span>
              </a>
            ) : null}

            <div className="bg-[#F0F9FF] border border-[#E4E7EC] rounded-[4px] p-2 space-y-1">
              {[
                ['voice.example1', 'tamatar ka bhav kya hai'],
                ['voice.example2', '50 quintal pyaaz kahan bechun'],
                ['voice.example3', 'Bhilai ke agent ka number do'],
              ].map(([labelKey, fallbackQuery]) => (
                <button
                  key={labelKey}
                  type="button"
                  onClick={() => askQuestion(t(labelKey), fallbackQuery)}
                  className="w-full min-h-[48px] px-3 rounded-[4px] text-left text-sm font-medium text-[#0B2A4A] hover:bg-[#FFFFFF] hover:border-[#0B2A4A] border border-transparent cursor-pointer transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
                >
                  {t(labelKey)}
                </button>
              ))}
            </div>

            <p className="text-sm text-[#475467] leading-relaxed">
              {t('voice.anyLanguageHint')}
            </p>

            <form onSubmit={handleTypedSubmit} className="flex gap-2">
              <label htmlFor="voice-typed-input" className="sr-only">
                {t('voice.typePlaceholder')}
              </label>
              <input
                id="voice-typed-input"
                type="text"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder={t('voice.typePlaceholder')}
                className="flex-1 min-w-0 min-h-[52px] px-3 rounded-[4px] bg-[#F0F9FF] border border-[#E4E7EC] text-base sm:text-sm text-[#101828] placeholder:text-[#475467] focus:outline-none focus:border-[#0B2A4A] focus:bg-[#FFFFFF]"
              />
              <button
                type="submit"
                className="shrink-0 min-h-[52px] px-4 rounded-[3px] bg-[#0B2A4A] hover:bg-[#08203A] text-white text-sm font-semibold cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
              >
                {t('voice.ask')}
              </button>
            </form>

            {listening || speaking ? (
              <button
                type="button"
                onClick={stopConversation}
                className="w-full min-h-[48px] px-4 rounded-[3px] border border-[#B91C1C] bg-[#FFFFFF] hover:bg-[#F0F9FF] text-[#B91C1C] text-sm font-semibold cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
              >
                {t('voice.stop')}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <button
        ref={micButtonRef}
        type="button"
        onClick={handleMicButton}
        aria-label={`${t('voice.title')}: ${t('voice.tapToTalk')}`}
        aria-expanded={open}
        title={`${t('voice.title')}: ${t('voice.tapToTalk')}`}
        className={`mic-fab fixed z-40 w-16 h-16 min-w-[64px] min-h-[64px] rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#101828] flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-[#0B2A4A] ${
          listening ? 'voice-listening-pulse' : ''
        }`}
      >
        <MicIcon className="w-7 h-7" />
      </button>
    </>
  )
}
