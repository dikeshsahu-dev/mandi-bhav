import { useState } from 'react'
import { MANDIS, VEGETABLES, getTodayISO } from '../data/seedData'
import { useLanguage } from '../i18n/LanguageContext'
import { formatDisplayDate, formatINR } from '../utils/format'
import Ltr from './Ltr'
import {
  AlertIcon,
  CalendarIcon,
  CheckIcon,
  CloseIcon,
  MapPinIcon,
  ShieldCheckIcon,
  UserIcon,
} from './Icons'

export default function BhavDaaloForm({
  quotes,
  agentProfile,
  justPublished,
  onDismissPublished,
  onSubmitQuote,
  onGoVerify,
}) {
  const { t } = useLanguage()
  const [agentName, setAgentName] = useState(agentProfile?.agentName || '')
  const [vegetableId, setVegetableId] = useState(VEGETABLES[0].id)
  const [mandi, setMandi] = useState(agentProfile?.mandi || MANDIS[0])
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [date, setDate] = useState(getTodayISO())
  const [error, setError] = useState('')

  const selectedVeg = VEGETABLES.find((v) => v.id === vegetableId) || VEGETABLES[0]
  const currentQuote = quotes.find(
    (q) => q.vegetableId === vegetableId && q.mandi === mandi,
  )

  const handleUseCurrentAsHint = () => {
    if (!currentQuote) return
    setMinPrice(String(currentQuote.minPrice))
    setMaxPrice(String(currentQuote.maxPrice))
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!agentProfile?.isVerified) {
      setError(t('post.verifyRequiredTitle'))
      return
    }
    const trimmedName = agentName.trim()
    const minVal = Number(minPrice)
    const maxVal = Number(maxPrice)

    if (trimmedName.length < 2) {
      setError('Please enter Agent Name (minimum 2 characters).')
      return
    }
    if (!minPrice || Number.isNaN(minVal) || minVal < 1 || minVal > 50000) {
      setError('Enter a valid minimum price between ₹1 and ₹50,000 per quintal.')
      return
    }
    if (!maxPrice || Number.isNaN(maxVal) || maxVal < 1 || maxVal > 50000) {
      setError('Enter a valid maximum price between ₹1 and ₹50,000 per quintal.')
      return
    }
    if (maxVal < minVal) {
      setError('Maximum price must be greater than or equal to Minimum price.')
      return
    }
    if (!date) {
      setError('Please select a valid date.')
      return
    }

    setError('')
    onSubmitQuote({
      agentName: trimmedName,
      vegetableId,
      mandi,
      minPrice: Math.round(minVal),
      maxPrice: Math.round(maxVal),
      date,
      isVerified: Boolean(agentProfile?.isVerified),
      verifiedIdLabel: agentProfile?.maskedId || 'Unverified Post',
    })
  }

  return (
    <section aria-label={t('post.heading')} className="max-w-2xl mx-auto space-y-4">
      <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] p-5">
        <span className="section-label block">{t('tab.post')}</span>
        <h2 className="font-serif text-2xl font-bold tracking-[-0.02em] text-[#0B3D2E] mt-1">
          {t('post.heading')}
        </h2>
        <p className="text-xs text-[#475467] mt-1">{t('post.sub')}</p>
      </div>

      {justPublished ? (
        <div
          role="status"
          className="success-banner bg-[#0B3D2E] text-white rounded-[6px] px-4 py-3 flex items-center justify-between gap-3 border border-[#06281D]"
        >
          <div className="text-sm leading-relaxed">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#FFD8A8] block font-semibold">
              {t('post.publishedTitle')}
            </span>
            <span className="mt-0.5 block">
              {t('post.publishedBody', {
                veg: justPublished.vegLabel,
                mandi: justPublished.mandi,
                range: `\u2066${formatINR(justPublished.minPrice)}–${formatINR(justPublished.maxPrice)}\u2069`,
              })}
            </span>
          </div>
          <button
            type="button"
            onClick={onDismissPublished}
            aria-label={t('post.dismiss')}
            className="min-w-[48px] min-h-[48px] inline-flex items-center justify-center rounded-[4px] text-white/85 hover:text-white hover:bg-[#083023] cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      ) : null}

      {agentProfile?.isVerified ? (
        <div className="bg-[#0B3D2E] text-white rounded-[6px] p-4 border border-[#06281D] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[4px] bg-[#083023] border border-white/20 flex items-center justify-center shrink-0">
              <ShieldCheckIcon className="w-5 h-5 text-[#E8590C]" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#FFD8A8]">
                VERIFIED MANDI AGENT &middot; सत्यापित एजेंट
              </p>
              <p className="text-xs text-white font-medium mt-0.5 break-words">
                {agentProfile.agentName} &middot;{' '}
                <span className="font-mono tabular-nums">{agentProfile.maskedId}</span>
              </p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-[4px] bg-[#E8590C] text-white font-mono text-[10px] font-semibold shrink-0">
            VERIFIED
          </span>
        </div>
      ) : (
        <div className="bg-[#FFF1E6] border border-[#E8590C] rounded-[6px] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertIcon className="w-4 h-4 text-[#E8590C] mt-0.5 shrink-0" />
            <div className="text-xs text-[#101828] leading-snug">
              <span className="font-semibold block">{t('post.verifyRequiredTitle')}</span>
              <span className="text-[11px] text-[#475467]">
                {t('post.verifyRequiredBody')}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoVerify}
            className="min-h-[48px] px-3 rounded-[6px] bg-[#0B3D2E] hover:bg-[#083023] text-white text-xs font-semibold shrink-0 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
          >
            {t('tab.verify')}
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFFFF] rounded-[6px] border border-[#E4E7EC] p-5 space-y-4"
        noValidate
      >
        <fieldset disabled={!agentProfile?.isVerified} className="space-y-4 min-w-0">
        <div>
          <label
            htmlFor="agent-name-input"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#101828] mb-1.5"
          >
            <UserIcon className="w-3.5 h-3.5 text-[#0B3D2E]" />
            <span>Agent Name &middot; एजेंट का नाम</span>
          </label>
          <input
            id="agent-name-input"
            type="text"
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
            placeholder="e.g. Rajesh Verma"
            className="w-full min-h-[48px] px-3.5 rounded-[4px] bg-[#F7F8F7] border border-[#E4E7EC] text-sm font-medium text-[#101828] placeholder:text-[#475467] focus:outline-none focus:border-[#0B3D2E] focus:bg-[#FFFFFF]"
          />
        </div>

        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#101828] mb-1.5">
            <MapPinIcon className="w-3.5 h-3.5 text-[#0B3D2E]" />
            <span>Mandi &middot; मंडी चुनें</span>
          </span>
          <div className="grid grid-cols-3 gap-2">
            {MANDIS.map((m) => {
              const active = mandi === m
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMandi(m)}
                  className={`min-h-[48px] px-2 rounded-[4px] text-xs font-semibold border transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C] ${
                    active
                      ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                      : 'bg-[#F7F8F7] text-[#101828] border-[#E4E7EC] hover:border-[#0B3D2E]'
                  }`}
                >
                  {m}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="veg-select"
            className="block text-xs font-semibold text-[#101828] mb-1.5"
          >
            Commodity &middot; सब्ज़ी चुनें
          </label>
          <select
            id="veg-select"
            value={vegetableId}
            onChange={(e) => setVegetableId(e.target.value)}
            className="w-full min-h-[48px] px-3.5 rounded-[4px] bg-[#F7F8F7] border border-[#E4E7EC] text-sm font-medium text-[#101828] focus:outline-none focus:border-[#0B3D2E] focus:bg-[#FFFFFF]"
          >
            {VEGETABLES.map((veg) => (
              <option key={veg.id} value={veg.id}>
                {veg.code} — {veg.hindi} / {veg.english} ({veg.hindiDevanagari})
              </option>
            ))}
          </select>

          {currentQuote ? (
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#475467]">
              <span>
                Current {mandi} rate:{' '}
                <strong className="font-mono text-[#0B3D2E] tabular-nums">
                  <Ltr>{formatINR(currentQuote.minPrice)} – {formatINR(currentQuote.maxPrice)}</Ltr> {t('common.perQuintal')}
                </strong>
              </span>
              <button
                type="button"
                onClick={handleUseCurrentAsHint}
                className="font-mono font-semibold text-[#0B3D2E] hover:underline cursor-pointer"
              >
                Copy current
              </button>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="min-price-input"
              className="block text-xs font-semibold text-[#101828] mb-1.5"
            >
              Min Price (₹ per quintal)
            </label>
            <input
              id="min-price-input"
              type="number"
              inputMode="numeric"
              min="1"
              max="50000"
              step="1"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="e.g. 2400"
              className="w-full min-h-[48px] px-3.5 rounded-[4px] bg-[#F7F8F7] border border-[#E4E7EC] font-mono text-base font-bold text-[#0B3D2E] tabular-nums placeholder:text-[#475467] placeholder:text-sm placeholder:font-normal focus:outline-none focus:border-[#0B3D2E] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label
              htmlFor="max-price-input"
              className="block text-xs font-semibold text-[#101828] mb-1.5"
            >
              Max Price (₹ per quintal)
            </label>
            <input
              id="max-price-input"
              type="number"
              inputMode="numeric"
              min="1"
              max="50000"
              step="1"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="e.g. 3200"
              className="w-full min-h-[48px] px-3.5 rounded-[4px] bg-[#F7F8F7] border border-[#E4E7EC] font-mono text-base font-bold text-[#0B3D2E] tabular-nums placeholder:text-[#475467] placeholder:text-sm placeholder:font-normal focus:outline-none focus:border-[#0B3D2E] focus:bg-[#FFFFFF]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="bhav-date-input"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#101828] mb-1.5"
          >
            <CalendarIcon className="w-3.5 h-3.5 text-[#0B3D2E]" />
            <span>Date &middot; तारीख़</span>
          </label>
          <input
            id="bhav-date-input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full min-h-[48px] px-3.5 rounded-[4px] bg-[#F7F8F7] border border-[#E4E7EC] font-mono text-sm text-[#101828] tabular-nums focus:outline-none focus:border-[#0B3D2E] focus:bg-[#FFFFFF]"
          />
          <p className="text-[11px] text-[#475467] mt-1.5">
            {t('post.selectedDate')}: <Ltr>{formatDisplayDate(date)}</Ltr>
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="bg-[#F7F8F7] border border-[#B91C1C] text-[#B91C1C] text-xs font-medium rounded-[4px] px-3 py-2.5"
          >
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          className="w-full min-h-[48px] px-4 rounded-[6px] bg-[#0B3D2E] hover:bg-[#083023] active:bg-[#052118] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0B3D2E] focus:ring-offset-2"
        >
          <CheckIcon className="w-4 h-4" />
          <span>
            {agentProfile?.isVerified
              ? `${t('tab.post')}: ${selectedVeg.hindi}`
              : t('post.verifyRequiredTitle')}
          </span>
        </button>
        </fieldset>
      </form>
    </section>
  )
}
