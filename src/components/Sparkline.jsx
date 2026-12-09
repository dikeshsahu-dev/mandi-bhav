import { formatINR } from '../utils/format'
import Ltr from './Ltr'

export default function Sparkline({ data = [], isPositive = true, isNeutral = false, formatValue = formatINR }) {
  if (!Array.isArray(data) || data.length < 2) {
    return null
  }

  const width = 96
  const height = 28
  const padX = 4
  const padY = 4

  const numeric = data.map((v) => Number(v) || 0)
  const min = Math.min(...numeric)
  const max = Math.max(...numeric)
  const range = max - min || 1

  const points = numeric.map((val, idx) => {
    const x = padX + (idx / (numeric.length - 1)) * (width - padX * 2)
    const y = padY + (1 - (val - min) / range) * (height - padY * 2)
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), val }
  })

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ')
  const lastPoint = points[points.length - 1]
  const areaPath = `M ${points[0].x},${height - 1} L ${points
    .map((p) => `${p.x},${p.y}`)
    .join(' L ')} L ${lastPoint.x},${height - 1} Z`

  const strokeColor = isNeutral ? '#595959' : isPositive ? '#15803D' : '#B91C1C'

  return (
    <div className="flex flex-col items-end">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-24 h-7 overflow-visible"
        role="img"
        aria-label={`7-day trend from ${formatValue(min)} to ${formatValue(max)}`}
      >
        <path d={areaPath} fill={strokeColor} fillOpacity="0.08" />
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={polylinePoints}
        />
        <circle
          cx={lastPoint.x}
          cy={lastPoint.y}
          r="2.5"
          fill={strokeColor}
          stroke="#FFFFFF"
          strokeWidth="1.25"
        />
      </svg>
      <span className="font-mono text-[10px] text-[#595959] tabular-nums leading-none mt-1">
        <Ltr>7d: {formatValue(min)}–{formatValue(max)}</Ltr>
      </span>
    </div>
  )
}
