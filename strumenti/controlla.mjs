// Controllo dei contenuti e resoconto dello stato del libro.
//
//   node strumenti/controlla.mjs [--catalogo id] [--json] [--severo]
//
// Esce con 1 se ci sono errori (con --severo anche se ci sono prove fallite, scadute o mancanti).
// Le funzioni esportate servono anche a costruisci.mjs:
//   controlla(dati, { catalogo })        → problemi (quelli di schede.mjs + quelli dei controlli)
//   leggiEsiti(cartella, idCatalogo)     → { esiti, problema }
//   statoProva(elementoDaProvare, esito) → 'eseguito'|'compilato'|'sintassi'|'doc'|'fallito'|'scaduto'|'mancante'
//   resoconto(dati, { catalogo, esiti }) → righe per catalogo (vedi in fondo)

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { daProvare, impronta, leggiContenuti, libro, LINGUE } from './schede.mjs'

export const LIMITI = { ancora: 40, titolo: 50, cosa: 200, nota: 400, righe: 15, completo: 120, passi: 8, vociPerFile: 60 }

// Spina dei linguaggi (CONTRATTO §7).
const SPINA = { 1: 'ricette', 2: 'avvio', 3: 'variabili', 4: 'operatori', 5: 'testi', 6: 'numeri-date', 7: 'condizioni', 8: 'cicli', 9: 'funzioni', 10: 'collezioni', 11: 'oggetti', 12: 'generici', 13: 'errori', 14: 'moduli', 15: 'file', 16: 'asincronia', 17: 'rete', 18: 'database', 19: 'test', 20: 'debug' }
// TypeScript ha una spina sua (LANCI.md): parla del sistema dei tipi, non ripete JavaScript.
const CON_SPINA = new Set(['js', 'c','cpp', 'cs', 'java', 'rust', 'py', 'go', 'kotlin', 'swift', 'php', 'dart'])

const lunghezza = (s) => [...(s ?? '')].length
const senzaCodice = (s) => (s ?? '').replace(/`[^`]*`/g, ' ')
const VIETATE = /(?<![\p{L}\p{N}])(ecco|semplicemente|basta|ovviamente|come vedremo)(?![\p{L}\p{N}])/iu

// Caratteri di controllo, spazi speciali e invisibili (codici numerici: niente escape nel sorgente).
const INVISIBILI = [[0x0, 0x8], [0xb, 0xc], [0xe, 0x1f], [0x7f, 0x9f], [0xa0, 0xa0], [0xad, 0xad], [0x200b, 0x200f], [0x2028, 0x202e], [0x2060, 0x2064], [0xfeff, 0xfeff], [0xfffd, 0xfffd]]
const invisibile = (c) => { const n = c.codePointAt(0); return n !== 9 && INVISIBILI.some(([a, b]) => n >= a && n <= b) }

// Controlli di stile sul testo in prosa (CONTRATTO §4): avvisi, non errori.
function stile(testo) {
  const t = senzaCodice(testo)
  const out = []
  const v = VIETATE.exec(t)
  if (v) out.push(`parola da evitare «${v[1]}»`)
  if (/\p{Extended_Pictographic}/u.test(t)) out.push('niente emoji')
  if (/<\/?[a-zA-Z][^>]*>/.test(t)) out.push('niente HTML grezzo (usa `codice` per i tag)')
  if (/\p{L}'\p{L}?/u.test(t)) out.push('usa l’apostrofo tipografico ’')
  if (/"[^"]+"/.test(t)) out.push('usa le virgolette «»')
  return out
}

export function controlla(dati, { catalogo } = {}) {
  const problemi = [...dati.problemi]
  const nuovo = (livello, dove, messaggio) => problemi.push({ livello, file: dove.file ?? null, riga: dove.riga ?? 0, id: dove.id ?? null, catalogo: dove.catalogo ?? null, messaggio })
  const errore = (dove, msg) => nuovo('errore', dove, msg)
  const avviso = (dove, msg) => nuovo('avviso', dove, msg)
  const ammesse = new Set(LINGUE) // CONTRATTO §3.4: la lista vale per tutto il libro
  const concetti = dati.registro?.concetti
  const registroCat = new Set(dati.aree.flatMap((a) => a.cataloghi.map((c) => c.id)))
  const conVoci = new Set(dati.voci.map((v) => v.catalogo))

  // Id unici in tutto il libro.
  const perId = new Map()
  for (const v of dati.voci) {
    const prima = perId.get(v.id)
    if (prima) errore(v, `Id doppio «${v.id}»: esiste già in ${prima.file}:${prima.riga}`)
    else perId.set(v.id, v)
  }

  for (const v of dati.voci) {
    if (!/^[a-z0-9-]+$/.test(v.ancora)) errore(v, `Ancora non valida «${v.ancora}»: solo lettere minuscole, cifre e trattini`)
    else if (v.ancora.length > LIMITI.ancora) errore(v, `Ancora troppo lunga (${v.ancora.length} caratteri, massimo ${LIMITI.ancora})`)
    if (!v.titolo) errore(v, 'Titolo vuoto')
    else if (lunghezza(v.titolo) > LIMITI.titolo) errore(v, `Titolo troppo lungo (${lunghezza(v.titolo)} caratteri, massimo ${LIMITI.titolo})`)
    if (!v.cosa) errore(v, 'Manca la riga «cosa:»')
    else if (lunghezza(v.cosa) > LIMITI.cosa) errore(v, `«cosa» troppo lunga (${lunghezza(v.cosa)} caratteri, massimo ${LIMITI.cosa})`)
    if (!v.cerca) errore(v, 'Manca la riga «cerca:»')
    else {
      const n = v.cerca.split(' ').length
      if (n < 3 || n > 12) avviso(v, `«cerca» ha ${n} parole: ne servono da 3 a 12`)
    }
    if (v.nota && lunghezza(v.nota) > LIMITI.nota) errore(v, `Nota troppo lunga (${lunghezza(v.nota)} caratteri, massimo ${LIMITI.nota})`)
    if (v.uscita !== null && v.uscitaVaria) avviso(v, 'C’è un blocco «uscita» ma anche «uscita: varia»: il blocco non verrà confrontato')

    // Codice obbligatorio e lunghezze.
    const righe = (b) => b.testo.split('\n').length
    if (v.tipo === 'voce') {
      if (!v.codice) errore(v, 'Manca l’esempio: un blocco ```lingua è obbligatorio')
      else if (righe(v.codice) > LIMITI.righe) errore({ ...v, riga: v.codice.riga }, `Esempio troppo lungo (${righe(v.codice)} righe, massimo ${LIMITI.righe})`)
    } else if (v.tipo === 'ricetta') {
      if (!v.completo) errore(v, 'Manca «### Completo» con il programma intero')
      else if (righe(v.completo) > LIMITI.completo) errore({ ...v, riga: v.completo.riga }, `Codice completo troppo lungo (${righe(v.completo)} righe, massimo ${LIMITI.completo})`)
      if (!v.passi.length) avviso(v, 'Una ricetta ha di solito almeno un passo «### 1. Titolo»')
      for (const p of v.passi) if (!p.cosa) errore(v, `Il passo «${p.titolo}» non ha la riga «cosa:»`)
    } else if (v.tipo === 'algoritmo') {
      if (!v.tempo) errore(v, 'Manca «tempo:» (obbligatorio negli algoritmi)')
      if (!v.spazio) errore(v, 'Manca «spazio:» (obbligatorio negli algoritmi)')
      if (!v.passiAlgoritmo.length) errore(v, 'Manca «### Passi» con l’elenco numerato')
      else if (v.passiAlgoritmo.length > LIMITI.passi) errore(v, `Troppi passi (${v.passiAlgoritmo.length}, massimo ${LIMITI.passi})`)
      if (!v.varianti.length) errore(v, 'Un algoritmo ha almeno una variante di codice dopo i passi')
    }

    // Lingue dei blocchi.
    const blocchi = [v.codice, v.completo, ...v.prepara, ...v.varianti, ...v.passi.map((p) => p.codice)].filter(Boolean)
    for (const b of blocchi)
      if (!ammesse.has(b.lingua)) errore({ ...v, riga: b.riga ?? v.riga }, `Lingua del blocco non ammessa «${b.lingua}» (ammesse: ${[...ammesse].join(' ')})`)

    // Collegamenti.
    for (const dest of v.vedi) {
      const m = /^([a-z0-9-]+)\.([a-z0-9-]+)$/.exec(dest)
      if (!m) errore(v, `«vedi» contiene un id non valido «${dest}»: forma catalogo.ancora`)
      else if (!registroCat.has(m[1])) errore(v, `«vedi» punta a un catalogo che non esiste «${m[1]}» (${dest})`)
      else if (!conVoci.has(m[1])) avviso(v, `«vedi» punta a ${dest}, ma il catalogo «${m[1]}» non ha ancora contenuti`)
      else if (!perId.has(dest)) errore(v, `«vedi» punta a una voce che non esiste: ${dest}`)
      if (dest === v.id) avviso(v, '«vedi» punta alla voce stessa')
    }

    // Concetto.
    if (v.concetto) {
      if (!/^[a-z0-9-]+\.[a-z0-9-]+$/.test(v.concetto)) errore(v, `Concetto non valido «${v.concetto}»: forma dominio.azione`)
      else if (concetti && !(v.concetto in concetti)) avviso(v, `Concetto non registrato «${v.concetto}»: proponilo in _lavoro/proposte/${v.catalogo}.md`)
    }

    // Stile del testo.
    const testi = [['titolo', v.titolo], ['cosa', v.cosa], ['nota', v.nota], ...v.passi.map((p) => [`passo «${p.titolo}»`, `${p.titolo} ${p.cosa ?? ''}`]), ...v.passiAlgoritmo.map((p, i) => [`passo ${i + 1}`, p])]
    for (const [dove, t] of testi) for (const s of stile(t)) avviso(v, `${dove}: ${s}`)

    // Caratteri invisibili: quasi sempre escape Unicode convertiti per errore dagli strumenti
    // di scrittura (CONTRATTO §3.4). Il blocco «uscita» è escluso: lì possono essere veri.
    const codici = [v.codice?.testo, ...v.prepara.map((p) => p.testo), v.completo?.testo, ...v.varianti.map((x) => x.testo), ...v.passi.map((p) => p.codice?.testo)]
    for (const [dove, t] of [...testi, ...codici.map((t) => ['codice', t])]) {
      const c = [...(t ?? '')].find(invisibile)
      if (c) avviso(v, `${dove}: carattere invisibile U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}; se era un escape usa ⟪u…⟫ e strumenti/escape-unicode.mjs`)
    }
  }

  // Cataloghi e argomenti.
  for (const c of dati.cataloghi) {
    if (!c.presente) continue
    const dove = { file: c.fileCatalogo ?? `contenuti/${c.cartella}/_catalogo.md`, riga: 0, catalogo: c.id }
    if (!c.fileCatalogo) { errore(dove, 'Manca _catalogo.md nella cartella del catalogo'); continue }
    if (!c.scheda.length) errore(dove, 'Manca la tabella «## Scheda»')
    else if (c.scheda.length < 4 || c.scheda.length > 8) avviso(dove, `La scheda ha ${c.scheda.length} righe: ne servono da 4 a 8`)
    if (!c.fonti.length) errore(dove, 'Manca l’elenco «## Fonti»')
    for (const f of c.fonti) if (!/^https:\/\/[^\s/]+\.[^\s]+$/.test(f.url)) errore({ ...dove, riga: f.riga }, `Fonte non valida «${f.url}»: serve un indirizzo https:// reale`)
    if (c.descrizione) for (const s of stile(c.descrizione)) avviso(dove, `descrizione: ${s}`)

    const args = dati.argomenti.filter((a) => a.catalogo === c.id)
    const slug = new Map(), numeri = new Map()
    for (const a of args) {
      const fa = { file: a.file, riga: 1, catalogo: c.id }
      if (slug.has(a.slug)) errore(fa, `Argomento «${a.slug}» ripetuto: c’è già in ${slug.get(a.slug)}`)
      else slug.set(a.slug, a.file)
      if (a.n !== null) {
        if (numeri.has(a.n)) errore(fa, `Numero ${String(a.n).padStart(2, '0')} ripetuto: c’è già ${numeri.get(a.n)}`)
        else numeri.set(a.n, a.file)
        if (CON_SPINA.has(c.id) && SPINA[a.n] && SPINA[a.n] !== a.slug) avviso(fa, `Nella spina dei linguaggi il numero ${String(a.n).padStart(2, '0')} è «${SPINA[a.n]}», non «${a.slug}»`)
      }
      if (a.voci.length > LIMITI.vociPerFile) errore(fa, `Troppe voci nel file (${a.voci.length}, massimo ${LIMITI.vociPerFile}): dividi l’argomento`)
      if (!a.voci.length) avviso(fa, 'Il file non contiene voci')
      if (a.intro) for (const s of stile(a.intro)) avviso(fa, `intro: ${s}`)
    }
  }
  return catalogo ? problemi.filter((p) => p.catalogo === catalogo) : problemi
}

// ─────────────────────────────── esiti delle prove ───────────────────────────────

export const cartellaEsiti = join(libro, 'verifiche', 'esiti')

export function leggiEsiti(cartella = cartellaEsiti, idCatalogo) {
  const file = join(cartella, `${idCatalogo}.json`)
  if (!existsSync(file)) return { esiti: {}, problema: null }
  try {
    return { esiti: JSON.parse(readFileSync(file, 'utf8').replace(/^﻿/, '')), problema: null }
  } catch (e) {
    return { esiti: {}, problema: { livello: 'errore', file: `verifiche/esiti/${idCatalogo}.json`, riga: 0, id: null, catalogo: idCatalogo, messaggio: `File degli esiti illeggibile: ${e.message}` } }
  }
}

export function statoProva(el, esito) {
  if (el.prova === 'doc' || el.prova === 'fermo') return 'doc'
  if (!esito) return 'mancante'
  if (esito.impronta !== impronta(el, esito.adattatore ?? '')) return 'scaduto'
  if (['eseguito', 'compilato', 'sintassi', 'fallito'].includes(esito.stato)) return esito.stato
  return 'fallito'
}

// ─────────────────────────────── resoconto ───────────────────────────────

export const STATI = ['eseguito', 'compilato', 'sintassi', 'doc', 'fallito', 'scaduto', 'mancante']

export function resoconto(dati, { catalogo, esiti = cartellaEsiti } = {}) {
  const righe = [], dettagli = [], problemi = []
  for (const c of dati.cataloghi) {
    if (catalogo ? c.id !== catalogo : !c.presente) continue
    const voci = dati.voci.filter((v) => v.catalogo === c.id)
    const { esiti: es, problema } = leggiEsiti(esiti, c.id)
    if (problema) problemi.push(problema)
    const prove = Object.fromEntries(STATI.map((s) => [s, 0]))
    for (const v of voci)
      for (const el of daProvare(v)) {
        const s = statoProva(el, es[el.chiave])
        prove[s]++
        if (['fallito', 'scaduto', 'mancante'].includes(s)) dettagli.push({ chiave: el.chiave, file: el.file, riga: el.riga, stato: s, errore: es[el.chiave]?.errore ?? null })
      }
    const livelli = Object.fromEntries(['base', 'medio', 'avanzato'].map((l) => [l, voci.filter((v) => v.livello === l).length]))
    righe.push({
      catalogo: c.id, voci: voci.length, obiettivo: c.obiettivo,
      percentuale: c.obiettivo ? Math.round((voci.length / c.obiettivo) * 100) : 0,
      livelli, conConcetto: voci.length ? Math.round((voci.filter((v) => v.concetto).length / voci.length) * 100) : 0,
      prove,
    })
  }
  return { righe, dettagli, problemi }
}

const pct = (n, tot) => (tot ? `${Math.round((n / tot) * 100)}%` : '–')

export function tabella(intestazioni, righe) {
  const larghe = intestazioni.map((h, i) => Math.max(lunghezza(h), ...righe.map((r) => lunghezza(String(r[i])))))
  const fmt = (r) => r.map((x, i) => (i === 0 ? String(x).padEnd(larghe[i]) : String(x).padStart(larghe[i]))).join('  ')
  return [fmt(intestazioni), larghe.map((l) => '─'.repeat(l)).join('  '), ...righe.map(fmt)].join('\n')
}

export function stampaResoconto({ righe }) {
  const int = ['Catalogo', 'Voci', 'Obiettivo', '%', 'Base', 'Medio', 'Avanz.', 'Concetto', 'Eseg.', 'Comp.', 'Sint.', 'Doc', 'Fallite', 'Scadute', 'Mancanti']
  const corpo = righe.map((r) => [r.catalogo, r.voci, r.obiettivo, `${r.percentuale}%`, pct(r.livelli.base, r.voci), pct(r.livelli.medio, r.voci), pct(r.livelli.avanzato, r.voci), `${r.conConcetto}%`,
    r.prove.eseguito, r.prove.compilato, r.prove.sintassi, r.prove.doc, r.prove.fallito, r.prove.scaduto, r.prove.mancante])
  if (righe.length > 1) {
    const tot = (f) => righe.reduce((n, r) => n + f(r), 0)
    const voci = tot((r) => r.voci), obiettivo = tot((r) => r.obiettivo)
    corpo.push(['TOTALE', voci, obiettivo, pct(voci, obiettivo), pct(tot((r) => r.livelli.base), voci), pct(tot((r) => r.livelli.medio), voci), pct(tot((r) => r.livelli.avanzato), voci),
      pct(tot((r) => (r.conConcetto * r.voci) / 100), voci), ...['eseguito', 'compilato', 'sintassi', 'doc', 'fallito', 'scaduto', 'mancante'].map((s) => tot((r) => r.prove[s]))])
  }
  return tabella(int, corpo)
}

export function stampaProblemi(problemi) {
  const ordinati = [...problemi].sort((a, b) => (a.file ?? '').localeCompare(b.file ?? '') || a.riga - b.riga)
  return ordinati.map((p) => [
    p.livello === 'errore' ? 'ERRORE' : 'avviso',
    p.file ? `${p.file}${p.riga ? `:${p.riga}` : ''}` : '',
    p.id ? `[${p.id}]` : '',
    p.messaggio,
  ].filter(Boolean).join('  ')).join('\n')
}

// ─────────────────────────────── riga di comando ───────────────────────────────

export function argomentiCli(argv, conValore = []) {
  const opz = {}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (!a.startsWith('--')) { opz._ = [...(opz._ ?? []), a]; continue }
    const [k, v] = a.slice(2).split('=')
    if (v !== undefined) opz[k] = v
    else if (conValore.includes(k)) opz[k] = argv[++i]
    else opz[k] = true
  }
  return opz
}

async function principale() {
  const opz = argomentiCli(process.argv.slice(2), ['catalogo', 'contenuti', 'esiti', 'registro'])
  const dati = await leggiContenuti({
    ...(opz.contenuti && { radice: opz.contenuti }),
    ...(opz.registro && { registro: opz.registro }),
  })
  if (opz.catalogo && !dati.cataloghi.some((c) => c.id === opz.catalogo)) {
    console.log(`ERRORE  Catalogo sconosciuto «${opz.catalogo}»: non è in registro/aree.mjs`)
    process.exitCode = 1
    return
  }
  const problemi = controlla(dati, { catalogo: opz.catalogo })
  const rapporto = resoconto(dati, { catalogo: opz.catalogo, ...(opz.esiti && { esiti: opz.esiti }) })
  problemi.push(...rapporto.problemi)
  if (opz.severo)
    for (const d of rapporto.dettagli)
      problemi.push({ livello: 'errore', file: d.file, riga: d.riga, id: d.chiave, catalogo: d.chiave.split('.')[0], messaggio: `Prova ${d.stato}${d.errore ? `: ${d.errore}` : ''} (node strumenti/prova.mjs)` })
  const errori = problemi.filter((p) => p.livello === 'errore').length
  const avvisi = problemi.length - errori
  if (opz.json) {
    process.stdout.write(`${JSON.stringify({ errori, avvisi, problemi, resoconto: rapporto.righe, prove: rapporto.dettagli }, null, 2)}\n`)
  } else {
    if (problemi.length) console.log(`${stampaProblemi(problemi)}\n`)
    console.log(stampaResoconto(rapporto))
    const daProvareAncora = rapporto.dettagli.length
    console.log(`\n${errori} errori, ${avvisi} avvisi${daProvareAncora ? `, ${daProvareAncora} prove fallite/scadute/mancanti` : ''}.`)
  }
  process.exitCode = errori ? 1 : 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await principale()
