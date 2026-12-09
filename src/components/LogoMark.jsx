// DigiMandi logo mark: the Devanagari "म" (mandi) headline over three
// rising price bars, with a leaf sprout growing from the tallest bar.
// Deep green field, cream bars, marigold only on the tallest bar and
// sprout (marigold discipline: logo, mic button, highest-bhav marker).
// Pure geometry (no font dependency) so it stays legible at 16px.
export default function LogoMark({
  className = 'w-11 h-11',
  animate = false,
  hoverReplay = false,
  title = 'DigiMandi',
}) {
  const classes = [
    'logo-mark',
    animate ? 'logo-animate' : '',
    hoverReplay ? 'logo-hover' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <svg viewBox="0 0 64 64" className={classes} role="img" aria-label={title}>
      <rect x="0" y="0" width="64" height="64" rx="12" fill="#0B3D2E" />
      {/* म headline (shirorekha), stopping short so the sprout can rise */}
      <rect x="10" y="12" width="34" height="5" rx="2.5" fill="#F7F8F7" />
      {/* Rising price bars, bottom-aligned */}
      <rect className="logo-bar logo-bar-1" x="14" y="38" width="9" height="16" rx="2" fill="#F7F8F7" />
      <rect className="logo-bar logo-bar-2" x="27.5" y="30" width="9" height="24" rx="2" fill="#F7F8F7" />
      <rect className="logo-bar logo-bar-3" x="41" y="22" width="9" height="32" rx="2" fill="#E8590C" />
      {/* Leaf sprout on the tallest bar */}
      <g className="logo-sprout">
        <path
          d="M45.5 22 C45.5 15 49.5 11 55.5 10 C55.5 17 51.5 21 45.5 22 Z"
          fill="#E8590C"
        />
        <path
          d="M45.5 22 C44.5 16 40.5 13 36.5 13 C36.5 19 40.5 22 45.5 22 Z"
          fill="#F7F8F7"
        />
      </g>
    </svg>
  )
}
