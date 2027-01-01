import { writeFileSync } from 'node:fs'
// Project a flowing surface into a full-width, flat-color contour drawing.
const paths = []
for (let row = 0; row < 64; row++) {
  const v = row / 63
  const points = []
  for (let col = 0; col <= 150; col++) {
    const u = col / 150
    const x = -100 + u * 1800
    const ridge = Math.sin(u * 7.1 - 1.5 + v * 1.7) * 65
      + Math.sin(u * 13.5 + v * 2.5) * 23
    const y = 435 + v * 285 + ridge * (0.72 + v * .35)
      - 82 * Math.exp(-Math.pow((u - .67) * 5.5, 2)) * Math.sin(v * Math.PI)
    points.push((col ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1))
  }
  paths.push('<path d="' + points.join(' ') + '" opacity="' + (.2 + .5 * Math.sin(v * Math.PI)).toFixed(2) + '"/>')
}
const dots = Array.from({length: 44}, (_, i) => {
  const x = (i * 197 + 53) % 1600
  const y = 35 + (i * 83 % 490)
  return '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 4 === 0 ? 1.8 : 1) + '" />'
}).join('')
writeFileSync('public/market-field.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 740" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#527eb9" stroke-width="1">' + paths.join('') + '</g><g fill="#527eb9" opacity=".4">' + dots + '</g></svg>')