import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const dist = path.join(root, 'dist')
const html = await readFile(path.join(dist, 'index.html'), 'utf8')
const scriptMatch = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/)
const styleMatch = html.match(/<link\b[^>]*\bhref="([^"]+\.css)"[^>]*>/)
if (!scriptMatch || !styleMatch) throw new Error('Build output is missing its script or stylesheet.')

const assetPath = (url) => path.join(dist, url.replace(/^\.?\//, ''))
const javascript = await readFile(assetPath(scriptMatch[1]), 'utf8')
let css = await readFile(assetPath(styleMatch[1]), 'utf8')
const urls = [...css.matchAll(/url\(["']?([^"')]+)["']?\)/g)]
for (const match of urls) {
  const url = match[1]
  if (url.startsWith('data:')) continue
  const extension = path.extname(url).toLowerCase()
  const mime = { '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.png': 'image/png' }[extension]
  if (!mime) throw new Error('Unsupported embedded asset: ' + url)
  const bytes = await readFile(assetPath(url))
  css = css.replace(match[0], 'url(data:' + mime + ';base64,' + bytes.toString('base64') + ')')
}

const icon = (await readFile(path.join(root, 'public', 'logo.png'))).toString('base64')
const embeddedJavascript = javascript.replaceAll('"/logo.png"', JSON.stringify('data:image/png;base64,' + icon))
const safeScript = embeddedJavascript.replace(/<\/script/gi, '<\\/script')
const standalone = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="Brevqora market intelligence demo">
<link rel="icon" href="data:image/png;base64,${icon}">
<title>Brevqora — Market intelligence, in focus</title>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script type="module">${safeScript}</script>
</body>
</html>
`
await writeFile(path.join(root, 'standalone.html'), standalone)
await writeFile(path.join(dist, 'standalone.html'), standalone)
console.log('Created self-contained standalone.html in the project root and dist/.')
