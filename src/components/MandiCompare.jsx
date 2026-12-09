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
import Ltr from './Ltr'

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
      if (a.midPrice !== b.midPrice) return b.midPrice - a.midPrice
      return b.maxPrice - a.maxPrice
    })

  const highest = comparedMandis[0]
  const lowest = comparedMandis[comparedMandis.length - 1]
  const extraPerQuintal =
    highest && lowest ? Math.round(highest.midPrice - lowest.midPrice) : 0

  return (
    <section aria-label={t('compare.heading')} className="space-y-4">
      <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E4E7EC]">
          <div>
            <span className="section-label block">{t('tab.compare')}</span>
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
              <span>{t('compare.simulateProfit')}</span>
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
                    <Ltr>{veg.code}</Ltr>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {highest ? (
        <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="section-label block">{t('compare.bestRateLabel')}</span>
              <h3 className="font-serif text-2xl font-bold tracking-[-0.02em] text-[#0B3D2E] mt-1">
                {highest.mandi} &middot; {selectedVeg.hindi} / {selectedVeg.english}
              </h3>
              <p className="text-xs text-[#475467] mt-0.5">
                {selectedVeg.hindiDevanagari} &middot; {MANDI_DETAILS[highest.mandi]?.market}
              </p>
            </div>
            <div className="sm:text-right border-t sm:border-t-0 sm:border-s border-[#E4E7EC] pt-3 sm:pt-0 sm:ps-5">
              <span className="section-label block">{t('compare.extraEarning')}</span>
              <div className="font-mono text-2xl font-bold text-[#15803D] tabular-nums mt-0.5">
                <Ltr>
                  {extraPerQuintal > 0
                    ? `+${formatINR(extraPerQuintal)}`
                    : formatINR(highest.midPrice)}
                </Ltr>
              </div>
              <span className="text-[11px] text-[#475467]">
                {extraPerQuintal > 0
                  ? t('compare.extraVsLowest', {
                      amount: `\u2066${formatINR(extraPerQuintal)}\u2069`,
                      mandi: lowest.mandi,
                    })
                  : t('compare.sameRate')}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] p-6 text-center">
          <p className="text-sm font-medium text-[#101828]">{t('compare.noQuotes')}</p>
          <p className="text-xs text-[#475467] mt-1">
{t('compare.noQuotesSub')}
          </p>
        </div>
      )}

      {comparedMandis.length > 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[6px] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E4E7EC] flex items-center justify-between">
            <span className="section-label">{t('compare.tableTitle')}</span>
            <span className="font-mono text-[11px] text-[#475467]"><Ltr>{selectedVeg.code}</Ltr></span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E4E7EC] bg-[#F7F8F7] font-mono text-[10px] uppercase tracking-wider text-[#475467]">
                  <th className="py-2.5 px-4 font-semibold">{t('compare.rankMandi')}</th>
                  <th className="py-2.5 px-4 font-semibold text-right">{t('compare.rangePerQuintal')}</th>
                  <th className="py-2.5 px-4 font-semibold text-right">{t('compare.modalPerQuintal')}</th>
                  <th className="py-2.5 px-4 font-semibold text-right">{t('compare.changeYesterday')}</th>
                  <th className="py-2.5 px-4 font-semibold text-right">{t('compare.spreadVsBest')}</th>
                  <th className="py-2.5 px-4 font-semibold text-right">{t('compare.reportingAgent')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] font-mono text-xs tabular-nums">
                {comparedMandis.map((entry, index) => {
                  const isHighest = index === 0
                  const isLowest =
                    index === comparedMandis.length - 1 && comparedMandis.length > 1
                  const diffFromHighest = highest
                    ? Math.round(entry.midPrice - highest.midPrice)
                    : 0
                  const diffPct =
                    highest && highest.midPrice > 0 && diffFromHighest < 0
                      ? Number(((diffFromHighest / highest.midPrice) * 100).toFixed(1))
                      : 0
                  const meta = MANDI_DETAILS[entry.mandi]
                  const isUp = entry.changePct > 0.04
                  const isDown = entry.changePct < -0.04

                  return (
                    <tr
                      key={entry.id}
                      className={
                        isHighest
                          ? 'bg-[#FFF1E6] border-s-4 border-s-[#E8590C]'
                          : 'bg-[#FFFFFF] hover:bg-[#F7F8F7]'
                      }
                    >
                      <td className="py-3.5 px-4 font-sans">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-semibold text-[#475467]">
                            <Ltr>#{index + 1}</Ltr>
                          </span>
                          <span className="font-semibold text-sm text-[#101828]">
                            {entry.mandi}
                          </span>
                          {isHighest ? (
                            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#E8590C] text-white text-[10px] font-semibold uppercase tracking-wider">
                              {t('compare.highestBadge')}
                            </span>
                          ) : null}
                          {isLowest && extraPerQuintal > 0 ? (
                            <span className="px-1.5 py-0.5 rounded-[4px] border border-[#E4E7EC] text-[#475467] text-[10px] font-semibold">
                              {t('compare.lowestLabel')}
                            </span>
                          ) : null}
                        </div>
                        <span className="block text-[11px] text-[#475467] mt-0.5">
                          {meta ? `${meta.market} · ${meta.hindi}` : entry.mandi}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right text-[#101828] whitespace-nowrap">
                        <Ltr>{formatINR(entry.minPrice)} – {formatINR(entry.maxPrice)}</Ltr>
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-[#0B3D2E] whitespace-nowrap">
                        <Ltr>{formatINR(entry.midPrice)}</Ltr>
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-semibold whitespace-nowrap ${
                          isUp ? 'text-[#15803D]' : isDown ? 'text-[#B91C1C]' : 'text-[#475467]'
                        }`}
                      >
                        <Ltr>{isUp ? '▲' : isDown ? '▼' : '–'} {formatChangePct(entry.changePct)}</Ltr>
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-semibold whitespace-nowrap ${
                          diffFromHighest < 0 ? 'text-[#B91C1C]' : 'text-[#15803D]'
                        }`}
                      >
                        {isHighest ? (
                          t('compare.highestBadge')
                        ) : diffFromHighest < 0 ? (
                          <Ltr>
                            {formatINR(diffFromHighest)} ({diffPct}%)
                          </Ltr>
                        ) : (
                          t('compare.sameRate')
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-sans">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {entry.isVerified ? (
                            <ShieldCheckIcon className="w-3.5 h-3.5 text-[#15803D]" />
                          ) : null}
                          <span className="text-xs font-medium text-[#101828]">{entry.agentName}</span>
                        </div>
                        <span className="block font-mono text-[10px] text-[#475467]">
                          {entry.isDemo ? 'DEMO' : 'LIVE'} &middot; <Ltr>{formatDisplayDate(entry.date)}</Ltr>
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
