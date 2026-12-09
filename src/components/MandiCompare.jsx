import { useState } from 'react'
import { MANDI_DETAILS } from '../data/seedData'
import { useLanguage } from '../i18n/LanguageContext'
import {
  formatChangePct,
  formatDisplayDate,
  formatINR,
  getChangePercent,
} from '../utils/format'
import { getQuoteModal } from '../utils/priceTrust'
import { ArrowRightIcon } from './Icons'
import QuoteSource from './QuoteSource'
import Ltr from './Ltr'
import VegetableIcon from './VegetableIcon'
import MandiPicker from './MandiPicker'
import MissingMandiRequest from './MissingMandiRequest'
import { buildRegisteredMandiOptions } from '../utils/mandiOptions'
import { districtName, mandiName, vegName } from '../utils/localizedNames'

export default function MandiCompare({ quotes, vegetables, onAnalyzeInTerminal, mandis = [], customMandis = [], onAddMandi, role = 'farmer' }) {
  const { t, language } = useLanguage()
  const [selectedVegId, setSelectedVegId] = useState(vegetables[0].id)
  const [showMandiRequest, setShowMandiRequest] = useState(false)
  const [pickedMandi, setPickedMandi] = useState('')
  const [showAllMandis, setShowAllMandis] = useState(false)

  const selectedVeg = vegetables.find((v) => v.id === selectedVegId) || vegetables[0]

  const comparedMandis = quotes
    .filter((q) => q.vegetableId === selectedVeg.id)
    .map((entry) => ({
      ...entry,
      midPrice: Math.round(getQuoteModal(entry)),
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
      <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-[3px] p-3.5 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E5E0D5]">
          <div>
            <span className="section-label block">{t('tab.compare')}</span>
            <h2 className="font-serif text-2xl font-bold tracking-[-0.02em] text-[#111827] mt-1">
              {t('compare.heading')}
            </h2>
            <p className="text-xs text-[#57534E] mt-0.5">{t('compare.sub')}</p>
          </div>
          {onAnalyzeInTerminal ? (
            <button
              type="button"
              onClick={() => onAnalyzeInTerminal(selectedVeg.id)}
              className="w-full sm:w-auto justify-center min-h-[52px] px-3.5 rounded-[3px] bg-[#FACC15] hover:bg-[#EAB308] text-[#111827] border border-[#111827] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              <span>{t('compare.simulateProfit')}</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>

        <div className="pt-4 space-y-3">
          <MandiPicker
            idPrefix="compare-mandi"
            options={buildRegisteredMandiOptions({ customMandis })}
            value={pickedMandi}
            onSelect={(option) => {
              if (!mandis.some((m) => m.toLowerCase() === option.name.toLowerCase())) {
                onAddMandi?.({ name: option.name, place: option.district || '' })
              }
              setPickedMandi(option.name)
            }}
            onMissingMandi={() => setShowMandiRequest((value) => !value)}
          />
          {showMandiRequest ? (
            <MissingMandiRequest
              defaultRole={role === 'visitor' ? 'visitor' : 'farmer'}
              idPrefix="compare-mandi-request"
            />
          ) : null}
        </div>

        <div className="pt-4">
          <span className="section-label block mb-2">{t('compare.selectVeg')}</span>
          <div className="grid grid-cols-2 min-[430px]:grid-cols-3 sm:grid-cols-5 gap-2">
            {vegetables.map((veg) => {
              const active = veg.id === selectedVeg.id
              return (
                <button
                  key={veg.id}
                  type="button"
                  onClick={() => setSelectedVegId(veg.id)}
                  aria-pressed={active}
                  className={`flex items-center justify-between gap-1 min-h-[52px] px-2.5 sm:px-3 rounded-[4px] border text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827] ${
                    active
                      ? 'bg-[#111827] text-[#FACC15] border-[#111827]'
                      : 'bg-[#FFFBEB] text-[#111827] border-[#E5E0D5] hover:border-[#111827]'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <VegetableIcon vegetable={veg} className="w-6 h-6 shrink-0" />
                    <span className="text-[13px] font-medium leading-tight">{vegName(veg, language)}</span>
                  </span>
                  <span
                    className={`font-mono text-[10px] font-semibold ${
                      active ? 'text-white/85' : 'text-[#57534E]'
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
        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-[3px] p-3.5 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="section-label block">{t('compare.bestRateLabel')}</span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#111827] mt-1 flex items-center gap-2.5">
                <VegetableIcon vegetable={selectedVeg} className="w-9 h-9 shrink-0" />
                <span>
                  {mandiName(highest.mandi, language, t)} &middot; {vegName(selectedVeg, language)}
                </span>
              </h3>
              <p className="text-xs text-[#57534E] mt-0.5">
                {['hi', 'cg', 'mr'].includes(language) ? mandiName(highest.mandi, language, t) : MANDI_DETAILS[highest.mandi]?.market}
              </p>
            </div>
            <div className="sm:text-right border-t sm:border-t-0 sm:border-s border-[#E5E0D5] pt-3 sm:pt-0 sm:ps-5">
              <span className="section-label block">{t('compare.extraEarning')}</span>
              <div className="font-mono text-2xl font-bold text-[#15803D] tabular-nums mt-0.5">
                <Ltr>
                  {extraPerQuintal > 0
                    ? `+${formatINR(extraPerQuintal)}`
                    : formatINR(highest.midPrice)}
                </Ltr>
              </div>
              <span className="text-[11px] text-[#57534E]">
                {extraPerQuintal > 0
                  ? t('compare.extraVsLowest', {
                      amount: `\u2066${formatINR(extraPerQuintal)}\u2069`,
                      mandi: mandiName(lowest.mandi, language, t),
                    })
                  : t('compare.sameRate')}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-[3px] p-6 text-center">
          <p className="text-sm font-medium text-[#111827]">{t('compare.noQuotes')}</p>
          <p className="text-xs text-[#57534E] mt-1">
{t('compare.noQuotesSub')}
          </p>
        </div>
      )}

      {comparedMandis.length > 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E5E0D5] rounded-[3px] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5E0D5] flex items-center justify-between">
            <span className="section-label">{t('compare.tableTitle')}</span>
            <span className="font-mono text-[11px] text-[#57534E]"><Ltr>{selectedVeg.code}</Ltr></span>
          </div>
          <div className="overflow-x-auto">
            <table className="sticky-first-col w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5E0D5] bg-[#FFFBEB] font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                  <th className="py-2.5 px-3 sm:px-4 font-semibold">{t('compare.rankMandi')}</th>
                  <th className="py-2.5 px-3 sm:px-4 font-semibold text-right">{t('compare.rangePerQuintal')}</th>
                  <th className="py-2.5 px-3 sm:px-4 font-semibold text-right">{t('compare.modalPerQuintal')}</th>
                  <th className="py-2.5 px-3 sm:px-4 font-semibold text-right">{t('compare.changeYesterday')}</th>
                  <th className="py-2.5 px-3 sm:px-4 font-semibold text-right">{t('compare.spreadVsBest')}</th>
                  <th className="py-2.5 px-3 sm:px-4 font-semibold text-right">{t('compare.reportingAgent')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E0D5] font-mono text-xs tabular-nums">
                {(showAllMandis ? comparedMandis : comparedMandis.slice(0, 10)).map((entry, index) => {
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
                  const heatSpan = highest && lowest ? highest.midPrice - lowest.midPrice : 0
                  const heat = heatSpan > 0 ? (entry.midPrice - lowest.midPrice) / heatSpan : 1
                  const heatBg = `rgba(250, 204, 21, ${(0.08 + heat * 0.45).toFixed(3)})`
                  const isUp = entry.changePct > 0.04
                  const isDown = entry.changePct < -0.04

                  return (
                    <tr
                      key={entry.id}
                      className={
                        isHighest
                          ? 'bg-[#FFFFFF] border-s-4 border-s-[#FACC15]'
                          : 'bg-[#FFFFFF] hover:bg-[#FFFBEB]'
                      }
                    >
                      <td className="py-3.5 px-3 sm:px-4 font-sans min-w-[132px]">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-semibold text-[#57534E]">
                            <Ltr>#{index + 1}</Ltr>
                          </span>
                          <span className="font-semibold text-sm text-[#111827]">
                            {mandiName(entry.mandi, language, t)}
                          </span>
                          {isHighest ? (
                            <span className="px-1.5 py-0.5 rounded-[4px] bg-[#FACC15] text-[#111827] text-[10px] font-semibold uppercase tracking-wider">
                              {t('compare.highestBadge')}
                            </span>
                          ) : null}
                          {isLowest && extraPerQuintal > 0 ? (
                            <span className="px-1.5 py-0.5 rounded-[4px] border border-[#E5E0D5] text-[#57534E] text-[10px] font-semibold">
                              {t('compare.lowestLabel')}
                            </span>
                          ) : null}
                        </div>
                        <span className="block text-[11px] text-[#57534E] mt-0.5">
                          {meta ? `${['hi', 'cg', 'mr'].includes(language) ? mandiName(entry.mandi, language, t) : meta.market} · ${districtName(meta.district, language)}` : mandiName(entry.mandi, language, t)}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 sm:px-4 text-right text-[#111827] whitespace-nowrap">
                        <Ltr>{formatINR(entry.minPrice)} – {formatINR(entry.maxPrice)}</Ltr>
                      </td>
                      <td
                        className="py-3.5 px-3 sm:px-4 text-right font-bold text-[#111827] whitespace-nowrap"
                        style={{ backgroundColor: heatBg }}
                      >
                        <Ltr>{formatINR(entry.midPrice)}</Ltr>
                      </td>
                      <td
                        className={`py-3.5 px-3 sm:px-4 text-right font-semibold whitespace-nowrap ${
                          isUp ? 'text-[#15803D]' : isDown ? 'text-[#B91C1C]' : 'text-[#57534E]'
                        }`}
                      >
                        <Ltr>{isUp ? '▲' : isDown ? '▼' : '–'} {formatChangePct(entry.changePct)}</Ltr>
                      </td>
                      <td
                        className={`py-3.5 px-3 sm:px-4 text-right font-semibold whitespace-nowrap ${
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
                      <td className="py-3.5 px-3 sm:px-4 text-right font-sans min-w-[200px]">
                        <QuoteSource entry={entry} />
                        <span className="block font-mono text-[10px] text-[#57534E] mt-1">
                          {t(entry.source === 'govt' ? 'board.sourceGovt' : entry.isDemo ? 'board.sourceDemo' : 'board.sourceAgent')} &middot; <Ltr>{formatDisplayDate(entry.date)}</Ltr>
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {comparedMandis.length > 10 ? (
            <div className="px-4 py-3 border-t border-[#E5E0D5]">
              <button
                type="button"
                onClick={() => setShowAllMandis((value) => !value)}
                aria-expanded={showAllMandis}
                className="min-h-[48px] px-4 rounded-[3px] border border-[#111827] text-[#111827] text-sm font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
              >
                {showAllMandis
                  ? t('compare.showTopMandis')
                  : t('compare.showAllMandis', { count: comparedMandis.length })}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
