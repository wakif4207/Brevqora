import { readFile, writeFile } from 'node:fs/promises'
import { Resvg } from '@resvg/resvg-js'

const source = await readFile(new URL('../public/logo.svg', import.meta.url))
const image = new Resvg(source, { fitTo: { mode: 'width', value: 384 } }).render().asPng()
await writeFile(new URL('../public/logo.png', import.meta.url), image)
console.log('Prepared the lightweight Brevqora logo.')
