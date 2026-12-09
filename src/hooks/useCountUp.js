import { useEffect, useRef, useState } from 'react'

export function useCountUp(target, duration = 650, active = true) {
  const [value, setValue] = useState(active ? 0 : target)
  const rafRef = useRef(null)

  useEffect(() => {
    if (!active) {
      setValue(0)
      return undefined
    }

    const numericTarget = Number(target) || 0
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setValue(numericTarget)
      return undefined
    }

    const startTime = performance.now()
    const startVal = 0

    const tick = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(startVal + (numericTarget - startVal) * eased))
      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(tick)
      }
    }

    rafRef.current = window.requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [target, duration, active])

  return value
}
