// JavaScript in Node 24: `node voce.mjs` (modulo ES: import e await in cima ammessi).
//   Gli import «nudi» si trovano in strumenti/node_modules e prova-ambiente/node_modules
//   (prova-ambiente/risolvi-moduli.mjs). Se l’esempio importa `pg`, riceve un database
//   PostgreSQL con la rubrica: DATABASE_URL e PGHOST/PGPORT/PGUSER/PGDATABASE sono impostati.
//   prepara js → in testa al file; altri blocchi → file o comandi (comune.mjs).
//   sintassi → node --check.   (compila e il codice da browser hanno altri adattatori: indice.mjs)
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ambiente, ambienteFigli, breve, esegui, esitoProcesso, inParallelo, nuovaCartella, preparaCartella, rimuovi } from './comune.mjs'

export const RISOLVI = pathToFileURL(join(ambiente, 'risolvi-moduli.mjs')).href
export const usaPostgres = (t) => /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*)['"]pg['"]/.test(t)

// Lo stack di Node senza le righe interne: resta posizione, codice e messaggio.
export function erroreNode(err, out) {
  const righe = String(err || out || '').split('\n')
    .filter((r) => !/^\s+at .*(node:internal|ModuleJob|async Promise\.all|process\.processTicksAndRejections)/.test(r) && !/^Node\.js v\d/.test(r))
  return breve(righe.join('\n').trim())
}

export async function eseguiNode(dir, file, { env, argomenti = [], timeout } = {}) {
  return esegui(process.execPath, ['--import', RISOLVI, '--disable-warning=ExperimentalWarning', ...argomenti, file], { cwd: dir, env, timeout })
}

// Database PostgreSQL per gli esempi che usano `pg` (o null).
export async function databaseSeServe(testo) {
  if (!usaPostgres(testo)) return null
  const postgres = await import('./postgres.mjs')
  return { db: await postgres.prendi(), postgres }
}

export default {
  nome: 'js',
  versione: '1',
  async strumento() { return `Node ${process.versions.node}` },
  async prova(elementi, ctx) {
    return inParallelo(elementi, ctx.paralleli, async (el) => {
      const dir = nuovaCartella(el.chiave)
      let pg = null
      try {
        if (el.prova === 'esegui') pg = await databaseSeServe(el.testo)
        const env = ambienteFigli(pg?.db.env ?? {})
        const prep = await preparaCartella(dir, el.prepara, 'js', { env })
        if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
        writeFileSync(join(dir, 'voce.mjs'), `${[...prep.stessi, el.testo].join('\n')}\n`)
        if (el.prova !== 'esegui') {
          const r = await esegui(process.execPath, ['--check', 'voce.mjs'], { cwd: dir, env })
          return { ...esitoProcesso(r, { livello: 'sintassi', percorsi: [dir], uscita: false, errore: erroreNode }), ms: r.ms }
        }
        const r = await eseguiNode(dir, 'voce.mjs', { env })
        return { ...esitoProcesso(r, { percorsi: [dir], errore: (e, o) => erroreNode(e, o) }), ms: r.ms }
      } finally {
        pg?.db.rilascia()
        if (!ctx.tieni) rimuovi(dir)
      }
    })
  },
  async chiudi() {
    const postgres = await import('./postgres.mjs')
    await postgres.ferma()
  },
}
