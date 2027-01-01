import { useEffect, useRef } from 'react'
import { AreaSeries, createChart, type IChartApi, type ISeriesApi, type UTCTimestamp } from 'lightweight-charts'
import type { Market } from '../data/markets'

export function MarketChart({ market, range }: { market: Market; range: string }) {
  const container = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null)
  useEffect(() => {
    const element = container.current
    if (!element) return
    const chart = createChart(element, {
      width: element.clientWidth, height: element.clientHeight,
      layout: { background: { color: 'transparent' }, textColor: '#64748B', attributionLogo: true },
      grid: { vertLines: { visible: false }, horzLines: { color: 'rgba(100,116,139,0.15)' } },
      rightPriceScale: { visible: false }, timeScale: { visible: false, borderVisible: false },
      crosshair: { vertLine: { visible: true, labelVisible: false }, horzLine: { visible: false, labelVisible: false } },
      handleScroll: false, handleScale: false,
    })
    const series = chart.addSeries(AreaSeries, { lineWidth: 2, priceLineVisible: false, lastValueVisible: false })
    chartRef.current = chart
    seriesRef.current = series
    const observer = new ResizeObserver(() => chart.applyOptions({ width: element.clientWidth, height: element.clientHeight }))
    observer.observe(element)
    return () => { observer.disconnect(); chart.remove(); chartRef.current = null; seriesRef.current = null }
  }, [])
  useEffect(() => {
    const chart = chartRef.current
    const series = seriesRef.current
    if (!chart || !series) return
    const positive = market.change >= 0
    const fill = positive ? 'rgba(37,99,235,0.08)' : 'rgba(225,29,72,0.08)'
    series.applyOptions({ lineColor: positive ? '#2563EB' : '#E11D48', topColor: fill, bottomColor: fill })
    const rangeIndex = Math.max(0, ['1D', '1W', '1M', '1Y', 'ALL'].indexOf(range))
    const data = market.history?.length ? market.history.map(point => ({ time: point.time as UTCTimestamp, value: point.value })) :
      market.trend.map((point, index) => ({
        time: (1719000000 + index * 60) as UTCTimestamp,
        value: market.price * (1 + (point - market.trend[market.trend.length - 1] + Math.sin(index * (rangeIndex + 1)) * rangeIndex * 0.6) / 1000),
      }))
    series.setData(data)
    chart.timeScale().fitContent()
  }, [market, range])
  return <div className="chart-canvas" ref={container} role="img" aria-label={`${market.symbol} ${market.history?.length ? 'session' : 'illustrative'} price chart`} />
}
