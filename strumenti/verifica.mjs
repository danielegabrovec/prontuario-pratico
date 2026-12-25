// Collaudo finale del manuale VERO (non dell’anteprima): apre manuale.html come chi legge,
// da file://, e controlla avvio e tempi, ogni area, catalogo e argomento, 30 voci a caso, la
// ricerca, le raccolte, Confronta, ricette e algoritmi, tastiera e tavolozza, tema e densità,
// tre larghezze di finestra, la stampa e l’accessibilità di base. Da lanciare prima di ogni consegna.
//
//   node strumenti/verifica.mjs [--costruisci | --bozza] [--server] [--schermate] [--seme N] [--solo a,b]
//
//   --costruisci  ricostruisce manuale.html prima di provarlo (si ferma se i contenuti hanno errori)
//   --bozza       ricostruisce in bozza (gli errori di contenuto diventano avvisi): mai per la consegna
//   --server      ripete l’avvio e un giro breve da http://127.0.0.1:8765/Prontuario%20Pratico/manuale.html
//                 (il server della collana; se è spento il giro si salta e lo si dice)
//   --schermate   salva le schermate in verifiche/schermate/
//   --seme N      rifà le stesse voci «a caso» di un giro precedente (il seme si stampa all’inizio)
//   --solo        solo alcuni gruppi: avvio, strutture, voci, ricerca, confronta, ricette, tastiera,
//                 tema, stampa, accessibilita, raccolte, finestre, server
// Stampa «N/M controlli superati» ed esce con 1 se qualcuno fallisce.
import { chromium } from 'playwright'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { preparaDati } from '../lettore/dati.js'
import { coloraHtml } from '../lettore/colora.js'

const qui = dirname(fileURLToPath(import.meta.url))
const libro = join(qui, '..')
const MANUALE = join(libro, 'manuale.html')
const URL_FILE = pathToFileURL(MANUALE).href
const URL_SERVER = 'http://127.0.0.1:8765/Prontuario%20Pratico/manuale.html'
const SCHERMATE = join(libro, 'verifiche', 'schermate')
const PREFISSO = 'prontuario-pratico:v1:'

// ─────────────────────────────── opzioni ───────────────────────────────
const argv = process.argv.slice(2)
const opz = { costruisci: argv.includes('--costruisci'), bozza: argv.includes('--bozza'), server: argv.includes('--server'), schermate: argv.includes('--schermate') }
const valore = (nome) => { const i = argv.indexOf(nome); return i >= 0 ? argv[i + 1] : undefined }
const seme = Number(valore('--seme') ?? Math.floor(Math.random() * 1e9))
const solo = valore('--solo')?.split(',').map((x) => x.trim()).filter(Boolean)
const fai = (gruppo) => !solo || solo.includes(gruppo)

// ─────────────────────────────── esiti ───────────────────────────────
const esiti = []
let gruppo = ''
function ok(cond, nome, dettaglio = '') {
  esiti.push({ gruppo, nome, ok: !!cond, dettaglio })
  console.log(`  ${cond ? '✔' : '✖'} ${nome}${dettaglio ? ` — ${dettaglio}` : ''}`)
  return !!cond
}
const errori = [] // console (errori e avvisi) ed eccezioni, di tutte le pagine
const rete = [] // richieste che non sono file:, data:, blob:, about:
const tempiMisurati = {}

async function blocco(nome, titolo, f) {
  if (!fai(nome)) return
  gruppo = nome
  console.log(`\n· ${titolo}`)
  const prima = errori.length
  try {
    await f()
  } catch (err) {
    ok(false, `${titolo}: il collaudo si è interrotto`, String(err?.message ?? err).split('\n')[0])
  }
  const nuovi = errori.slice(prima)
  ok(!nuovi.length, `${titolo}: nessun errore in console`, nuovi.slice(0, 5).join(' | '))
}

// ─────────────────────────────── manuale e dati ───────────────────────────────
const kB = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)} MB` : `${(n / 1e3).toFixed(1)} kB`)
const ms = (n) => `${Math.round(n)} ms`
const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)] }

if (opz.costruisci || opz.bozza || !existsSync(MANUALE)) {
  const { costruisci } = await import('./costruisci.mjs')
  console.log(`Costruisco manuale.html${opz.bozza ? ' in bozza' : ''}…`)
  const r = await costruisci({ bozza: opz.bozza })
  const gravi = r.problemi.filter((p) => p.livello === 'errore')
  if (gravi.length) {
    console.log(gravi.slice(0, 20).map((p) => `  ${p.file ?? ''}:${p.riga ?? ''} ${p.id ?? ''} ${p.messaggio}`).join('\n'))
    console.log(`\nCostruzione fermata: ${gravi.length} errori. Con --bozza si costruisce lo stesso per provare il lettore.`)
    process.exit(1)
  }
}

const html = readFileSync(MANUALE, 'utf8')
const dimensione = Buffer.byteLength(html)
const blob = (() => {
  const m = html.match(/<script id="dati" type="application\/octet-stream">([^<]*)<\/script>/)
  if (!m) throw new Error('Nel manuale non trovo <script id="dati">')
  return JSON.parse(gunzipSync(Buffer.from(m[1].trim(), 'base64')).toString('utf8'))
})()
const D = preparaDati(structuredClone(blob))
const perId = new Map(blob.voci.map((v) => [v.id, v]))

// Generatore pseudo-casuale con seme: lo stesso seme dà le stesse voci.
function casuale(s) {
  let a = s >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rnd = casuale(seme)
const pesca = (lista, n) => { const l = [...lista], fuori = []; while (l.length && fuori.length < n) fuori.push(l.splice(Math.floor(rnd() * l.length), 1)[0]); return fuori }
const esiste = (id) => perId.has(id)
const primaCheEsiste = (ids, ripiego) => ids.find(esiste) ?? ripiego

// Voci di esempio scelte dai dati veri (con ripieghi, se un id cambia nome).
const ricette = blob.voci.filter((v) => v.tp === 'r')
const algoritmi = blob.voci.filter((v) => v.tp === 'a' && v.va?.length > 1)
const RICETTA = primaCheEsiste(['ricette.dati-indexeddb-rubrica'], [...ricette].sort((a, b) => (b.ps?.length ?? 0) - (a.ps?.length ?? 0))[0]?.id)
const ALGORITMO = primaCheEsiste(['algoritmi.ricerca-binaria'], algoritmi[0]?.id)
const conCodice = blob.voci.filter((v) => v.k && !v.tp)
const VOCE_ESEMPIO = primaCheEsiste(['py.togli-doppioni', 'py.file-righe'], conCodice[0]?.id)
const ARG_ESEMPIO = perId.get(VOCE_ESEMPIO)?.arg ?? blob.argomenti[0].id
const CAT_ESEMPIO = perId.get(VOCE_ESEMPIO)?.cat ?? blob.cataloghi[0].id
const CAMPIONE = [...pesca(blob.voci.filter((v) => !v.tp), 24), ...pesca(ricette, 3), ...pesca(algoritmi, 3)]

// ─────────────────────────────── browser ───────────────────────────────
const browser = await chromium.launch(process.env.PP_BROWSER ? {channel:process.env.PP_BROWSER} : {})
async function nuovoContesto(opzioni = {}, permessi = []) {
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, colorScheme: 'light', reducedMotion: 'reduce', ...opzioni })
  await c.route(/^(https?|wss?):/, (route) => (permessi.includes(route.request().url()) ? route.continue() : route.abort()))
  return c
}
function osserva(p, nome, permessi = []) {
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errori.push(`[${nome}] ${m.type()}: ${m.text()}`) })
  p.on('pageerror', (e) => errori.push(`[${nome}] eccezione: ${e.message}`))
  p.on('dialog', (d) => d.accept())
  p.on('request', (r) => { const u = r.url(); if (!/^(file|data|blob|about):/.test(u) && !permessi.includes(u)) rete.push(`[${nome}] ${u}`) })
  return p
}
async function apri(c, nome, url = URL_FILE, permessi = []) {
  const p = osserva(await c.newPage(), nome, permessi)
  await p.goto(url)
  await p.waitForFunction(() => window.__prontuario?.tempi?.indice, null, { timeout: 30000 })
  return p
}
// Cambia l’hash e aspetta che il lettore abbia ridisegnato (il suo ascoltatore viene prima del nostro).
async function vai(p, hash, attendi) {
  await p.evaluate((h) => new Promise((r) => {
    if (location.hash === h) { r(); return }
    addEventListener('hashchange', () => setTimeout(r, 0), { once: true })
    location.hash = h
  }), hash)
  if (attendi) await p.waitForSelector(attendi, { timeout: 8000 })
}
async function foto(p, nome, intera = false) {
  if (!opz.schermate) return
  // Via l’avviso rimasto da un’azione precedente; per la pagina intera si scorre fino in fondo,
  // così il codice (colorato quando arriva sullo schermo) è colorato anche nella foto.
  await p.evaluate(async (intera) => {
    document.querySelector('#avviso')?.classList.remove('visto')
    if (!intera) return
    const y = scrollY
    for (let h = 0; h < document.documentElement.scrollHeight; h += innerHeight) { scrollTo(0, h); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))) }
    scrollTo(0, y)
  }, intera)
  await p.waitForTimeout(150)
  await p.screenshot({ path: join(SCHERMATE, `${nome}.png`), fullPage: intera })
}
const memoria = (p, k) => p.evaluate(([pre, k]) => JSON.parse(localStorage.getItem(pre + k) ?? 'null'), [PREFISSO, k])
const raccolteSalvate = async (p) => (await memoria(p, 'raccolte'))?.raccolte ?? []
const vociDi = async (p, id) => (await raccolteSalvate(p)).find((r) => r.id === id)?.voci ?? []

// Quanto sporge la pagina oltre la finestra: lo scorrimento del documento e il bordo destro di ogni
// blocco che non sta dentro un riquadro che scorre da solo (il codice, le pillole dei domini).
const sbordo = (p) => p.evaluate(() => {
  const larga = document.documentElement.clientWidth
  let peggio = document.documentElement.scrollWidth - larga
  let chi = peggio > 0 ? 'documento' : ''
  for (const el of document.querySelectorAll('#principale *, #barra *')) {
    if (el.closest('pre, .chips, .domini, .scegli-lingue') && !el.matches('pre')) continue
    if (el.closest('details:not([open])') && !el.closest('summary')) continue
    const r = el.getBoundingClientRect()
    if (r.width && Math.round(r.right - larga) > peggio) { peggio = Math.round(r.right - larga); chi = `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}` }
  }
  return { peggio, chi }
})

if (opz.schermate) { rmSync(SCHERMATE, { recursive: true, force: true }); mkdirSync(SCHERMATE, { recursive: true }) }
console.log(`Collaudo di ${MANUALE}`)
console.log(`${kB(dimensione)} · ${blob.voci.length} voci, ${blob.cataloghi.length} cataloghi, ${blob.argomenti.length} argomenti, ${blob.aree.length} aree · costruito il ${blob.costruito} · seme ${seme}`)

// ─────────────────────────────── 0. il file ───────────────────────────────
await blocco('avvio', 'Il file', async () => {
  const fileIn = (cartella, filtro) => readdirSync(cartella, { recursive: true, withFileTypes: true })
    .filter((x) => x.isFile() && filtro(join(x.parentPath ?? x.path, x.name))).map((x) => join(x.parentPath ?? x.path, x.name))
  const sorgenti = [
    ...fileIn(join(libro, 'lettore'), (f) => !/[\\/](prova|test)[\\/]/.test(f)),
    ...fileIn(join(libro, 'contenuti'), (f) => f.endsWith('.md')),
    ...fileIn(join(libro, 'registro'), (f) => f.endsWith('.mjs')),
  ]
  const tManuale = statSync(MANUALE).mtimeMs
  const piuNuovi = sorgenti.filter((f) => statSync(f).mtimeMs > tManuale + 1000)
  ok(!piuNuovi.length, 'manuale.html è più recente del lettore, dei contenuti e del registro', piuNuovi.length ? `${piuNuovi.length} file cambiati dopo, per esempio ${piuNuovi[0].slice(libro.length + 1)}: ricostruisci con --costruisci` : '')
  ok(!/<(?:script|link|img|iframe)\b[^>]*\b(?:src|href)=["']?(?:https?:)?\/\//i.test(html.replace(/<script id="dati"[\s\S]*?<\/script>/, '')), 'nessun file esterno richiamato dal manuale (script, stili, immagini)')
  const k = blob.conteggi
  ok(k.voci === blob.voci.length && k.cataloghi === blob.cataloghi.length && k.argomenti === blob.argomenti.length, 'i conteggi del blob corrispondono ai dati', `${k.voci} voci, ${k.cataloghi} cataloghi, ${k.argomenti} argomenti`)
  const negliArgomenti = new Set(blob.argomenti.flatMap((a) => a.voci))
  const orfane = blob.voci.filter((v) => !negliArgomenti.has(v.id)).map((v) => v.id)
  const fantasma = [...negliArgomenti].filter((id) => !perId.has(id))
  ok(!orfane.length, 'ogni voce sta in un argomento (si raggiunge dalle tabelle)', orfane.slice(0, 5).join(', '))
  ok(!fantasma.length, 'ogni voce citata da un argomento esiste', fantasma.slice(0, 5).join(', '))
})

// ─────────────────────────────── 1. avvio ───────────────────────────────
async function misuraAvvio(url, { cpu = 1, permessi = [], nome = 'avvio' } = {}) {
  const c = await nuovoContesto({}, permessi)
  const p = osserva(await c.newPage(), nome, permessi)
  if (cpu > 1) { const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu }) }
  await p.goto(url)
  await p.waitForFunction(() => window.__prontuario?.tempi?.indice, null, { timeout: 60000 })
  const t = await p.evaluate(() => ({
    ...window.__prontuario.tempi,
    fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0,
    home: !!document.querySelector('.home .carta-area'),
    sotto: document.querySelector('.home .sotto')?.textContent ?? '',
    aree: document.querySelectorAll('.home .carta-area').length,
  }))
  await c.close()
  return t
}
function giudicaAvvio(giri, etichetta, sogliaDisegno, sogliaIndice) {
  const m = (k) => mediana(giri.map((g) => g[k]))
  const t = { dati: m('dati'), primoDisegno: m('primoDisegno'), dipinto: m('dipinto'), indice: m('indice'), fcp: m('fcp') }
  ok(t.primoDisegno < sogliaDisegno, `${etichetta}: primo disegno < ${sogliaDisegno} ms`, `${ms(t.primoDisegno)} (dati aperti a ${ms(t.dati)}, dipinto a ${ms(t.dipinto)}; mediana di ${giri.length})`)
  ok(t.indice < sogliaIndice, `${etichetta}: indice di ricerca pronto < ${sogliaIndice} ms`, ms(t.indice))
  return t
}

await blocco('avvio', 'Avvio', async () => {
  const prima = rete.length
  const giri = []
  for (let i = 0; i < 3; i++) giri.push(await misuraAvvio(`${URL_FILE}?giro=${i}`))
  tempiMisurati.normale = giudicaAvvio(giri, 'CPU normale', 600, 1500)
  ok(giri.every((g) => g.home && g.aree === blob.aree.length), `la home mostra le ${blob.aree.length} aree`)
  const n = blob.voci.length.toLocaleString('it-IT')
  ok(giri[0].sotto.includes(n), `la home dichiara ${n} voci`, giri[0].sotto.slice(0, 80))
  const lenti = []
  for (let i = 0; i < 3; i++) lenti.push(await misuraAvvio(`${URL_FILE}?lento=${i}`, { cpu: 4, nome: 'avvio×4' }))
  tempiMisurati.cpu4 = giudicaAvvio(lenti, 'CPU rallentata 4×', 3000, 3000)
  ok(rete.length === prima, 'zero richieste di rete all’avvio', rete.slice(prima, prima + 5).join(', '))
})

// La pagina principale del collaudo, a 1.440 px, tema chiaro. Gli appunti hanno i permessi del
// contesto ma sono finti, dentro la pagina: Chromium su Windows userebbe quelli veri del computer
// (cancellando ciò che Daniele ha copiato) e li riscriverebbe con a capo \r\n.
const ctx = await nuovoContesto()
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'])
await ctx.addInitScript(() => {
  let appunti = ''
  const finti = { writeText: async (t) => { appunti = String(t) }, readText: async () => appunti }
  Object.defineProperty(navigator, 'clipboard', { value: finti, configurable: true })
})
const P = await apri(ctx, '1440')

// ─────────────────────────────── 2. aree, cataloghi, argomenti ───────────────────────────────
await blocco('strutture', 'Ogni area, catalogo e argomento', async () => {
  const lista = [
    ...blob.aree.map((a) => ({ h: `#area/${a.id}`, tipo: 'area', id: a.id })),
    ...blob.cataloghi.map((c) => ({ h: `#c/${c.id}`, tipo: 'cat', id: c.id })),
    ...blob.argomenti.map((a) => ({ h: `#a/${a.id}`, tipo: 'arg', id: a.id })),
  ]
  const { fuori, durata } = await P.evaluate(async (lista) => {
    const fuori = []
    const t0 = performance.now()
    const vai = (h) => new Promise((r) => { addEventListener('hashchange', () => r(), { once: true }); location.hash = h })
    for (const x of lista) {
      await vai(x.h)
      const pr = document.querySelector('#principale')
      const r = { ...x, vuota: !!pr.querySelector('.vista-vuota'), h1: pr.querySelector('h1')?.textContent.trim() ?? '' }
      if (x.tipo === 'area') r.n = pr.querySelectorAll('.vista-area .carta-cat').length
      else if (x.tipo === 'cat') { r.n = pr.querySelectorAll('.argomenti-cat > .lista-argomenti > li').length; r.voci = pr.querySelector('.numeri b')?.textContent ?? '' }
      else {
        r.n = pr.querySelectorAll('.vista-argomento tr.riga').length
        r.conteggio = pr.querySelector('.quante-viste')?.textContent ?? ''
        pr.querySelector('[data-fa="apri-tutte"]')?.click()
        r.aperte = pr.querySelectorAll('tr.dettaglio:not([hidden]) .dentro-voce').length
      }
      fuori.push(r)
    }
    return { fuori, durata: performance.now() - t0 }
  }, lista)
  const sbagli = { area: [], cat: [], arg: [], aperte: [], titoli: [] }
  const areaDi = new Map(blob.aree.map((a) => [a.id, a]))
  const catDi = new Map(blob.cataloghi.map((c) => [c.id, c]))
  const argDi = new Map(blob.argomenti.map((a) => [a.id, a]))
  for (const r of fuori) {
    if (r.tipo === 'area') {
      const a = areaDi.get(r.id)
      if (r.vuota || r.n !== a.cataloghi.length) sbagli.area.push(`${r.id}: ${r.n}/${a.cataloghi.length}`)
      if (r.h1 !== a.titolo) sbagli.titoli.push(`${r.h}: «${r.h1}»`)
    } else if (r.tipo === 'cat') {
      const c = catDi.get(r.id)
      if (r.vuota || r.n !== c.argomenti.length || r.voci.replace(/\D/g, '') !== String(c.n)) sbagli.cat.push(`${r.id}: ${r.n}/${c.argomenti.length} argomenti, ${r.voci}/${c.n} voci`)
      if (r.h1 !== c.titolo) sbagli.titoli.push(`${r.h}: «${r.h1}»`)
    } else {
      const a = argDi.get(r.id)
      if (r.vuota || r.n !== a.voci.length) sbagli.arg.push(`${r.id}: ${r.n}/${a.voci.length} righe`)
      if (r.aperte !== r.n) sbagli.aperte.push(`${r.id}: ${r.aperte}/${r.n}`)
      if (r.h1 !== a.titolo) sbagli.titoli.push(`${r.h}: «${r.h1}»`)
    }
  }
  const quanti = (t) => fuori.filter((r) => r.tipo === t).length
  ok(!sbagli.area.length, `${quanti('area')} aree: si aprono e mostrano i cataloghi giusti`, sbagli.area.slice(0, 5).join('; '))
  ok(!sbagli.cat.length, `${quanti('cat')} cataloghi: si aprono con gli argomenti e il numero di voci giusti`, sbagli.cat.slice(0, 5).join('; '))
  ok(!sbagli.arg.length, `${quanti('arg')} argomenti: ogni tabella ha tante righe quante voci nel blob`, sbagli.arg.slice(0, 5).join('; '))
  ok(!sbagli.aperte.length, `«Apri tutte» apre il dettaglio di tutte le ${blob.voci.length} voci`, sbagli.aperte.slice(0, 5).join('; '))
  ok(!sbagli.titoli.length, 'ogni pagina ha il titolo giusto', sbagli.titoli.slice(0, 5).join('; '))
  console.log(`    (${fuori.length} pagine in ${(durata / 1000).toFixed(1)} s)`)
  await vai(P, `#a/${ARG_ESEMPIO}`, '.vista-argomento table.voci')
  await foto(P, '03-argomento')
  await vai(P, `#c/${CAT_ESEMPIO}`, '.vista-catalogo')
  await foto(P, '02-catalogo')
})

// ─────────────────────────────── 3. voci a caso ───────────────────────────────
await blocco('voci', `${CAMPIONE.length} voci a caso (seme ${seme})`, async () => {
  const sbagli = { apre: [], colore: [], copia: [] }
  let conCodiceProvate = 0
  for (const v of CAMPIONE) {
    await vai(P, `#v/${v.id}`, '.vista-voce')
    // Una scheda può contenere vista, comandi di avvio e logica. Colore e copia
    // vanno verificati sullo stesso blocco visibile, usando il testo del sorgente.
    const testiBlob = [v.k?.t, v.cm?.t, ...(v.va ?? []).map((x) => x.t)].filter(Boolean)
    const r = await P.evaluate(testi => {
      const art = document.querySelector('.vista-voce')
      const fig = [...art.querySelectorAll('figure.codice')].find(f =>
        f.getClientRects().length && testi.includes(f.querySelector('pre code')?.textContent))
      if (fig) {
        fig.dataset.verificaCopia = ''
        fig.scrollIntoView({ block: 'center' })
      }
      return { id: art.dataset.id, h1: art.querySelector('h1')?.textContent ?? '', fig: !!fig }
    },testiBlob)
    if (r.id !== v.id || r.h1 !== v.t) { sbagli.apre.push(`${v.id}: «${r.h1}»`); continue }
    if (!r.fig) { if (v.k || v.cm || v.va?.length) sbagli.apre.push(`${v.id}: manca il codice`); continue }
    conCodiceProvate++
    await P.waitForFunction(() => {
      const f = document.querySelector('.vista-voce figure[data-verifica-copia]')
      return f?.querySelector('pre code')?.dataset.colorato != null
    }, null, { timeout: 3000 }).catch(() => {})
    const c = await P.evaluate(() => {
      const f = document.querySelector('.vista-voce figure[data-verifica-copia]')
      const code = f.querySelector('pre code')
      return { colorato: code.dataset.colorato != null, span: code.querySelectorAll('span[class^="k-"]').length, testo: code.textContent, l: code.dataset.l }
    })
    const attesi = (coloraHtml(c.testo, c.l).match(/<span class="k-/g) ?? []).length
    if (!c.colorato || c.span !== attesi) sbagli.colore.push(`${v.id} (${c.l}): ${c.span}/${attesi} parti colorate`)
    if (!testiBlob.includes(c.testo)) sbagli.copia.push(`${v.id}: il codice mostrato non è quello del blob`)
    await P.evaluate(() => navigator.clipboard.writeText('—'))
    await P.locator('.vista-voce figure[data-verifica-copia] [data-fa="copia"]:visible').click()
    await P.waitForFunction(() => document.querySelector('#avviso')?.textContent.includes('copiato'), null, { timeout: 2000 }).catch(() => {})
    const appunti = await P.evaluate(() => navigator.clipboard.readText())
    if (appunti !== c.testo) sbagli.copia.push(`${v.id}: negli appunti ${appunti.length} caratteri invece di ${c.testo.length}`)
  }
  ok(!sbagli.apre.length, `#v/<id> apre la voce giusta (${CAMPIONE.length} su ${CAMPIONE.length})`, sbagli.apre.slice(0, 5).join('; '))
  ok(!sbagli.colore.length, `il codice è colorato come previsto (${conCodiceProvate} esempi)`, sbagli.colore.slice(0, 5).join('; '))
  ok(!sbagli.copia.length && conCodiceProvate > 0, `«Copia» mette negli appunti esattamente il codice (${conCodiceProvate} esempi)`, sbagli.copia.slice(0, 5).join('; '))
  await vai(P, `#v/${VOCE_ESEMPIO}`, '.vista-voce')
  await foto(P, '04-voce')
})

// ─────────────────────────────── 4. ricerca ───────────────────────────────
const DOMANDE = [
  ['togliere doppioni python', ['py.togli-doppioni']],
  ['useEffect pulizia', ['react.effetto-pulizia']],
  ['join sinistro', ['sql.join-sinistro', 'sql.join-sinistro-conta', 'sql.join-sinistro-coalesce']],
  ['creare database javascript', ['ricette.dati-indexeddb-rubrica', 'ricette.dati-node-sqlite-rubrica']],
  ['leggere file riga per riga', { co: 'file.leggi-righe' }],
  ['git annullare ultimo commit', ['git.ricetta-annulla-commit', 'git.reset-soft', 'git.reset-mixed']],
  ['ordinare una lista python', ['py.ordina-sul-posto', 'py.ordina-copia']],
  ['numero casuale javascript', ['js.math-random', 'js.casuale-intervallo']],
  ['convertire testo in numero java', ['java.testo-in-numero']],
  ['creare un ramo git', ['git.switch-c', 'git.branch-crea']],
  ['ricerca binaria', ['algoritmi.ricerca-binaria', 'algoritmi.ricerca-binaria-ricorsiva', 'algoritmi.ricerca-bisect-py']],
  ['f-string', ['py.str-fstring']],
  ['querySelector', ['dom.query-selector']],
  ['leggere un file json node', ['node.file-json-leggi', 'node.json-leggi-scrivi']],
  ['centrare con flexbox', ['css.centra-flex']],
]
const trovata = (ids, atteso) => ids.some((id) => (Array.isArray(atteso) ? atteso.includes(id) : perId.get(id)?.co === atteso.co))

// La classifica della ricerca (sullo schermo i risultati sono raggruppati per catalogo, quindi
// l’ordine delle righe non è la classifica): la espone il lettore per il collaudo.
const classifica = (p) => p.evaluate(() => window.__prontuario.classifica?.() ?? [...document.querySelectorAll('.vista-cerca tr.riga')].map((r) => r.dataset.id))
async function cercaDallaBarra(p, testo) {
  await p.fill('#q', testo)
  await p.waitForFunction((t) => document.querySelector('.vista-cerca .conteggio')?.textContent.includes(`«${t}»`), testo, { timeout: 5000 })
  await p.waitForTimeout(50)
  return classifica(p)
}

await blocco('ricerca', 'Ricerca', async () => {
  // La prima domanda come la farebbe chi legge: dalla home, tasto «/», poi si scrive.
  await vai(P, '#/', '.home')
  await P.keyboard.press('/')
  ok(await P.evaluate(() => document.activeElement?.id === 'q-grande'), '«/» sulla home mette il cursore nella ricerca grande')
  const [prima, attesoPrima] = DOMANDE[0]
  await P.keyboard.type(prima, { delay: 5 })
  await P.waitForFunction((t) => document.querySelector('.vista-cerca .conteggio')?.textContent.includes(`«${t}»`), prima, { timeout: 5000 })
  await P.waitForTimeout(200)
  ok(await P.evaluate(() => document.activeElement?.id === 'q'), 'scrivendo nella home si passa alla barra senza perdere il cursore')
  const risposte = [[prima, attesoPrima, await classifica(P)]]
  await foto(P, '05-risultati')
  for (const [domanda, atteso] of DOMANDE.slice(1)) risposte.push([domanda, atteso, await cercaDallaBarra(P, domanda)])
  const mancate = []
  for (const [domanda, atteso, ids] of risposte) {
    const primi = ids.slice(0, 5)
    if (!trovata(primi, atteso)) mancate.push(`«${domanda}» → ${primi.join(', ') || 'niente'}`)
  }
  ok(!mancate.length, `${DOMANDE.length - mancate.length}/${DOMANDE.length} domande note trovano la voce attesa nei primi 5`, mancate.join(' · '))
  ok(await P.$('mark'), 'le parole cercate sono evidenziate nei risultati')

  // Refuso → «Forse cercavi»
  await P.fill('#q', 'qureySelector')
  const forse = await P.waitForSelector('.forse a', { timeout: 5000 }).then((a) => a.textContent()).catch(() => '')
  ok(/queryselector/i.test(forse), '«qureySelector» → «Forse cercavi queryselector?»', forse)
  if (forse) {
    await P.click('.forse a')
    await P.waitForFunction(() => document.querySelector('.vista-cerca tr.riga'), null, { timeout: 5000 })
    const ids = (await classifica(P)).slice(0, 5)
    ok(ids.includes('dom.query-selector'), 'il suggerimento porta a dom.query-selector nei primi 5', ids.join(', '))
  }

  // Prefisso del catalogo
  const ids = await cercaDallaBarra(P, 'py: ordinare')
  const cats = await P.$$eval('.vista-cerca .gruppo', (g) => [...new Set(g.map((x) => x.dataset.cat))])
  // Il prefisso è il linguaggio: prima il catalogo Python, poi le voci in Python degli altri cataloghi.
  ok(await P.$('.vista-cerca .prefisso') && cats[0] === 'py' && !cats.some((c) => ['js', 'rust', 'cs', 'java', 'go', 'c', 'cpp'].includes(c)), '«py: ordinare» cerca nelle voci in Python, col catalogo Python per primo', cats.join(', '))
  ok(trovata(ids.slice(0, 5), ['py.ordina-copia', 'py.ordina-sul-posto']), '«py: ordinare» trova py.ordina-copia o py.ordina-sul-posto nei primi 5', ids.slice(0, 5).join(', '))

  // Tastiera nei risultati
  await cercaDallaBarra(P, 'leggere file riga per riga')
  await P.focus('#q')
  await P.keyboard.press('ArrowDown')
  ok(await P.evaluate(() => document.activeElement?.classList.contains('apri')), '↓ dalla ricerca va alla prima voce')
  await P.keyboard.press('Enter')
  ok(await P.waitForSelector('tr.dettaglio:not([hidden]) .dentro-voce', { timeout: 3000 }).then(() => true).catch(() => false), 'Invio apre il dettaglio della voce')
  await P.keyboard.press('Escape')
  ok(await P.evaluate(() => document.querySelector('tr.riga + tr.dettaglio').hidden && document.activeElement?.classList.contains('apri')), 'Esc chiude il dettaglio e lascia il fuoco sulla voce')
  const gruppi = await P.$$eval('.vista-cerca .gruppo', (g) => g.length)
  ok(gruppi >= 3, `«leggere file riga per riga»: risultati raggruppati per catalogo (${gruppi} gruppi)`)
})

// ─────────────────────────────── 5. Confronta ───────────────────────────────
const PREDEFINITI = ['py', 'js', 'java', 'rust', 'cs', 'go', 'cpp', 'c', 'ts']
await blocco('confronta', 'Confronta', async () => {
  const base = PREDEFINITI.filter((id) => D.conConcetti.includes(id))
  const tre = [...new Set([...base, ...D.conConcetti])].slice(0, 3)
  const quarta = [...base, ...D.conConcetti].find((id) => !tre.includes(id))
  const quattro = [...tre, quarta]
  // Il dominio con la matrice più piena di buchi tra quelli piccoli: serve almeno una cella vuota.
  const buchi = (d) => D.perDominio.get(d).reduce((s, k) => s + quattro.filter((c) => !(D.perConcetto.get(k) ?? []).some((v) => v.cat === c)).length, 0)
  const domini = [...D.perDominio.keys()]
  const dominio = domini.includes('testo') && buchi('testo') ? 'testo' : domini.find((d) => buchi(d)) ?? domini[0]
  const concetti = [...D.perConcetto].map(([k, voci]) => [k, new Set(voci.map((v) => v.cat)).size, voci.length]).sort((a, b) => b[1] - a[1])
  const [concetto, linguaggi, quanteVoci] = concetti[0]

  await P.evaluate((k) => localStorage.removeItem(k), `${PREFISSO}confronta`)
  await vai(P, '#confronta', '.vista-confronta')
  ok((await P.$$eval('.griglia-domini .carta-dominio', (x) => x.length)) === D.perDominio.size, `#confronta mostra i ${D.perDominio.size} domini`)
  await vai(P, `#confronta/${dominio}`, 'table.matrice')
  await P.click(`[data-fa="lingua-confronta"][data-cat="${quarta}"]`)
  await P.waitForFunction((n) => document.querySelectorAll('table.matrice thead th').length === n + 1, quattro.length, { timeout: 3000 }).catch(() => {})
  const m = await P.evaluate(() => ({
    colonne: [...document.querySelectorAll('table.matrice thead th')].length - 1,
    righe: document.querySelectorAll('table.matrice tbody tr').length,
    vuote: [...document.querySelectorAll('table.matrice td.vuota')].map((td) => td.textContent.trim()),
  }))
  ok(m.colonne === 4, `#confronta/${dominio} con 4 linguaggi (${quattro.join(', ')})`, `${m.colonne} colonne`)
  ok(JSON.stringify(await memoria(P, 'confronta')) === JSON.stringify(quattro), 'i linguaggi scelti si ricordano')
  ok(m.righe === D.perDominio.get(dominio).length, `una riga per concetto del dominio (${m.righe}/${D.perDominio.get(dominio).length})`)
  ok(m.vuote.length === buchi(dominio) && m.vuote.length > 0 && m.vuote.every((x) => x === '—'), `celle vuote mostrate «—» (${m.vuote.length}, attese ${buchi(dominio)})`)
  await foto(P, '06-confronta')
  await vai(P, `#confronta/${concetto}`, '.vista-confronta table.voci')
  const r = await P.$$eval('.vista-confronta tr.riga', (rs) => rs.map((x) => x.dataset.id))
  const catDiRighe = new Set(r.map((id) => perId.get(id)?.cat))
  ok(r.length === quanteVoci, `#confronta/${concetto}: una riga per voce del concetto (${r.length}/${quanteVoci})`)
  ok(catDiRighe.size === linguaggi && linguaggi >= 4, `#confronta/${concetto} affianca ${catDiRighe.size} linguaggi (almeno 4)`)
  await foto(P, '06b-confronta-concetto')
})

// ─────────────────────────────── 6. ricetta e algoritmo ───────────────────────────────
await blocco('ricette', 'Ricetta e algoritmo', async () => {
  const r = perId.get(RICETTA)
  await vai(P, `#v/${RICETTA}`, '.vista-voce table.passi')
  const passi = await P.$$eval('.vista-voce table.passi tbody tr', (tr) => tr.map((x) => ({ t: x.querySelector('th')?.textContent ?? '', alto: x.getBoundingClientRect().height })))
  ok(passi.length === (r.ps?.length ?? 0) && passi.every((p, i) => p.alto > 0 && p.t.includes(r.ps[i].t)), `ricetta ${RICETTA}: ${passi.length}/${r.ps?.length} passi visibili, nell’ordine`)
  ok(!r.cm || await P.$('.vista-voce .ricetta > figure.codice'), 'la ricetta mostra il programma completo')
  await foto(P, '08-ricetta', true)

  const a = perId.get(ALGORITMO)
  await vai(P, `#v/${ALGORITMO}`, '.vista-voce .varianti')
  ok((await P.$$eval('.vista-voce ol.passi-alg li', (x) => x.filter((li) => li.getBoundingClientRect().height > 0).length)) === (a.pa?.length ?? 0), `algoritmo ${ALGORITMO}: ${a.pa?.length ?? 0} passi visibili`)
  const linguette = await P.$$eval('.vista-voce [data-fa="variante"]', (b) => b.map((x) => ({ l: x.dataset.l, si: x.getAttribute('aria-selected') === 'true' })))
  ok(linguette.length === a.va.length && linguette.filter((x) => x.si).length === 1, `${linguette.length} linguette, una scelta`)
  const scelta = linguette.find((x) => !x.si && x.l === 'rust')?.l ?? linguette.find((x) => !x.si)?.l
  await P.click(`.vista-voce [data-fa="variante"][data-l="${scelta}"]`)
  const vis = await P.$$eval('.vista-voce .variante', (v) => v.filter((x) => !x.hidden).map((x) => x.dataset.l))
  ok(vis.length === 1 && vis[0] === scelta, `la linguetta «${scelta}» mostra solo il suo codice`)
  ok((await memoria(P, 'variante')) === scelta, 'il linguaggio scelto si salva')
  await P.reload()
  await P.waitForSelector('.vista-voce .varianti')
  ok((await P.$eval('.vista-voce [data-fa="variante"][aria-selected="true"]', (b) => b.dataset.l)) === scelta, `dopo il ricaricamento la linguetta scelta è ancora «${scelta}»`)
  const altro = algoritmi.find((x) => x.id !== ALGORITMO && x.va.some((y) => y.l === scelta || (scelta === 'python' && y.l === 'py')))
  if (altro) {
    await vai(P, `#v/${altro.id}`, '.vista-voce .varianti')
    ok((await P.$eval('.vista-voce [data-fa="variante"][aria-selected="true"]', (b) => b.dataset.l).catch(() => '')) === scelta, `anche ${altro.id} si apre su «${scelta}»`)
  }
  await vai(P, `#v/${ALGORITMO}`, '.vista-voce .varianti')
  await foto(P, '09-algoritmo', true)
  await P.waitForFunction(() => window.__prontuario?.tempi?.indice, null, { timeout: 30000 })
})

// ─────────────────────────────── 7. tastiera e tavolozza ───────────────────────────────
await blocco('tastiera', 'Tastiera e tavolozza', async () => {
  await vai(P, '#/', '.home')
  await P.keyboard.press('Control+k')
  ok(await P.waitForSelector('#tavolozza[open]', { timeout: 2000 }).then(() => true).catch(() => false), 'Ctrl+K apre la tavolozza')
  ok(await P.evaluate(() => document.activeElement?.id === 'tv-q'), 'il cursore è nel campo della tavolozza')
  await P.keyboard.type('ricerca binaria', { delay: 5 })
  await P.waitForTimeout(150)
  await foto(P, '13-tavolozza')
  await P.keyboard.press('Enter')
  await P.waitForFunction(() => location.hash.startsWith('#v/'), null, { timeout: 3000 }).catch(() => {})
  ok((await P.evaluate(() => location.hash)).startsWith('#v/') && !(await P.$('#tavolozza[open]')), `Invio apre la prima voce e chiude la tavolozza (${await P.evaluate(() => location.hash)})`)
  const tema = await P.evaluate(() => document.documentElement.dataset.tema)
  await P.keyboard.press('Control+k')
  await P.keyboard.type('>tema', { delay: 5 })
  await P.keyboard.press('Enter')
  await P.waitForTimeout(100)
  ok((await P.evaluate(() => document.documentElement.dataset.tema)) !== tema, '«>tema» nella tavolozza cambia il tema')
  await P.click('#b-tema')
  await P.keyboard.press('Control+k')
  await P.keyboard.press('Escape')
  ok(!(await P.$('#tavolozza[open]')), 'Esc chiude la tavolozza')

  // «s» e Esc su una riga aperta
  await vai(P, `#a/${ARG_ESEMPIO}`, 'table.voci')
  const id = await P.$eval('tr.riga', (r) => r.dataset.id)
  await P.click('tr.riga .apri')
  await P.waitForSelector('tr.riga + tr.dettaglio:not([hidden])')
  const prima = (await vociDi(P, 'preferiti')).includes(id)
  await P.keyboard.press('s')
  ok((await vociDi(P, 'preferiti')).includes(id) !== prima, '«s» con la voce aperta la mette nei preferiti (o la toglie)')
  await P.keyboard.press('s')
  ok((await vociDi(P, 'preferiti')).includes(id) === prima, 'di nuovo «s» la rimette com’era')
  await P.focus('tr.riga .apri')
  await P.keyboard.press('Escape')
  ok(await P.evaluate(() => document.querySelector('tr.riga + tr.dettaglio').hidden), 'Esc chiude il dettaglio aperto')
  await P.keyboard.press('/')
  ok(await P.evaluate(() => document.activeElement?.id === 'q'), '«/» fuori dalla home porta nella ricerca della barra')
  await P.keyboard.press('Escape')
})

// ─────────────────────────────── 8. tema e densità ───────────────────────────────
await blocco('tema', 'Tema scuro e densità, ricordati', async () => {
  await vai(P, `#a/${ARG_ESEMPIO}`, 'table.voci')
  const legge = () => P.evaluate(() => ({ tema: document.documentElement.dataset.tema, densita: document.documentElement.dataset.densita ?? 'comoda' }))
  const parte = await legge()
  if (parte.tema !== 'chiaro') await P.click('#b-tema')
  if (parte.densita !== 'comoda') await P.click('#b-densita')
  await P.click('#b-tema')
  await P.click('#b-densita')
  ok(JSON.stringify(await legge()) === JSON.stringify({ tema: 'scuro', densita: 'compatta' }), 'i pulsanti passano a tema scuro e tabelle compatte')
  await P.reload()
  await P.waitForSelector('table.voci')
  ok(JSON.stringify(await legge()) === JSON.stringify({ tema: 'scuro', densita: 'compatta' }), 'dopo il ricaricamento restano tema scuro e tabelle compatte')
  await P.click('tr.riga .apri')
  await foto(P, '10-scuro')
  await vai(P, '#/', '.home')
  await foto(P, '10b-home-scuro')
  await P.click('#b-tema')
  await P.click('#b-densita')
  await P.reload()
  await P.waitForSelector('.home')
  ok(JSON.stringify(await legge()) === JSON.stringify({ tema: 'chiaro', densita: 'comoda' }), 'tornati a chiaro e comoda, anche questo resta dopo il ricaricamento')
  await P.waitForFunction(() => window.__prontuario?.tempi?.indice, null, { timeout: 30000 })
})

// ─────────────────────────────── 9. stampa ───────────────────────────────
await blocco('stampa', 'Stampa', async () => {
  await vai(P, `#a/${ARG_ESEMPIO}`, 'table.voci')
  await P.emulateMedia({ media: 'print' })
  await P.evaluate(() => dispatchEvent(new Event('beforeprint')))
  await P.waitForTimeout(100)
  const s = await P.evaluate(() => ({
    aperte: [...document.querySelectorAll('tr.dettaglio')].every((d) => !d.hidden),
    barre: ['#barra', '#indice', '.barra-tabella', '.briciole'].filter((x) => document.querySelector(x) && getComputedStyle(document.querySelector(x)).display !== 'none'),
  }))
  ok(s.aperte, 'in stampa tutte le righe dell’argomento sono aperte')
  ok(!s.barre.length, 'in stampa spariscono barra, indice, filtri e briciole', s.barre.join(', '))
  await P.evaluate(() => dispatchEvent(new Event('afterprint')))
  await P.emulateMedia({ media: 'screen' })
  ok(await P.evaluate(() => [...document.querySelectorAll('tr.dettaglio')].every((d) => d.hidden)), 'dopo la stampa le righe si richiudono')
  await vai(P, `#v/${ALGORITMO}`, '.vista-voce .varianti')
  await P.emulateMedia({ media: 'print' })
  await P.evaluate(() => dispatchEvent(new Event('beforeprint')))
  ok(await P.evaluate(() => [...document.querySelectorAll('.vista-voce .variante')].every((x) => getComputedStyle(x).display !== 'none')), 'in stampa l’algoritmo mostra tutti i linguaggi')
  await P.evaluate(() => dispatchEvent(new Event('afterprint')))
  await P.emulateMedia({ media: 'screen' })
})

// ─────────────────────────────── 10. accessibilità ───────────────────────────────
// Nomi accessibili veri, dall’albero di accessibilità di Chromium.
async function senzaNome(p) {
  const cdp = await p.context().newCDPSession(p)
  const { nodes } = await cdp.send('Accessibility.getFullAXTree')
  const RUOLI = new Set(['button', 'link', 'checkbox', 'radio', 'tab', 'combobox', 'textbox', 'searchbox', 'menuitem', 'option', 'switch'])
  const fuori = []
  for (const n of nodes) {
    if (n.ignored || !RUOLI.has(n.role?.value) || String(n.name?.value ?? '').trim()) continue
    let chi = n.role.value
    try {
      const { node } = await cdp.send('DOM.describeNode', { backendNodeId: n.backendDOMNodeId })
      const at = Object.fromEntries((node.attributes ?? []).reduce((a, x, i, l) => (i % 2 ? a : [...a, [x, l[i + 1]]]), []))
      chi = `${n.role.value} <${node.localName}${at.id ? `#${at.id}` : ''}${at.class ? `.${at.class.split(' ').join('.')}` : ''}${at['data-fa'] ? ` data-fa=${at['data-fa']}` : ''}>`
    } catch { /* basta il ruolo */ }
    fuori.push(chi)
  }
  await cdp.detach()
  return fuori
}

// Contrasto dei testi visibili con il loro sfondo reale (colori composti risalendo gli antenati).
const contrasti = (p) => p.evaluate(() => {
  const leggi = (c) => {
    let m = /^rgba?\(([^)]+)\)/.exec(c)
    if (m) { const x = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); return [x[0], x[1], x[2], x[3] ?? 1] }
    m = /^color\(srgb ([^)]+)\)/.exec(c)
    if (m) { const x = m[1].split(/[\s/]+/).filter(Boolean).map(Number); return [x[0] * 255, x[1] * 255, x[2] * 255, x[3] ?? 1] }
    return null
  }
  const sopra = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1)
  const lum = (c) => { const [r, g, b] = c.slice(0, 3).map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
  const rapporto = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
  const sfondo = (el) => {
    const catena = []
    for (let x = el; x; x = x.parentElement) catena.push(x)
    let c = [255, 255, 255, 1]
    for (const x of catena.reverse()) { const b = leggi(getComputedStyle(x).backgroundColor); if (b && b[3] > 0) c = sopra(b, c) }
    return c
  }
  const fuori = []
  let provati = 0
  for (const el of document.querySelectorAll('#barra *, #principale *, #indice *')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight * 3) continue
    const s = getComputedStyle(el)
    if (s.visibility !== 'visible' || el.closest('[hidden], .vh, details:not([open]) > :not(summary)')) continue
    // Pura decorazione (WCAG 1.4.3): separatori nascosti ai lettori di schermo, senza lettere né cifre.
    if (el.closest('[aria-hidden="true"]') && !/[\p{L}\p{N}]/u.test(el.textContent)) continue
    let opacita = 1
    for (let x = el; x; x = x.parentElement) opacita *= Number(getComputedStyle(x).opacity)
    if (opacita < 0.99) continue // testi spenti apposta (disabilitati, segnaposto)
    const fg = leggi(s.color)
    if (!fg) continue
    const bg = sfondo(el)
    const colore = sopra(fg, bg)
    const k = rapporto(colore, bg)
    const grande = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700)
    provati++
    if (k < (grande ? 3 : 4.5)) fuori.push(`${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? `.${el.className.trim().split(/\s+/).join('.')}` : ''} «${el.textContent.trim().slice(0, 24)}» ${k.toFixed(2)}`)
  }
  return { provati, fuori: [...new Set(fuori)] }
})

await blocco('accessibilita', 'Accessibilità di base', async () => {
  const pagine = [
    ['home', '#/', '.home'],
    ['argomento con una riga aperta', `#a/${ARG_ESEMPIO}`, 'table.voci', async () => { await P.click('tr.riga .apri'); await P.click('tr.dettaglio:not([hidden]) .menu-raccolte summary') }],
    ['voce', `#v/${VOCE_ESEMPIO}`, '.vista-voce'],
    ['algoritmo', `#v/${ALGORITMO}`, '.vista-voce'],
    ['risultati', '#cerca/leggere%20file%20riga%20per%20riga', '.vista-cerca tr.riga'],
    ['Confronta', '#confronta/testo', '.vista-confronta'],
    ['raccolte', '#raccolte', '.griglia-raccolte'],
  ]
  const anonimi = []
  for (const [nome, hash, attendi, poi] of pagine) {
    await vai(P, hash, attendi)
    if (poi) await poi()
    for (const x of await senzaNome(P)) anonimi.push(`${nome}: ${x}`)
  }
  await P.keyboard.press('Control+k')
  await P.waitForSelector('#tavolozza[open]')
  for (const x of await senzaNome(P)) anonimi.push(`tavolozza: ${x}`)
  await P.keyboard.press('Escape')
  ok(!anonimi.length, 'ogni pulsante, collegamento e campo ha un nome accessibile (7 pagine e la tavolozza)', [...new Set(anonimi)].slice(0, 6).join('; '))

  // Fuoco visibile: col tasto Tab nella barra (dal «Vai al contenuto») e nella tabella (dal filtro),
  // con una riga aperta. Il segno deve esserci col fuoco e sparire senza.
  await vai(P, `#a/${ARG_ESEMPIO}`, 'table.voci')
  await P.click('tr.riga .apri')
  const senzaSegno = []
  const tipi = new Set()
  let fermate = 0
  for (const [partenza, passi] of [['.salta', 9], ['[data-fa="filtra-tabella"]', 36]]) {
    await P.focus(partenza)
    for (let i = 0; i < passi; i++) {
      await P.keyboard.press('Tab')
      const f = await P.evaluate(() => {
        const a = document.activeElement
        if (!a || a === document.body) return null
        const stile = (x) => { const s = getComputedStyle(x); return `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor} ${s.boxShadow}` }
        const s = getComputedStyle(a)
        const segno = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2) || s.boxShadow !== 'none'
        // Lo stesso elemento senza fuoco: un suo clone accanto, per un attimo, con gli stessi stili.
        const c = a.cloneNode(true)
        c.removeAttribute('id')
        a.parentElement.insertBefore(c, a)
        const cambia = stile(c) !== stile(a)
        c.remove()
        return { chi: `${a.tagName.toLowerCase()}${a.id ? `#${a.id}` : ''}${a.classList.length ? `.${[...a.classList].join('.')}` : ''}`, visibile: a.matches(':focus-visible') && segno && cambia, uguale: segno && !cambia }
      })
      if (!f) continue
      fermate++
      tipi.add(f.chi.replace(/#.*$/, ''))
      if (!f.visibile) senzaSegno.push(`${f.chi}${f.uguale ? ' (uguale senza fuoco)' : ''}`)
    }
  }
  ok(fermate >= 30 && tipi.size >= 5 && !senzaSegno.length, `fuoco visibile su ${fermate} fermate del tasto Tab (${tipi.size} tipi di controlli)`, [...new Set(senzaSegno)].join(', '))

  // Contrasto AA dei testi nei due temi.
  for (const tema of ['chiaro', 'scuro']) {
    const fuori = new Set()
    let provati = 0
    await P.evaluate((t) => { document.documentElement.dataset.tema = t }, tema)
    for (const [hash, attendi, apriRiga] of [['#/', '.home'], [`#a/${ARG_ESEMPIO}`, 'table.voci', true], [`#v/${VOCE_ESEMPIO}`, '.vista-voce'], [`#v/${ALGORITMO}`, '.vista-voce'], ['#cerca/join%20sinistro', '.vista-cerca tr.riga'], ['#confronta/testo', '.vista-confronta']]) {
      await vai(P, hash, attendi)
      if (apriRiga) await P.click('tr.riga .apri')
      await P.evaluate(() => document.querySelectorAll('#principale code[data-l]:not([data-colorato])').forEach((c) => c.scrollIntoView()))
      await P.evaluate(() => scrollTo(0, 0))
      await P.waitForTimeout(80)
      const r = await contrasti(P)
      provati += r.provati
      r.fuori.forEach((x) => fuori.add(x))
    }
    ok(!fuori.size, `contrasto AA dei testi nel tema ${tema} (${provati} testi in 6 pagine)`, [...fuori].slice(0, 8).join('; '))
  }
  await P.evaluate(() => { document.documentElement.dataset.tema = 'chiaro' })
})

// ─────────────────────────────── 11. raccolte ───────────────────────────────
await blocco('raccolte', 'Preferiti e raccolte', async () => {
  const [id1, id2, id3] = pesca(conCodice, 3).map((v) => v.id)
  const c1 = await nuovoContesto()
  const r1 = await apri(c1, 'raccolte', `${URL_FILE}#v/${id1}`)
  await r1.waitForSelector('.vista-voce')
  const stella = '.vista-voce .azioni-voce .stella'
  await r1.click(stella)
  ok((await vociDi(r1, 'preferiti')).includes(id1) && (await r1.$eval('#n-preferiti', (x) => x.textContent)) === '1' && (await r1.$eval(stella, (b) => b.getAttribute('aria-pressed'))) === 'true', 'la stella mette la voce nei preferiti e il contatore segna 1')
  await r1.click(stella)
  ok(!(await vociDi(r1, 'preferiti')).includes(id1) && (await r1.$eval('#n-preferiti', (x) => x.textContent)) === '', 'di nuovo la stella la toglie')
  await r1.click(stella)

  await vai(r1, '#raccolte', '.griglia-raccolte')
  await r1.fill('#nuova-raccolta', 'Collaudo finale')
  await r1.click('.crea-raccolta button[type="submit"]')
  ok(await r1.waitForSelector('a[href="#raccolta/collaudo-finale"]', { timeout: 3000 }).then(() => true).catch(() => false), 'creata la raccolta «Collaudo finale»')
  await vai(r1, `#v/${id2}`, '.vista-voce')
  await r1.click('.vista-voce .menu-raccolte summary')
  await r1.check('.vista-voce input[data-racc="collaudo-finale"]')
  ok((await vociDi(r1, 'collaudo-finale')).includes(id2), 'dal menu «Raccolte» della voce la si aggiunge alla raccolta')
  await vai(r1, '#raccolta/collaudo-finale', '.vista-raccolta')
  ok(JSON.stringify(await r1.$$eval('.vista-raccolta tr.riga', (x) => x.map((r) => r.dataset.id))) === JSON.stringify([id2]), '#raccolta/collaudo-finale mostra la voce')
  await vai(r1, '#raccolte', '.griglia-raccolte')
  await foto(r1, '07-raccolte')
  const [scaricato] = await Promise.all([r1.waitForEvent('download'), r1.click('[data-fa="esporta"]')])
  const percorso = join(tmpdir(), `prontuario-verifica-${process.pid}.json`)
  await scaricato.saveAs(percorso)
  const esportato = JSON.parse(readFileSync(percorso, 'utf8'))
  ok(esportato.formato === 'prontuario-pratico/raccolte' && esportato.raccolte.find((r) => r.id === 'preferiti')?.voci.includes(id1) && esportato.raccolte.find((r) => r.id === 'collaudo-finale')?.voci.includes(id2), `esportato ${scaricato.suggestedFilename()} con preferiti e raccolta`)
  await c1.close()

  // Pagina pulita: un preferito diverso, poi l’importazione deve unire, non sostituire.
  const c2 = await nuovoContesto()
  const r2 = await apri(c2, 'importa', `${URL_FILE}#v/${id3}`)
  await r2.waitForSelector('.vista-voce')
  await r2.click(stella)
  await vai(r2, '#raccolte', '.griglia-raccolte')
  ok((await r2.$$eval('.carta-raccolta', (x) => x.length)) === 1, 'su una pagina pulita c’è solo «Preferiti»')
  await r2.setInputFiles('input[data-fa="importa"]', percorso)
  ok(await r2.waitForSelector('a[href="#raccolta/collaudo-finale"]', { timeout: 3000 }).then(() => true).catch(() => false), 'dopo l’importazione compare «Collaudo finale»')
  const pref = await vociDi(r2, 'preferiti')
  ok(pref.includes(id1) && pref.includes(id3), 'i preferiti importati si uniscono a quelli già presenti', pref.join(', '))
  rmSync(percorso, { force: true })
  const r3 = osserva(await c2.newPage(), 'collegamento')
  await r3.goto(`${URL_FILE}#raccolta/collaudo-finale`)
  await r3.waitForSelector('.vista-raccolta')
  ok((await r3.$eval('.vista-raccolta h1', (h) => h.textContent)) === 'Collaudo finale' && (await r3.$$eval('.vista-raccolta tr.riga', (x) => x.length)) === 1, 'il collegamento #raccolta/collaudo-finale apre la raccolta in una pagina nuova')
  await r3.click('.vista-raccolta [data-fa="togli"]')
  ok(!(await vociDi(r3, 'collaudo-finale')).length && await r3.$('.vista-raccolta .vuoto'), 'la ✕ toglie la voce dalla raccolta e resta la scheda «Raccolta vuota»')
  await c2.close()
})

// ─────────────────────────────── 12. larghezze ───────────────────────────────
await blocco('finestre', 'Telefono, tablet, schermo grande', async () => {
  const VISTE = [
    ['home', '#/', '.home .carta-area'],
    ['catalogo', `#c/${CAT_ESEMPIO}`, '.vista-catalogo'],
    ['argomento con una riga aperta', `#a/${ARG_ESEMPIO}`, '.vista-argomento table.voci', true],
    ['voce', `#v/${VOCE_ESEMPIO}`, '.vista-voce'],
    ['risultati', '#cerca/leggere%20file%20riga%20per%20riga', '.vista-cerca tr.riga'],
    ['Confronta', '#confronta/testo', 'table.matrice'],
    ['raccolte', '#raccolte', '.griglia-raccolte'],
    ['ricetta', `#v/${RICETTA}`, 'table.passi'],
    ['algoritmo', `#v/${ALGORITMO}`, '.varianti'],
  ]
  for (const [larga, alta] of [[360, 780], [768, 1024], [1440, 900]]) {
    const c = await nuovoContesto({ viewport: { width: larga, height: alta }, hasTouch: larga < 1000, deviceScaleFactor: larga < 1000 ? 2 : 1 })
    const p = await apri(c, String(larga))
    const fuori = []
    for (const [nome, hash, attendi, apriRiga] of VISTE) {
      await vai(p, hash, attendi)
      if (apriRiga) { await p.click('tr.riga .apri'); await p.waitForTimeout(100) }
      const s = await sbordo(p)
      if (s.peggio > 0) fuori.push(`${nome}: ${s.peggio}px (${s.chi})`)
      if (larga === 360 && nome === 'home') await foto(p, '11-telefono-home')
      if (larga === 360 && nome.startsWith('argomento')) await foto(p, '12-telefono-argomento')
      if (larga === 360 && nome === 'voce') await foto(p, '12b-telefono-voce', true)
      if (larga === 768 && nome.startsWith('argomento')) await foto(p, '14-tablet-argomento')
    }
    ok(!fuori.length, `${larga} px: nessuna delle ${VISTE.length} pagine scorre di lato`, fuori.join('; '))
    await vai(p, `#a/${ARG_ESEMPIO}`, 'table.voci')
    const display = await p.$eval('tr.riga', (r) => getComputedStyle(r).display)
    if (larga < 760) ok(display === 'grid', `${larga} px: le righe delle tabelle diventano schede`, display)
    else ok(display === 'table-row', `${larga} px: le tabelle restano tabelle`, display)
    const minimo = larga < 760 ? 200 : 360
    const campo = await p.$eval('#q', (x) => Math.round(x.getBoundingClientRect().width))
    ok(campo >= minimo, `${larga} px: la ricerca nella barra è larga almeno ${minimo} px`, `${campo} px`)
    if (larga === 360) {
      await p.click('#apri-indice')
      await p.waitForTimeout(150)
      ok(await p.evaluate(() => document.body.classList.contains('indice-aperto')), '360 px: il pulsante apre l’indice a cassetto')
      await foto(p, '15-telefono-indice')
      await p.keyboard.press('Escape')
      ok(!(await p.evaluate(() => document.body.classList.contains('indice-aperto'))), '360 px: Esc chiude l’indice')
    }
    await c.close()
  }
  await vai(P, '#/', '.home')
  await foto(P, '01-home')
})

// ─────────────────────────────── 13. dal server della collana ───────────────────────────────
if (opz.server && fai('server')) {
  const acceso = await fetch(URL_SERVER, { method: 'HEAD', signal: AbortSignal.timeout(3000) }).then((r) => r.ok).catch(() => false)
  if (!acceso) {
    gruppo = 'server'
    console.log(`\n· Dal server della collana\n  – ${URL_SERVER} non risponde: giro saltato (accendi il server della collana e rilancia con --server)`)
  } else {
    await blocco('server', 'Dal server della collana', async () => {
      const prima = rete.length
      const giri = []
      for (let i = 0; i < 3; i++) giri.push(await misuraAvvio(URL_SERVER, { permessi: [URL_SERVER], nome: 'server' }))
      tempiMisurati.server = giudicaAvvio(giri, 'http://127.0.0.1:8765', 600, 1500)
      const c = await nuovoContesto({}, [URL_SERVER])
      const p = await apri(c, 'server', URL_SERVER, [URL_SERVER])
      await vai(p, `#c/${CAT_ESEMPIO}`, '.vista-catalogo')
      await vai(p, `#a/${ARG_ESEMPIO}`, 'table.voci')
      await p.click('tr.riga .apri')
      await vai(p, `#v/${ALGORITMO}`, '.vista-voce .varianti')
      const ids = await cercaDallaBarra(p, DOMANDE[0][0])
      ok(trovata(ids.slice(0, 5), DOMANDE[0][1]), `dal server la ricerca trova ${DOMANDE[0][1][0]}`)
      await p.click('#b-tema')
      await p.reload()
      await p.waitForSelector('.vista-cerca')
      ok((await p.evaluate(() => document.documentElement.dataset.tema)) === 'scuro', 'dal server il tema si ricorda dopo il ricaricamento')
      await c.close()
      ok(rete.length === prima, 'dal server nessuna richiesta oltre al manuale', rete.slice(prima, prima + 5).join(', '))
    })
  }
}

await ctx.close()
await browser.close()

// ─────────────────────────────── esito ───────────────────────────────
gruppo = 'fine'
console.log('\n· In tutto il collaudo')
ok(!errori.length, 'zero errori o avvisi in console', errori.slice(0, 8).join(' | '))
ok(!rete.length, 'zero richieste di rete', [...new Set(rete)].slice(0, 8).join(', '))
const falliti = esiti.filter((x) => !x.ok)
const t = tempiMisurati
console.log(`\nManuale: ${kB(dimensione)}, ${blob.voci.length} voci.`)
if (t.normale) console.log(`Avvio (mediana di 3): primo disegno ${ms(t.normale.primoDisegno)}, indice pronto ${ms(t.normale.indice)}; con CPU 4×: ${ms(t.cpu4.primoDisegno)} e ${ms(t.cpu4.indice)}.`)
if (t.server) console.log(`Dal server: primo disegno ${ms(t.server.primoDisegno)}, indice pronto ${ms(t.server.indice)}.`)
if (opz.schermate) console.log(`Schermate in ${SCHERMATE}`)
console.log(`\n${esiti.length - falliti.length}/${esiti.length} controlli superati`)
for (const f of falliti) console.log(`  ✖ [${f.gruppo}] ${f.nome}${f.dettaglio ? ` — ${f.dettaglio}` : ''}`)
process.exit(falliti.length ? 1 : 0)
