// Browser vero: Chromium di Playwright (già in %LOCALAPPDATA%\ms-playwright), un browser per
// giro e un contesto nuovo per esempio (localStorage, IndexedDB e cookie puliti).
// La pagina è servita su un’origine finta, https://prova.locale/, con route.fulfill: niente
// rete. È https (e non http) perché così è un «contesto sicuro» come una pagina vera
// pubblicata: crypto.randomUUID, crypto.subtle, clipboard… esistono. (Con http e il flag
// --unsafely-treat-insecure-origin-as-secure il Chromium senza testa di Playwright non lo è.)
//
//   html → l’esempio è la pagina (documento intero o frammento)
//   css  → pagina = `html prepara` (o un body vuoto) + <style> con l’esempio; in più ogni
//          dichiarazione viene provata con CSS.supports(): una proprietà o un valore che
//          Chromium scarterebbe fa fallire l’esempio (prefissi -webkit-/-moz-: solo avviso)
//   js   → pagina = `html prepara` + `css prepara` in <style> + `js prepara` (script classico)
//          + l’esempio in <script type="module"> (sempre: import e await in cima ammessi; le
//          funzioni dell’esempio quindi NON sono globali, usa addEventListener e non onclick="…")
//
// Risorse: ogni richiesta a https://prova.locale/ che non è la pagina riceve un blocco prepara
// con quel nome (`file: dati.json` nella prima riga) oppure un segnaposto valido per il tipo:
// immagini → PNG 1×1 (SVG minimo per .svg), .css → vuoto, .js/.mjs → vuoto, .json → {},
// audio/video → 200 vuoto del tipo giusto, .vtt → «WEBVTT», font → 204, .html → pagina
// vuota, .txt → vuoto; percorsi senza estensione → 404 (fetch verso un’API inesistente).
// Le richieste verso altre origini sono bloccate: l’errore di rete che ne segue in console è
// solo un avviso, non fa fallire la voce.
//
// Pacchetti: un esempio (o un `js prepara`) che importa `three` o `three/addons/…` riceve una
// mappa di import verso strumenti/prova-ambiente/node_modules/three, servito su
// https://prova.locale/node_modules/three/… (WebGL c’è: SwiftShader, software). Le pagine che non
// importano `three` non cambiano.
// Altri adattatori (tailwind.mjs, htmx.mjs) usano provaNelBrowser(el, opzioni): `testa` (HTML in
// cima alla <head>), `inizio` (script in più eseguito prima della pagina), `rotta` (risposte del
// loro server finto).
//
// Uscita: console.log/info/debug/table/dir (stringhe così come sono, oggetti in JSON compatto,
// elementi come outerHTML), alert/confirm/prompt come «alert: testo» (confirm e prompt
// accettati). Fallisce con un’eccezione non gestita, un console.error o console.assert fallito,
// un errore del browser in console. Dopo il caricamento aspetta che timer, intervalli e fetch
// in sospeso finiscano e che la console resti ferma per 250 ms (al massimo 10 s).
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, normalize } from 'node:path'
import { TIMEOUT, breve, filePrepara, inParallelo, moduliAmbiente } from './comune.mjs'

export const ORIGINE = 'https://prova.locale'
const PNG_1x1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64')
const TIPI = {
  html: 'text/html', htm: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript',
  json: 'application/json', txt: 'text/plain', csv: 'text/csv', xml: 'application/xml', svg: 'image/svg+xml',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', ico: 'image/x-icon', bmp: 'image/bmp',
  mp3: 'audio/mpeg', ogg: 'audio/ogg', oga: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4', aac: 'audio/aac', flac: 'audio/flac',
  mp4: 'video/mp4', webm: 'video/webm', ogv: 'video/ogg', mov: 'video/quicktime', vtt: 'text/vtt',
  woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', pdf: 'application/pdf', webmanifest: 'application/manifest+json',
}
const IMMAGINE = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'ico', 'bmp'])
const FONT = new Set(['woff', 'woff2', 'ttf', 'otf', 'eot'])

// Script iniettato in ogni pagina prima di tutto il resto.
const INIZIO = `(() => {
  const registra = window.__provaRegistra
  const formatta = (v, dentro) => {
    if (typeof v === 'string') return dentro ? JSON.stringify(v) : v
    if (v === undefined) return 'undefined'
    if (v === null || typeof v === 'number' || typeof v === 'boolean') return String(v)
    if (typeof v === 'bigint') return v + 'n'
    if (typeof v === 'symbol') return v.toString()
    if (typeof v === 'function') return 'ƒ ' + (v.name || 'anonima') + '()'
    if (v instanceof Error) return v.name + ': ' + v.message
    if (typeof Element !== 'undefined' && v instanceof Element) { const h = v.outerHTML; return h.length > 300 ? h.slice(0, 300) + '…' : h }
    if (v instanceof Map) return 'Map(' + v.size + ') {' + [...v].map(([k, x]) => formatta(k, true) + ' => ' + formatta(x, true)).join(', ') + '}'
    if (v instanceof Set) return 'Set(' + v.size + ') {' + [...v].map((x) => formatta(x, true)).join(', ') + '}'
    if (v instanceof Date) return isNaN(v) ? 'Invalid Date' : v.toISOString()
    try {
      return JSON.stringify(v, (k, x) => (x instanceof Map ? Object.fromEntries(x) : x instanceof Set ? [...x] : typeof x === 'bigint' ? x + 'n' : x === undefined ? null : x)) ?? String(v)
    } catch { return String(v) }
  }
  const invia = (tipo, a) => registra(tipo, a.map((x) => formatta(x, false)).join(' '))
  for (const tipo of ['log', 'info', 'debug', 'dir', 'warn', 'error']) console[tipo] = (...a) => invia(tipo, a)
  console.table = (dati) => invia('log', [dati])
  console.assert = (cond, ...a) => { if (!cond) invia('error', ['Assertion failed:', ...a]) }
  const st = window.setTimeout, ct = window.clearTimeout, si = window.setInterval, ci = window.clearInterval
  const timeout = new Set(), intervalli = new Set()
  let richieste = 0
  window.setTimeout = function (f, ms, ...r) {
    if (Number(ms) > 10000) return st(f, ms, ...r)
    const id = st(function (...x) { timeout.delete(id); return typeof f === 'function' ? f.apply(this, x) : (0, eval)(f) }, ms, ...r)
    timeout.add(id)
    return id
  }
  window.clearTimeout = (id) => { timeout.delete(id); ct(id) }
  window.setInterval = function (...a) { const id = si(...a); intervalli.add(id); return id }
  window.clearInterval = (id) => { intervalli.delete(id); ci(id) }
  const fetchOriginale = window.fetch
  window.fetch = function (...a) { richieste++; return fetchOriginale.apply(window, a).finally(() => { richieste-- }) }
  window.__provaInAttesa = () => timeout.size + intervalli.size + richieste
})()`

let browser = null
let avvio = null
let versioneBrowser = null
// Pagine con WebGL (Three.js): un secondo Chromium con SwiftShader esplicito. Con gli argomenti
// predefiniti il contesto WebGL viene perso e ricreato pochi ms dopo la creazione
// («THREE.WebGLRenderer: Context Lost.» in console); le altre pagine usano il browser normale.
const ARGOMENTI_WEBGL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
let avvioWebgl = null
const usaWebgl = (el) => el.catalogo === 'threejs' || importaThree(el)

async function lancia(argomenti = []) {
  const { chromium } = await import('playwright')
  const opzioni = { headless: true, args: argomenti }
  try {
    return await chromium.launch(opzioni)
  } catch (e) {
    // il Chromium atteso da questa versione di Playwright non c’è: uso quello installato
    const base = join(process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'), 'ms-playwright')
    const candidati = existsSync(base) ? readdirSync(base).filter((d) => /^chromium(_headless_shell)?-\d+$/.test(d)).sort().reverse() : []
    const exe = candidati.flatMap((d) => [join(base, d, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe'), join(base, d, 'chrome-win64', 'chrome.exe'), join(base, d, 'chrome-win', 'chrome.exe')]).find(existsSync)
    if (!exe) throw e
    return chromium.launch({ ...opzioni, executablePath: exe })
  }
}
async function avviaBrowser() {
  browser = await lancia()
  versioneBrowser = `Chromium ${browser.version()}`
  return browser
}
const pronto = () => (avvio ??= avviaBrowser())
const browserPer = async (el) => (usaWebgl(el) ? (avvioWebgl ??= lancia(ARGOMENTI_WEBGL)) : pronto())

export default {
  nome: 'browser',
  versione: '3', // 2: esempio js sempre modulo ES · 3: service worker non bloccati (iframe sandbox)
  async strumento() {
    await pronto()
    return versioneBrowser
  },
  async prova(elementi, ctx) {
    await pronto()
    return inParallelo(elementi, Math.min(ctx.paralleli, 12), (el) => provaUna(el))
  },
  async chiudi() {
    if (avvio) { try { await (await avvio).close() } catch {} }
    if (avvioWebgl) { try { await (await avvioWebgl).close() } catch {} }
    browser = null
    avvio = null
    avvioWebgl = null
  },
}

// Per altri adattatori (ts nel browser): esegue un elemento js come in questo adattatore.
export async function eseguiNelBrowser(el) {
  await pronto()
  return provaUna({ ...el, lingua: 'js', prova: 'esegui' })
}

// Per gli adattatori delle pagine dei framework (tailwind, htmx): prova `el` come questo
// adattatore, con le opzioni { testa, inizio, rotta } (vedi in cima).
export async function provaNelBrowser(el, opzioni = {}) {
  await pronto()
  return provaUna(el, opzioni)
}
export async function versioneDelBrowser() {
  await pronto()
  return versioneBrowser
}

// ─────────────────────────────── pacchetti nella pagina ───────────────────────────────

const PACCHETTI_SERVITI = new Set(['three', 'htmx.org'])
const IMPORTA_THREE = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]three(?:\/[^'"]*)?['"]/
const MAPPA_THREE = '<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/","three/examples/jsm/":"/node_modules/three/examples/jsm/"}}</script>'
export const importaThree = (el) => [el.testo, ...el.prepara.filter((p) => ['js', 'html'].includes(p.lingua)).map((p) => p.testo)].some((t) => IMPORTA_THREE.test(t))

// /node_modules/<pacchetto>/… → file di strumenti/prova-ambiente/node_modules (solo i pacchetti ammessi)
function filePacchetto(percorso) {
  const m = /^\/node_modules\/((?:@[^/]+\/)?[^/]+)\/(.+)$/.exec(percorso)
  if (!m || !PACCHETTI_SERVITI.has(m[1])) return null
  const radice = join(moduliAmbiente, ...m[1].split('/'))
  const f = normalize(join(radice, ...m[2].split('/')))
  if (!f.startsWith(radice) || !existsSync(f)) return null
  const est = (/\.([a-z0-9]+)$/i.exec(f)?.[1] ?? '').toLowerCase()
  return { status: 200, contentType: `${TIPI[est] ?? 'application/octet-stream'}; charset=utf-8`, body: readFileSync(f) }
}

// Inserisce `frammento` subito dopo <head …> (o in cima al documento, dopo il doctype).
// → { html, righe } (righe aggiunte prima del resto)
function inTesta(html, frammento) {
  const testo = `${frammento}\n`
  const righe = testo.split('\n').length - 1
  const h = /<head(\s[^>]*)?>/i.exec(html)
  if (h) return { html: html.slice(0, h.index + h[0].length) + '\n' + testo + html.slice(h.index + h[0].length), righe: righe + 1 }
  const d = /^\s*<!doctype[^>]*>/i.exec(html)
  if (d) return { html: html.slice(0, d[0].length) + '\n' + testo + html.slice(d[0].length), righe: righe + 1 }
  return { html: testo + html, righe }
}

// ─────────────────────────────── pagina ───────────────────────────────

const proteggi = (t) => t.replace(/<\/script/gi, '<\\/script')
const documentoIntero = (t) => /<!doctype|<html[\s>]/i.test(t)

function inserisci(doc, prima, testo) {
  const i = doc.search(new RegExp(`</${prima}>`, 'i'))
  return i < 0 ? doc + testo : doc.slice(0, i) + testo + doc.slice(i)
}

// → { html, inizioEsempio (riga del documento dove comincia il codice dell’esempio), file: Map }
//   opzioni.testa: HTML da mettere in cima alla <head> (dopo l’eventuale mappa di import)
export function componiPagina(el, { testa } = {}) {
  const pagina = componiBase(el)
  const inCima = [importaThree(el) ? MAPPA_THREE : '', testa ?? ''].filter(Boolean).join('\n')
  if (!inCima) return pagina
  const { html, righe } = inTesta(pagina.html, inCima)
  return { ...pagina, html, inizioEsempio: pagina.inizioEsempio + righe }
}

function componiBase(el) {
  const file = new Map()
  const markup = [], stili = [], script = []
  for (const p of el.prepara) {
    const nominato = /^\s*(?:\/\/|#|--|<!--|\/\*)?\s*file:\s*/i.test(p.testo.split('\n')[0] ?? '')
    if (nominato || !['html', 'css', 'js'].includes(p.lingua)) { const f = filePrepara(p); file.set(`/${f.nome}`, { testo: f.testo, tipo: TIPI[f.nome.split('.').pop()] ?? 'text/plain' }); continue }
    if (p.lingua === 'html') markup.push(p.testo)
    else if (p.lingua === 'css') stili.push(p.testo)
    else script.push(p.testo)
  }
  let html
  if (el.lingua === 'html') {
    html = el.testo
    if (stili.length) html = documentoIntero(html) ? inserisci(html, 'head', `<style>\n${stili.join('\n')}\n</style>\n`) : `<style>\n${stili.join('\n')}\n</style>\n${html}`
    if (markup.length) html = documentoIntero(html) ? inserisci(html, 'body', markup.join('\n')) : `${html}\n${markup.join('\n')}`
    if (script.length) html = documentoIntero(html) ? inserisci(html, 'body', script.map((s) => `<script>\n${proteggi(s)}\n</script>\n`).join('')) : `${html}\n${script.map((s) => `<script>\n${proteggi(s)}\n</script>`).join('\n')}`
    return { html, inizioEsempio: 1, file }
  }
  const corpo = markup.join('\n')
  const intero = documentoIntero(corpo)
  let doc = intero ? corpo : `<!doctype html>\n<html lang="it">\n<head>\n<meta charset="utf-8">\n<title>Prova</title>\n</head>\n<body>\n${corpo}\n</body>\n</html>`
  const SEGNO = '\u0000ESEMPIO\u0000'
  const fine = (d, testo) => {
    const inizio = d.slice(0, d.indexOf(SEGNO)).split('\n').length
    return { html: d.replace(SEGNO, () => testo), inizioEsempio: inizio, file }
  }
  if (el.lingua === 'css') {
    doc = inserisci(doc, 'head', `${stili.map((s) => `<style>\n${s}\n</style>\n`).join('')}<style>\n${SEGNO}\n</style>\n`)
    return fine(doc, el.testo)
  }
  if (stili.length) doc = inserisci(doc, 'head', `<style>\n${stili.join('\n')}\n</style>\n`)
  const prima = script.map((s) => `<script>\n${proteggi(s)}\n</script>\n`).join('')
  // sempre modulo ES (CONTRATTO §5: import e await in cima ammessi). Il modulo è differito e può
  // finire dopo «load» (await in cima): la riga aggiunta in fondo segna la fine dell’esecuzione.
  doc = inserisci(doc, 'body', `${prima}<script type="module">\n${SEGNO}\n;window.__provaFine = true\n</script>\n`)
  return { ...fine(doc, proteggi(el.testo)), modulo: true }
}

function segnaposto(percorso) {
  const est = (/\.([a-z0-9]+)$/i.exec(percorso)?.[1] ?? '').toLowerCase()
  if (IMMAGINE.has(est)) return { status: 200, contentType: TIPI[est] ?? 'image/png', body: PNG_1x1 }
  if (est === 'svg') return { status: 200, contentType: TIPI.svg, body: '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>' }
  if (FONT.has(est)) return { status: 204 }
  if (est === 'json' || est === 'webmanifest') return { status: 200, contentType: TIPI[est], body: '{}' }
  if (est === 'vtt') return { status: 200, contentType: TIPI.vtt, body: 'WEBVTT\n\n' }
  if (est === 'html' || est === 'htm') return { status: 200, contentType: 'text/html', body: '<!doctype html><title>Pagina</title>' }
  if (TIPI[est]) return { status: 200, contentType: TIPI[est], body: '' }
  if (est) return { status: 200, contentType: 'application/octet-stream', body: '' }
  return { status: 404, contentType: 'text/plain', body: 'Non trovato' }
}

// ─────────────────────────────── controllo del CSS ───────────────────────────────

const SALTA_AT = /^@(font-face|page|property|counter-style|font-feature-values|font-palette-values|view-transition|import|charset|namespace|layer\s*[\w.,\s]*$)/i

// Dichiarazioni «proprietà: valore» del foglio, con la riga (al di fuori di @font-face & co.).
export function dichiarazioniCss(css) {
  const testo = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
  const risultato = []
  const pila = [] // per ogni { aperta: salta?
  let inizio = 0
  for (let i = 0; i <= testo.length; i++) {
    const c = testo[i]
    if (c === '"' || c === "'") { const j = testo.indexOf(c, i + 1); i = j < 0 ? testo.length : j; continue }
    if (c === '(') { let d = 1, j = i + 1; while (j < testo.length && d) { if (testo[j] === '(') d++; else if (testo[j] === ')') d--; j++ } i = j - 1; continue }
    if (c === '{' || c === ';' || c === '}' || i === testo.length) {
      const pezzo = testo.slice(inizio, i)
      if (c === '{') pila.push(pila.at(-1) || SALTA_AT.test(pezzo.trim()))
      else {
        const m = /^\s*(-{0,2}[a-zA-Z][\w-]*)\s*:\s*([\s\S]+?)\s*$/.exec(pezzo)
        if (m && !pila.at(-1) && pila.length && !m[1].startsWith('--')) {
          const riga = testo.slice(0, inizio + pezzo.search(/\S/)).split('\n').length
          risultato.push({ proprieta: m[1], valore: m[2].replace(/\s*!important\s*$/i, ''), riga })
        }
        if (c === '}') pila.pop()
      }
      inizio = i + 1
    }
  }
  return risultato
}

// ─────────────────────────────── prova di un esempio ───────────────────────────────

async function provaUna(el, { testa, inizio, rotta } = {}) {
  const t0 = performance.now()
  const livello = el.prova === 'esegui' ? 'eseguito' : el.prova === 'compila' ? 'compilato' : 'sintassi'
  let pagina
  try { pagina = componiPagina(el, { testa }) } catch (e) { return { ok: false, livello, errore: `Pagina non costruita: ${e.message}` } }
  // serviceWorkers resta 'allow': con 'block' ogni iframe sandbox senza allow-same-origin
  // solleva «SecurityError … 'serviceWorker'» anche se la pagina non li usa
  const contesto = await (await browserPer(el)).newContext({ locale: 'it-IT', timezoneId: 'Europe/Rome' })
  const uscita = [], errori = [], avvisi = []
  const bloccate = new Set()
  let ultimoEvento = Date.now()
  let chiusa = false // dopo l’attesa: quello che la pagina scrive mentre si chiude non conta
  const segna = () => { ultimoEvento = Date.now() }
  try {
    await contesto.exposeBinding('__provaRegistra', (_, tipo, testo) => {
      if (chiusa) return
      segna()
      if (tipo === 'error') errori.push(`console.error: ${testo}`)
      else if (tipo === 'warn') { avvisi.push(`console.warn: ${testo}`); uscita.push(testo) } else uscita.push(testo)
    })
    await contesto.addInitScript(INIZIO)
    if (inizio) await contesto.addInitScript(inizio)
    await contesto.route('**/*', async (route) => {
      const url = new URL(route.request().url())
      if (url.origin !== ORIGINE) { bloccate.add(route.request().url()); return route.abort('blockedbyclient') }
      if (url.pathname === '/' || url.pathname === '/index.html') return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: pagina.html })
      if (rotta) {
        const risposta = await rotta(route.request(), url)
        if (risposta) return route.fulfill(risposta)
      }
      const pacchetto = url.pathname.startsWith('/node_modules/') ? filePacchetto(decodeURIComponent(url.pathname)) : null
      if (pacchetto) return route.fulfill(pacchetto)
      const f = pagina.file.get(decodeURIComponent(url.pathname))
      if (f) return route.fulfill({ status: 200, contentType: `${f.tipo}; charset=utf-8`, body: f.testo })
      if (url.pathname === '/favicon.ico') return route.fulfill({ status: 204 })
      return route.fulfill(segnaposto(url.pathname))
    })
    const page = await contesto.newPage()
    page.on('pageerror', (e) => { if (chiusa) return; segna(); errori.push(rigaEsempio(`${e.name ?? 'Error'}: ${e.message}${posizione(e.stack)}`, pagina.inizioEsempio)) })
    page.on('console', (m) => {
      if (chiusa) return
      segna()
      if (m.type() !== 'error' && m.type() !== 'warning') return
      const url = m.location()?.url ?? ''
      if (/Failed to load resource|net::ERR_/.test(m.text()) && (bloccate.has(url) || [...bloccate].some((b) => m.text().includes(b)) || !url.startsWith(ORIGINE))) { avvisi.push(`risorsa esterna bloccata (niente rete): ${url || m.text()}`); return }
      ;(m.type() === 'error' ? errori : avvisi).push(m.text())
    })
    page.on('requestfailed', (r) => { if (!r.url().startsWith(ORIGINE)) { bloccate.add(r.url()); avvisi.push(`risorsa esterna bloccata (niente rete): ${r.url()}`) } })
    page.on('dialog', async (d) => { segna(); uscita.push(`${d.type()}: ${d.message()}`); try { await d.accept() } catch {} })
    await page.goto(`${ORIGINE}/`, { waitUntil: 'load', timeout: TIMEOUT })
    // attesa: fine del modulo dell’esempio (o un errore), timer, intervalli e fetch in sospeso,
    // poi 250 ms di console ferma
    const limite = Date.now() + 10_000
    while (Date.now() < limite) {
      await new Promise((r) => setTimeout(r, 50))
      const [attesa, finito] = await page.evaluate(() => [window.__provaInAttesa?.() ?? 0, window.__provaFine === true]).catch(() => [0, true])
      if (attesa === 0 && (finito || !pagina.modulo || errori.length) && Date.now() - ultimoEvento > 250) break
    }
    if (pagina.modulo && !errori.length && !(await page.evaluate(() => window.__provaFine === true).catch(() => true))) {
      errori.push('Il codice dell’esempio non è arrivato in fondo entro 10 s (un await che non si risolve?).')
    }
    // CSS: ogni dichiarazione deve essere accettata dal browser
    if (el.lingua === 'css') {
      const dich = dichiarazioniCss(el.testo)
      const no = await page.evaluate((lista) => lista.filter((d) => !CSS.supports(d.proprieta, d.valore)), dich)
      for (const d of no) {
        const testo = `riga ${d.riga}: «${d.proprieta}: ${d.valore}» non è CSS valido per Chromium (la dichiarazione verrebbe ignorata)`
        if (/^-(webkit|moz|ms|o)-/.test(d.proprieta)) avvisi.push(testo)
        else errori.push(testo)
      }
    }
  } catch (e) {
    errori.push(breve(e.message.split('\n')[0], 300))
  } finally {
    chiusa = true
    await contesto.close().catch(() => {})
  }
  const ms = Math.round(performance.now() - t0)
  const testoUscita = uscita.join('\n').replace(/\n+$/, '')
  const unici = (l) => [...new Set(l)]
  if (errori.length) return { ok: false, livello, uscita: testoUscita, errore: breve(unici(errori).join('\n')), avvisi: avvisi.length ? breve(unici(avvisi).join('\n')) : undefined, ms, strumento: versioneBrowser }
  return { ok: true, livello, uscita: testoUscita, avvisi: avvisi.length ? breve(unici(avvisi).join('\n')) : undefined, ms, strumento: versioneBrowser }
}

// «https://prova.locale/:23:5» → «riga 3» (dell’esempio)
function posizione(stack) {
  const m = /prova\.locale\/[^\s:)]*:(\d+):(\d+)/.exec(String(stack ?? ''))
  return m ? ` @@${m[1]}:${m[2]}` : ''
}
function rigaEsempio(testo, inizio) {
  return testo.replace(/ @@(\d+):(\d+)$/, (_, r, c) => {
    const n = Number(r) - inizio + 1
    return n > 0 ? ` (riga ${n}, colonna ${c})` : ''
  })
}
