// La rubrica di registro/dataset.md, pronta da caricare in SQLite, PostgreSQL e MariaDB.
// Unica fonte: il file dataset.md (schema nelle sezioni «### SQLite» e «### PostgreSQL»,
// dati nelle righe `gruppi`, nella tabella dei contatti e nella riga `chiamate`).
// Se manca una sezione «### MySQL», per MariaDB si usa lo schema scritto qui sotto.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { libro } from './comune.mjs'

const SCHEMA_MYSQL = `
CREATE TABLE gruppi (id INT AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(100) NOT NULL UNIQUE);
CREATE TABLE contatti (id INT AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(100) NOT NULL, cognome VARCHAR(100), telefono VARCHAR(30), email VARCHAR(200), citta VARCHAR(100), gruppo_id INT, preferito BOOLEAN NOT NULL DEFAULT FALSE, nato DATE, FOREIGN KEY (gruppo_id) REFERENCES gruppi (id));
CREATE TABLE chiamate (id INT AUTO_INCREMENT PRIMARY KEY, contatto_id INT NOT NULL, giorno DATE NOT NULL, minuti INT NOT NULL, FOREIGN KEY (contatto_id) REFERENCES contatti (id));`

let dati

export function leggiRubrica(file = join(libro, 'registro', 'dataset.md')) {
  if (dati && !arguments.length) return dati
  const md = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  const sezione = (titolo) => {
    const m = new RegExp(`^###\\s+${titolo}\\s*\\n+\`\`\`sql\\n([\\s\\S]*?)\\n\`\`\``, 'mi').exec(md)
    return m ? m[1].trim() : null
  }
  const schema = { sqlite: sezione('SQLite'), pg: sezione('PostgreSQL'), mysql: sezione('MySQL') ?? SCHEMA_MYSQL.trim() }
  if (!schema.sqlite || !schema.pg) throw new Error('registro/dataset.md: mancano gli schemi «### SQLite» o «### PostgreSQL»')

  const rigaGruppi = /^`gruppi`:\s*(.+)$/m.exec(md)?.[1] ?? ''
  const gruppi = [...rigaGruppi.matchAll(/(\d+)\s+([^·\n]+?)\s*(?:·|$)/g)].map((m) => ({ id: Number(m[1]), nome: m[2].trim() }))

  // tabella dei contatti: la prima tabella markdown con intestazione «| id | nome | cognome …»
  const righe = md.split('\n')
  const inizio = righe.findIndex((r) => /^\|\s*id\s*\|\s*nome\s*\|\s*cognome/.test(r))
  const contatti = []
  if (inizio >= 0) {
    const colonne = celle(righe[inizio])
    for (let i = inizio + 2; i < righe.length && righe[i].startsWith('|'); i++) {
      const v = celle(righe[i])
      const c = {}
      colonne.forEach((col, k) => { c[col] = valore(v[k]) })
      c.id = Number(c.id)
      if (c.gruppo_id !== null) c.gruppo_id = Number(c.gruppo_id)
      contatti.push(c)
    }
  }
  const testoChiamate = /^`chiamate`[^:]*:\s*([\s\S]*?)\n\n/m.exec(md)?.[1] ?? ''
  const chiamate = [...testoChiamate.matchAll(/\((\d+),\s*([\d-]+),\s*(\d+)\)/g)].map((m, i) => ({ id: i + 1, contatto_id: Number(m[1]), giorno: m[2], minuti: Number(m[3]) }))
  if (!gruppi.length || !contatti.length || !chiamate.length) throw new Error(`registro/dataset.md: dati della rubrica non trovati (gruppi ${gruppi.length}, contatti ${contatti.length}, chiamate ${chiamate.length})`)
  const r = { schema, gruppi, contatti, chiamate }
  if (!arguments.length) dati = r
  return r
}

const celle = (riga) => riga.replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
function valore(v) {
  if (v === undefined || v === '' || v === 'NULL') return null
  if (v === 'vero') return true
  if (v === 'falso') return false
  return v
}

// Un file SQLite con la rubrica già caricata (per gli esempi che aprono `rubrica.db`).
export async function creaFileRubrica(file) {
  const { DatabaseSync } = await import('node:sqlite')
  const db = new DatabaseSync(file)
  try { db.exec(scriptRubrica('sqlite')) } finally { db.close() }
}

// Lo script SQL completo (schema + dati) per un motore: 'sqlite' | 'pg' | 'mysql'.
export function scriptRubrica(motore) {
  const { schema, gruppi, contatti, chiamate } = leggiRubrica()
  const lit = (v) => {
    if (v === null || v === undefined) return 'NULL'
    if (typeof v === 'boolean') return motore === 'sqlite' ? (v ? '1' : '0') : (v ? 'TRUE' : 'FALSE')
    if (typeof v === 'number') return String(v)
    return `'${String(v).replaceAll("'", "''")}'`
  }
  const inserisci = (tabella, righe) => {
    const col = Object.keys(righe[0])
    return `INSERT INTO ${tabella} (${col.join(', ')}) VALUES\n${righe.map((r) => `(${col.map((c) => lit(r[c])).join(', ')})`).join(',\n')};`
  }
  const parti = [schema[motore], inserisci('gruppi', gruppi), inserisci('contatti', contatti), inserisci('chiamate', chiamate)]
  if (motore === 'pg') for (const t of ['gruppi', 'contatti', 'chiamate']) parti.push(`SELECT setval(pg_get_serial_sequence('${t}', 'id'), (SELECT max(id) FROM ${t}));`)
  return parti.join('\n')
}
