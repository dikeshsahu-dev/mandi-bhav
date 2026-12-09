import { useMemo, useState } from 'react'
import { getSeasonality, seasonalPeakTrough } from '../data/seasonality'
import { useLanguage } from '../i18n/LanguageContext'
import {
  buildMandiBars,
  buildSeasonalSeries,
  buildTrendSeries,
  scoreVegetables,
  summaryStats,
} from '../utils/analysis'
import { formatChangePct, formatINR } from '../utils/format'
import Ltr from './Ltr'
import VegetableIcon from './VegetableIcon'
import { mandiName, vegName } from '../utils/localizedNames'

const SERIES_COLORS = ['#0B2A4A', '#0EA5E9', '#6941C6', '#027A48', '#B42318', '#93370D']

const LOCALES = {
  hi: 'hi-IN', en: 'en-IN', cg: 'hi-IN', mr: 'mr-IN', or: 'or-IN', bn: 'bn-IN',
  pa: 'pa-IN', gu: 'gu-IN', te: 'te-IN', ta: 'ta-IN', kn: 'kn-IN', ml: 'ml-IN',
  as: 'as-IN', ur: 'ur-IN',
}

function monthName(language, month, style = 'short') {
  try {
    return new Intl.DateTimeFormat(LOCALES[language] || 'hi-IN', { month: style }).format(
      new Date(2026, month, 1),
    )
  } catch {
    return String(month + 1)
  }
}

function dayLabel(offsetFromToday) {
  const date = new Date()
  date.setDate(date.getDate() - offsetFromToday)
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`
}

function scale(value, min, max, start, end) {
  if (max === min) return (start + end) / 2
  return start + ((value - min) / (max - min)) * (end - start)
}

function LineChart({ series, xLabels, ariaLabel, showBand }) {
  const width = 440
  const height = 280
  const pad = { top: 16, right: 10, bottom: 36, left: 58 }
  const allValues = series.flatMap((s) =>
    s.points.flatMap((p) => (showBand ? [p.min, p.max, p.value] : [p.value])),
  )
  if (allValues.length === 0) return null
  const rawMin = Math.min(...allValues)
  const rawMax = Math.max(...allValues)
  const span = Math.max(rawMax - rawMin, rawMax * 0.08, 100)
  const min = Math.max(0, rawMin - span * 0.12)
  const max = rawMax + span * 0.12
  const maxX = Math.max(...series.flatMap((s) => s.points.map((p) => p.x)), 1)
  const x = (value) => scale(value, 0, maxX, pad.left, width - pad.right)
  const y = (value) => scale(value, min, max, height - pad.bottom, pad.top)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => min + (max - min) * ratio)

  return (
    <div dir="ltr" className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-[720px] mx-auto h-auto"
        role="img"
        aria-label={ariaLabel}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} stroke="#E4E7EC" strokeWidth="1" />
            <text x={pad.left - 8} y={y(tick) + 4} textAnchor="end" fontSize="12.5" fill="#475467" fontFamily="IBM Plex Mono, monospace">
              {formatINR(Math.round(tick))}
            </text>
          </g>
        ))}
        {xLabels.map((label, i) => (
          xLabels.length > 7 && i % 2 === 1 ? null : (
          <text
            key={`${label}-${i}`}
            x={x(i)}
            y={height - 12}
            textAnchor="middle"
            fontSize="12.5"
            fill="#475467"
          >
            {label}
          </text>
          )
        ))}
        {series.map((s, seriesIndex) => {
          const color = SERIES_COLORS[seriesIndex % SERIES_COLORS.length]
          const line = s.points.map((p) => `${x(p.x)},${y(p.value)}`).join(' ')
          const band =
            showBand && s.points.length > 1
              ? [
                  ...s.points.map((p) => `${x(p.x)},${y(p.max)}`),
                  ...[...s.points].reverse().map((p) => `${x(p.x)},${y(p.min)}`),
                ].join(' ')
              : null
          return (
            <g key={s.mandi}>
              {band ? <polygon points={band} fill={color} opacity="0.12" /> : null}
              <polyline points={line} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
              {s.points.map((p) => (
                <circle key={p.x} cx={x(p.x)} cy={y(p.value)} r="3.5" fill="#FFFFFF" stroke={color} strokeWidth="2" />
              ))}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function BarChart({ bars, ariaLabel, highestLabel, language, t }) {
  const width = 440
  const height = 270
  const pad = { top: 34, right: 10, bottom: 40, left: 58 }
  if (bars.length === 0) return null
  const max = Math.max(...bars.map((bar) => bar.modal)) * 1.15
  const slot = (width - pad.left - pad.right) / bars.length
  const barWidth = Math.min(110, slot * 0.58)
  const y = (value) => scale(value, 0, max, height - pad.bottom, pad.top)
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => max * ratio)
  return (
    <div dir="ltr" className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[720px] mx-auto h-auto" role="img" aria-label={ariaLabel}>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} stroke="#E4E7EC" />
            <text x={pad.left - 8} y={y(tick) + 4} textAnchor="end" fontSize="12.5" fill="#475467" fontFamily="IBM Plex Mono, monospace">
              {formatINR(Math.round(tick))}
            </text>
          </g>
        ))}
        {bars.map((bar, i) => {
          const cx = pad.left + slot * i + slot / 2
          const isHighest = i === 0
          return (
            <g key={bar.mandi}>
              <rect
                x={cx - barWidth / 2}
                y={y(bar.modal)}
                width={barWidth}
                height={height - pad.bottom - y(bar.modal)}
                rx="4"
                fill={isHighest ? '#F97316' : '#0B2A4A'}
                opacity={isHighest ? 1 : 0.82}
              />
              <text x={cx} y={y(bar.modal) - 8} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#101828" fontFamily="IBM Plex Mono, monospace">
                {formatINR(bar.modal)}
              </text>
              {isHighest ? (
                <text x={cx} y={y(bar.modal) - 24} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#B54708">
                  {highestLabel}
                </text>
              ) : null}
              <text x={cx} y={height - 14} textAnchor="middle" fontSize="13" fill="#101828">
                {mandiName(bar.mandi, language, t)}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function SeasonalChart({ data, currentMonth, language, t, ariaLabel }) {
  const width = 440
  const height = 270
  const pad = { top: 36, right: 10, bottom: 36, left: 44 }
  const values = data.map((d) => d.index)
  const min = Math.min(0.75, ...values) - 0.03
  const max = Math.max(1.3, ...values) + 0.03
  const x = (month) => scale(month, 0, 11, pad.left, width - pad.right)
  const y = (value) => scale(value, min, max, height - pad.bottom, pad.top)
  const peak = data.reduce((best, d) => (d.index > best.index ? d : best), data[0])
  const trough = data.reduce((best, d) => (d.index < best.index ? d : best), data[0])
  const line = data.map((d) => `${x(d.month)},${y(d.index)}`).join(' ')
  const area = `${pad.left},${height - pad.bottom} ${line} ${width - pad.right},${height - pad.bottom}`
  return (
    <div dir="ltr" className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[720px] mx-auto h-auto" role="img" aria-label={ariaLabel}>
        {[0.8, 0.9, 1.0, 1.1, 1.2, 1.3].filter((v) => v >= min && v <= max).map((tick) => (
          <g key={tick}>
            <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} stroke={tick === 1 ? '#98A2B3' : '#E4E7EC'} strokeDasharray={tick === 1 ? '5 4' : undefined} />
            <text x={pad.left - 8} y={y(tick) + 4} textAnchor="end" fontSize="12.5" fill="#475467" fontFamily="IBM Plex Mono, monospace">
              {tick.toFixed(2)}
            </text>
          </g>
        ))}
        <polygon points={area} fill="#0B2A4A" opacity="0.08" />
        <polyline points={line} fill="none" stroke="#0B2A4A" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d) => (
          <g key={d.month}>
            <circle
              cx={x(d.month)}
              cy={y(d.index)}
              r={d.month === currentMonth ? 6 : 3.5}
              fill={d.month === currentMonth ? '#0B2A4A' : '#FFFFFF'}
              stroke={d.month === currentMonth ? '#101828' : '#0B2A4A'}
              strokeWidth="2"
            />
            {d.month % 2 === 0 || d.month === currentMonth ? (
              <text x={x(d.month)} y={height - 10} textAnchor="middle" fontSize="12.5" fill={d.month === currentMonth ? '#101828' : '#475467'} fontWeight={d.month === currentMonth ? '700' : '400'}>
                {monthName(language, d.month)}
              </text>
            ) : null}
          </g>
        ))}
        <text x={x(peak.month)} y={y(peak.index) - 12} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#B54708">
          {t('analysis.peak')} {peak.index.toFixed(2)}
        </text>
        <text x={x(trough.month)} y={y(trough.index) + 20} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#175CD3">
          {t('analysis.trough')} {trough.index.toFixed(2)}
        </text>
        <text x={x(currentMonth)} y={Math.max(14, y(data[currentMonth].index) - 16)} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#101828">
          {t('analysis.currentMonth')}
        </text>
      </svg>
    </div>
  )
}

export default function Analysis({ quotes, mandis, vegetables }) {
  const { t, language } = useLanguage()
  const [vegId, setVegId] = useState(vegetables[0]?.id)
  const [mandi, setMandi] = useState('All')
  const [period, setPeriod] = useState('7d')
  const [showTable, setShowTable] = useState(false)
  const currentMonth = new Date().getMonth()

  const vegetable = vegetables.find((v) => v.id === vegId) || vegetables[0]
  const selectedVegName = vegetable ? vegName(vegetable, language) : ''

  const trend = useMemo(
    () => (vegetable ? buildTrendSeries(quotes, vegetable.id, mandi, period, currentMonth) : []),
    [quotes, vegetable, mandi, period, currentMonth],
  )
  const bars = useMemo(
    () => (vegetable ? buildMandiBars(quotes, vegetable.id).slice(0, 10) : []),
    [quotes, vegetable],
  )
  const seasonal = useMemo(
    () => (vegetable ? buildSeasonalSeries(vegetable.id) : []),
    [vegetable],
  )
  const stats = useMemo(
    () => (vegetable ? summaryStats(quotes, vegetable.id) : null),
    [quotes, vegetable],
  )
  const recommendations = useMemo(
    () => scoreVegetables(quotes, vegetables, currentMonth).slice(0, 5),
    [quotes, vegetables, currentMonth],
  )
  const seasonality = vegetable ? getSeasonality(vegetable.id) : { sowMonths: [], sellMonths: [] }
  const { peakMonth, troughMonth } = vegetable
    ? seasonalPeakTrough(vegetable.id)
    : { peakMonth: 0, troughMonth: 0 }
  const sowList = seasonality.sowMonths.map((m) => monthName(language, m, 'long')).join(', ')
  const sellList = seasonality.sellMonths.map((m) => monthName(language, m, 'long')).join(', ')
  const nextSow = seasonality.sowMonths
    .map((m) => (m - currentMonth + 12) % 12)
    .sort((a, b) => a - b)[0]
  const fitText = seasonality.sowMonths.includes(currentMonth)
    ? t('analysis.sowNow')
    : seasonality.sellMonths.includes(currentMonth)
      ? t('analysis.sellNow')
      : t('analysis.planAhead', {
          month: monthName(language, (currentMonth + (nextSow ?? 0)) % 12, 'long'),
        })

  const xLabels =
    period === 'season'
      ? Array.from({ length: 12 }, (_, m) => monthName(language, m))
      : Array.from({ length: 7 }, (_, i) => dayLabel(6 - i))

  const selectClass =
    'min-h-[52px] w-full rounded-[4px] border border-[#E4E7EC] bg-[#FFFFFF] px-3 text-base sm:text-sm font-medium text-[#101828] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]'

  return (
    <section aria-label={t('tab.analysis')} className="space-y-4">
      <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] p-3.5 sm:p-5">
        <span className="section-label block">{t('tab.analysis')}</span>
        <h2 className="font-serif text-2xl font-bold tracking-[-0.02em] text-[#0B2A4A] mt-1">
          {t('analysis.heading')}
        </h2>
        <p className="text-sm text-[#475467] mt-1">{t('analysis.sub')}</p>
        <p className="mt-3 rounded-[4px] border-s-4 border-s-[#0B2A4A] border-y border-e border-[#E4E7EC] bg-[#F0F9FF] px-3 py-2 text-xs font-medium text-[#101828]">
          {t('analysis.demoNote')}
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="analysis-veg" className="section-label flex items-center gap-2 mb-1.5">
              <VegetableIcon vegetable={vegetable} className="w-7 h-7 shrink-0" />
              <span>{t('analysis.selectVeg')}</span>
            </label>
            <select
              id="analysis-veg"
              value={vegetable?.id || ''}
              onChange={(event) => setVegId(event.target.value)}
              className={selectClass}
            >
              {vegetables.map((veg) => (
                <option key={veg.id} value={veg.id}>
                  {vegName(veg, language)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="analysis-mandi" className="section-label block mb-1.5">
              {t('analysis.selectMandi')}
            </label>
            <select
              id="analysis-mandi"
              value={mandi}
              onChange={(event) => setMandi(event.target.value)}
              className={selectClass}
            >
              <option value="All">{t('board.allMandis')}</option>
              {mandis.map((name) => (
                <option key={name} value={name}>
                  {mandiName(name, language, t)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <span className="section-label block mb-1.5" id="analysis-period-label">
              {t('analysis.period')}
            </span>
            <div role="group" aria-labelledby="analysis-period-label" className="grid grid-cols-2 gap-2">
              {[
                { id: '7d', label: t('analysis.period7') },
                { id: 'season', label: t('analysis.periodSeason') },
              ].map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={period === option.id}
                  onClick={() => setPeriod(option.id)}
                  className={`min-h-[48px] px-2 rounded-[4px] border text-sm font-semibold cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A] ${
                    period === option.id
                      ? 'bg-[#0B2A4A] text-white border-[#0B2A4A]'
                      : 'bg-[#F0F9FF] text-[#101828] border-[#E4E7EC] hover:border-[#0B2A4A]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: t('analysis.summaryHighest'),
              value: `${mandiName(stats.highest.mandi, language, t)} · ${formatINR(stats.highest.modal)}`,
            },
            { label: t('analysis.summaryAverage'), value: formatINR(stats.averageModal) },
            {
              label: t('analysis.summaryChange7'),
              value: formatChangePct(stats.change7),
              tone: stats.change7 >= 0 ? 'text-[#15803D]' : 'text-[#B91C1C]',
            },
            { label: t('analysis.summaryVolatility'), value: t(stats.volatilityLabelKey) },
          ].map((item) => (
            <div key={item.label} className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] p-4">
              <span className="section-label block">{item.label}</span>
              <div className={`mt-1.5 font-mono text-base sm:text-lg font-bold tabular-nums break-words ${item.tone || 'text-[#101828]'}`}>
                <Ltr>{item.value}</Ltr>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] p-3.5 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl font-bold text-[#0B2A4A]">{t('analysis.trendTitle')}</h3>
            <p className="text-xs text-[#475467] mt-0.5">
              {period === 'season' ? t('analysis.trendSubSeason') : t('analysis.trendSub7')}
              {' · '}
              {selectedVegName}
            </p>
          </div>
          <button
            type="button"
            aria-expanded={showTable}
            onClick={() => setShowTable((v) => !v)}
            className="min-h-[48px] px-3.5 rounded-[3px] border border-[#E4E7EC] bg-[#F0F9FF] hover:border-[#0B2A4A] text-sm font-semibold text-[#101828] cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A]"
          >
            {showTable ? t('analysis.hideTable') : t('analysis.showTable')}
          </button>
        </div>

        {trend.length > 0 ? (
          <>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5" aria-hidden="true">
              {trend.map((series, i) => (
                <span key={series.mandi} className="inline-flex items-center gap-1.5 text-xs font-medium text-[#101828]">
                  <span
                    className="inline-block w-4 h-[3px] rounded"
                    style={{ backgroundColor: SERIES_COLORS[i % SERIES_COLORS.length] }}
                  />
                  {mandiName(series.mandi, language, t)}
                </span>
              ))}
              {mandi !== 'All' ? (
                <span className="text-xs text-[#475467]">{t('analysis.rangeBand')}</span>
              ) : null}
            </div>
            <LineChart
              series={trend}
              xLabels={xLabels}
              ariaLabel={t('analysis.chartAria', { veg: selectedVegName })}
              showBand={mandi !== 'All'}
            />
          </>
        ) : (
          <div className="mt-4 rounded-[4px] bg-[#F0F9FF] border border-[#E4E7EC] px-4 py-6 text-center">
            <p className="text-sm font-semibold text-[#101828]">{t('analysis.noData')}</p>
            <p className="text-xs text-[#475467] mt-1">{t('analysis.noDataSub')}</p>
          </div>
        )}

        {showTable && trend.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="sticky-first-col w-full min-w-[480px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E4E7EC] bg-[#F0F9FF] text-xs text-[#475467]">
                  <th className="py-2.5 px-3 font-semibold">{t('analysis.tablePeriod')}</th>
                  {trend.map((series) => (
                    <th key={series.mandi} className="py-2.5 px-3 font-semibold text-right">
                      {mandiName(series.mandi, language, t)} · {t('analysis.tableModal')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E7EC] font-mono tabular-nums">
                {xLabels.map((label, i) => (
                  <tr key={`${label}-${i}`}>
                    <td className="py-2 px-3 font-sans font-medium text-[#101828]">{label}</td>
                    {trend.map((series) => (
                      <td key={series.mandi} className="py-2 px-3 text-right text-[#101828]">
                        <Ltr>
                          {series.points[i] ? formatINR(series.points[i].value) : '-'}
                        </Ltr>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] p-3.5 sm:p-5">
          <h3 className="font-serif text-xl font-bold text-[#0B2A4A]">{t('analysis.barTitle')}</h3>
          <p className="text-xs text-[#475467] mt-0.5">{selectedVegName}</p>
          {bars.length > 0 ? (
            <BarChart
              bars={bars}
              ariaLabel={t('analysis.chartAria', { veg: selectedVegName })}
              highestLabel={t('compare.highestBadge')}
              language={language}
              t={t}
            />
          ) : (
            <p className="mt-4 text-sm font-medium text-[#101828]">{t('analysis.noData')}</p>
          )}
        </div>

        <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] p-3.5 sm:p-5">
          <h3 className="font-serif text-xl font-bold text-[#0B2A4A]">{t('analysis.seasonTitle')}</h3>
          <p className="text-xs text-[#475467] mt-0.5">{t('analysis.seasonSub')}</p>
          <SeasonalChart
            data={seasonal}
            currentMonth={currentMonth}
            language={language}
            t={t}
            ariaLabel={t('analysis.chartAria', { veg: selectedVegName })}
          />
          <p className="text-xs text-[#475467]">
            {t('analysis.peak')}: {monthName(language, peakMonth, 'long')} ·{' '}
            {t('analysis.trough')}: {monthName(language, troughMonth, 'long')}
          </p>
          {showTable ? (
            <div className="mt-3 overflow-x-auto">
              <table className="sticky-first-col w-full min-w-[360px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E4E7EC] bg-[#F0F9FF] text-xs text-[#475467]">
                    <th className="py-2 px-3 font-semibold">{t('analysis.tablePeriod')}</th>
                    <th className="py-2 px-3 font-semibold text-right">{t('analysis.tableIndex')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC] font-mono tabular-nums">
                  {seasonal.map((row) => (
                    <tr key={row.month} className={row.month === currentMonth ? 'bg-[#E0F2FE]' : undefined}>
                      <td className="py-1.5 px-3 font-sans font-medium text-[#101828]">
                        {monthName(language, row.month, 'long')}
                      </td>
                      <td className="py-1.5 px-3 text-right text-[#101828]">
                        <Ltr>{row.index.toFixed(2)}</Ltr>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] p-3.5 sm:p-5">
          <h3 className="font-serif text-xl font-bold text-[#0B2A4A]">{t('analysis.guidanceTitle')}</h3>
          <p className="mt-2 text-sm text-[#101828]">
            {t('analysis.guidanceBody', { veg: selectedVegName, sow: sowList, sell: sellList })}
          </p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-[4px] bg-[#F0F9FF] border border-[#E4E7EC] p-3">
              <span className="section-label block">{t('analysis.sowMonths')}</span>
              <p className="mt-1 text-sm font-semibold text-[#101828]">{sowList}</p>
            </div>
            <div className="rounded-[4px] bg-[#F0F9FF] border border-[#E4E7EC] p-3">
              <span className="section-label block">{t('analysis.sellMonths')}</span>
              <p className="mt-1 text-sm font-semibold text-[#101828]">{sellList}</p>
            </div>
          </div>
          <p className="mt-4 rounded-[4px] border-s-4 border-s-[#0B2A4A] bg-[#F0F9FF] px-3 py-2.5 text-sm font-semibold text-[#101828]">
            {fitText}
          </p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E4E7EC] rounded-[3px] p-3.5 sm:p-5">
          <h3 className="font-serif text-xl font-bold text-[#0B2A4A]">{t('analysis.recommendTitle')}</h3>
          <p className="text-xs text-[#475467] mt-0.5">{t('analysis.recommendSub')}</p>
          <ol className="mt-4 space-y-3">
            {recommendations.map((row, i) => (
              <li key={row.vegetable.id} className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-[#475467] w-6 shrink-0">
                  <Ltr>#{i + 1}</Ltr>
                </span>
                <VegetableIcon vegetable={row.vegetable} className="w-8 h-8 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <button
                      type="button"
                      onClick={() => setVegId(row.vegetable.id)}
                      className="text-sm font-semibold text-[#0B2A4A] underline-offset-2 hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B2A4A] rounded-[2px]"
                    >
                      {vegName(row.vegetable, language)}
                    </button>
                    <span className="font-mono text-xs tabular-nums text-[#475467]">
                      <Ltr>
                        {mandiName(row.bestMandi, language, t)} · {formatINR(row.bestModal)} · {formatChangePct(row.momentum)}
                      </Ltr>
                    </span>
                  </div>
                  <div
                    className="mt-1.5 h-2.5 rounded-[2px] bg-[#E4E7EC] overflow-hidden"
                    role="img"
                    aria-label={`${t('analysis.score')} ${row.score}`}
                  >
                    <div
                      className="h-full rounded-[2px] bg-[#0B2A4A]"
                      style={{ width: `${row.score}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-[#475467]">
                    {t(row.reasonKey)} · {t('analysis.score')}:{' '}
                    <Ltr>{row.score}/100</Ltr>
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-xs font-medium text-[#475467]">{t('analysis.disclaimer')}</p>
        </div>
      </div>
    </section>
  )
}
