// Costruisce manuale.html: un solo file, che funziona senza internet (FORMATO-DATI §3).
//
//   node strumenti/costruisci.mjs [--lettore <cartella>] [--severo]
//
// Opzioni in più, per le prove e i test:
//   --contenuti <cartella>  --registro <cartella>  --esiti <cartella>
//   --uscita <file.html>    (predefinito: <libro>/manuale.html)
//   --licenze <file.md>     (predefinito: <libro>/LICENZE-TERZE-PARTI.md)
//
// Passi: legge e controlla i contenuti (stesse regole di controlla.mjs) → unisce gli esiti delle
// prove → trasforma il markdown in linea in HTML sicuro → blob JSON gzip+base64 → esbuild del
// lettore (IIFE) → caratteri incorporati + stile → riempie lettore/modello.html.
// Esce con 1 se ci sono errori.

import { pacchettoFrontend } from './frontend/progetto.mjs'
import { pacchettoBackend } from './backend/progetto.mjs'
import { pacchettoGui } from './gui/progetto.mjs'
import { pacchettoAvanzato } from './avanzati/progetto.mjs'
import { pacchettoDati } from './laboratorio-dati.mjs'
import { pacchettoWeb } from './laboratorio-web.mjs'
import { pacchettoNet } from './laboratorio-net.mjs'
import { pacchettoQt } from './banco-qt.mjs'
import { pacchettoRust } from './magazzino/progetto.mjs'
import { pacchettoPython } from './python-gui/progetti.mjs'
import { pacchettoServizi } from './python-gui/servizi.mjs'
import { interfacce } from './interfacce/laboratori.mjs'
import { laboratori } from './desktop/laboratori.mjs'
import { creaIndice } from '../lettore/ricerca.js'
import { build } from 'esbuild'
import { Marked } from 'marked'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'
import { argomentiCli, cartellaEsiti, controlla, leggiEsiti, stampaProblemi, statoProva } from './controlla.mjs'
import { CARATTERI, licenze, pacchettiUsati } from './licenze.mjs'
import { daProvare, leggiContenuti, libro } from './schede.mjs'

const qui = dirname(fileURLToPath(import.meta.url))
const moduli = join(qui, 'node_modules')

// ─────────────────────────────── markdown in linea, sicuro ───────────────────────────────
// Solo `codice`, **grassetto**, *corsivo* e collegamenti https. L’HTML dell’autore è escapato.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const marked = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    html({ text }) { return esc(text) },
    link({ href, tokens }) {
      const testo = this.parser.parseInline(tokens)
      return /^https:\/\/[^\s"<>]+$/i.test(href) ? `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${testo}</a>` : testo
    },
    image({ text }) { return esc(text) },
    del({ tokens }) { return this.parser.parseInline(tokens) },
    br() { return ' ' },
  },
})
export const inLinea = (s) => (s ? marked.parseInline(s).trim() : '')

// ─────────────────────────────── esiti → stato della voce ───────────────────────────────

const SIGLA = { eseguito: 'E', compilato: 'C', sintassi: 'S' }
const RANGO = { D: 0, S: 1, C: 2, E: 3 }

function unisciEsiti(dati, cartella, severo, problemi) {
  const esiti = {}
  for (const c of dati.cataloghi) {
    const { esiti: es, problema } = leggiEsiti(cartella, c.id)
    if (problema) problemi.push(problema)
    Object.assign(esiti, es)
  }
  const perVoce = new Map()
  const conteggio = { fallito: 0, scaduto: 0, mancante: 0 }
  for (const v of dati.voci) {
    const elementi = daProvare(v)
    const registrate = {}
    let st = elementi.length ? 'E' : 'D'
    for (const el of elementi) {
      const esito = esiti[el.chiave]
      const stato = statoProva(el, esito)
      if (stato in conteggio) {
        conteggio[stato]++
        if (severo) problemi.push({ livello: 'errore', file: el.file, riga: el.riga, id: el.chiave, catalogo: v.catalogo, messaggio: `Prova ${stato}${esito?.errore ? `: ${esito.errore}` : ''} (node strumenti/prova.mjs ${v.catalogo})` })
      }
      const sigla = SIGLA[stato] ?? 'D'
      if (RANGO[sigla] < RANGO[st]) st = sigla
      if (SIGLA[stato] && typeof esito.uscita === 'string') registrate[el.chiave] = esito.uscita
    }
    perVoce.set(v.id, { st, registrate })
  }
  return { perVoce, conteggio }
}

// ─────────────────────────────── blob ───────────────────────────────

const LV = { base: 1, medio: 2, avanzato: 3 }
const blocco = (b) => (b ? { l: b.lingua, t: b.testo } : undefined)
const oggi = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function creaBlob(dati, perVoce) {
  const voci = dati.voci.map((v) => {
    const { st, registrate } = perVoce.get(v.id) ?? { st: 'D', registrate: {} }
    const r = {
      id: v.id, cat: v.catalogo, arg: v.argomento,
      t: v.titolo, s: v.sintassi ?? undefined, c: inLinea(v.cosa), n: v.nota ? inLinea(v.nota) : undefined,
      k: blocco(v.codice), p: v.prepara.length ? v.prepara.map(blocco) : undefined,
      u: v.uscita ?? (v.tipo !== 'algoritmo' ? registrate[v.id] : undefined) ?? undefined,
      lv: LV[v.livello] ?? 1, co: v.concetto ?? undefined, q: v.cerca ?? '',
      v: v.vedi.length ? v.vedi : undefined, d: v.da ?? undefined, st,
    }
    if (v.tipo === 'ricetta') {
      r.tp = 'r'
      r.ps = v.passi.map((p) => ({ t: p.titolo, c: inLinea(p.cosa), k: blocco(p.codice) }))
      r.cm = blocco(v.completo)
    } else if (v.tipo === 'algoritmo') {
      r.tp = 'a'
      r.tm = v.tempo ?? undefined
      r.sp = v.spazio ?? undefined
      r.pa = v.passiAlgoritmo.map(inLinea)
      r.va = v.varianti.map((x) => ({ l: x.lingua, t: x.testo, u: v.uscita ?? registrate[`${v.id}@${x.lingua}`] ?? undefined }))
    }
    return r
  })

  const quante = new Map()
  for (const v of dati.voci) quante.set(v.catalogo, (quante.get(v.catalogo) ?? 0) + 1)
  const cataloghi = dati.cataloghi.filter((c) => quante.get(c.id)).map((c) => ({
    id: c.id, titolo: c.titolo, sigla: c.sigla, area: c.area, lingua: c.lingua, descrizione: c.descrizione ?? undefined,
    scheda: c.scheda, fonti: c.fonti.map((f) => ({ t: f.titolo, u: f.url })), argomenti: c.argomenti, n: quante.get(c.id),
    cg: (c.collegati ?? []).filter((id) => quante.get(id)).length ? c.collegati.filter((id) => quante.get(id)) : undefined,
  }))
  const inclusi = new Set(cataloghi.map((c) => c.id))
  const aree = dati.aree
    .map((a) => ({ id: a.id, n: a.n, titolo: a.titolo, colore: a.colore, descrizione: a.descrizione, cataloghi: a.cataloghi.map((c) => c.id).filter((id) => inclusi.has(id)) }))
    .filter((a) => a.cataloghi.length)
  const argomenti = dati.argomenti.filter((a) => inclusi.has(a.catalogo))
    .map((a) => ({ id: a.id, cat: a.catalogo, titolo: a.titolo, intro: a.intro ?? undefined, voci: a.voci }))

  // Solo i concetti registrati e usati da almeno una voce; i domini di quei concetti.
  const reg = dati.registro ?? {}
  const usati = new Set(dati.voci.map((v) => v.concetto).filter(Boolean))
  const concetti = {}, domini = {}
  for (const [k, val] of Object.entries(reg.concetti ?? {})) {
    if (!usati.has(k)) continue
    const d = k.split('.')[0]
    concetti[k] = { t: typeof val === 'string' ? val : (val?.t ?? val?.titolo ?? val?.etichetta ?? k), d }
    if (reg.domini?.[d]) domini[d] = typeof reg.domini[d] === 'string' ? reg.domini[d] : (reg.domini[d].t ?? reg.domini[d].titolo ?? d)
  }

  const blob = {
    v: 1, titolo: 'Prontuario Pratico', costruito: oggi(),
    conteggi: {
      voci: voci.length, cataloghi: cataloghi.length, argomenti: argomenti.length,
      eseguiti: voci.filter((v) => v.st === 'E').length, compilati: voci.filter((v) => v.st === 'C').length,
    },
    aree, cataloghi, argomenti, voci, concetti, domini,
    sinonimi: Array.isArray(reg.sinonimi) ? reg.sinonimi : [],
  }
  if (reg.linguaggi) blob.linguaggi = reg.linguaggi
  return blob
}

// ─────────────────────────────── modello ───────────────────────────────

// Rende sicuro il testo dentro <script> e <style>: niente chiusure premature, niente <!--.
const perScript = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '\\x3C!--')
const perStile = (s) => s.replace(/<\/(style)/gi, '<\\/$1')

export function riempiModello(modello, { titolo, icona, stile, dati, script }) {
  const problemi = []
  for (const n of ['STILE', 'DATI', 'SCRIPT']) if (!modello.includes(`{{${n}}}`)) problemi.push(`Nel modello manca il segnaposto {{${n}}}`)
  const html = modello.replace(/\{\{([A-Z]+)\}\}/g, (tutto, nome, pos) => {
    const prima = modello.slice(Math.max(0, pos - 400), pos)
    switch (nome) {
      case 'TITOLO': return esc(titolo)
      case 'ICONA': return icona
      case 'STILE': return /<style\b[^>]*>\s*$/i.test(prima) ? perStile(stile) : `<style>${perStile(stile)}</style>`
      case 'DATI': return /<script\b[^>]*\bid=["']?dati["']?[^>]*>\s*$/i.test(prima) ? dati : `<script id="dati" type="application/octet-stream">${dati}</script>`
      case 'SCRIPT': return /<script\b[^>]*>\s*$/i.test(prima) ? perScript(script) : `<script>${perScript(script)}</script>`
      default: problemi.push(`Segnaposto sconosciuto nel modello: ${tutto}`); return tutto
    }
  })
  return { html, problemi }
}

const carattere = (famiglia, file, stile = 'normal') =>
  `@font-face{font-family:'${famiglia} Variable';font-style:${stile};font-weight:200 900;font-display:swap;src:url(data:font/woff2;base64,${readFileSync(join(moduli, '@fontsource-variable', file)).toString('base64')}) format('woff2')}`

export const caratteri = () =>
  carattere('Literata', 'literata/files/literata-latin-wght-normal.woff2') +
  carattere('Literata', 'literata/files/literata-latin-wght-italic.woff2', 'italic') +
  carattere('Familjen Grotesk', 'familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2') +
  carattere('JetBrains Mono', 'jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2')

// ─────────────────────────────── costruzione ───────────────────────────────

export async function costruisci({
  lettore = join(libro, 'lettore'), contenuti, registro, esiti = cartellaEsiti,
  uscita = join(libro, 'manuale.html'), fileLicenze = join(libro, 'LICENZE-TERZE-PARTI.md'), severo = false, scrivi = true,
  bozza = false,
} = {}) {
  const tempi = {}
  let t = performance.now()
  const passo = (nome) => { const ora = performance.now(); tempi[nome] = Math.round(ora - t); t = ora }

  const dati = await leggiContenuti({ ...(contenuti && { radice: contenuti }), ...(registro && { registro }) })
  passo('lettura')
  const problemi = controlla(dati)
  // --bozza: durante la scrittura i lotti in corso lasciano errori temporanei (rimandi a voci
  // non ancora scritte, esempi lunghi). Si costruisce lo stesso per guardare il libro:
  // gli errori diventano avvisi e i rimandi rotti spariscono. Mai per la consegna.
  if (bozza) {
    for (const p of problemi) if (p.livello === 'errore') { p.livello = 'avviso'; p.messaggio = `[bozza] ${p.messaggio}` }
    const esistenti = new Set(dati.voci.map((v) => v.id))
    for (const v of dati.voci) if (v.vedi?.length) v.vedi = v.vedi.filter((id) => esistenti.has(id))
  }
  const { perVoce, conteggio } = unisciEsiti(dati, esiti, severo, problemi)
  passo('controllo')
  const esito = { problemi, tempi, conteggio, dati }
  if (problemi.some((p) => p.livello === 'errore')) return esito

  // Dati.
  const blob = creaBlob(dati, perVoce)
  // Sposta il conteggio delle parole uniche dalla CPU del lettore alla build.
  blob.frequenze = [...creaIndice(blob).tutto().vocabolario]
  const json = JSON.stringify(blob)
  const compresso = gzipSync(Buffer.from(json, 'utf8'), { level: 9 })
  const base64 = compresso.toString('base64')
  Object.assign(esito, { blob, json: json.length, gzip: compresso.length })
  passo('dati')

  // Lettore.
  const errore = (messaggio) => { problemi.push({ livello: 'errore', file: null, riga: 0, id: null, catalogo: null, messaggio }); return esito }
  const ingresso = join(lettore, 'app.js')
  if (!existsSync(ingresso)) return errore(`Manca ${ingresso}: il lettore non è pronto (usa --lettore <cartella>)`)
  if (!existsSync(join(lettore, 'modello.html'))) return errore(`Manca ${join(lettore, 'modello.html')}`)
  let costruito
  try {
    costruito = await build({
      entryPoints: [ingresso], bundle: true, write: false, metafile: true, minify: true,
      format: 'iife', target: 'es2022', platform: 'browser', charset: 'utf8', legalComments: 'none',
      absWorkingDir: qui, nodePaths: [moduli], outdir: join(qui, '.esbuild'), logLevel: 'silent',
      define: { 'process.env.NODE_ENV': '"production"' },
      loader: { '.svg': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' },
    })
  } catch (e) {
    return errore(`esbuild non riesce a costruire il lettore:\n${(e.errors ?? []).map((x) => `  ${x.location?.file ?? ''}:${x.location?.line ?? ''} ${x.text}`).join('\n') || e.message}`)
  }
  const script = costruito.outputFiles.filter((f) => f.path.endsWith('.js')).map((f) => f.text).join('\n')
  const cssLettore = costruito.outputFiles.filter((f) => f.path.endsWith('.css')).map((f) => f.text).join('\n')
  if (/\bfetch\s*\(|\bimport\s*\(\s*["'`]https?:/.test(script))
    problemi.push({ livello: 'avviso', file: 'lettore/app.js', riga: 0, id: null, catalogo: null, messaggio: 'Il lettore sembra usare fetch() o import() remoti: il manuale deve funzionare senza rete' })
  passo('script')

  const fileStile = join(lettore, 'stile.css')
  const stile = caratteri() + (existsSync(fileStile) ? readFileSync(fileStile, 'utf8') : '') + cssLettore
  const fileIcona = join(libro, 'assets', 'icona.svg')
  const icona = existsSync(fileIcona) ? `data:image/svg+xml;base64,${readFileSync(fileIcona).toString('base64')}` : 'data:,'
  const modello = readFileSync(join(lettore, 'modello.html'), 'utf8')
  const r = riempiModello(modello, { titolo: blob.titolo, icona, stile, dati: base64, script })
  for (const m of r.problemi) errore(m)
  if (r.problemi.length) return esito
  esito.html = r.html

  // Licenze dei componenti di altri autori finiti nel manuale.
  let testoLicenze
  try {
    testoLicenze = licenze(moduli, [...pacchettiUsati([costruito]), ...CARATTERI])
  } catch (e) {
    return errore(`Licenze: ${e.message}`)
  }
  esito.licenze = testoLicenze
  if (scrivi) {
    mkdirSync(dirname(uscita), { recursive: true })
    if (!contenuti && !registro && !bozza && resolve(uscita)===join(libro,'manuale.html')) {
      await laboratori(dati)
      await interfacce(dati)
      await pacchettoPython(dati)
      await pacchettoServizi(dati)
      await pacchettoRust(dati)
      await pacchettoQt(dati)
      await pacchettoNet(dati)
      await pacchettoWeb(dati)
      await pacchettoDati(dati)
      await pacchettoAvanzato(dati)
      await pacchettoGui(dati)
      await pacchettoBackend(dati)
      await pacchettoFrontend(dati)
    }
    writeFileSync(uscita, r.html)
    writeFileSync(fileLicenze, testoLicenze)
  }
  passo('scrittura')
  esito.uscita = uscita
  return esito
}

// ─────────────────────────────── riga di comando ───────────────────────────────

const kB = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)} MB` : `${(n / 1e3).toFixed(1)} kB`)

async function principale() {
  const opz = argomentiCli(process.argv.slice(2), ['lettore', 'contenuti', 'registro', 'esiti', 'uscita', 'licenze'])
  const inizio = performance.now()
  const r = await costruisci({
    ...(opz.lettore && { lettore: resolve(opz.lettore) }),
    ...(opz.contenuti && { contenuti: resolve(opz.contenuti) }),
    ...(opz.registro && { registro: resolve(opz.registro) }),
    ...(opz.esiti && { esiti: resolve(opz.esiti) }),
    ...(opz.uscita && { uscita: resolve(opz.uscita) }),
    ...(opz.licenze && { fileLicenze: resolve(opz.licenze) }),
    severo: !!opz.severo,
    bozza: !!opz.bozza,
  })
  const errori = r.problemi.filter((p) => p.livello === 'errore')
  const avvisi = r.problemi.length - errori.length
  if (errori.length) {
    console.log(stampaProblemi(errori))
    console.log(`\nCostruzione fermata: ${errori.length} errori, ${avvisi} avvisi. Il manuale non è stato scritto.`)
    process.exitCode = 1
    return
  }
  const { conteggi } = r.blob
  const c = r.conteggio
  console.log(`${r.uscita}: ${kB(Buffer.byteLength(r.html))} (dati: JSON ${kB(r.json)} → gzip ${kB(r.gzip)})`)
  console.log(`${conteggi.voci} voci, ${conteggi.cataloghi} cataloghi, ${conteggi.argomenti} argomenti · ${conteggi.eseguiti} eseguite, ${conteggi.compilati} compilate`)
  if (c.fallito + c.scaduto + c.mancante) console.log(`Prove da rifare (mostrate come «Da documentazione»): ${c.fallito} fallite, ${c.scaduto} scadute, ${c.mancante} mancanti`)
  if (avvisi) console.log(`${avvisi} avvisi: vedi node strumenti/controlla.mjs`)
  console.log(`Tempi: ${Object.entries(r.tempi).map(([k, v]) => `${k} ${v} ms`).join(', ')}; totale ${Math.round(performance.now() - inizio)} ms`)
  process.exitCode = 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await principale()
