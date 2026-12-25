// Prova davvero gli esempi del Prontuario e scrive verifiche/esiti/<catalogo>.json.
//
// Uso:
//   node strumenti/prova.mjs <catalogo…> | --tutti [--forza] [--solo <id>] [--lingua <l>]
//                            [--paralleli N] [--verboso] [--tieni]
//   --forza       riprova anche gli esempi già provati con la stessa impronta
//   --solo <id>   solo questa voce (id completo, `py.ordina-copia`; per un algoritmo anche `id@lingua`)
//   --lingua <l>  solo gli esempi in questa lingua (`python`, `sql`, `tsx`…)
//   --paralleli N quanti esempi insieme (predefinito: processori − 1)
//   --verboso     una riga per esempio, con il tempo
//   --tieni       non cancella le cartelle temporanee (per capire un errore)
//   (per i test)  --radice <cartella contenuti>  --esiti <cartella esiti>
//
// Regole: _lavoro/CONTRATTO.md §5 · formato degli esiti: _lavoro/FORMATO-DATI.md §2.
// Ogni lingua ha il suo adattatore in strumenti/adattatori/ (elenco in adattatori/indice.mjs).
// Esce con codice 1 se almeno un esempio è fallito.

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { daProvare, impronta, leggiContenuti, libro } from './schede.mjs'
import { carica, chiudiTutti, nonCaricati, scegli } from './adattatori/indice.mjs'
import { PARALLELI, breve, normalizza, pulisciGiro } from './adattatori/comune.mjs'

const MASSIMO_SALVATO = 4000 // caratteri di uscita salvati per esempio

export async function prova({
  cataloghi = [], tutti = false, forza = false, solo = null, lingua = null, paralleli = PARALLELI,
  seleziona = null, verboso = false, tieni = false, radice, esiti: cartellaEsiti = join(libro, 'verifiche', 'esiti'), scrivi = console.log,
} = {}) {
  const inizio = performance.now()
  // 1. contenuti
  const letture = tutti ? [await leggiContenuti(radice ? { radice } : {})]
    : await Promise.all(cataloghi.map((c) => leggiContenuti({ ...(radice ? { radice } : {}), catalogo: c })))
  const conosciuti = new Map(letture.flatMap((l) => l.cataloghi).map((c) => [c.id, c]))
  for (const c of cataloghi) if (!conosciuti.has(c)) throw new Error(`Catalogo sconosciuto «${c}»: non è in registro/aree.mjs`)
  const scelti = tutti ? [...conosciuti.values()].filter((c) => c.presente).map((c) => c.id) : cataloghi
  const voci = letture.flatMap((l) => l.voci).filter((v) => scelti.includes(v.catalogo))
  const errori = letture.flatMap((l) => l.problemi).filter((p) => p.livello === 'errore' && (!p.catalogo || scelti.includes(p.catalogo)))
  if (errori.length) scrivi(`Attenzione: ${errori.length} errori di struttura nei contenuti (node strumenti/controlla.mjs per i dettagli).`)

  // 2. elementi da provare
  const filtrato = Boolean(solo || lingua || seleziona)
  const elementi = []
  const senza = [] // lingue senza adattatore: trattate come «doc»
  for (const voce of voci) {
    if (seleziona && !seleziona(voce.id)) continue
    if (solo && voce.id !== solo && !solo.startsWith(`${voce.id}@`)) continue
    for (const el of daProvare(voce)) {
      if (solo && solo.includes('@') && el.chiave !== solo) continue
      if (lingua && el.lingua !== lingua) continue
      if (el.prova === 'doc' || el.prova === 'fermo') continue
      const nome = scegli(el)
      if (!nome) { senza.push(el); continue }
      elementi.push({ ...el, adattatore: nome })
    }
  }
  if (solo && !elementi.length && !senza.length) scrivi(`Nessun esempio da provare per «${solo}».`)

  // 3. cache
  const vecchi = new Map(scelti.map((c) => [c, leggiEsiti(cartellaEsiti, c)]))
  const daFare = [], risultati = new Map() // chiave → { el, esito, cache, ms }
  for (const el of [...elementi]) {
    const ad = await carica(el.adattatore)
    if (!ad) { senza.push(el); elementi.splice(elementi.indexOf(el), 1); continue }
    el.versione = `${ad.nome}/${ad.versione}`
    el.impronta = impronta(el, el.versione)
    const vecchio = vecchi.get(el.catalogo)?.[el.chiave]
    if (!forza && vecchio && vecchio.impronta === el.impronta && vecchio.stato !== 'fallito') risultati.set(el.chiave, { el, esito: vecchio, cache: true })
    else daFare.push(el)
  }

  // 4. prove, un adattatore alla volta (ognuno lavora in parallelo al suo interno)
  const gruppi = new Map()
  for (const el of daFare) gruppi.set(el.adattatore, [...(gruppi.get(el.adattatore) ?? []), el])
  const ctx = { paralleli, verboso, tieni, log: (m) => scrivi(m) }
  const oggi = new Date().toLocaleDateString('sv-SE')
  try {
    for (const [nome, lista] of gruppi) {
      const ad = await carica(nome)
      const t0 = performance.now()
      if (lista.length > 3 || verboso) scrivi(`${ad.nome}: ${lista.length} esempi…`)
      let strumento
      try { strumento = await ad.strumento(lista) } catch (e) { strumento = `? (${e.message})` }
      let esiti
      try { esiti = await ad.prova(lista, ctx) } catch (e) {
        esiti = lista.map(() => ({ ok: false, livello: 'eseguito', errore: `L’adattatore ${ad.nome} si è fermato: ${breve(e.stack ?? e.message, 500)}` }))
      }
      const msMedio = (performance.now() - t0) / lista.length
      lista.forEach((el, i) => {
        const r = esiti[i] ?? { ok: false, livello: 'eseguito', errore: 'Nessun risultato dall’adattatore.' }
        const esito = { impronta: el.impronta, ...valuta(el, r), strumento: r.strumento ?? strumento, adattatore: el.versione, quando: oggi }
        risultati.set(el.chiave, { el, esito, cache: false, ms: r.ms ?? msMedio })
        if (verboso) scrivi(`  ${simbolo(esito.stato)} ${el.chiave} (${el.lingua}) ${Math.round(r.ms ?? msMedio)} ms${esito.stato === 'fallito' ? ` — ${primaRiga(esito.errore)}` : ''}`)
      })
    }
  } finally {
    await chiudiTutti()
    pulisciGiro({ tieni })
  }

  // 5. varianti di un algoritmo: devono stampare tutte la stessa cosa
  confrontaVarianti(risultati)

  // 6. esiti su disco
  for (const c of scelti) {
    const nuovi = {}
    const base = filtrato ? { ...(vecchi.get(c) ?? {}) } : {}
    const ordine = voci.filter((v) => v.catalogo === c).flatMap((v) => daProvare(v).map((e) => e.chiave))
    for (const k of ordine) {
      if (risultati.has(k)) nuovi[k] = pulito(risultati.get(k).esito)
      else if (base[k]) nuovi[k] = base[k]
    }
    if (filtrato) for (const [k, v] of Object.entries(base)) if (!(k in nuovi)) nuovi[k] = v
    if (!Object.keys(nuovi).length && !existsSync(join(cartellaEsiti, `${c}.json`))) continue
    salvaEsiti(cartellaEsiti, c, nuovi)
  }

  // 7. resoconto
  for (const [nome, motivo] of nonCaricati) scrivi(`Attenzione: adattatore «${nome}» non disponibile (${motivo}): i suoi esempi sono fra i «senza prova».`)
  const tabella = resoconto(risultati, senza, scrivi, performance.now() - inizio)
  const falliti = [...risultati.values()].filter((r) => r.esito.stato === 'fallito')
  return { risultati, falliti, senza, tabella }
}

// ─────────────────────────────── valutazione ───────────────────────────────

function valuta(el, r) {
  const uscita = r.uscita ?? ''
  // `rotto`: fallimento che non dipende da `atteso: errore` (es. SQL diverso fra i due motori)
  if (r.rotto) return { stato: 'fallito', errore: breve(r.errore || 'Errore sconosciuto.'), ...(uscita && { uscita }) }
  if (el.attesoErrore) {
    if (r.ok) return { stato: 'fallito', errore: 'L’esempio doveva fallire (atteso: errore) ma è andato a buon fine.', ...(uscita && { uscita }) }
    const tutto = [uscita, r.errore].filter(Boolean).join('\n')
    if (el.uscita && !el.uscitaVaria) {
      const manca = normalizza(el.uscita).split('\n').filter((x) => x.trim() && !tutto.includes(x.trim()))
      if (manca.length) return { stato: 'fallito', errore: `È fallito come previsto, ma il messaggio non contiene «${manca[0].trim()}».\n${breve(r.errore, 400)}`, ...(uscita && { uscita }) }
    }
    return { stato: r.livello, uscita: tutto }
  }
  if (!r.ok) return { stato: 'fallito', errore: breve(r.errore || 'Errore sconosciuto.'), ...(uscita && { uscita }), ...(r.avvisi && { avvisi: r.avvisi }) }
  if (el.uscita != null && !el.uscitaVaria && r.livello === 'eseguito') {
    const atteso = normalizza(el.uscita)
    if (atteso !== uscita) return { stato: 'fallito', errore: differenza(atteso, uscita), uscita }
  }
  return { stato: r.livello, ...(uscita && { uscita }), ...(r.avvisi && { avvisi: r.avvisi }) }
}

function differenza(atteso, ottenuto) {
  const a = atteso.split('\n'), o = ottenuto.split('\n')
  let i = 0
  while (i < Math.max(a.length, o.length) && a[i] === o[i]) i++
  const mostra = (x) => (x === undefined ? '(niente)' : `«${x}»`)
  return breve(`Uscita diversa da quella attesa alla riga ${i + 1}.\natteso:   ${mostra(a[i])}\nottenuto: ${mostra(o[i])}`)
}

function confrontaVarianti(risultati) {
  const perVoce = new Map()
  for (const [k, r] of risultati) {
    if (!k.includes('@') || r.esito.stato !== 'eseguito' || r.el.uscitaVaria || r.el.uscita != null) continue
    const id = k.split('@')[0]
    perVoce.set(id, [...(perVoce.get(id) ?? []), r])
  }
  for (const lista of perVoce.values()) {
    if (lista.length < 2) continue
    const conta = new Map()
    for (const r of lista) conta.set(r.esito.uscita ?? '', (conta.get(r.esito.uscita ?? '') ?? 0) + 1)
    const [maggioranza] = [...conta.entries()].sort((a, b) => b[1] - a[1])[0]
    if (conta.size === 1) continue
    const chi = lista.filter((r) => (r.esito.uscita ?? '') === maggioranza).map((r) => r.el.lingua).join(', ')
    for (const r of lista) {
      if ((r.esito.uscita ?? '') === maggioranza) continue
      r.esito = { ...r.esito, stato: 'fallito', errore: breve(`Stampa una cosa diversa dalle altre varianti (${chi}).\n${differenza(maggioranza, r.esito.uscita ?? '')}`) }
      r.cache = false
    }
  }
}

// ─────────────────────────────── esiti su disco ───────────────────────────────

function leggiEsiti(cartella, catalogo) {
  const f = join(cartella, `${catalogo}.json`)
  if (!existsSync(f)) return {}
  try { return JSON.parse(readFileSync(f, 'utf8')) } catch { return {} }
}

function salvaEsiti(cartella, catalogo, dati) {
  mkdirSync(cartella, { recursive: true })
  const f = join(cartella, `${catalogo}.json`)
  const tmp = `${f}.${process.pid}.tmp`
  writeFileSync(tmp, `${JSON.stringify(dati, null, 2)}\n`)
  renameSync(tmp, f)
}

function pulito(esito) {
  const e = { impronta: esito.impronta, stato: esito.stato }
  if (esito.uscita) e.uscita = esito.uscita.length > MASSIMO_SALVATO ? `${esito.uscita.slice(0, MASSIMO_SALVATO)}\n…` : esito.uscita
  if (esito.errore) e.errore = breve(esito.errore)
  if (esito.avvisi) e.avvisi = breve(esito.avvisi)
  e.strumento = esito.strumento
  e.adattatore = esito.adattatore
  e.quando = esito.quando
  return e
}

// ─────────────────────────────── resoconto ───────────────────────────────

const simbolo = (s) => ({ eseguito: 'E', compilato: 'C', sintassi: 'S', fallito: 'X' })[s] ?? '?'
const primaRiga = (t) => String(t ?? '').split('\n').find((r) => r.trim())?.trim().slice(0, 160) ?? ''

function resoconto(risultati, senza, scrivi, msTotali) {
  const righe = new Map()
  const riga = (c, l) => {
    const k = `${c}\0${l}`
    if (!righe.has(k)) righe.set(k, { catalogo: c, lingua: l, eseguito: 0, compilato: 0, sintassi: 0, fallito: 0, cache: 0, senza: 0, ms: 0, provati: 0 })
    return righe.get(k)
  }
  for (const r of risultati.values()) {
    const x = riga(r.el.catalogo, r.el.lingua)
    if (r.cache) x.cache++
    else { x[r.esito.stato]++; x.ms += r.ms ?? 0; x.provati++ }
  }
  for (const el of senza) riga(el.catalogo, el.lingua).senza++
  const tab = [...righe.values()].sort((a, b) => a.catalogo.localeCompare(b.catalogo) || a.lingua.localeCompare(b.lingua))
  if (!tab.length) { scrivi('Nessun esempio da provare.'); return tab }
  const intest = ['Catalogo', 'Lingua', 'Eseguiti', 'Compilati', 'Sintassi', 'Falliti', 'In cache', 'Senza prova', 'ms/esempio']
  const dati = tab.map((x) => [x.catalogo, x.lingua, x.eseguito, x.compilato, x.sintassi, x.fallito, x.cache, x.senza, x.provati ? Math.round(x.ms / x.provati) : '-'].map(String))
  const tot = ['Totale', '', ...['eseguito', 'compilato', 'sintassi', 'fallito', 'cache', 'senza'].map((k) => String(tab.reduce((s, x) => s + x[k], 0))), '']
  const tutte = [intest, ...dati, tot]
  const larghe = intest.map((_, i) => Math.max(...tutte.map((r) => r[i].length)))
  const fmt = (r) => r.map((v, i) => (i < 2 ? v.padEnd(larghe[i]) : v.padStart(larghe[i]))).join('  ')
  scrivi('')
  scrivi(fmt(intest))
  scrivi(larghe.map((l) => '─'.repeat(l)).join('  '))
  for (const r of dati) scrivi(fmt(r))
  scrivi(larghe.map((l) => '─'.repeat(l)).join('  '))
  scrivi(fmt(tot))
  const falliti = [...risultati.values()].filter((r) => r.esito.stato === 'fallito')
  if (falliti.length) {
    scrivi(`\nFalliti (${falliti.length}):`)
    for (const r of falliti) {
      scrivi(`  ${r.el.file}:${r.el.riga}  ${r.el.chiave}`)
      for (const l of String(r.esito.errore ?? '').split('\n').filter((x) => x.trim()).slice(0, 4)) scrivi(`      ${l.slice(0, 200)}`)
    }
  }
  scrivi(`\nTempo totale: ${(msTotali / 1000).toFixed(1)} s`)
  return tab
}

// ─────────────────────────────── riga di comando ───────────────────────────────

function leggiArgomenti(argv) {
  const o = { cataloghi: [] }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    const valore = () => {
      const v = argv[++i]
      if (v === undefined) throw new Error(`Manca il valore di ${a}`)
      return v
    }
    if (a === '--tutti') o.tutti = true
    else if (a === '--forza') o.forza = true
    else if (a === '--verboso' || a === '-v') o.verboso = true
    else if (a === '--tieni') o.tieni = true
    else if (a === '--solo') o.solo = valore()
    else if (a === '--lingua') o.lingua = valore()
    else if (a === '--paralleli') o.paralleli = Math.max(1, Number(valore()) || 1)
    else if (a === '--radice') o.radice = resolve(valore())
    else if (a === '--esiti') o.esiti = resolve(valore())
    else if (a === '--aiuto' || a === '-h' || a === '--help') o.aiuto = true
    else if (a.startsWith('-')) throw new Error(`Opzione sconosciuta ${a}`)
    else o.cataloghi.push(a)
  }
  if (o.solo && !o.cataloghi.length && !o.tutti) o.cataloghi.push(o.solo.split('.')[0])
  return o
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let o
  try { o = leggiArgomenti(process.argv.slice(2)) } catch (e) { console.error(e.message); process.exit(2) }
  if (o.aiuto || (!o.tutti && !o.cataloghi.length)) {
    console.log('Uso: node strumenti/prova.mjs <catalogo…> | --tutti [--forza] [--solo <id>] [--lingua <l>] [--paralleli N] [--verboso] [--tieni]')
    process.exit(o.aiuto ? 0 : 2)
  }
  const ferma = async () => { await chiudiTutti(); pulisciGiro(); process.exit(130) }
  process.on('SIGINT', ferma)
  process.on('SIGTERM', ferma)
  try {
    const { falliti } = await prova(o)
    process.exitCode = falliti.length ? 1 : 0
  } catch (e) {
    console.error(e.stack ?? e.message)
    process.exitCode = 2
  }
}
