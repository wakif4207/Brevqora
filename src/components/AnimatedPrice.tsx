import { useEffect, useRef, useState } from 'react'
import { money } from '../data/markets'
export function AnimatedPrice({ value }: { value: number }) {
  const current = useRef(value)
  const [shown, setShown] = useState(value)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { current.current = value; setShown(value); return }
    const from = current.current
    if (from === value) return
    let frame = 0
    let start = 0
    function tick(time: number) {
      if (!start) start = time
      const t = Math.min(1, (time - start) / 320)
      const next = from + (value - from) * (1 - Math.pow(1 - t, 3))
      current.current = next; setShown(next)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return <span className="animated-price"><span aria-hidden="true">{money(shown)}</span><span className="sr-only">{money(value)}</span></span>
}