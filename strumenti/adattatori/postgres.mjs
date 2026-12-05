// Un cluster PostgreSQL 18 usa e getta per le prove.
//   initdb (utente postgres, fiducia locale, UTF8, locale C) in una cartella temporanea,
//   avvio con pg_ctl su una porta libera SENZA collegare il suo output a una pipe
//   (gotcha: `pg_ctl start` in una pipe non ritorna mai). Ogni esempio riceve un database di
//   lavoro azzerato con la rubrica appena caricata (vedi prendi()). Il cluster si ferma alla
//   fine, anche dopo un errore (e con pg_ctl -m immediate se il processo esce di colpo).
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { join } from 'node:path'
import pg from 'pg'
import { ambienteFigli, breve, esegui, nuovaCartella, rimuovi } from './comune.mjs'
import { scriptRubrica } from './rubrica.mjs'

export const BIN = 'C:\\Program Files\\PostgreSQL\\18\\bin'
const exe = (n) => join(BIN, `${n}.exe`)

// Date, ore e array tornano come testo, come li stampa psql.
for (const tipo of [1082, 1083, 1114, 1184, 1186, 1266, 1009, 1007, 1016, 1000, 1015, 1231]) pg.types.setTypeParser(tipo, String)

let cluster = null // { dir, porta, admin, contatore }
let avvio = null

export function disponibile() { return existsSync(exe('initdb')) }

let laVersione
export function versione() {
  if (laVersione) return laVersione
  const r = spawnSync(exe('postgres'), ['--version'], { encoding: 'utf8', windowsHide: true })
  return (laVersione = (r.stdout || '').replace(/^postgres \(PostgreSQL\)\s*/, 'PostgreSQL ').trim() || 'PostgreSQL ?')
}

const portaLibera = () => new Promise((ok, ko) => {
  const s = createServer()
  s.unref()
  s.on('error', ko)
  s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)) })
})

function aspetta(comando, argomenti, opzioni = {}) {
  return new Promise((ok) => {
    const p = spawn(comando, argomenti, { windowsHide: true, stdio: 'ignore', env: ambienteFigli(), ...opzioni })
    p.on('error', (e) => ok({ codice: -1, errore: e.message }))
    p.on('exit', (codice) => ok({ codice }))
  })
}

async function avvia() {
  if (!disponibile()) throw new Error(`PostgreSQL 18 non trovato in ${BIN}`)
  const dir = nuovaCartella('postgres')
  const dati = join(dir, 'dati')
  // asincrono: un spawnSync qui bloccherebbe tutte le altre prove in corso
  const init = await esegui(exe('initdb'), ['-D', dati, '-U', 'postgres', '-A', 'trust', '-E', 'UTF8', '--locale=C', '--no-sync', '--no-instructions'],
    { env: ambienteFigli(), timeout: 120_000 })
  if (init.codice !== 0) throw new Error(`initdb non riuscito: ${breve(init.stderr || init.stdout, 400)}`)
  const porta = await portaLibera()
  const log = join(dir, 'postgres.log')
  const opzioni = `-p ${porta} -c listen_addresses=127.0.0.1 -c fsync=off -c synchronous_commit=off -c full_page_writes=off -c max_connections=200 -c lc_messages=C`
  const r = await aspetta(exe('pg_ctl'), ['-D', dati, '-l', log, '-o', opzioni, '-w', '-t', '60', 'start'])
  if (r.codice !== 0) {
    const testo = existsSync(log) ? readFileSync(log, 'utf8') : r.errore ?? ''
    throw new Error(`pg_ctl start non riuscito: ${breve(testo, 400)}`)
  }
  cluster = { dir, dati, porta, contatore: 0 }
  process.once('exit', fermaSubito)
  const admin = new pg.Client({ host: '127.0.0.1', port: porta, user: 'postgres', database: 'postgres' })
  await admin.connect()
  cluster.admin = admin
  return cluster
}

export async function pronto() {
  avvio ??= avvia()
  return avvio
}

// Database di lavoro riusati: uno per prova in corso. Prima di ogni esempio lo schema `public`
// (e ogni altro schema creato da un esempio precedente) viene buttato e la rubrica ricaricata:
// ~25 ms invece dei ~200 di un CREATE DATABASE. Le tabelle stanno in `public`, come per chi
// legge. Restano condivisi fra esempi solo gli oggetti globali del cluster (ruoli, tablespace).
const AZZERA = `DO $$ DECLARE s text; BEGIN
  FOR s IN SELECT nspname FROM pg_namespace WHERE nspname NOT LIKE 'pg\\_%' AND nspname <> 'information_schema' LOOP
    EXECUTE format('DROP SCHEMA %I CASCADE', s);
  END LOOP;
END $$;
CREATE SCHEMA public;
`
const liberi = []
let creati = 0
// CREATE DATABASE uno alla volta sulla connessione di servizio
let coda = Promise.resolve()
const inCoda = (f) => { const p = coda.then(f, f); coda = p.catch(() => {}); return p }

// → { nome, porta, url, env, client(), rilascia() }
export async function prendi() {
  const c = await pronto()
  let nome = liberi.pop()
  if (!nome) {
    nome = `lavoro_${++creati}`
    const n = nome
    await inCoda(() => c.admin.query(`CREATE DATABASE ${n} TEMPLATE template0 ENCODING 'UTF8' LOCALE 'C'`))
  }
  const client = () => new pg.Client({ host: '127.0.0.1', port: c.porta, user: 'postgres', database: nome, statement_timeout: 15_000 })
  const k = client()
  try {
    await k.connect()
    await k.query(AZZERA + scriptRubrica('pg'))
  } finally {
    await k.end().catch(() => {})
  }
  const url = `postgresql://postgres@127.0.0.1:${c.porta}/${nome}`
  return {
    nome, porta: c.porta, url, client,
    env: { DATABASE_URL: url, PGHOST: '127.0.0.1', PGPORT: String(c.porta), PGUSER: 'postgres', PGDATABASE: nome },
    rilascia: () => { if (!liberi.includes(nome)) liberi.push(nome) },
  }
}

function fermaSubito() {
  if (!cluster) return
  spawnSync(exe('pg_ctl'), ['-D', cluster.dati, '-m', 'immediate', '-w', 'stop'], { windowsHide: true, stdio: 'ignore' })
}

export async function ferma() {
  if (!cluster) { avvio = null; return }
  const c = cluster
  try { await c.admin?.end() } catch {}
  await aspetta(exe('pg_ctl'), ['-D', c.dati, '-m', 'fast', '-w', '-t', '30', 'stop'])
  process.removeListener('exit', fermaSubito)
  cluster = null
  avvio = null
  liberi.length = 0
  creati = 0
  rimuovi(c.dir)
}

export { pg }
