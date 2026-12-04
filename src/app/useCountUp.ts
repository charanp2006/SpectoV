import { useEffect, useRef, useState } from 'react'

export function useCountUp(target: number, duration = 420): number {
  const [value, setValue] = useState(target)
  const previous = useRef(target)

  useEffect(() => {
    const start = previous.current
    previous.current = target

    if (start === target) {
      setValue(target)
      return
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target)
      return
    }

    let frame = 0
    const startedAt = performance.now()

    function tick(now: number) {
      const progress = Math.min(1, (now - startedAt) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(start + (target - start) * eased))

      if (progress < 1) {
        frame = window.requestAnimationFrame(tick)
      }
    }

    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [target, duration])

  return value
}
