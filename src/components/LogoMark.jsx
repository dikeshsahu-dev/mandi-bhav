import { useId } from 'react'

// DigiMandi logo mark (Option 3): the letter D formed by a mandi shop —
// a striped sky-and-cream awning with an orange edge over the D, and a
// vegetable crate (tomato + leafy greens) inside the D counter.
// Flat vector, Neela-Bharosa: navy #0B2A4A D, sky #0EA5E9 + cream awning
// stripes, orange #F97316 edge, no gradients,
// pure geometry so it stays readable at 16px and 128px.
export default function LogoMark({
  className = 'w-11 h-11',
  animate = false,
  hoverReplay = false,
  title = 'DigiMandi',
}) {
  const clipId = useId().replace(/[^a-zA-Z0-9]/g, '')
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
      <defs>
        <clipPath id={`awning-${clipId}`}>
          <path d="M9 21 L14.5 7 H49.5 L55 21 a5.75 5.75 0 0 1 -11.5 0 a5.75 5.75 0 0 1 -11.5 0 a5.75 5.75 0 0 1 -11.5 0 a5.75 5.75 0 0 1 -11.5 0 Z" />
        </clipPath>
      </defs>

      {/* Cream field */}
      <rect x="1" y="1" width="62" height="62" rx="12" fill="#FFF6E8" stroke="#0B2A4A" strokeWidth="2" />

      {/* Letter D: stem + bowl */}
      <path
        d="M19 17 V53 M19 17 H33 C45 17 51.5 24.5 51.5 35 C51.5 45.5 45 53 33 53 H19"
        fill="none"
        stroke="#0B2A4A"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Vegetables inside the D counter */}
      <g className="logo-veg">
        {/* Leafy greens */}
        <circle cx="41.5" cy="31.5" r="5.2" fill="#166534" />
        <circle cx="36.8" cy="28.6" r="4" fill="#15803D" />
        {/* Tomato */}
        <circle cx="30.5" cy="33" r="5" fill="#F97316" />
        <path d="M30.5 28.2 q1.6 -2.4 4 -2.2 q-0.8 2.2 -4 2.2 Z" fill="#166534" />
        <circle cx="28.8" cy="31.4" r="1.3" fill="#FFF6E8" />
      </g>

      {/* Vegetable crate */}
      <g className="logo-crate">
        <rect x="24.5" y="37.5" width="23" height="13" rx="2" fill="#FFF6E8" stroke="#0B2A4A" strokeWidth="2.6" />
        <path d="M24.5 44 H47.5 M32.2 37.5 V50.5 M39.8 37.5 V50.5" stroke="#0B2A4A" strokeWidth="2" />
      </g>

      {/* Striped shop awning with orange edge, over the D */}
      <g className="logo-awning">
        <g clipPath={`url(#awning-${clipId})`}>
          <rect x="9" y="6" width="11.5" height="22" fill="#0EA5E9" />
          <rect x="20.5" y="6" width="11.5" height="22" fill="#FFF6E8" />
          <rect x="32" y="6" width="11.5" height="22" fill="#0EA5E9" />
          <rect x="43.5" y="6" width="11.5" height="22" fill="#FFF6E8" />
        </g>
        <path
          d="M9 21 L14.5 7 H49.5 L55 21 a5.75 5.75 0 0 1 -11.5 0 a5.75 5.75 0 0 1 -11.5 0 a5.75 5.75 0 0 1 -11.5 0 a5.75 5.75 0 0 1 -11.5 0 Z"
          fill="none"
          stroke="#F97316"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}
