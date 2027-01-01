import { preview } from 'vite'

const server = await preview({ preview: { host: process.env.HOST ?? '127.0.0.1', port: Number(process.env.PORT ?? 4173), strictPort: true } })
server.printUrls()
let stopping = false
async function shutdown() {
  if (stopping) return
  stopping = true
  console.log('Closing preview server and draining requests.')
  const deadline = setTimeout(() => server.httpServer.closeAllConnections?.(), 20000)
  deadline.unref()
  try { await server.close() } catch (error) { console.error(error); process.exitCode = 1 }
  finally { clearTimeout(deadline) }
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
