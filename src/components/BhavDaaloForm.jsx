import { useState } from 'react'
import { MANDIS, VEGETABLES, getTodayISO } from '../data/seedData'
import { formatINR } from '../utils/format'
import {
  AlertIcon,
  CalendarIcon,
  CheckIcon,
  MapPinIcon,
  ShieldCheckIcon,
  UserIcon,
} from './Icons'

export default function BhavDaaloForm({
  quotes,
  agentProfile,
  onSubmitQuote,
  onGoVerify,
}) {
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
    <section aria-label="Bhav Daalo form" className="max-w-2xl mx-auto space-y-4">
      <div className="bg-[#FFFFFF] border border-[#E5DFD3] rounded-[6px] p-5">
        <span className="section-label block">BHAV DAALO · भाव डालो</span>
        <h2 className="font-serif text-2xl font-bold tracking-[-0.02em] text-[#14532D] mt-1">
          Submit Wholesale Mandi Quote
        </h2>
        <p className="text-xs text-[#78716C] mt-1">
          Publish today&apos;s wholesale range in ₹ per quintal. Updates the live ticker, market board, and Mandi Agent calculations immediately.
        </p>
      </div>

      {agentProfile?.isVerified ? (
        <div className="bg-[#14532D] text-white rounded-[6px] p-4 border border-[#0E3E22] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[4px] bg-[#0F3F22] border border-white/20 flex items-center justify-center shrink-0">
              <ShieldCheckIcon className="w-5 h-5 text-[#D97706]" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#FDE68A]">
                VERIFIED MANDI AGENT &middot; सत्यापित एजेंट
              </p>
              <p className="text-xs text-white font-medium mt-0.5 break-words">
                {agentProfile.agentName} &middot;{' '}
                <span className="font-mono tabular-nums">{agentProfile.maskedId}</span>
              </p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-[4px] bg-[#D97706] text-white font-mono text-[10px] font-semibold shrink-0">
            VERIFIED
          </span>
        </div>
      ) : (
        <div className="bg-[#FEF3C7] border border-[#D97706] rounded-[6px] p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertIcon className="w-4 h-4 text-[#D97706] mt-0.5 shrink-0" />
            <div className="text-xs text-[#1C1917] leading-snug">
              <span className="font-semibold block">Unverified Demo Mode</span>
              <span className="text-[11px] text-[#78716C]">
                Quotes publish immediately; complete 3-step verification to carry a Verified badge.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoVerify}
            className="px-3 py-1.5 rounded-[6px] bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs font-semibold shrink-0 cursor-pointer transition-colors"
          >
            Verify ID
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#FFFFFF] rounded-[6px] border border-[#E5DFD3] p-5 space-y-4"
        noValidate
      >
        <div>
          <label
            htmlFor="agent-name-input"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] mb-1.5"
          >
            <UserIcon className="w-3.5 h-3.5 text-[#14532D]" />
            <span>Agent Name &middot; एजेंट का नाम</span>
          </label>
          <input
            id="agent-name-input"
            type="text"
            value={agentName}
            onChange={(e) => setAgentName(e.target.value)}
            placeholder="e.g. Rajesh Verma"
            className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#FAF7F0] border border-[#E5DFD3] text-sm font-medium text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#14532D] focus:bg-[#FFFFFF]"
          />
        </div>

        <div>
          <span className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] mb-1.5">
            <MapPinIcon className="w-3.5 h-3.5 text-[#14532D]" />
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
                  className={`py-2.5 px-2 rounded-[4px] text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#14532D] text-white border-[#14532D]'
                      : 'bg-[#FAF7F0] text-[#1C1917] border-[#E5DFD3] hover:border-[#14532D]'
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
            className="block text-xs font-semibold text-[#1C1917] mb-1.5"
          >
            Commodity &middot; सब्ज़ी चुनें
          </label>
          <select
            id="veg-select"
            value={vegetableId}
            onChange={(e) => setVegetableId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#FAF7F0] border border-[#E5DFD3] text-sm font-medium text-[#1C1917] focus:outline-none focus:border-[#14532D] focus:bg-[#FFFFFF]"
          >
            {VEGETABLES.map((veg) => (
              <option key={veg.id} value={veg.id}>
                {veg.code} — {veg.hindi} / {veg.english} ({veg.hindiDevanagari})
              </option>
            ))}
          </select>

          {currentQuote ? (
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#78716C]">
              <span>
                Current {mandi} rate:{' '}
                <strong className="font-mono text-[#14532D] tabular-nums">
                  {formatINR(currentQuote.minPrice)} – {formatINR(currentQuote.maxPrice)} per quintal
                </strong>
              </span>
              <button
                type="button"
                onClick={handleUseCurrentAsHint}
                className="font-mono font-semibold text-[#14532D] hover:underline cursor-pointer"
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
              className="block text-xs font-semibold text-[#1C1917] mb-1.5"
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
              className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#FAF7F0] border border-[#E5DFD3] font-mono text-base font-bold text-[#14532D] tabular-nums placeholder:text-[#78716C] placeholder:text-sm placeholder:font-normal focus:outline-none focus:border-[#14532D] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label
              htmlFor="max-price-input"
              className="block text-xs font-semibold text-[#1C1917] mb-1.5"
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
              className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#FAF7F0] border border-[#E5DFD3] font-mono text-base font-bold text-[#14532D] tabular-nums placeholder:text-[#78716C] placeholder:text-sm placeholder:font-normal focus:outline-none focus:border-[#14532D] focus:bg-[#FFFFFF]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="bhav-date-input"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1917] mb-1.5"
          >
            <CalendarIcon className="w-3.5 h-3.5 text-[#14532D]" />
            <span>Date &middot; तारीख़</span>
          </label>
          <input
            id="bhav-date-input"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-[4px] bg-[#FAF7F0] border border-[#E5DFD3] font-mono text-sm text-[#1C1917] tabular-nums focus:outline-none focus:border-[#14532D] focus:bg-[#FFFFFF]"
          />
        </div>

        {error ? (
          <div
            role="alert"
            className="bg-[#FAF7F0] border border-[#B91C1C] text-[#B91C1C] text-xs font-medium rounded-[4px] px-3 py-2.5"
          >
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          className="w-full py-3 px-4 rounded-[6px] bg-[#14532D] hover:bg-[#0F3F22] active:bg-[#0B331B] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#14532D] focus:ring-offset-2"
        >
          <CheckIcon className="w-4 h-4" />
          <span>Publish {selectedVeg.hindi} Bhav (per quintal)</span>
        </button>
      </form>
    </section>
  )
}
