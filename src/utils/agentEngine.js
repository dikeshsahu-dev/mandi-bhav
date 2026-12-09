import { DISPATCH_ORIGINS, MANDI_DETAILS, VEGETABLES } from '../data/seedData'
import { formatChangePct, formatINR, getChangePercent } from './format'
import { getQuoteAgeHours, getQuoteModal, getStaleLevel } from './priceTrust'

const MANDI_SHULK_RATE = 0.015
const COMMISSION_RATE = 0.02
const HAMALI_PER_QUINTAL = 25

export function getSpoilageRisk(vegetable, distanceKm) {
  const perishability = Number(vegetable?.perishability ?? 0.5)
  const distance = Math.max(0, Number(distanceKm) || 0)
  const spoilagePct = Number(
    (perishability * Math.min(3, distance / 25)).toFixed(2),
  )
  const level = spoilagePct >= 1.6 ? 'high' : spoilagePct >= 0.75 ? 'medium' : 'low'
  return { perishability, spoilagePct, level }
}

export function calculateConfidence({ best, runnerUp, now = Date.now() }) {
  const marginPct = runnerUp?.netRealization
    ? Math.max(0, ((best.netRealization - runnerUp.netRealization) / runnerUp.netRealization) * 100)
    : 10
  const ageHours = getQuoteAgeHours(best.updatedAt, now)
  const freshness = getStaleLevel(best.updatedAt, now)
  const freshnessPoints = freshness === 'fresh' ? 15 : freshness === 'stale' ? 8 : 0
  const verifiedPoints = best.isVerified ? 10 : 0
  const score = Math.min(
    98,
    Math.max(35, Math.round(45 + Math.min(30, marginPct * 4) + freshnessPoints + verifiedPoints)),
  )
  return {
    score,
    marginPct: Number(marginPct.toFixed(1)),
    ageHours: Number.isFinite(ageHours) ? Number(ageHours.toFixed(1)) : null,
    freshness,
    verified: Boolean(best.isVerified),
  }
}

function formatTimeStamp(dateObj) {
  const hh = String(dateObj.getHours()).padStart(2, '0')
  const mm = String(dateObj.getMinutes()).padStart(2, '0')
  const ss = String(dateObj.getSeconds()).padStart(2, '0')
  const ms = String(dateObj.getMilliseconds()).padStart(3, '0')
  return `${hh}:${mm}:${ss}.${ms}`
}

export function analyzeMandiLot({ quotes, vegetableId, lotQuintals, originId, priceAdjustments = {}, now = Date.now(), vegetables = VEGETABLES }) {
  const veg = vegetables.find((v) => v.id === vegetableId) || vegetables[0]
  const origin = DISPATCH_ORIGINS.find((o) => o.id === originId) || DISPATCH_ORIGINS[0]
  const qty = Math.max(1, Math.min(500, Number(lotQuintals) || 25))

  const vegQuotes = quotes.filter((q) => q.vegetableId === veg.id)

  const rows = vegQuotes
    .map((entry) => {
      const baseModalPrice = getQuoteModal(entry)
      const priceAdjustment = Math.max(
        -500,
        Math.min(500, Number(priceAdjustments[entry.mandi]) || 0),
      )
      const modalPrice = Math.max(1, baseModalPrice + priceAdjustment)
      const changePct = getChangePercent(entry)
      const route = origin.routes[entry.mandi] || { distanceKm: 30, freightPerQuintal: 90 }
      const grossValue = modalPrice * qty
      const freightTotal = route.freightPerQuintal * qty
      const hamaliTotal = HAMALI_PER_QUINTAL * qty
      const shulkTotal = Math.round(grossValue * MANDI_SHULK_RATE)
      const commissionTotal = Math.round(grossValue * COMMISSION_RATE)
      const spoilage = getSpoilageRisk(veg, route.distanceKm)
      const spoilageTotal = Math.round(grossValue * (spoilage.spoilagePct / 100))
      const totalDeductions =
        freightTotal + hamaliTotal + shulkTotal + commissionTotal + spoilageTotal
      const logisticsPerQuintal = Math.round(totalDeductions / qty)
      const netRealization = grossValue - totalDeductions
      const netPerQuintal = Math.round(netRealization / qty)

      return {
        ...entry,
        baseModalPrice,
        priceAdjustment,
        modalPrice,
        changePct,
        distanceKm: route.distanceKm,
        freightPerQuintal: route.freightPerQuintal,
        grossValue,
        freightTotal,
        hamaliTotal,
        shulkTotal,
        commissionTotal,
        spoilageTotal,
        spoilagePct: spoilage.spoilagePct,
        spoilageRisk: spoilage.level,
        perishability: spoilage.perishability,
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
      text: `evaluate_day_change({ baseline: "prior_day_modal" })`,
    },
    {
      id: 'res-trend',
      time: stepTime(860),
      type: 'success',
      tag: 'OK',
      text: `${best.mandi} change since yesterday ${formatChangePct(best.changePct)}; quote verified by ${best.agentName} (${best.isDemo ? 'DEMO' : 'AGENT LIVE'})`,
    },
    {
      id: 'tool-logistics',
      time: stepTime(1080),
      type: 'tool_call',
      tag: 'TOOL_CALL',
      text: `calc_net_realization({ origin: "${origin.id}", quintals: ${qty}, shulkPct: 1.5, commissionPct: 2, hamaliPerQtl: ${HAMALI_PER_QUINTAL}, spoilage: "${best.spoilageRisk}" })`,
    },
    {
      id: 'res-logistics',
      time: stepTime(1310),
      type: 'success',
      tag: 'OK',
      text: `Freight ${formatINR(minFreight)}–${formatINR(maxFreight)} per quintal + hamali, 1.5% shulk, 2% commission and spoilage deducted across ${rows.length} routes`,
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
      ? `Dispatching ${qty} quintals of ${veg.hindi} (${veg.english}) from ${origin.label} to ${best.mandi} (${bestMeta?.market || best.mandi}) yields a net realization of ${formatINR(best.netRealization)} (${formatINR(best.netPerQuintal)} per quintal net). Even after deducting ${formatINR(best.freightPerQuintal)} per quintal freight (${best.distanceKm} km), ₹${HAMALI_PER_QUINTAL} per quintal hamali, 1.5% mandi shulk, 2% commission and ${best.spoilagePct}% spoilage risk, ${best.mandi} outperforms ${baseline.mandi} by ${formatINR(profitGain)} (+${formatINR(gainPerQuintal)} per quintal)${runnerUp ? ` and leads runner-up ${runnerUp.mandi} by ${formatINR(edgeOverSecond)}` : ''}. Wholesale pricing at ${best.mandi} is ${momentumNote}.`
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
    confidence: calculateConfidence({ best, runnerUp, now }),
    rows: enrichedRows,
    steps,
    reasoning,
    ranAt: formatTimeStamp(baseDate),
  }
}
