import { useEffect, useMemo, useRef, useState } from 'react'
import { money } from '../data/markets'

type Point = { date: Date; price: number }
export function TouchPriceChart({ points, labels, symbol, trading = false }: { points: Point[]; labels: string[]; symbol: string; trading?: boolean }) {
  const container = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(320)
  const [selected, setSelected] = useState<number | null>(null)
  const [values, setValues] = useState(() => points.map(p => p.price))
  const displayed = useRef(values)
  useEffect(() => {
    const el = container.current
    if (!el) return
    const resize = () => { if (el.clientWidth > 0) setWidth(el.clientWidth) }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const target = points.map(p => p.price)
    const before = displayed.current
    if (!before.length || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      displayed.current = target; setValues(target); return
    }
    const from = target.map((_, i) => before[Math.round(i * (before.length - 1) / Math.max(1, target.length - 1))])
    let frame = 0
    let start = 0
    function tick(time: number) {
      if (!start) start = time
      const t = Math.min(1, (time - start) / 280)
      const ease = 1 - Math.pow(1 - t, 3)
      const next = target.map((p, i) => from[i] + (p - from[i]) * ease)
      displayed.current = next; setValues(next)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [points])
  const geometry = useMemo(() => {
    const height = trading && width > 520 ? 310 : 212, left = 8, right = Math.min(82, width * .25), top = 16, bottom = 28
    const plotWidth = Math.max(1, width - left - right)
    const plotHeight = height - top - bottom
    const all = [...values, ...points.map(p => p.price)]
    const low = Math.min(...all), high = Math.max(...all)
    const padding = Math.max((high - low) * .12, Math.abs(high) * .00005, .001)
    const min = low - padding, max = high + padding
    const x = (i: number) => left + (values.length <= 1 ? .5 : i / (values.length - 1)) * plotWidth
    const y = (v: number) => top + (max - v) / (max - min) * plotHeight
    const path = values.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(2) + ' ' + y(v).toFixed(2)).join(' ')
    return { height, left, top, plotWidth, plotHeight, min, max, x, y, path }
  }, [values, points, width, trading])
  const index = selected === null ? null : Math.max(0, Math.min(selected, points.length - 1))
  function inspect(clientX: number) {
    const rect = container.current?.getBoundingClientRect()
    if (!rect || points.length < 2) return
    const x = (clientX - rect.left) * width / Math.max(1, rect.width)
    setSelected(Math.round(Math.max(0, Math.min(1, (x - geometry.left) / geometry.plotWidth)) * (points.length - 1)))
  }
  const active = index ?? points.length - 1
  return <div className="touch-chart">
    <div className="touch-chart-plot" ref={container} tabIndex={0} role="slider" aria-label={symbol + ' chart price'}
      aria-valuemin={0} aria-valuemax={Math.max(0, points.length - 1)} aria-valuenow={Math.max(0, active)}
      aria-valuetext={points[active] ? money(points[active].price) + ' at ' + labels[active] : undefined}
      onPointerDown={e => { if (e.pointerType === 'touch') e.currentTarget.setPointerCapture(e.pointerId); inspect(e.clientX) }}
      onPointerMove={e => { if (e.pointerType === 'mouse' || e.buttons > 0) inspect(e.clientX) }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') setSelected(null) }}
      onBlur={() => setSelected(null)}
      onKeyDown={e => {
        if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return
        e.preventDefault()
        setSelected(e.key === 'Home' ? 0 : e.key === 'End' ? points.length - 1 : Math.max(0, Math.min(points.length - 1, active + (e.key === 'ArrowLeft' ? -1 : 1))))
      }}>
      <svg width="100%" height={geometry.height} viewBox={'0 0 ' + width + ' ' + geometry.height} aria-hidden="true">
        {[0, 1, 2, 3].map(n => {
          const value = geometry.max - (geometry.max - geometry.min) * n / 3
          const y = geometry.y(value)
          return <g key={n}><line x1={geometry.left} x2={geometry.left + geometry.plotWidth} y1={y} y2={y} className="touch-grid" />
            <text x={width - 3} y={y + 4} textAnchor="end" className="touch-axis">{value.toFixed(2)}</text></g>
        })}
        <path d={geometry.path} fill="none" stroke="var(--primary)" strokeWidth="2.25" strokeLinejoin={trading ? "miter" : "round"} strokeLinecap={trading ? "butt" : "round"} />
        {points.length > 0 && <circle cx={geometry.x(active)} cy={geometry.y(values[active] ?? points[active].price)} r="3.5" fill="var(--primary)" />}
        {index !== null && values[index] !== undefined && <g>
          <line x1={geometry.x(index)} x2={geometry.x(index)} y1={geometry.top} y2={geometry.top + geometry.plotHeight} className="touch-crosshair" />
          <circle cx={geometry.x(index)} cy={geometry.y(values[index])} r="5" fill="var(--primary)" stroke="var(--panel)" strokeWidth="2" />
        </g>}
        {[0, .5, 1].map((fraction, n) => {
          const i = Math.round(fraction * (labels.length - 1))
          return <text key={n} x={geometry.left + fraction * geometry.plotWidth} y={geometry.height - 5}
            textAnchor={n === 0 ? 'start' : n === 2 ? 'end' : 'middle'} className="touch-axis">{labels[i]}</text>
        })}
      </svg>
    </div>
    {index !== null && points[index] && <output className="touch-readout">{money(points[index].price)} · {labels[index]}</output>}
  </div>
}