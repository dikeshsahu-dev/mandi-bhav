// Sample/demo seasonal patterns for Chhattisgarh conditions.
// index[12] is a relative monthly price index (Jan..Dec), roughly 0.8-1.3:
// above 1 means prices tend to run higher than the yearly average that month,
// below 1 means peak arrivals tend to soften prices. This is illustrative
// sample data for the demo, not a forecast and never a guarantee.
export const SEASONALITY = {
  tamatar: {
    index: [0.86, 0.88, 0.98, 1.08, 1.18, 1.24, 1.16, 1.08, 1.02, 0.98, 0.92, 0.84],
    sowMonths: [9, 10, 11, 0],
    sellMonths: [11, 0, 1, 2],
  },
  aaloo: {
    index: [0.9, 0.88, 0.92, 1.0, 1.06, 1.1, 1.12, 1.1, 1.06, 1.02, 0.98, 0.94],
    sowMonths: [9, 10],
    sellMonths: [0, 1, 2],
  },
  pyaaz: {
    index: [1.02, 1.0, 0.9, 0.84, 0.88, 0.96, 1.04, 1.1, 1.14, 1.16, 1.12, 1.06],
    sowMonths: [9, 10, 11],
    sellMonths: [2, 3, 4],
  },
  bhindi: {
    index: [1.18, 1.12, 1.02, 0.94, 0.88, 0.86, 0.9, 0.94, 0.98, 1.04, 1.1, 1.16],
    sowMonths: [1, 2, 5, 6],
    sellMonths: [3, 4, 5, 7, 8],
  },
  baingan: {
    index: [0.92, 0.9, 0.96, 1.04, 1.1, 1.14, 1.1, 1.04, 0.98, 0.94, 0.9, 0.9],
    sowMonths: [9, 10, 1, 2, 5],
    sellMonths: [11, 0, 1, 3, 4],
  },
  gobhi: {
    index: [0.84, 0.88, 0.98, 1.1, 1.2, 1.26, 1.22, 1.14, 1.04, 0.96, 0.88, 0.82],
    sowMonths: [7, 8, 9],
    sellMonths: [10, 11, 0, 1],
  },
  mirchi: {
    index: [0.94, 0.92, 0.98, 1.06, 1.14, 1.2, 1.16, 1.08, 1.0, 0.96, 0.94, 0.94],
    sowMonths: [0, 1, 5, 6],
    sellMonths: [2, 3, 4, 7, 8, 9],
  },
  palak: {
    index: [0.86, 0.88, 0.96, 1.06, 1.16, 1.22, 1.18, 1.1, 1.02, 0.96, 0.9, 0.84],
    sowMonths: [8, 9, 10, 11],
    sellMonths: [10, 11, 0, 1],
  },
  gajar: {
    index: [0.86, 0.9, 1.0, 1.1, 1.18, 1.24, 1.2, 1.12, 1.04, 0.96, 0.9, 0.84],
    sowMonths: [7, 8, 9, 10],
    sellMonths: [11, 0, 1, 2],
  },
  lauki: {
    index: [1.14, 1.08, 0.98, 0.9, 0.86, 0.88, 0.92, 0.9, 0.92, 0.98, 1.06, 1.12],
    sowMonths: [1, 2, 5, 6],
    sellMonths: [3, 4, 5, 7, 8, 9],
  },
}

const GENERIC_SEASONALITY = {
  index: [0.95, 0.94, 0.98, 1.04, 1.1, 1.12, 1.08, 1.04, 1.0, 0.97, 0.95, 0.95],
  sowMonths: [9, 10, 1, 2],
  sellMonths: [11, 0, 3, 4],
}

export function getSeasonality(vegetableId) {
  return SEASONALITY[vegetableId] || GENERIC_SEASONALITY
}

export function seasonalIndexForMonth(vegetableId, monthIndex) {
  const { index } = getSeasonality(vegetableId)
  const safeMonth = ((Number(monthIndex) % 12) + 12) % 12
  return index[safeMonth]
}

export function seasonalPeakTrough(vegetableId) {
  const { index } = getSeasonality(vegetableId)
  let peak = 0
  let trough = 0
  index.forEach((value, i) => {
    if (value > index[peak]) peak = i
    if (value < index[trough]) trough = i
  })
  return { peakMonth: peak, troughMonth: trough, peakValue: index[peak], troughValue: index[trough] }
}
