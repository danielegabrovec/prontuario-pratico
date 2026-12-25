// Lettore rigoroso dei contenuti del Prontuario Pratico.
// Grammatica: _lavoro/CONTRATTO.md · Formato di uscita: _lavoro/FORMATO-DATI.md §1.
//
// ─── API pubblica (usata da controlla.mjs, costruisci.mjs, prova.mjs) ───────────────────────
//
//   leggiContenuti({ radice, catalogo, registro } = {})
//     radice   cartella dei contenuti (predefinita: <libro>/contenuti)
//     catalogo solo questo catalogo (facoltativo)
//     registro cartella del registro (predefinita: <libro>/registro)
//     → { aree, cataloghi, argomenti, voci, problemi,
//         registro: { concetti, domini, sinonimi, linguaggi } }   // i registri mancanti sono null
//
//   daProvare(voce)
//     → [{ chiave, id, catalogo, file, riga, lingua, testo, prepara, uscita, prova, uscitaVaria, attesoErrore }]
//     chiave = id della voce (voce, ricetta) oppure `id@lingua` (ogni variante di un algoritmo).
//
//   impronta(elementoDaProvare, versioneAdattatore) → sha256 esadecimale (64 caratteri)
//
// ─── IMPRONTA: prova.mjs e controlla.mjs DEVONO usare questa funzione, mai un calcolo proprio ──
//   sha256 (UTF-8) dei sei pezzi seguenti uniti dal carattere NUL ('\0'):
//     1. lingua
//     2. prova, con '+varia' in coda se uscitaVaria e '+errore' se attesoErrore
//     3. prepara: ogni blocco come `${lingua}\x01${testo}`, blocchi uniti da '\x02' ('' se nessuno)
//     4. testo
//     5. uscita attesa ('' se manca)
//     6. versioneAdattatore come stringa ('' se manca)
//   prova.mjs salva in verifiche/esiti/<catalogo>.json, per ogni chiave, sia `impronta` sia
//   `adattatore` (la versione usata). controlla.mjs e costruisci.mjs ricalcolano l’impronta con
//   quell’`adattatore`: se non coincide, l’esito è «scaduto».
//
// Ogni difetto di struttura diventa un problema { livello, file, riga, id, messaggio, catalogo }
// in italiano: un file rotto non blocca gli altri.

import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const qui = dirname(fileURLToPath(import.meta.url))
export const libro = join(qui, '..')

// Lingue ammesse nei blocchi di codice (CONTRATTO §3.4).
export const LINGUE = ['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'python', 'qml', 'slint', 'c', 'cpp', 'csharp', 'java', 'go', 'rust',
  'kotlin', 'swift', 'php', 'dart', 'sql', 'bash', 'powershell', 'cmd', 'json', 'yaml', 'toml', 'xml', 'ini', 'cmake',
  'make', 'dockerfile', 'http', 'redis', 'mongo', 'cypher', 'text']
export const CHIAVI_VOCE = ['cosa', 'cerca', 'sintassi', 'concetto', 'livello', 'vedi', 'da', 'prova', 'uscita', 'atteso', 'tipo', 'ex', 'tempo', 'spazio']
export const LIVELLI = ['base', 'medio', 'avanzato']
export const PROVE = ['esegui', 'compila', 'sintassi', 'doc', 'fermo']
const CHIAVI_ARGOMENTO = ['argomento', 'titolo', 'intro']
const CHIAVI_CATALOGO = ['catalogo', 'titolo', 'descrizione']

// ─────────────────────────────── impronta e daProvare ───────────────────────────────

export function impronta(el, versioneAdattatore = '') {
  const prepara = (el.prepara ?? []).map((p) => `${p.lingua}\x01${p.testo}`).join('\x02')
  const prova = `${el.prova}${el.uscitaVaria ? '+varia' : ''}${el.attesoErrore ? '+errore' : ''}`
  const pezzi = [el.lingua, prova, prepara, el.testo, el.uscita ?? '', String(versioneAdattatore ?? '')]
  return createHash('sha256').update(pezzi.join('\0'), 'utf8').digest('hex')
}

export function daProvare(voce) {
  const comune = {
    id: voce.id, catalogo: voce.catalogo, file: voce.file,
    prepara: voce.prepara ?? [], uscita: voce.uscita ?? null,
    prova: voce.prova, uscitaVaria: !!voce.uscitaVaria, attesoErrore: !!voce.attesoErrore,
  }
  if (voce.tipo === 'algoritmo')
    return (voce.varianti ?? []).map((v) => ({ chiave: `${voce.id}@${v.lingua}`, ...comune, riga: v.riga, lingua: v.lingua, testo: v.testo }))
  const blocco = voce.tipo === 'ricetta' ? voce.completo : voce.codice
  return blocco ? [{ chiave: voce.id, ...comune, riga: blocco.riga, lingua: blocco.lingua, testo: blocco.testo }] : []
}

// ─────────────────────────────── registro ───────────────────────────────

async function importaSeEsiste(file, problemi, obbligatorio = false) {
  if (!existsSync(file)) {
    if (obbligatorio) throw new Error(`Manca il registro ${file}`)
    return null
  }
  try {
    return await import(pathToFileURL(file).href)
  } catch (e) {
    if (obbligatorio) throw e
    problemi.push({ livello: 'avviso', file: `registro/${file.split(/[\\/]/).pop()}`, riga: 0, id: null, catalogo: null, messaggio: `Il registro non si carica, lo ignoro: ${e.message.split('\n')[0]}` })
    return null
  }
}

export async function leggiRegistro(cartella = join(libro, 'registro'), problemi = []) {
  const aree = await importaSeEsiste(join(cartella, 'aree.mjs'), problemi, true)
  const conc = await importaSeEsiste(join(cartella, 'concetti.mjs'), problemi)
  const sin = await importaSeEsiste(join(cartella, 'sinonimi.mjs'), problemi)
  const lin = await importaSeEsiste(join(cartella, 'linguaggi.mjs'), problemi)
  return {
    aree: aree.aree,
    cartella: aree.cartella ?? ((a, c) => `${a.n}-${a.id}/${c.id}`),
    concetti: conc?.concetti ?? conc?.default?.concetti ?? null,
    domini: conc?.domini ?? conc?.default?.domini ?? null,
    sinonimi: sin?.sinonimi ?? sin?.default ?? null,
    linguaggi: lin?.linguaggi ?? lin?.default ?? null,
  }
}

// ─────────────────────────────── analisi di base ───────────────────────────────

// Spezza le righe del corpo in elementi: h2, h3, vuota, riga, codice. I blocchi recintati
// si chiudono solo con lo stesso carattere e almeno la stessa lunghezza dell’apertura.
function tokenizza(righe, inizio, segnala) {
  const token = []
  for (let i = inizio; i < righe.length; i++) {
    const r = righe[i], n = i + 1
    const apre = /^( {0,3})(`{3,}|~{3,})(.*)$/.exec(r)
    if (apre && !(apre[2][0] === '`' && apre[3].includes('`'))) {
      const [, rientro, recinto, info] = apre
      const car = recinto[0], lun = recinto.length
      const corpo = []
      let j = i + 1, chiuso = false
      for (; j < righe.length; j++) {
        const c = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(righe[j])
        if (c && c[1][0] === car && c[1].length >= lun) { chiuso = true; break }
        // Dentro ``` una riga ```lingua è quasi sempre una chiusura dimenticata.
        if (car === '`' && new RegExp(`^ {0,3}\`{${lun}}[a-z]`).test(righe[j]))
          segnala('errore', j + 1, `Dentro il blocco aperto alla riga ${n} c’è un’altra apertura (${righe[j].trim()}): chiudi prima il blocco con ${recinto}, oppure recinta il codice con ~~~~`)
        corpo.push(rientro ? righe[j].replace(new RegExp(`^ {0,${rientro.length}}`), '') : righe[j])
      }
      if (!chiuso) segnala('errore', n, `Blocco di codice aperto alla riga ${n} e mai chiuso: chiudilo con una riga ${recinto}`)
      token.push({ tipo: 'codice', info: info.trim(), testo: corpo.join('\n'), riga: n, recinto, chiuso })
      i = j
      continue
    }
    if (/^##[ \t]/.test(r)) token.push({ tipo: 'h2', testo: r.slice(2).trim(), riga: n })
    else if (/^###[ \t]/.test(r)) token.push({ tipo: 'h3', testo: r.slice(3).trim(), riga: n })
    else if (r.trim() === '') token.push({ tipo: 'vuota', riga: n })
    else token.push({ tipo: 'riga', testo: r, riga: n })
  }
  return token
}

function intestazione(righe, ammesse, segnala) {
  const campi = {}
  if ((righe[0] ?? '').trim() !== '---') {
    segnala('errore', 1, 'Il file deve iniziare con l’intestazione tra due righe ---')
    return { campi, fine: 0 }
  }
  let i = 1
  for (; i < righe.length && righe[i].trim() !== '---'; i++) {
    const r = righe[i]
    if (!r.trim()) continue
    const m = /^([A-Za-z][\w-]*)[ \t]*:[ \t]*(.*)$/.exec(r)
    if (!m) { segnala('errore', i + 1, `Riga non valida nell’intestazione: «${r.trim()}» (forma: chiave: valore)`); continue }
    const [, k, v] = m
    if (!ammesse.includes(k)) segnala('errore', i + 1, `Chiave sconosciuta nell’intestazione: «${k}» (ammesse: ${ammesse.join(', ')})`)
    else if (k in campi) segnala('errore', i + 1, `Chiave ripetuta nell’intestazione: «${k}»`)
    else campi[k] = v.trim()
  }
  if (i >= righe.length) {
    segnala('errore', 1, 'L’intestazione non è chiusa da una riga ---')
    return { campi, fine: righe.length }
  }
  return { campi, fine: i + 1 }
}

const spezzaRighe = (testo) => testo.replace(/^﻿/, '').split(/\r\n|\r|\n/)

// Classifica l’info stringa di un blocco: esempio, prepara, uscita, o non valida.
function infoBlocco(info) {
  const parti = info.split(/\s+/).filter(Boolean)
  if (!parti.length) return { genere: 'senza' }
  if (parti.length === 1 && parti[0] === 'uscita') return { genere: 'uscita' }
  if (parti.length === 1) return { genere: 'esempio', lingua: parti[0] }
  if (parti.length === 2 && parti[1] === 'prepara') return { genere: 'prepara', lingua: parti[0] }
  return { genere: 'invalido' }
}

const MARCATORI_PROSA = /^\s*([-*+]\s|\d+[.)]\s|#|>|\|)/

// ─────────────────────────────── file di argomento ───────────────────────────────

function leggiFileArgomento(testo, { cat, file, nome, problemi }) {
  const segnala = (livello, riga, messaggio, id = null) => problemi.push({ livello, file, riga, id, catalogo: cat.id, messaggio })
  const righe = spezzaRighe(testo)
  const m = /^(\d{2})-([a-z0-9-]+)\.md$/.exec(nome)
  const { campi, fine } = intestazione(righe, CHIAVI_ARGOMENTO, segnala)
  if (!campi.argomento) segnala('errore', 1, 'Manca «argomento:» nell’intestazione')
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(campi.argomento)) segnala('errore', 1, `Argomento non valido «${campi.argomento}»: solo lettere minuscole, cifre e trattini`)
  if (!campi.titolo) segnala('errore', 1, 'Manca «titolo:» nell’intestazione')
  if (m && campi.argomento && m[2] !== campi.argomento)
    segnala('avviso', 1, `Il nome del file (${nome}) non corrisponde all’argomento «${campi.argomento}»: rinominalo ${m[1]}-${campi.argomento}.md`)

  const slug = campi.argomento ?? m?.[2] ?? nome.replace(/\.md$/, '')
  const argomento = {
    id: `${cat.id}.${slug}`, catalogo: cat.id, slug, n: m ? Number(m[1]) : null,
    titolo: campi.titolo ?? slug, intro: campi.intro || null, file, voci: [],
  }
  const voci = []
  const token = tokenizza(righe, fine, (l, r, msg) => segnala(l, r, msg))

  // Prima della prima voce sono ammesse solo righe vuote.
  let i = 0
  for (; i < token.length && token[i].tipo !== 'h2'; i++)
    if (token[i].tipo !== 'vuota') segnala('errore', token[i].riga, 'Testo prima della prima voce: ogni voce inizia con «## Titolo {#ancora}»')

  while (i < token.length) {
    const h = token[i++]
    const corpo = []
    while (i < token.length && token[i].tipo !== 'h2') corpo.push(token[i++])
    const voce = leggiVoce(h, corpo, { cat, argomento, file, segnala })
    if (voce) { voci.push(voce); argomento.voci.push(voce.id) }
  }
  return { argomento, voci }
}

function leggiVoce(h, corpo, { cat, argomento, file, segnala }) {
  const t = /^(.*?)\s*\{#([^}]*)\}\s*$/.exec(h.testo)
  if (!t) {
    segnala('errore', h.riga, `Manca l’ancora nel titolo «${h.testo}»: scrivi «## Titolo {#ancora}»`)
    return null
  }
  const [, titolo, ancora] = t
  const id = `${cat.id}.${ancora}`
  const errore = (riga, msg) => segnala('errore', riga, msg, id)
  const voce = {
    id, catalogo: cat.id, argomento: argomento.id, file, riga: h.riga, ancora, titolo: titolo.trim(),
    sintassi: null, cosa: null, cerca: null, concetto: null, livello: 'base', vedi: [], da: null,
    prova: cat.prova, uscitaVaria: false, attesoErrore: false, tipo: 'voce', ex: null,
    nota: null, codice: null, prepara: [], uscita: null,
    passi: [], completo: null, tempo: null, spazio: null, passiAlgoritmo: [], varianti: [],
  }

  // 1. Righe chiave: valore subito sotto il titolo, fino alla prima riga vuota.
  let i = 0
  const valori = {}
  for (; i < corpo.length && corpo[i].tipo === 'riga'; i++) {
    const r = corpo[i]
    const m = /^([A-Za-z][\w-]*)[ \t]*:[ \t]*(.*)$/.exec(r.testo)
    if (!m) { errore(r.riga, `Riga non valida tra le chiavi: «${r.testo.trim()}». Lascia una riga vuota prima della nota`); continue }
    const [, k, v] = m
    if (!CHIAVI_VOCE.includes(k)) errore(r.riga, `Chiave sconosciuta «${k}» (ammesse: ${CHIAVI_VOCE.join(', ')})`)
    else if (k in valori) errore(r.riga, `Chiave ripetuta «${k}»`)
    else if (!v.trim()) errore(r.riga, `La chiave «${k}» è vuota`)
    else valori[k] = { v: v.trim(), riga: r.riga }
  }
  if (!Object.keys(valori).length) {
    const dopo = corpo.find((x) => x.tipo === 'riga')
    if (dopo && /^(cosa|cerca|sintassi)\s*:/.test(dopo.testo)) errore(dopo.riga, 'Le righe chiave: valore vanno subito sotto il titolo, senza righe vuote in mezzo')
  }
  const enumera = (k, ammessi, campo, trasforma = (x) => x) => {
    if (!valori[k]) return
    if (ammessi.includes(valori[k].v)) voce[campo] = trasforma(valori[k].v)
    else errore(valori[k].riga, `Valore non valido per «${k}»: «${valori[k].v}» (ammessi: ${ammessi.join(', ')})`)
  }
  for (const k of ['sintassi', 'cosa', 'concetto', 'da', 'ex', 'tempo', 'spazio']) if (valori[k]) voce[k] = valori[k].v
  if (valori.cerca) voce.cerca = valori.cerca.v.replace(/\s+/g, ' ')
  if (valori.vedi) voce.vedi = valori.vedi.v.split(',').map((x) => x.trim()).filter(Boolean)
  enumera('tipo', ['ricetta', 'algoritmo'], 'tipo')
  enumera('livello', LIVELLI, 'livello')
  enumera('prova', PROVE, 'prova')
  enumera('uscita', ['varia'], 'uscitaVaria', () => true)
  enumera('atteso', ['errore'], 'attesoErrore', () => true)
  if (voce.tipo !== 'algoritmo') for (const k of ['tempo', 'spazio']) if (valori[k]) errore(valori[k].riga, `«${k}» è ammessa solo con «tipo: algoritmo»`)

  // 2. Il resto dipende dal tipo.
  const resto = corpo.slice(i)
  if (voce.tipo === 'ricetta') leggiRicetta(voce, resto, errore)
  else if (voce.tipo === 'algoritmo') leggiAlgoritmo(voce, resto, errore)
  else leggiCorpoVoce(voce, resto, errore)
  return voce
}

// Nota in prosa: un solo paragrafo, niente elenchi né titoli. Restituisce true se il token è stato preso.
function nota(voce, stato, tok, errore) {
  if (tok.tipo === 'vuota') { if (stato.righe.length) stato.pausa = true; return true }
  if (tok.tipo !== 'riga') return false
  if (MARCATORI_PROSA.test(tok.testo)) errore(tok.riga, `Nella nota non vanno elenchi, titoli, citazioni o tabelle: «${tok.testo.trim()}»`)
  else if (stato.pausa && !stato.segnalata) { errore(tok.riga, 'La nota deve essere un solo paragrafo (massimo 2 frasi)'); stato.segnalata = true }
  stato.righe.push(tok.testo.trim())
  voce.nota = stato.righe.join(' ')
  return true
}

function leggiCorpoVoce(voce, token, errore) {
  const stato = { righe: [], pausa: false }
  for (const tok of token) {
    if (!voce.codice && nota(voce, stato, tok, errore)) continue
    if (tok.tipo === 'vuota') continue
    if (tok.tipo === 'riga') { errore(tok.riga, `Testo dopo il codice: «${tok.testo.trim()}». La nota va prima dell’esempio`); continue }
    if (tok.tipo === 'h3') { errore(tok.riga, `I sottotitoli ### sono ammessi solo nelle ricette e negli algoritmi (aggiungi «tipo:»)`); continue }
    const b = infoBlocco(tok.info)
    if (b.genere === 'senza') errore(tok.riga, `Blocco di codice senza lingua: scrivi ${tok.recinto}lingua (per esempio ${tok.recinto}${voce.codice?.lingua ?? 'python'})`)
    else if (b.genere === 'invalido') errore(tok.riga, `Intestazione del blocco non valida «${tok.info}»: ammesse «lingua», «lingua prepara», «uscita»`)
    else if (b.genere === 'prepara') {
      if (voce.codice) errore(tok.riga, 'Il blocco «prepara» va prima dell’esempio')
      else voce.prepara.push({ lingua: b.lingua, testo: tok.testo, riga: tok.riga })
    } else if (b.genere === 'uscita') {
      if (!voce.codice) errore(tok.riga, 'Il blocco «uscita» va dopo l’esempio')
      else if (voce.uscita !== null) errore(tok.riga, 'C’è già un blocco «uscita» per questa voce')
      else voce.uscita = tok.testo
    } else if (voce.codice) errore(tok.riga, 'Una voce ha un solo esempio: dividi la voce, oppure usa un blocco «prepara» prima dell’esempio')
    else voce.codice = { lingua: b.lingua, testo: tok.testo, riga: tok.riga }
  }
}

function leggiRicetta(voce, token, errore) {
  const stato = { righe: [], pausa: false }
  let sezione = null // null (prima dei passi) | passo | 'completo'
  let attesaCosa = false
  for (const tok of token) {
    if (tok.tipo === 'h3') {
      const p = /^(\d+)\.\s+(.+)$/.exec(tok.testo)
      if (p) {
        if (sezione === 'completo') errore(tok.riga, 'I passi vanno prima di «### Completo»')
        const atteso = voce.passi.length + 1
        if (Number(p[1]) !== atteso) errore(tok.riga, `Numero del passo sbagliato: ${p[1]}, mi aspettavo ${atteso}`)
        sezione = { titolo: p[2].trim(), cosa: null, codice: null, riga: tok.riga }
        voce.passi.push(sezione)
        attesaCosa = true
      } else if (tok.testo === 'Completo') {
        if (sezione === 'completo' || voce.completo) errore(tok.riga, '«### Completo» è ripetuto')
        sezione = 'completo'
      } else errore(tok.riga, `Sottotitolo non ammesso in una ricetta: «### ${tok.testo}» (usa «### N. Titolo» o «### Completo»)`)
      continue
    }
    if (sezione === null) {
      if (nota(voce, stato, tok, errore)) continue
      errore(tok.riga, 'Nella ricetta il codice va dentro un passo «### N. Titolo» o in «### Completo»')
      continue
    }
    if (tok.tipo === 'vuota') continue
    if (sezione === 'completo') {
      if (tok.tipo === 'riga') { errore(tok.riga, `In «### Completo» va solo il codice: «${tok.testo.trim()}»`); continue }
      const b = infoBlocco(tok.info)
      if (b.genere === 'senza') errore(tok.riga, `Blocco di codice senza lingua: scrivi ${tok.recinto}lingua`)
      else if (b.genere === 'invalido') errore(tok.riga, `Intestazione del blocco non valida «${tok.info}»`)
      else if (b.genere === 'prepara') {
        if (voce.completo) errore(tok.riga, 'Il blocco «prepara» va prima del codice completo')
        else voce.prepara.push({ lingua: b.lingua, testo: tok.testo, riga: tok.riga })
      } else if (b.genere === 'uscita') {
        if (!voce.completo) errore(tok.riga, 'Il blocco «uscita» va dopo il codice completo')
        else if (voce.uscita !== null) errore(tok.riga, 'C’è già un blocco «uscita» per questa ricetta')
        else voce.uscita = tok.testo
      } else if (voce.completo) errore(tok.riga, '«### Completo» contiene un solo programma')
      else voce.completo = { lingua: b.lingua, testo: tok.testo, riga: tok.riga }
      continue
    }
    // Dentro un passo: prima la riga «cosa:», poi al massimo un blocco di codice.
    if (tok.tipo === 'riga') {
      const c = /^cosa:[ \t]*(.*)$/.exec(tok.testo)
      if (attesaCosa && c && c[1].trim()) { sezione.cosa = c[1].trim(); attesaCosa = false }
      else errore(tok.riga, attesaCosa ? 'Il passo deve iniziare con una riga «cosa: …»' : `Testo non ammesso nel passo: «${tok.testo.trim()}»`)
      attesaCosa = false
      continue
    }
    if (attesaCosa) { errore(tok.riga, 'Il passo deve iniziare con una riga «cosa: …»'); attesaCosa = false }
    const b = infoBlocco(tok.info)
    if (b.genere === 'senza') errore(tok.riga, `Blocco di codice senza lingua: scrivi ${tok.recinto}lingua`)
    else if (b.genere !== 'esempio') errore(tok.riga, `Nei passi va solo un blocco «lingua» (non «${tok.info}»): «prepara» e «uscita» stanno in «### Completo»`)
    else if (sezione.codice) errore(tok.riga, 'Un passo ha al massimo un blocco di codice')
    else sezione.codice = { lingua: b.lingua, testo: tok.testo, riga: tok.riga }
  }
  for (const p of voce.passi) delete p.riga
}

function leggiAlgoritmo(voce, token, errore) {
  const stato = { righe: [], pausa: false }
  let inPassi = false, vistoCodice = false
  for (const tok of token) {
    if (tok.tipo === 'h3') {
      if (tok.testo === 'Passi' && !inPassi) inPassi = true
      else errore(tok.riga, tok.testo === 'Passi' ? '«### Passi» è ripetuto' : `Sottotitolo non ammesso in un algoritmo: «### ${tok.testo}» (solo «### Passi»)`)
      continue
    }
    if (!inPassi) {
      if (nota(voce, stato, tok, errore)) continue
      errore(tok.riga, 'Nell’algoritmo il codice va dopo «### Passi» e il suo elenco numerato')
      continue
    }
    if (tok.tipo === 'vuota') continue
    if (tok.tipo === 'riga') {
      const p = /^(\d+)\.\s+(.+)$/.exec(tok.testo)
      if (vistoCodice) errore(tok.riga, `Testo dopo il codice: «${tok.testo.trim()}»`)
      else if (!p) errore(tok.riga, `In «### Passi» va solo un elenco numerato «1. …»: «${tok.testo.trim()}»`)
      else {
        const atteso = voce.passiAlgoritmo.length + 1
        if (Number(p[1]) !== atteso) errore(tok.riga, `Numero del passo sbagliato: ${p[1]}, mi aspettavo ${atteso}`)
        voce.passiAlgoritmo.push(p[2].trim())
      }
      continue
    }
    const b = infoBlocco(tok.info)
    if (b.genere === 'senza') errore(tok.riga, `Blocco di codice senza lingua: scrivi ${tok.recinto}lingua`)
    else if (b.genere === 'invalido') errore(tok.riga, `Intestazione del blocco non valida «${tok.info}»`)
    else if (b.genere === 'prepara') {
      if (voce.varianti.length) errore(tok.riga, 'Il blocco «prepara» va prima delle varianti')
      else voce.prepara.push({ lingua: b.lingua, testo: tok.testo, riga: tok.riga })
    } else if (b.genere === 'uscita') {
      if (!voce.varianti.length) errore(tok.riga, 'Il blocco «uscita» va dopo almeno una variante')
      else if (voce.uscita !== null) errore(tok.riga, 'Un algoritmo ha un solo blocco «uscita», comune a tutte le varianti')
      else voce.uscita = tok.testo
    } else if (voce.varianti.some((v) => v.lingua === b.lingua)) errore(tok.riga, `Variante ripetuta per la lingua «${b.lingua}»`)
    else voce.varianti.push({ lingua: b.lingua, testo: tok.testo, riga: tok.riga })
    vistoCodice = true
  }
}

// ─────────────────────────────── _catalogo.md ───────────────────────────────

// Divide una riga di tabella in celle, rispettando \| e il codice in linea.
function celle(riga) {
  let s = riga.trim()
  if (s.startsWith('|')) s = s.slice(1)
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1)
  const out = []
  let cella = '', inCodice = false
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '\\' && s[i + 1] === '|') { cella += '|'; i++; continue }
    if (c === '`') inCodice = !inCodice
    if (c === '|' && !inCodice) { out.push(cella.trim()); cella = ''; continue }
    cella += c
  }
  out.push(cella.trim())
  return out
}

function leggiFileCatalogo(testo, { cat, file, problemi }) {
  const segnala = (livello, riga, messaggio) => problemi.push({ livello, file, riga, id: null, catalogo: cat.id, messaggio })
  const righe = spezzaRighe(testo)
  const { campi, fine } = intestazione(righe, CHIAVI_CATALOGO, segnala)
  if (!campi.catalogo) segnala('errore', 1, 'Manca «catalogo:» nell’intestazione')
  else if (campi.catalogo !== cat.id) segnala('errore', 1, `«catalogo: ${campi.catalogo}» non corrisponde alla cartella «${cat.id}»`)
  if (!campi.titolo) segnala('errore', 1, 'Manca «titolo:» nell’intestazione')
  else if (campi.titolo !== cat.titolo) segnala('avviso', 1, `Il titolo «${campi.titolo}» è diverso da quello del registro «${cat.titolo}»: vale quello del registro`)
  if (!campi.descrizione) segnala('errore', 1, 'Manca «descrizione:» nell’intestazione')
  cat.descrizione = campi.descrizione ?? null

  const token = tokenizza(righe, fine, (l, r, msg) => segnala(l, r, msg))
  let sezione = null, righeTabella = 0
  const viste = new Set()
  for (const tok of token) {
    if (tok.tipo === 'vuota') continue
    if (tok.tipo === 'h2') {
      if (!['Scheda', 'Fonti'].includes(tok.testo)) { segnala('errore', tok.riga, `Sezione non ammessa in _catalogo.md: «## ${tok.testo}» (solo «## Scheda» e «## Fonti»)`); sezione = 'ignora'; continue }
      if (viste.has(tok.testo)) segnala('errore', tok.riga, `Sezione ripetuta: «## ${tok.testo}»`)
      viste.add(tok.testo)
      sezione = tok.testo
      righeTabella = 0
      continue
    }
    if (sezione === 'ignora') continue
    if (tok.tipo !== 'riga' || sezione === null) { segnala('errore', tok.riga, 'Contenuto fuori dalle sezioni «## Scheda» e «## Fonti»'); continue }
    if (sezione === 'Scheda') {
      if (!tok.testo.trim().startsWith('|')) { segnala('errore', tok.riga, `In «## Scheda» va solo la tabella: «${tok.testo.trim()}»`); continue }
      righeTabella++
      if (righeTabella === 1) continue // intestazione | Voce | Valore |
      if (righeTabella === 2) {
        if (!/^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(tok.testo.trim())) segnala('errore', tok.riga, 'Manca la riga di separazione |---|---| sotto l’intestazione della tabella')
        continue
      }
      const c = celle(tok.testo)
      if (c.length !== 2 || !c[0] || !c[1]) segnala('errore', tok.riga, 'Ogni riga della scheda ha due celle piene: | Voce | Valore |')
      else cat.scheda.push([c[0], c[1]])
    } else {
      const f = /^[-*]\s+\[([^\]]+)\]\((\S+?)\)\s*$/.exec(tok.testo.trim())
      if (!f) segnala('errore', tok.riga, `In «## Fonti» va un elenco di collegamenti «- [titolo](https://…)»: «${tok.testo.trim()}»`)
      else cat.fonti.push({ titolo: f[1].trim(), url: f[2], riga: tok.riga })
    }
  }
}

// ─────────────────────────────── leggiContenuti ───────────────────────────────

export async function leggiContenuti({ radice = join(libro, 'contenuti'), catalogo, registro = join(libro, 'registro') } = {}) {
  const problemi = []
  const reg = await leggiRegistro(registro, problemi)
  const base = dirname(radice)
  const mostra = (p) => relative(base, p).split(sep).join('/')
  const cataloghi = [], argomenti = [], voci = []

  const tutti = reg.aree.flatMap((a) => a.cataloghi.map((c) => ({ c, a })))
  if (catalogo && !tutti.some(({ c }) => c.id === catalogo))
    problemi.push({ livello: 'errore', file: 'registro/aree.mjs', riga: 0, id: null, catalogo, messaggio: `Catalogo sconosciuto «${catalogo}»: non è in registro/aree.mjs` })

  if (!catalogo && existsSync(radice)) cartelleSconosciute(radice, reg, mostra, problemi)

  for (const { c, a } of tutti) {
    if (catalogo && c.id !== catalogo) continue
    const cartella = reg.cartella(a, c)
    const dir = join(radice, ...cartella.split('/'))
    const cat = {
      id: c.id, titolo: c.titolo, sigla: c.sigla, area: a.id, lingua: c.lingua, obiettivo: c.obiettivo,
      prova: c.prova, avvolgi: c.avvolgi ?? 'nessuno', collegati: c.collegati ?? [], descrizione: null, scheda: [], fonti: [],
      argomenti: [], cartella, presente: existsSync(dir), fileCatalogo: null,
    }
    cataloghi.push(cat)
    if (!cat.presente) continue
    const nomi = readdirSync(dir).filter((f) => f.endsWith('.md') && statSync(join(dir, f)).isFile()).sort()
    if (nomi.includes('_catalogo.md')) {
      cat.fileCatalogo = mostra(join(dir, '_catalogo.md'))
      leggiFileCatalogo(readFileSync(join(dir, '_catalogo.md'), 'utf8'), { cat, file: cat.fileCatalogo, problemi })
    }
    for (const nome of nomi) {
      if (nome.startsWith('_')) continue
      const file = mostra(join(dir, nome))
      if (!/^\d{2}-[a-z0-9-]+\.md$/.test(nome)) {
        problemi.push({ livello: 'errore', file, riga: 0, id: null, catalogo: cat.id, messaggio: `Nome del file non valido «${nome}»: usa NN-argomento.md (NN a due cifre)` })
        continue
      }
      const r = leggiFileArgomento(readFileSync(join(dir, nome), 'utf8'), { cat, file, nome, problemi })
      argomenti.push(r.argomento)
      cat.argomenti.push(r.argomento.id)
      voci.push(...r.voci)
    }
  }
  return {
    aree: reg.aree, cataloghi, argomenti, voci, problemi,
    registro: { concetti: reg.concetti, domini: reg.domini, sinonimi: reg.sinonimi, linguaggi: reg.linguaggi },
  }
}

function cartelleSconosciute(radice, reg, mostra, problemi) {
  const attese = new Map(reg.aree.map((a) => [`${a.n}-${a.id}`, new Set(a.cataloghi.map((c) => reg.cartella(a, c).split('/')[1]))]))
  for (const d of readdirSync(radice)) {
    const p = join(radice, d)
    if (!statSync(p).isDirectory()) continue
    if (!attese.has(d)) { problemi.push({ livello: 'avviso', file: mostra(p), riga: 0, id: null, catalogo: null, messaggio: `Cartella sconosciuta: non corrisponde a nessuna area di registro/aree.mjs` }); continue }
    for (const s of readdirSync(p))
      if (statSync(join(p, s)).isDirectory() && !attese.get(d).has(s))
        problemi.push({ livello: 'avviso', file: mostra(join(p, s)), riga: 0, id: null, catalogo: null, messaggio: `Cartella sconosciuta: non corrisponde a nessun catalogo dell’area` })
  }
}
