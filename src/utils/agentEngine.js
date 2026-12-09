/**
 * Agent Desk decision engine.
 *
 * Deterministic arithmetic only: for every mandi, gross value minus
 * freight, hamali, mandi shulk, commission and spoilage risk gives the
 * estimated net realization. The highest net realization wins, which is
 * deliberately not the same as the highest reported price. No price is
 * invented here; every input comes from a posted quote.
 */
import { DISPATCH_ORIGINS, MANDI_DETAILS, VEGETABLES } from '../data/seedData'
import { formatChangePct, formatINR, getChangePercent } from './format'
import { getQuoteAgeHours, getQuoteModal, getStaleLevel } from './priceTrust'
import { mandiName, originName, vegName } from './localizedNames'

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

export function analyzeMandiLot({ quotes = [], vegetableId, lotQuintals, originId, priceAdjustments = {}, routeOverrides = {}, now = Date.now(), vegetables = VEGETABLES, language = 'hi', t }) {
  const veg = vegetables.find((v) => v.id === vegetableId) || vegetables[0]
  const origin = DISPATCH_ORIGINS.find((o) => o.id === originId) || DISPATCH_ORIGINS[0]
  const qty = Math.max(1, Math.min(500, Number(lotQuintals) || 25))
  const label = (key, vars, fallback) => {
    const translated = typeof t === 'function' ? t(key, vars) : null
    if (translated && translated !== key) return translated
    return fallback.replace(/\{(\w+)\}/g, (match, name) =>
      vars?.[name] !== undefined ? String(vars[name]) : match,
    )
  }
  const vegLabel = vegName(veg, language)
  const originLabel = originName(origin, language, t)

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
      const estimateRoute = origin.routes[entry.mandi] || { distanceKm: 30, freightPerQuintal: 90 }
      const override = routeOverrides[entry.mandi]
      const overrideKm = Number(override?.distanceKm)
      const hasRealRoute = Number.isFinite(overrideKm) && overrideKm > 0
      const route = hasRealRoute
        ? {
            distanceKm: Math.round(overrideKm * 10) / 10,
            freightPerQuintal:
              Number(override.freightPerQuintal) > 0
                ? Math.round(Number(override.freightPerQuintal))
                : estimateRoute.freightPerQuintal,
          }
        : estimateRoute
      const distanceSource = hasRealRoute
        ? override.source === 'google'
          ? 'google'
          : 'osm'
        : 'estimate'
      const durationMin =
        hasRealRoute && Number(override.durationMin) > 0
          ? Math.round(Number(override.durationMin))
          : null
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
        distanceSource,
        durationMin,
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
  const minBhada = Math.min(...rows.map((r) => r.freightPerQuintal))
  const maxBhada = Math.max(...rows.map((r) => r.freightPerQuintal))

  const baseDate = new Date()
  const stepTime = (offsetMs) => formatTimeStamp(new Date(baseDate.getTime() + offsetMs))

  const steps = [
    {
      id: 'init',
      time: stepTime(0),
      type: 'info',
      tag: 'INIT',
      text: label('terminal.logInit', { veg: vegLabel, code: veg.code, qty, origin: originLabel }, 'हिसाब शुरू: {veg} ({code}) · {qty} क्विंटल · शुरुआत: {origin}'),
    },
    {
      id: 'step-quotes',
      time: stepTime(180),
      type: 'tool_call',
      tag: 'STEP',
      text: label('terminal.logQuotes', { veg: vegLabel, count: rows.length }, 'भाव देखे: {veg} · छत्तीसगढ़ की {count} मंडियाँ · ₹/क्विंटल'),
    },
    {
      id: 'res-quotes',
      time: stepTime(410),
      type: 'success',
      tag: 'OK',
      text: label('terminal.logQuotesFound', { count: rows.length, min: formatINR(minModal), max: formatINR(maxModal) }, '{count} मंडी भाव मिले — मोडल भाव {min} से {max} प्रति क्विंटल'),
    },
    {
      id: 'step-trend',
      time: stepTime(620),
      type: 'tool_call',
      tag: 'STEP',
      text: label('terminal.logTrend', {}, 'कल के मोडल भाव से बदलाव देखा'),
    },
    {
      id: 'res-trend',
      time: stepTime(860),
      type: 'success',
      tag: 'OK',
      text: label('terminal.logTrendResult', { mandi: mandiName(best.mandi, language, t), change: formatChangePct(best.changePct), agent: best.agentName, source: label(best.isDemo ? 'board.sourceDemo' : 'board.sourceAgent', {}, best.isDemo ? 'डेमो डेटा' : 'एजेंट द्वारा डाला गया') }, '{mandi} में कल से बदलाव {change}; भाव देने वाले {agent} ({source})'),
    },
    {
      id: 'step-costs',
      time: stepTime(1080),
      type: 'tool_call',
      tag: 'STEP',
      text: label('terminal.logCosts', { origin: originLabel, qty, hamali: HAMALI_PER_QUINTAL }, 'शुद्ध हिसाब: {origin} से {qty} क्विंटल · शुल्क 1.5% · कमीशन 2% · हमाली ₹{hamali}/क्विंटल'),
    },
    {
      id: 'res-logistics',
      time: stepTime(1310),
      type: 'success',
      tag: 'OK',
      text: label('terminal.logLogistics', { minFreight: formatINR(minBhada), maxFreight: formatINR(maxBhada), count: rows.length }, 'भाड़ा {minFreight}–{maxFreight} प्रति क्विंटल + हमाली, 1.5% शुल्क, 2% कमीशन और खराब होने का खर्च काटकर {count} मंडियों की तुलना की'),
    },
    {
      id: 'step-rank',
      time: stepTime(1510),
      type: 'tool_call',
      tag: 'STEP',
      text: label('terminal.logRank', {}, 'सबसे ज़्यादा शुद्ध कमाई वाली मंडी चुनी'),
    },
    {
      id: 'res-final',
      time: stepTime(1740),
      type: 'success',
      tag: 'DECISION',
      text: label('terminal.logDecision', { mandi: mandiName(best.mandi, language, t), market: ['hi','cg','mr'].includes(language) ? mandiName(best.mandi, language, t) : (MANDI_DETAILS[best.mandi]?.market || best.mandi), net: formatINR(best.netRealization), gain: formatINR(profitGain), baseline: mandiName(baseline.mandi, language, t) }, 'सुझाव: {mandi} ({market}) -> शुद्ध {net} (+{gain} बनाम {baseline})'),
    },
  ]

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
    ranAt: formatTimeStamp(baseDate),
  }
}
