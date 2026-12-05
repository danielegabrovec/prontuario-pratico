// Banco di prova del lettore, finché la costruzione vera non c’è (e anche dopo, per lavorare
// solo sul lettore). Fa quello che farà strumenti/costruisci.mjs:
//   dati di prova → esempio.json → gzip + base64 → esbuild di lettore/app.js (IIFE) →
//   caratteri incorporati + stile.css → riempie lettore/modello.html.
// Scrive anteprima.html (≈160 voci) e anteprima-grande.html (≈8.000 voci, per i tempi).
//   node lettore/prova/anteprima.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { dati } from './esempio-sorgente.mjs'

const qui = dirname(fileURLToPath(import.meta.url))
const lettore = join(qui, '..')
const libro = join(lettore, '..')

// I pacchetti: dagli strumenti del libro se ci sono, altrimenti (in sola lettura) da React Pratico.
const radici = [join(libro, 'strumenti'), join(libro, '..', 'React Pratico', 'strumenti')]
function cerca(pacchetto) {
  for (const r of radici) {
    try { return { modulo: createRequire(join(r, 'package.json'))(pacchetto), radice: r } } catch { /* prossima */ }
  }
  throw new Error(`Non trovo ${pacchetto} né in strumenti/ né in React Pratico/strumenti/`)
}
const { modulo: esbuild } = cerca('esbuild')

function caratteri() {
  for (const r of radici) {
    const cartella = join(r, 'node_modules', '@fontsource-variable')
    try {
      const uno = (famiglia, file, stile = 'normal') => `@font-face{font-family:'${famiglia} Variable';font-style:${stile};font-weight:200 900;font-display:swap;src:url(data:font/woff2;base64,${readFileSync(join(cartella, file)).toString('base64')}) format('woff2')}`
      return uno('Literata', 'literata/files/literata-latin-wght-normal.woff2') + uno('Literata', 'literata/files/literata-latin-wght-italic.woff2', 'italic') +
        uno('Familjen Grotesk', 'familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2') + uno('JetBrains Mono', 'jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2')
    } catch { /* prossima */ }
  }
  return '' // senza caratteri incorporati si usano quelli di sistema
}

const kB = (n) => `${(n / 1024).toFixed(0)} kB`

// ---------- dati ----------
writeFileSync(join(qui, 'esempio.json'), `${JSON.stringify(dati, null, 1)}\n`)

// Un libro finto di ~8.000 voci: copie degli argomenti, con id nuovi.
function gonfia(d, volte) {
  const g = structuredClone(d)
  const nuoviArg = []
  const nuoveVoci = []
  for (let k = 1; k < volte; k++) {
    for (const a of d.argomenti) {
      const id = `${a.id}-${k}`
      nuoviArg.push({ ...a, id, titolo: `${a.titolo} (${k + 1})`, voci: a.voci.map((x) => `${x}-${k}`) })
      g.cataloghi.find((c) => c.id === a.cat).argomenti.push(id)
    }
    for (const v of d.voci) nuoveVoci.push({ ...v, id: `${v.id}-${k}`, arg: `${v.arg}-${k}`, v: undefined })
  }
  g.argomenti.push(...nuoviArg)
  g.voci.push(...nuoveVoci)
  for (const c of g.cataloghi) c.n = g.voci.filter((x) => x.cat === c.id).length
  g.conteggi = { ...g.conteggi, voci: g.voci.length, argomenti: g.argomenti.length, eseguiti: g.voci.filter((x) => x.st === 'E').length, compilati: g.voci.filter((x) => x.st === 'C').length }
  return g
}

// ---------- lettore ----------
const costruito = await esbuild.build({
  entryPoints: [join(lettore, 'app.js')], bundle: true, write: false, minify: true,
  format: 'iife', target: 'es2022', platform: 'browser', charset: 'utf8', legalComments: 'none', logLevel: 'silent',
})
const script = costruito.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
const stile = caratteri() + readFileSync(join(lettore, 'stile.css'), 'utf8')
const icona = `data:image/svg+xml;base64,${readFileSync(join(libro, 'assets', 'icona.svg')).toString('base64')}`
const modello = readFileSync(join(lettore, 'modello.html'), 'utf8')

function pagina(d, nome) {
  const json = JSON.stringify(d)
  const blob = gzipSync(Buffer.from(json), { level: 9 }).toString('base64')
  const valori = { TITOLO: d.titolo, ICONA: icona, STILE: stile, DATI: blob, SCRIPT: script }
  const html = modello.replace(/\{\{(\w+)\}\}/g, (tutto, k) => valori[k] ?? tutto)
  writeFileSync(join(qui, nome), html)
  console.log(`${nome}: ${d.voci.length} voci · JSON ${kB(json.length)} → blob ${kB(blob.length)} · script ${kB(script.length)} · pagina ${kB(html.length)}`)
}

pagina(dati, 'anteprima.html')
pagina(gonfia(dati, Math.ceil(8000 / dati.voci.length)), 'anteprima-grande.html')
