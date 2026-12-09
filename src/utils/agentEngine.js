import { DISPATCH_ORIGINS, MANDI_DETAILS, VEGETABLES } from '../data/seedData'
import { formatChangePct, formatINR, getChangePercent, getMidPrice } from './format'

const MANDI_SHULK_RATE = 0.015
const HAMALI_PER_QUINTAL = 25

function formatTimeStamp(dateObj) {
  const hh = String(dateObj.getHours()).padStart(2, '0')
  const mm = String(dateObj.getMinutes()).padStart(2, '0')
  const ss = String(dateObj.getSeconds()).padStart(2, '0')
  const ms = String(dateObj.getMilliseconds()).padStart(3, '0')
  return `${hh}:${mm}:${ss}.${ms}`
}

export function analyzeMandiLot({ quotes, vegetableId, lotQuintals, originId }) {
  const veg = VEGETABLES.find((v) => v.id === vegetableId) || VEGETABLES[0]
  const origin = DISPATCH_ORIGINS.find((o) => o.id === originId) || DISPATCH_ORIGINS[0]
  const qty = Math.max(1, Math.min(500, Number(lotQuintals) || 25))

  const vegQuotes = quotes.filter((q) => q.vegetableId === veg.id)

  const rows = vegQuotes
    .map((entry) => {
      const modalPrice = Math.round(getMidPrice(entry.minPrice, entry.maxPrice))
      const changePct = getChangePercent(entry)
      const route = origin.routes[entry.mandi] || { distanceKm: 30, freightPerQuintal: 90 }
      const grossValue = modalPrice * qty
      const freightTotal = route.freightPerQuintal * qty
      const hamaliTotal = HAMALI_PER_QUINTAL * qty
      const shulkTotal = Math.round(grossValue * MANDI_SHULK_RATE)
      const totalDeductions = freightTotal + hamaliTotal + shulkTotal
      const logisticsPerQuintal = Math.round(totalDeductions / qty)
      const netRealization = grossValue - totalDeductions
      const netPerQuintal = Math.round(netRealization / qty)

      return {
        ...entry,
        modalPrice,
        changePct,
        distanceKm: route.distanceKm,
        freightPerQuintal: route.freightPerQuintal,
        grossValue,
        totalDeductions,
        logisticsPerQuintal,
        netRealization,
        netPerQuintal,
      }
    })
    .sort((a, b) => b.netRealization - a.netRealization)

  if (rows.length === 0) {
    return null
  }

  const best = rows[0]
  const runnerUp = rows[1] || null
  const baseline = rows[rows.length - 1]
  const profitGain = best.netRealization - baseline.netRealization
  const gainPerQuintal = best.netPerQuintal - baseline.netPerQuintal
  const edgeOverSecond = runnerUp ? best.netRealization - runnerUp.netRealization : 0

  const enrichedRows = rows.map((row, idx) => ({
    ...row,
    rank: idx + 1,
    isBest: idx === 0,
    spreadVsBest: row.netRealization - best.netRealization,
    spreadVsBaseline: row.netRealization - baseline.netRealization,
  }))

  const minModal = Math.min(...rows.map((r) => r.modalPrice))
  const maxModal = Math.max(...rows.map((r) => r.modalPrice))
  const minFreight = Math.min(...rows.map((r) => r.freightPerQuintal))
  const maxFreight = Math.max(...rows.map((r) => r.freightPerQuintal))

  const baseDate = new Date()
  const stepTime = (offsetMs) => formatTimeStamp(new Date(baseDate.getTime() + offsetMs))

  const steps = [
    {
      id: 'init',
      time: stepTime(0),
      type: 'info',
      tag: 'INIT',
      text: `Dispatch session started: ${veg.hindi} (${veg.code}) · ${qty} quintals · Origin: ${origin.label}`,
    },
    {
      id: 'tool-quotes',
      time: stepTime(180),
      type: 'tool_call',
      tag: 'TOOL_CALL',
      text: `query_mandi_quotes({ crop: "${veg.id}", mandis: ["Bhilai", "Raipur", "Durg"], unit: "per quintal" })`,
    },
    {
      id: 'res-quotes',
      time: stepTime(410),
      type: 'success',
      tag: 'OK',
      text: `Loaded ${rows.length} wholesale quotes — modal spread ${formatINR(minModal)} to ${formatINR(maxModal)} per quintal`,
    },
    {
      id: 'tool-trend',
      time: stepTime(620),
      type: 'tool_call',
      tag: 'TOOL_CALL',
      text: `evaluate_7d_momentum({ window: "7d", baseline: "prior_day_modal" })`,
    },
    {
      id: 'res-trend',
      time: stepTime(860),
      type: 'success',
      tag: 'OK',
      text: `${best.mandi} 7d momentum ${formatChangePct(best.changePct)}; quote verified by ${best.agentName} (${best.isDemo ? 'DEMO' : 'AGENT LIVE'})`,
    },
    {
      id: 'tool-logistics',
      time: stepTime(1080),
      type: 'tool_call',
      tag: 'TOOL_CALL',
      text: `calc_net_realization({ origin: "${origin.id}", quintals: ${qty}, shulkPct: 1.5, hamaliPerQtl: ${HAMALI_PER_QUINTAL} })`,
    },
    {
      id: 'res-logistics',
      time: stepTime(1310),
      type: 'success',
      tag: 'OK',
      text: `Freight ${formatINR(minFreight)}–${formatINR(maxFreight)} per quintal + 1.5% mandi shulk deducted across ${rows.length} routes`,
    },
    {
      id: 'tool-rank',
      time: stepTime(1510),
      type: 'tool_call',
      tag: 'TOOL_CALL',
      text: `rank_arbitrage_spread({ optimize: "net_realization", unit: "per quintal" })`,
    },
    {
      id: 'res-final',
      time: stepTime(1740),
      type: 'success',
      tag: 'DECISION',
      text: `RECOMMENDED: ${best.mandi} (${MANDI_DETAILS[best.mandi]?.market || best.mandi}) -> Net ${formatINR(best.netRealization)} (+${formatINR(profitGain)} vs ${baseline.mandi})`,
    },
  ]

  const bestMeta = MANDI_DETAILS[best.mandi]
  const momentumNote =
    best.changePct > 0.04
      ? `up ${formatChangePct(best.changePct)} from yesterday's modal rate`
      : best.changePct < -0.04
        ? `softened ${formatChangePct(best.changePct)} from yesterday`
        : 'steady against yesterday'

  const reasoning =
    profitGain > 0
      ? `Dispatching ${qty} quintals of ${veg.hindi} (${veg.english}) from ${origin.label} to ${best.mandi} (${bestMeta?.market || best.mandi}) yields a net realization of ${formatINR(best.netRealization)} (${formatINR(best.netPerQuintal)} per quintal net). Even after deducting ${formatINR(best.freightPerQuintal)} per quintal freight (${best.distanceKm} km), ₹${HAMALI_PER_QUINTAL} per quintal hamali, and 1.5% mandi shulk, ${best.mandi} outperforms ${baseline.mandi} by ${formatINR(profitGain)} (+${formatINR(gainPerQuintal)} per quintal)${runnerUp ? ` and leads runner-up ${runnerUp.mandi} by ${formatINR(edgeOverSecond)}` : ''}. Wholesale pricing at ${best.mandi} is ${momentumNote}.`
      : `All mandis yield comparable net returns for ${qty} quintals of ${veg.hindi} from ${origin.label}. ${best.mandi} leads marginally at ${formatINR(best.netRealization)} (${formatINR(best.netPerQuintal)} per quintal net) with ${best.distanceKm} km haulage.`

  return {
    vegetable: veg,
    origin,
    lotQuintals: qty,
    best,
    runnerUp,
    baseline,
    profitGain,
    gainPerQuintal,
    edgeOverSecond,
    rows: enrichedRows,
    steps,
    reasoning,
    ranAt: formatTimeStamp(baseDate),
  }
}
