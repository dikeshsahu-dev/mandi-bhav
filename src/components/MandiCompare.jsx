import { useState } from 'react'
import { MANDI_DETAILS, VEGETABLES } from '../data/seedData'
import { useLanguage } from '../i18n/LanguageContext'
import {
  formatChangePct,
  formatDisplayDate,
  formatINR,
  getChangePercent,
  getMidPrice,
} from '../utils/format'
import { ArrowRightIcon, ShieldCheckIcon } from './Icons'

export default function MandiCompare({ quotes, onAnalyzeInTerminal }) {
  const { t } = useLanguage()
  const [selectedVegId, setSelectedVegId] = useState(VEGETABLES[0].id)

  const selectedVeg = VEGETABLES.find((v) => v.id === selectedVegId) || VEGETABLES[0]

  const comparedMandis = quotes
    .filter((q) => q.vegetableId === selectedVeg.id)
    .map((entry) => ({
      ...entry,
      midPrice: Math.round(getMidPrice(entry.minPrice, entry.maxPrice)),
      changePct: getChangePercent(entry),
    }))
    .sort((a, b) => {
      if (a.midPrice !== b.midPrice) return a.midPrice - b.midPrice
      return a.minPrice - b.minPrice
    })

  const cheapest = comparedMandis[0]
  const costliest = comparedMandis[comparedMandis.length - 1]
  const maxSpread =
    cheapest && costliest ? Math.round(costliest.midPrice - cheapest.midPrice) : 0
  const maxSpreadPct =
    cheapest && costliest && costliest.midPrice > 0 && maxSpread > 0
      ? Number(((maxSpread / costliest.midPrice) * 100).toFixed(1))
      : 0

  return (
    <section aria-label="Mandi Compare screen" className="space-y-4">
      <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
          <div>
            <span className="section-label block">MANDI COMPARE · मंडी तुलना</span>
            <h2 className="font-serif text-2xl font-bold tracking-[-0.02em] text-[#0B3D2E] mt-1">
              {t('compare.heading')}
            </h2>
            <p className="text-xs text-[#475467] mt-0.5">{t('compare.sub')}</p>
          </div>
          {onAnalyzeInTerminal ? (
            <button
              type="button"
              onClick={() => onAnalyzeInTerminal(selectedVeg.id)}
              className="min-h-[48px] px-3.5 rounded-[6px] bg-[#0B3D2E] hover:bg-[#083023] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
            >
              <span>Simulate Seller Profit in Agent Desk</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>

        <div className="pt-4">
          <span className="section-label block mb-2">{t('compare.selectVeg')}</span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {VEGETABLES.map((veg) => {
              const active = veg.id === selectedVeg.id
              return (
                <button
                  key={veg.id}
                  type="button"
                  onClick={() => setSelectedVegId(veg.id)}
                  aria-pressed={active}
                  className={`flex items-center justify-between min-h-[48px] px-3 rounded-[4px] border text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C] ${
                    active
                      ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                      : 'bg-[#F7F8F7] text-[#101828] border-[#E4E7EC] hover:border-[#0B3D2E]'
                  }`}
                >
                  <span className="text-xs font-medium truncate">{veg.hindi}</span>
                  <span
                    className={`font-mono text-[10px] font-semibold ${
                      active ? 'text-[#FFD8A8]' : 'text-[#475467]'
                    }`}
                  >
                    {veg.code}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {cheapest ? (
        <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="section-label block">LOWEST PROCUREMENT RATE</span>
              <h3 className="font-serif text-2xl font-bold tracking-[-0.02em] text-[#0B3D2E] mt-1">
                {cheapest.mandi} Mandi &mdash; {selectedVeg.hindi} / {selectedVeg.english}
              </h3>
              <p className="text-xs text-[#475467] mt-0.5">
                {selectedVeg.hindiDevanagari} &middot; {MANDI_DETAILS[cheapest.mandi]?.market}
              </p>
            </div>
            <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-[#E4E7EC] pt-3 sm:pt-0 sm:pl-5">
              <span className="section-label block">SPREAD SAVINGS</span>
              <div className="font-mono text-2xl font-bold text-[#15803D] tabular-nums mt-0.5">
                {maxSpread > 0
                  ? `Save ${formatINR(maxSpread)} per quintal`
                  : `${formatINR(cheapest.midPrice)} per quintal`}
              </div>
              <span className="font-mono text-[11px] text-[#475467] tabular-nums">
                {maxSpread > 0
                  ? `${maxSpreadPct}% below ${costliest.mandi} modal rate`
                  : 'All 3 mandis share identical modal rate'}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] p-6 text-center">
          <p className="text-sm font-medium text-[#101828]">No comparison quotes available</p>
          <p className="text-xs text-[#475467] mt-1">
            Add wholesale rates in Bhav Daalo or reset demo data to inspect regional spreads.
          </p>
        </div>
      )}

      {comparedMandis.length > 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E4E7EC] flex items-center justify-between">
            <span className="section-label">FINANCIAL COMPARISON TABLE (PER QUINTAL)</span>
            <span className="font-mono text-[11px] text-[#475467]">{selectedVeg.code}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E4E7EC] bg-[#F7F8F7] font-mono text-[10px] uppercase tracking-wider text-[#475467]">
                  <th className="py-2.5 px-4 font-semibold">Rank &amp; Mandi</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Range (₹ per quintal)</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Modal (₹ per quintal)</th>
                  <th className="py-2.5 px-4 font-semibold text-right">7d Change</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Spread vs Best</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Reporting Agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] font-mono text-xs tabular-nums">
                {comparedMandis.map((entry, index) => {
                  const isCheapest = index === 0
                  const diffFromCheapest = cheapest
                    ? Math.round(entry.midPrice - cheapest.midPrice)
                    : 0
                  const diffPct =
                    cheapest && cheapest.midPrice > 0 && diffFromCheapest > 0
                      ? Number(((diffFromCheapest / cheapest.midPrice) * 100).toFixed(1))
                      : 0
                  const meta = MANDI_DETAILS[entry.mandi]
                  const isUp = entry.changePct > 0.04
                  const isDown = entry.changePct < -0.04

                  return (
                    <tr
                      key={entry.id}
                      className={
                        isCheapest
                          ? 'bg-[#FFF1E6] border-l-4 border-l-[#E8590C]'
                          : 'bg-[#FFFFFF] hover:bg-[#F7F8F7]'
                      }
                    >
                      <td className="py-3.5 px-4 font-sans">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-semibold text-[#475467]">
                            #{index + 1}
                          </span>
                          <span className="font-semibold text-sm text-[#101828]">
                            {entry.mandi}
                          </span>
                          {isCheapest ? (
                            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#E8590C] text-white font-mono text-[10px] font-semibold uppercase tracking-wider">
                              BEST
                            </span>
                          ) : null}
                        </div>
                        <span className="block text-[11px] text-[#475467] mt-0.5">
                          {meta ? `${meta.market} · ${meta.hindi}` : entry.mandi}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-[#101828] whitespace-nowrap">
                        {formatINR(entry.minPrice)} – {formatINR(entry.maxPrice)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-[#0B3D2E] whitespace-nowrap">
                        {formatINR(entry.midPrice)}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-semibold whitespace-nowrap ${
                          isUp ? 'text-[#15803D]' : isDown ? 'text-[#B91C1C]' : 'text-[#475467]'
                        }`}
                      >
                        {isUp ? '▲' : isDown ? '▼' : '–'} {formatChangePct(entry.changePct)}
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-semibold whitespace-nowrap ${
                          diffFromCheapest > 0 ? 'text-[#B91C1C]' : 'text-[#15803D]'
                        }`}
                      >
                        {isCheapest
                          ? 'Lowest'
                          : diffFromCheapest > 0
                            ? `+${formatINR(diffFromCheapest)} (+${diffPct}%)`
                            : 'Same'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-sans">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {entry.isVerified ? (
                            <ShieldCheckIcon className="w-3.5 h-3.5 text-[#15803D]" />
                          ) : null}
                          <span className="text-xs font-medium text-[#101828]">{entry.agentName}</span>
                        </div>
                        <span className="block font-mono text-[10px] text-[#475467]">
                          {entry.isDemo ? 'DEMO' : 'LIVE'} &middot; {formatDisplayDate(entry.date)}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  )
}
