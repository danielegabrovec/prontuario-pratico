// SQL: ogni esempio parte da un database nuovo con la rubrica di registro/dataset.md.
//   catalogo sql    → SQLite E PostgreSQL 18; le due uscite devono coincidere
//   catalogo sqlite → solo SQLite (node:sqlite in memoria; chiavi esterne spente come nella CLI sqlite3)
//   catalogo pg     → solo PostgreSQL (cluster temporaneo, vedi postgres.mjs)
//   catalogo mysql  → MariaDB 12 (vedi mariadb.mjs), se disponibile
//   altri cataloghi → come sql
// `sql prepara` viene eseguito prima dell’esempio. L’uscita è il risultato dell’ultimo comando,
// a colonne allineate come `mostra` di React Pratico: intestazione, righe, celle separate da « | »,
// NULL per i valori mancanti; «Fatto» se l’ultimo comando non restituisce righe;
// intestazione + «(nessuna riga)» se è una SELECT vuota. Gli avvisi di PostgreSQL
// (RAISE NOTICE) precedono la tabella come «NOTICE:  testo».
import { DatabaseSync } from 'node:sqlite'
import { breve, inParallelo } from './comune.mjs'
import * as postgres from './postgres.mjs'
import { scriptRubrica } from './rubrica.mjs'

const MOTORI = { sql: ['sqlite', 'pg'], sqlite: ['sqlite'], pg: ['pg'], mysql: ['mysql'] }
const motoriDi = (el) => MOTORI[el.catalogo] ?? MOTORI.sql
const NOMI = { sqlite: 'SQLite', pg: 'PostgreSQL', mysql: 'MariaDB' }
const LIVELLO = { esegui: 'eseguito', compila: 'compilato', sintassi: 'sintassi' }

let versioneSqlite
const sqliteVersione = () => (versioneSqlite ??= `SQLite ${new DatabaseSync(':memory:').prepare('select sqlite_version() v').get().v}`)
let mariadb = null
const caricaMariadb = async () => (mariadb ??= await import('./mariadb.mjs'))

export default {
  nome: 'sql',
  versione: '1',
  async strumento(elementi) {
    const usati = new Set(elementi.flatMap(motoriDi))
    const parti = []
    if (usati.has('sqlite')) parti.push(sqliteVersione())
    if (usati.has('pg')) parti.push(postgres.versione())
    if (usati.has('mysql')) parti.push((await caricaMariadb()).versione())
    return parti.join(' + ')
  },
  async prova(elementi, ctx) {
    return inParallelo(elementi, ctx.paralleli, async (el) => {
      const t0 = performance.now()
      const prepara = el.prepara.filter((p) => p.lingua === 'sql').map((p) => p.testo)
      const motori = motoriDi(el)
      const esiti = {}
      for (const m of motori) {
        try {
          if (m === 'sqlite') esiti[m] = conSqlite(prepara, el.testo)
          else if (m === 'pg') esiti[m] = await conPostgres(prepara, el.testo)
          else esiti[m] = await (await caricaMariadb()).esegui(prepara, el.testo)
        } catch (e) {
          esiti[m] = { ok: false, errore: `${NOMI[m]} non disponibile: ${e.message}` }
        }
      }
      const livello = LIVELLO[el.prova] ?? 'eseguito'
      const ms = Math.round(performance.now() - t0)
      const strumento = motori.map((m) => (m === 'sqlite' ? sqliteVersione() : m === 'pg' ? postgres.versione() : mariadb?.versione?.() ?? 'MariaDB')).join(' + ')
      if (motori.length === 1) {
        const r = esiti[motori[0]]
        return { ok: r.ok, livello, uscita: r.uscita, errore: r.errore, ms, strumento }
      }
      const [a, b] = motori.map((m) => esiti[m])
      if (a.ok && b.ok) {
        if (a.uscita === b.uscita) return { ok: true, livello, uscita: a.uscita, ms, strumento }
        return { ok: false, rotto: true, livello, uscita: a.uscita, ms, strumento, errore: breve(`SQLite e PostgreSQL danno risultati diversi: nel catalogo sql l’esempio deve funzionare uguale in entrambi.\n--- SQLite\n${a.uscita}\n--- PostgreSQL\n${b.uscita}`) }
      }
      if (!a.ok && !b.ok) return { ok: false, livello, ms, strumento, errore: breve(`SQLite: ${a.errore}\nPostgreSQL: ${b.errore}`) }
      const [rotto, nome] = a.ok ? [b, 'PostgreSQL'] : [a, 'SQLite']
      return { ok: false, rotto: true, livello, ms, strumento, uscita: (a.ok ? a : b).uscita, errore: breve(`Funziona in ${a.ok ? 'SQLite' : 'PostgreSQL'} ma non in ${nome}: ${rotto.errore}`) }
    })
  },
  async chiudi() {
    await postgres.ferma()
    if (mariadb) await mariadb.ferma()
  },
}

// ─────────────────────────────── SQLite ───────────────────────────────

function conSqlite(prepara, testo) {
  const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false })
  try {
    db.exec(scriptRubrica('sqlite'))
    for (const p of prepara) db.exec(p)
    const comandi = dividiSql(testo)
    if (!comandi.length) return { ok: false, errore: 'Nessun comando SQL nell’esempio.' }
    for (const c of comandi.slice(0, -1)) db.exec(c)
    const ultimo = db.prepare(comandi.at(-1))
    const colonne = ultimo.columns().map((c) => c.name)
    if (!colonne.length) { ultimo.run(); return { ok: true, uscita: 'Fatto' } }
    ultimo.setReturnArrays(true)
    return { ok: true, uscita: mostra(colonne, ultimo.all()) }
  } catch (e) {
    return { ok: false, errore: e.message.replace(/^Error:\s*/, '') }
  } finally {
    try { db.close() } catch {}
  }
}

// ─────────────────────────────── PostgreSQL ───────────────────────────────

async function conPostgres(prepara, testo) {
  const db = await postgres.prendi()
  const k = db.client()
  const avvisi = []
  k.on('notice', (n) => avvisi.push(`${n.severity ?? 'NOTICE'}:  ${n.message}`))
  k.on('error', () => {})
  try {
    await k.connect()
    for (const p of prepara) await k.query(p)
    const r = await k.query({ text: testo, rowMode: 'array' })
    const ultimo = [r].flat().at(-1)
    const colonne = (ultimo?.fields ?? []).map((f) => f.name)
    const tabella = colonne.length ? mostra(colonne, ultimo.rows) : 'Fatto'
    return { ok: true, uscita: [...avvisi, tabella].join('\n') }
  } catch (e) {
    const riga = e.position ? ` (riga ${testo.slice(0, Number(e.position)).split('\n').length})` : ''
    return { ok: false, errore: `${e.message}${riga}${e.detail ? `\n${e.detail}` : ''}` }
  } finally {
    await k.end().catch(() => {})
    db.rilascia()
  }
}

// ─────────────────────────────── comuni ───────────────────────────────

export function cella(v) {
  if (v === null || v === undefined) return 'NULL'
  if (v instanceof Uint8Array) return `\\x${Buffer.from(v).toString('hex')}`
  if (v instanceof Date) return v.toISOString()
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

// Colonne allineate, come mostra() di React Pratico.
export function mostra(colonne, righe) {
  if (!righe.length) return `${colonne.join(' | ')}\n(nessuna riga)`
  const celle = [colonne, ...righe.map((r) => (Array.isArray(r) ? r : Object.values(r)).map(cella))]
  const larghe = colonne.map((_, i) => Math.max(...celle.map((c) => (c[i] ?? '').length)))
  return celle.map((c) => c.map((v, i) => (v ?? '').padEnd(larghe[i])).join(' | ').trimEnd()).join('\n')
}

// Divide uno script nei suoi comandi: rispetta stringhe '…' "…" `…`, commenti -- e /* */,
// stringhe $tag$…$tag$ di PostgreSQL e i corpi BEGIN … END dei trigger (anche con CASE … END).
// Gestisce `DELIMITER //` (client MySQL).
export function dividiSql(sql) {
  const comandi = []
  let inizio = 0, i = 0, prof = 0, delimitatore = ';'
  const n = sql.length
  const spingi = (fine) => {
    const c = sql.slice(inizio, fine).trim()
    if (c && c.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').trim()) comandi.push(c)
  }
  while (i < n) {
    const c = sql[i]
    if (sql.startsWith('--', i)) { const j = sql.indexOf('\n', i); i = j < 0 ? n : j; continue }
    if (sql.startsWith('/*', i)) { const j = sql.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; continue }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1
      while (j < n) {
        if (sql[j] === c) { if (sql[j + 1] === c) { j += 2; continue } break }
        j++
      }
      i = j + 1
      continue
    }
    if (c === '$') {
      const m = /^\$([A-Za-z_]\w*)?\$/.exec(sql.slice(i, i + 64))
      if (m) { const j = sql.indexOf(m[0], i + m[0].length); i = j < 0 ? n : j + m[0].length; continue }
    }
    // DELIMITER all’inizio di una riga (solo client MySQL)
    if ((i === 0 || sql[i - 1] === '\n') && /^DELIMITER\s+\S+/i.test(sql.slice(i, i + 30))) {
      spingi(i)
      const m = /^DELIMITER\s+(\S+)[^\n]*/i.exec(sql.slice(i))
      delimitatore = m[1]
      i += m[0].length
      inizio = i
      continue
    }
    if (/[A-Za-z_]/.test(c) && (i === 0 || !/[\w$]/.test(sql[i - 1]))) {
      const parola = /^[A-Za-z_]\w*/.exec(sql.slice(i, i + 40))[0].toUpperCase()
      if (/^\s*CREATE\s+(?:TEMP\w*\s+)?TRIGGER\b/i.test(sql.slice(inizio, i + parola.length)) && delimitatore === ';') {
        if (parola === 'BEGIN' || parola === 'CASE') prof++
        else if (parola === 'END') prof = Math.max(0, prof - 1)
      }
      i += parola.length
      continue
    }
    if (prof === 0 && sql.startsWith(delimitatore, i)) {
      spingi(delimitatore === ';' ? i + 1 : i)
      i += delimitatore.length
      inizio = i
      continue
    }
    i++
  }
  spingi(n)
  return comandi
}
