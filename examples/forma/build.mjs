import { build } from 'esbuild'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL('./base.jsx', import.meta.url))],
  bundle: true, minify: true, write: false, jsx: 'automatic', outfile: 'forma.js',
  define: { 'process.env.NODE_ENV': '"production"' },
})
const js = outputFiles.find(file => file.path.endsWith('.js')).text
const css = outputFiles.find(file => file.path.endsWith('.css')).text
const file = join(await mkdtemp(join(tmpdir(), 'forma-')), 'Forma.html')
await writeFile(file, `<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Forma / Selected editions</title>
<style>${css}</style>
<div id="root"></div>
<script>${js.replaceAll('</script', '<\\/script')}</script></html>`)
console.log(file)
