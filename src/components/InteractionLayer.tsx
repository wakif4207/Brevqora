import { useEffect, useRef, useState } from 'react'
export function InteractionLayer() {
  const edge = useRef<HTMLDivElement>(null)
  const [burst, setBurst] = useState<{ x: number; y: number; id: number } | null>(null)
  useEffect(() => {
    let start = 0
    let direction = 0
    let feedbackTimer = 0
    let last: Element | null = null
    const begin = (e: TouchEvent) => {
      start = e.touches[0]?.clientY ?? 0
      direction = window.scrollY <= 0 ? 1 : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 ? -1 : 0
    }
    const move = (e: TouchEvent) => {
      if (!edge.current || !direction) return
      const distance = ((e.touches[0]?.clientY ?? start) - start) * direction
      edge.current.dataset.edge = direction > 0 ? 'top' : 'bottom'
      edge.current.style.setProperty('--pull', Math.min(36, Math.max(0, distance * .18)) + 'px')
    }
    const end = () => { direction = 0; edge.current?.style.setProperty('--pull', '0px') }
    const click = (e: MouseEvent) => {
      const target = e.target instanceof Element ? e.target.closest('button, a') : null
      if (!target) return
      last?.classList.remove('click-feedback')
      last = target
      target.classList.add('click-feedback')
      window.clearTimeout(feedbackTimer)
      feedbackTimer = window.setTimeout(() => target.classList.remove('click-feedback'), 240)
      const r = target.getBoundingClientRect()
      setBurst({ x: e.detail ? e.clientX : r.left + r.width / 2, y: e.detail ? e.clientY : r.top + r.height / 2, id: Date.now() })
    }
    window.addEventListener('touchstart', begin, { passive: true })
    window.addEventListener('touchmove', move, { passive: true })
    window.addEventListener('touchend', end); window.addEventListener('touchcancel', end)
    window.addEventListener('click', click)
    return () => {
      window.removeEventListener('touchstart', begin); window.removeEventListener('touchmove', move)
      window.removeEventListener('touchend', end); window.removeEventListener('touchcancel', end)
      window.removeEventListener('click', click); window.clearTimeout(feedbackTimer); last?.classList.remove('click-feedback')
    }
  }, [])
  useEffect(() => { if (!burst) return; const t = window.setTimeout(() => setBurst(null), 550); return () => window.clearTimeout(t) }, [burst])
  return <>
    <div className="elastic-edge" ref={edge} aria-hidden="true" />
    {burst && <div className="particle-burst" key={burst.id} style={{ left: burst.x, top: burst.y }} aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => <i key={i} style={{ '--angle': (i * 45) + 'deg' } as React.CSSProperties} />)}
    </div>}
  </>
}