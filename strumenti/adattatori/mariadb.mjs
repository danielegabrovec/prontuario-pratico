// Un server MariaDB 12 usa e getta per il catalogo mysql (usato da sql.mjs).
//   mariadb-install-db --datadir in una cartella temporanea, mariadbd su una porta libera di
//   127.0.0.1 (utente root senza password, solo locale), arresto con mariadb-admin shutdown
//   alla fine (o kill se il processo esce di colpo). Ogni esempio riceve un database di lavoro
//   ricreato da zero con la rubrica (schema «### MySQL» di dataset.md se c’è, altrimenti quello
//   di rubrica.mjs). Client: mysql2 (installato in prova-ambiente).
//   I comandi sono divisi come farebbe il client (DELIMITER compreso) ed eseguiti uno alla volta;
//   l’uscita è il risultato dell’ultimo, come in sql.mjs. BOOLEAN è TINYINT: vale 1/0.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createServer } from 'node:net'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ambiente, ambienteFigli, breve, esegui as eseguiProcesso, nuovaCartella, rimuovi } from './comune.mjs'
import { scriptRubrica } from './rubrica.mjs'

export const BIN = 'C:\\Program Files\\MariaDB 12.3\\bin'
const exe = (n) => join(BIN, `${n}.exe`)
let server = null, avvio = null, mysql = null, laVersione = null

export function disponibile() { return existsSync(exe('mariadbd')) }

export function versione() {
  if (laVersione) return laVersione
  const r = spawnSync(exe('mariadbd'), ['--version'], { encoding: 'utf8', windowsHide: true })
  return (laVersione = `MariaDB ${/Ver\s+([\d.]+)/.exec(r.stdout ?? '')?.[1] ?? '?'}`)
}

const portaLibera = () => new Promise((ok, ko) => {
  const s = createServer()
  s.unref()
  s.on('error', ko)
  s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)) })
})

async function avvia() {
  if (!disponibile()) throw new Error(`MariaDB non trovato in ${BIN}`)
  mysql ??= await import(pathToFileURL(createRequire(join(ambiente, 'package.json')).resolve('mysql2/promise')).href)
  const dir = nuovaCartella('mariadb')
  const dati = join(dir, 'dati')
  const init = await eseguiProcesso(exe('mariadb-install-db'), [`--datadir=${dati}`], { env: ambienteFigli(), timeout: 120_000 })
  if (init.codice !== 0) throw new Error(`mariadb-install-db non riuscito: ${breve(init.stderr || init.stdout, 400)}`)
  const porta = await portaLibera()
  const log = join(dir, 'mariadb.log')
  const processo = spawn(exe('mariadbd'), [`--defaults-file=${join(dati, 'my.ini')}`, `--port=${porta}`, '--bind-address=127.0.0.1', `--log-error=${log}`,
    '--skip-name-resolve', '--innodb-flush-log-at-trx-commit=0', '--max-connections=200', '--character-set-server=utf8mb4'],
  { windowsHide: true, stdio: 'ignore', env: ambienteFigli() })
  server = { dir, porta, processo }
  process.once('exit', fermaSubito)
  // aspetta che accetti connessioni
  const limite = Date.now() + 60_000
  for (;;) {
    try {
      server.admin = await mysql.createConnection({ host: '127.0.0.1', port: porta, user: 'root', multipleStatements: true })
      break
    } catch (e) {
      if (Date.now() > limite || processo.exitCode !== null) throw new Error(`mariadbd non risponde: ${e.message}${existsSync(log) ? `\n${breve(readFileSync(log, 'utf8'), 300)}` : ''}`)
      await new Promise((r) => setTimeout(r, 200))
    }
  }
  return server
}
const pronto = () => (avvio ??= avvia())

const liberi = []
let creati = 0

export async function prendi() {
  const s = await pronto()
  const nome = liberi.pop() ?? `lavoro_${++creati}`
  const k = await mysql.createConnection({ host: '127.0.0.1', port: s.porta, user: 'root', multipleStatements: true })
  try {
    await k.query(`DROP DATABASE IF EXISTS ${nome}; CREATE DATABASE ${nome} CHARACTER SET utf8mb4; USE ${nome}; ${scriptRubrica('mysql')}`)
  } finally {
    await k.end().catch(() => {})
  }
  return { nome, porta: s.porta, rilascia: () => liberi.push(nome) }
}

// → { ok, uscita } | { ok: false, errore }
export async function esegui(prepara, testo) {
  const { dividiSql, mostra } = await import('./sql.mjs')
  const db = await prendi()
  let k
  try {
    k = await mysql.createConnection({ host: '127.0.0.1', port: db.porta, user: 'root', database: db.nome, multipleStatements: true, dateStrings: true, supportBigNumbers: true, bigNumberStrings: true })
    for (const p of prepara) for (const c of dividiSql(p)) await k.query(c)
    const comandi = dividiSql(testo)
    if (!comandi.length) return { ok: false, errore: 'Nessun comando SQL nell’esempio.' }
    let ultimo = null
    for (const c of comandi) {
      const [righe, campi] = await k.query({ sql: c, rowsAsArray: true })
      ultimo = { righe, campi }
    }
    // con più insiemi di risultati (CALL) conta l’ultimo che ha colonne
    let { righe, campi } = ultimo
    if (Array.isArray(campi) && Array.isArray(campi[0])) {
      const i = campi.map((x, j) => (Array.isArray(x) ? j : -1)).filter((j) => j >= 0).at(-1)
      righe = righe[i]
      campi = campi[i]
    }
    if (!Array.isArray(campi) || !campi.length) return { ok: true, uscita: 'Fatto' }
    return { ok: true, uscita: mostra(campi.map((f) => f.name), righe) }
  } catch (e) {
    return { ok: false, errore: String(e.sqlMessage ?? e.message).replace(/\blavoro_\d+\./g, '') }
  } finally {
    await k?.end().catch(() => {})
    db.rilascia()
  }
}

function fermaSubito() {
  if (server?.processo && server.processo.exitCode === null) try { spawnSync('taskkill', ['/pid', String(server.processo.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }) } catch {}
}

export async function ferma() {
  if (!avvio) return
  const s = server
  avvio = null
  server = null
  liberi.length = 0
  creati = 0
  if (!s) return
  try { await s.admin?.query('SHUTDOWN') } catch {}
  try { await s.admin?.end() } catch {}
  await new Promise((ok) => {
    if (s.processo.exitCode !== null) return ok()
    const t = setTimeout(() => { try { spawnSync('taskkill', ['/pid', String(s.processo.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }) } catch {} ok() }, 15_000)
    s.processo.once('exit', () => { clearTimeout(t); ok() })
  })
  process.removeListener('exit', fermaSubito)
  rimuovi(s.dir)
}
