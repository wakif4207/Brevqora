export type PricePoint = { time: number; value: number }
export type Market = {
  symbol: string
  name: string
  price: number
  change: number
  color: string
  initials: string
  trend: number[]
  history?: PricePoint[]
  previousClose?: number
  kind?: 'Stock' | 'ETF'
}

const instruments = [
  ['AAPL', 'Apple Inc.', 189.84, 1.42, '#64748B', 'Stock'],
  ['NVDA', 'NVIDIA Corp.', 128.76, 3.28, '#3F7D24', 'Stock'],
  ['MSFT', 'Microsoft Corp.', 415.26, 0.86, '#2563EB', 'Stock'],
  ['TSLA', 'Tesla Inc.', 177.46, -1.15, '#BE123C', 'Stock'],
  ['AMZN', 'Amazon.com Inc.', 185.57, 1.91, '#B45309', 'Stock'],
  ['GOOGL', 'Alphabet Inc.', 176.33, 0.74, '#2563EB', 'Stock'],
  ['META', 'Meta Platforms', 490.21, 2.04, '#2563EB', 'Stock'],
  ['AMD', 'Advanced Micro Devices', 162.10, -0.62, '#BE123C', 'Stock'],
  ['SPY', 'SPDR S&P 500 ETF', 545.12, 0.57, '#475569', 'ETF'],
  ['QQQ', 'Invesco QQQ Trust', 481.55, 0.82, '#475569', 'ETF'],
] as const

export const markets: Market[] = instruments.map(([symbol, name, price, change, color, kind], i) => ({
  symbol, name, price, change, color, kind, initials: symbol[0],
  trend: Array.from({ length: 37 }, (_, n) => (change > 0 ? n : 36 - n) * (0.65 + i / 30) + Math.sin(n * 1.7 + i) * 2 + Math.sin(n * .7) * 2),
}))
export const indices = [
  { symbol: 'S&P 500', value: '5,521.52', change: '+0.57%' },
  { symbol: 'NASDAQ', value: '17,544.00', change: '+0.82%' },
  { symbol: 'DOW JONES', value: '39,150.33', change: '+0.18%' },
]
export const formatChange = (change: number) => `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`
export const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
