export function WatchSparkline({ values, positive }: { values: number[]; positive: boolean }) {
  if (values.length < 2 || !values.every(Number.isFinite)) return <span className="watch-spark-empty" aria-hidden="true" />
  const low = Math.min(...values), high = Math.max(...values)
  const span = Math.max(high - low, 0.000001)
  const path = values.map((value, i) => {
    const x = 2 + i / (values.length - 1) * 60
    const y = 23 - (value - low) / span * 20
    return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
  }).join(' ')
  return <svg className={'watch-spark ' + (positive ? 'gain' : 'loss')} viewBox="0 0 64 26" aria-hidden="true">
    <path d={path} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="miter" />
  </svg>
}