// Un server MongoDB usa e getta per gli esempi che leggono MONGODB_URI (ondata 7, catalogo dbcodice).
//   Il binario ufficiale di mongod (8.2) sta in strumenti/prova-ambiente/mongo-bin, scaricato con
//   mongodb-memory-server (vedi _lavoro/PROVE-DOCUMENTI.md). Il server parte su una porta libera di
//   127.0.0.1, senza autenticazione, con i dati in una cartella temporanea; ogni esempio riceve un
//   nome di database nuovo (mai riusato) dentro MONGODB_URI. Se il binario manca, `disponibile()`
//   è falso e gli esempi che lo vogliono falliscono con un messaggio chiaro.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { createConnection, createServer } from 'node:net'
import { join } from 'node:path'
import { ambiente, ambienteFigli, breve, nuovaCartella, rimuovi } from './comune.mjs'

const CARTELLA = join(ambiente, 'mongo-bin')
let server = null, avvio = null, creati = 0

export function binario() {
  if (!existsSync(CARTELLA)) return null
  const f = readdirSync(CARTELLA).find((n) => /^mongod.*\.exe$/i.test(n))
  return f ? join(CARTELLA, f) : null
}
export const disponibile = () => binario() !== null

export function versione() {
  const b = binario()
  return `MongoDB ${/mongod-[\w]+-[\w]+-([\d.]+)\.exe/.exec(b ?? '')?.[1] ?? '?'}`
}

const portaLibera = () => new Promise((ok, ko) => {
  const s = createServer()
  s.unref()
  s.on('error', ko)
  s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)) })
})

const rispondeSu = (porta) => new Promise((ok) => {
  const c = createConnection({ host: '127.0.0.1', port: porta })
  c.on('connect', () => { c.destroy(); ok(true) })
  c.on('error', () => ok(false))
})

async function avvia() {
  const bin = binario()
  if (!bin) throw new Error(`mongod non trovato in ${CARTELLA}: vedi _lavoro/PROVE-DOCUMENTI.md (mongodb-memory-server)`)
  const dir = nuovaCartella('mongod')
  const dati = join(dir, 'dati')
  mkdirSync(dati)
  const porta = await portaLibera()
  const log = join(dir, 'mongod.log')
  const processo = spawn(bin, ['--dbpath', dati, '--port', String(porta), '--bind_ip', '127.0.0.1', '--logpath', log,
    '--wiredTigerCacheSizeGB', '0.25', '--setParameter', 'diagnosticDataCollectionEnabled=false'],
  { windowsHide: true, stdio: 'ignore', env: ambienteFigli() })
  server = { dir, porta, processo }
  process.once('exit', fermaSubito)
  const limite = Date.now() + 60_000
  while (!(await rispondeSu(porta))) {
    if (Date.now() > limite || processo.exitCode !== null) {
      throw new Error(`mongod non risponde${existsSync(log) ? `:\n${breve(readFileSync(log, 'utf8').split('\n').slice(-5).join('\n'), 400)}` : ''}`)
    }
    await new Promise((r) => setTimeout(r, 200))
  }
  return server
}

// → { nome, porta, url, rilascia() }
export async function prendi() {
  avvio ??= avvia()
  const s = await avvio
  const nome = `lavoro_${++creati}`
  return { nome, porta: s.porta, url: `mongodb://127.0.0.1:${s.porta}/${nome}`, rilascia: () => {} }
}

function fermaSubito() {
  if (server?.processo && server.processo.exitCode === null) try { spawnSync('taskkill', ['/pid', String(server.processo.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }) } catch {}
}

export async function ferma() {
  if (!avvio) return
  const s = server
  avvio = null
  server = null
  creati = 0
  if (!s) return
  await new Promise((ok) => {
    if (s.processo.exitCode !== null) return ok()
    const t = setTimeout(() => { fermaSubito.call(null); ok() }, 10_000)
    s.processo.once('exit', () => { clearTimeout(t); ok() })
    try { spawnSync('taskkill', ['/pid', String(s.processo.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' }) } catch {}
  })
  process.removeListener('exit', fermaSubito)
  rimuovi(s.dir)
}
