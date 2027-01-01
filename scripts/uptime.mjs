const target = new URL(process.env.UPTIME_URL ?? 'http://127.0.0.1:4173/')
let previous
async function check() {
  let healthy = false
  try { healthy = (await fetch(target, { signal: AbortSignal.timeout(5000) })).ok } catch { /* Report unavailable. */ }
  if (healthy !== previous) {
    console.log(JSON.stringify({ time: new Date().toISOString(), event: healthy ? 'up' : 'down', target: target.origin }))
    previous = healthy
  }
  return healthy
}
if (process.argv.includes('--once')) {
  if (!await check()) process.exitCode = 1
} else {
  await check()
  setInterval(() => void check(), 30000)
}
