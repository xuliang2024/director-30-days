import { build, context } from 'esbuild'
import { mkdir, readFile, writeFile, readdir, unlink } from 'node:fs/promises'

const serve = process.argv.includes('--serve')
const outdir = 'assets'
await mkdir(outdir, { recursive: true })
const options = {
  entryPoints: ['src/main.jsx'],
  outdir,
  bundle: true,
  format: 'esm',
  minify: !serve,
  target: 'es2022',
  entryNames: serve ? 'studio-dev' : 'studio-[hash]',
  external: ['*.webp'],
  metafile: true,
  logLevel: 'info',
  legalComments: 'inline',
}
const html = await readFile('src/shell.html', 'utf8')
const render = (js, css) => html.replace('APP_JS', js).replace('APP_CSS', css)
if (serve) {
  // Serve a temporary build from a separate entry to preserve the committed Pages build.
  const dev = await context(options)
  await dev.watch()
  await writeFile('dev.html', render('assets/studio-dev.js', 'assets/studio-dev.css'))
  const { port } = await dev.serve({ host: '127.0.0.1', port: 4173, servedir: '.' })
  console.info('http://127.0.0.1:' + port + '/dev.html')
} else {
  const { metafile } = await build(options)
  const outputs = Object.keys(metafile.outputs)
  const js = outputs.find((k) => k.endsWith('.js'))
  const css = outputs.find((k) => k.endsWith('.css'))
  await writeFile('index.html', render(js, css))
  const packages = ['react', 'react-dom', 'scheduler', 'lucide-react']
  const notices = await Promise.all(
    packages.map(async (name) => name + '\n\n' + (await readFile('node_modules/' + name + '/LICENSE', 'utf8'))),
  )
  await writeFile('THIRD_PARTY_NOTICES.txt', notices.join('\n\n'))
  for (const file of await readdir(outdir)) {
    if (/^studio-[A-Z0-9]{8}\.(js|css)$/.test(file) && !outputs.includes(outdir + '/' + file))
      await unlink(outdir + '/' + file)
  }
}
