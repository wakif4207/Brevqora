import { performance } from 'node:perf_hooks'

const base = new URL(process.env.BENCH_URL ?? 'http://127.0.0.1:4173/')
if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) throw new Error('Benchmark requires a loopback URL.')
const samples = []
let failures = 0
const start = performance.now()
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let i = 0; i < 20; i++) {
    const before = performance.now()
    try {
      const response = await fetch(base, { signal: AbortSignal.timeout(5000) })
      await response.arrayBuffer()
      if (!response.ok) failures++
    } catch { failures++ }
    samples.push(performance.now() - before)
  }
}))
samples.sort((a, b) => a - b)
const elapsed = performance.now() - start
console.log(JSON.stringify({ target: base.href, requests: samples.length, failures, concurrency: 8,
  requestsPerSecond: Math.round(samples.length * 1000 / elapsed), p50ms: Math.round(samples[79]), p95ms: Math.round(samples[151]) }, null, 2))
if (failures) process.exitCode = 1
