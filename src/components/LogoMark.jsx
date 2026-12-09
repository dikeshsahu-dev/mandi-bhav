// Signature logo mark: Devanagari "म" (mandi) over ascending chart bars,
// marigold field with ink glyph. One of only three marigold placements
// in the theme (logo, mic button, highest-bhav marker).
export default function LogoMark({ className = 'w-11 h-11' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Sabji ka Sensex">
      <rect x="0" y="0" width="48" height="48" rx="3" fill="#E8590C" />
      <text
        x="24"
        y="27"
        textAnchor="middle"
        fontFamily="'Noto Sans Devanagari', sans-serif"
        fontSize="24"
        fontWeight="700"
        fill="#101828"
      >
        म
      </text>
      <rect x="10" y="38" width="6" height="4" fill="#101828" />
      <rect x="21" y="35" width="6" height="7" fill="#101828" />
      <rect x="32" y="32" width="6" height="10" fill="#101828" />
    </svg>
  )
}
