// JavaScript in Node 24: `node voce.mjs` (modulo ES: import e await in cima ammessi).
//   Gli import «nudi» si trovano in strumenti/node_modules e prova-ambiente/node_modules
//   (prova-ambiente/risolvi-moduli.mjs). Se l’esempio importa `pg`, riceve un database
//   PostgreSQL con la rubrica: DATABASE_URL e PGHOST/PGPORT/PGUSER/PGDATABASE sono impostati.
//   prepara js → in testa al file, tranne quelli che cominciano con `// file: nome.js` (moduli
//   locali, scritti come file accanto all’esempio); altri blocchi → file o comandi (comune.mjs).
//   sintassi → node --check.   (compila e il codice da browser hanno altri adattatori: indice.mjs)
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ambiente, ambienteFigli, breve, copiaCampioni, esegui, esitoProcesso, filePrepara, inParallelo, nuovaCartella, preparaCartella, rimuovi } from './comune.mjs'

import { chiudiDatabase, prendiDatabase, rubricaSeServe } from './database.mjs'

const CON_NOME = /^\s*(?:\/\/|\/\*)\s*file:\s*[\w.\-/]+\s*(?:\*\/)?\s*$/i
const eModulo = (p) => p.lingua === 'js' && CON_NOME.test(p.testo.split('\n')[0] ?? '')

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

// Database per gli esempi che usano `pg` o nominano le variabili di database.mjs (DATABASE_URL,
// MARIADB_*, MONGODB_URI…): il programma avvia il server e le imposta. → { db: { env, rilascia } } | null
export async function databaseSeServe(testo) {
  const db = await prendiDatabase(testo, { extraPostgres: usaPostgres(testo) })
  return db ? { db } : null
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
        copiaCampioni(el, dir)
        const prep = await preparaCartella(dir, el.prepara.filter((p) => !eModulo(p)), 'js', { env })
        if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
        for (const m of el.prepara.filter(eModulo)) {
          const f = filePrepara(m)
          const dove = join(dir, ...f.nome.split('/'))
          mkdirSync(dirname(dove), { recursive: true })
          writeFileSync(dove, f.testo.endsWith('\n') ? f.testo : `${f.testo}\n`)
        }
        await rubricaSeServe(dir, el.testo)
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
    await chiudiDatabase()
    const postgres = await import('./postgres.mjs')
    await postgres.ferma()
  },
}
