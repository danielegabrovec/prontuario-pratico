// HTMX 2 (catalogo htmx): esempi `html` (markup con gli attributi hx-*) o `js` (htmx.ajax, htmx.on,
// htmx.config…). Come browser.mjs (Chromium, origine https://prova.locale, zero errori in console),
// più:
//   • htmx.min.js di strumenti/prova-ambiente/node_modules/htmx.org/dist in cima alla <head>,
//     prima di tutto (un <script src="https://unpkg.com/htmx.org…"> dell’esempio viene bloccato:
//     è solo un avviso);
//   • un server finto: ogni blocco prepara con prima riga `file: /percorso` (risponde a ogni
//     metodo) o `file: POST /percorso` (solo quel metodo: GET POST PUT PATCH DELETE), anche
//     dentro un commento (`<!-- file: … -->`), è la risposta a quella richiesta. Subito sotto
//     possono stare intestazioni (`HX-Trigger: salvato`, `Content-Type: …`, `Stato: 422`), una
//     per riga. Tipo: Content-Type, altrimenti la lingua del blocco (html → text/html, json,
//     text…); la query si ignora. Una richiesta di htmx (XHR/fetch) a un percorso senza blocco
//     riceve 404 (htmx lo scrive in console come errore → la voce fallisce);
//   • i blocchi `js prepara` e l’esempio js girano DOPO che htmx ha preparato la pagina
//     (DOMContentLoaded): lì si simula l’utente (htmx.trigger, click()) e si stampa il DOM dopo
//     lo scambio (htmx:afterSettle);
//   • l’attesa finale conta anche le richieste XMLHttpRequest in corso (htmx non usa fetch).
// Regole per gli autori: _lavoro/PROVE-FRAMEWORK.md.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { breve, inParallelo, moduliAmbiente } from './comune.mjs'
import browser, { provaNelBrowser, versioneDelBrowser } from './browser.mjs'

const RADICE = join(moduliAmbiente, 'htmx.org')
const RIGA_FILE = /^\s*(?:<!--|\/\/|#|\/\*)?\s*file:\s*(?:(GET|POST|PUT|PATCH|DELETE)\s+)?(\S+?)\s*(?:-->|\*\/)?\s*$/i
const INTESTAZIONE = /^\s*(HX-[\w-]+|Content-Type|Stato|Status|Location|Cache-Control|Vary)\s*:\s*(.*?)\s*$/i
const TIPO_LINGUA = { html: 'text/html', json: 'application/json', text: 'text/plain', xml: 'application/xml', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml' }
const TIPO_EST = { html: 'text/html', htm: 'text/html', json: 'application/json', txt: 'text/plain', xml: 'application/xml', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', svg: 'image/svg+xml', csv: 'text/csv' }

// Conta le XMLHttpRequest in corso: browser.mjs aspetta che __provaInAttesa() torni a 0.
const CONTA_XHR = `(() => {
  let inCorso = 0
  const invia = XMLHttpRequest.prototype.send
  XMLHttpRequest.prototype.send = function (...a) {
    inCorso++
    this.addEventListener('loadend', () => setTimeout(() => { inCorso-- }, 0), { once: true })
    return invia.apply(this, a)
  }
  const base = window.__provaInAttesa ?? (() => 0)
  window.__provaInAttesa = () => base() + inCorso
})()`

let htmxMin = null
const codiceHtmx = () => (htmxMin ??= readFileSync(join(RADICE, 'dist', 'htmx.min.js'), 'utf8').replace(/\n\/\/# sourceMappingURL=.*$/m, ''))
const versioneHtmx = () => JSON.parse(readFileSync(join(RADICE, 'package.json'), 'utf8')).version

// Blocco prepara → risposta del server finto (o null se non ha la riga `file:`).
export function risposta(p) {
  const righe = p.testo.split('\n')
  const m = RIGA_FILE.exec(righe[0] ?? '')
  if (!m) return null
  const percorso = `/${m[2].replace(/^\/+/, '')}`
  const intestazioni = {}
  let stato = 200, i = 1
  for (; i < righe.length; i++) {
    const h = INTESTAZIONE.exec(righe[i])
    if (!h) break
    if (/^(stato|status)$/i.test(h[1])) stato = Number(h[2]) || 200
    else intestazioni[h[1].toLowerCase()] = h[2]
  }
  const est = (/\.([a-z0-9]+)$/i.exec(percorso)?.[1] ?? '').toLowerCase()
  const tipo = intestazioni['content-type'] ?? `${TIPO_LINGUA[p.lingua] ?? TIPO_EST[est] ?? 'text/html'}; charset=utf-8`
  delete intestazioni['content-type']
  return { metodo: m[1]?.toUpperCase() ?? null, percorso, stato, intestazioni, tipo, corpo: righe.slice(i).join('\n') }
}

// Risposte → funzione `rotta` per browser.mjs.
export function server(risposte) {
  return async (richiesta, url) => {
    const percorso = decodeURIComponent(url.pathname)
    const metodo = richiesta.method().toUpperCase()
    const r = risposte.find((x) => x.percorso === percorso && x.metodo === metodo) ?? risposte.find((x) => x.percorso === percorso && !x.metodo)
    if (r) return { status: r.stato, contentType: r.tipo, headers: r.intestazioni, body: r.corpo }
    if (['xhr', 'fetch'].includes(richiesta.resourceType())) return { status: 404, contentType: 'text/plain; charset=utf-8', body: `Nessun blocco prepara «file: ${metodo} ${percorso}»` }
    return null
  }
}

const dopoHtmx = (testo) => `document.addEventListener('DOMContentLoaded', () => {\n${testo}\n})`

let versione
export default {
  nome: 'htmx',
  versione: '1',
  async strumento() {
    versione ??= `htmx ${versioneHtmx()} + ${await versioneDelBrowser()}`
    return versione
  },
  async prova(elementi, ctx) {
    return inParallelo(elementi, Math.min(ctx.paralleli, 12), (el) => provaUna(el))
  },
  // il Chromium è quello di browser.mjs: va chiuso anche se l’adattatore browser non è stato usato
  async chiudi() { await browser.chiudi() },
}

async function provaUna(el) {
  const risposte = [], prepara = []
  for (const p of el.prepara) {
    const r = risposta(p)
    if (r) risposte.push(r)
    else if (p.lingua === 'js') prepara.push({ ...p, testo: dopoHtmx(p.testo) })
    else prepara.push(p)
  }
  // l’esempio js (modulo) aspetta che htmx abbia preparato la pagina; sulla stessa riga, così
  // i numeri di riga degli errori restano quelli dell’esempio
  const testo = el.lingua === 'js'
    ? `await new Promise((r) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => setTimeout(r, 0)) : r()));${el.testo}`
    : el.testo
  try {
    return await provaNelBrowser({ ...el, testo, prepara }, { testa: `<script>\n${codiceHtmx()}\n</script>`, inizio: CONTA_XHR, rotta: server(risposte) })
  } catch (e) {
    return { ok: false, livello: 'eseguito', errore: breve(e.message) }
  }
}
