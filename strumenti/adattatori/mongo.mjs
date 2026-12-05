// MongoDB (mongosh): controllo della sola sintassi come JavaScript (modulo ES, await in cima
// ammesso) con esbuild. I comandi propri della shell che non sono JavaScript — `use rubrica`,
// `show dbs`, `show collections`… — diventano commenti prima del controllo (le righe non si
// spostano). Lo stato è sempre «sintassi».
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { breve, moduliStrumenti } from './comune.mjs'

let esbuild
const COMANDI_SHELL = /^(\s*)(use|show|it|exit|quit|cls|help)(\s+[^\s(=.][^\n]*)?\s*;?\s*$/

export const senzaComandiShell = (t) => t.split('\n').map((r) => (COMANDI_SHELL.test(r) && !/^\s*(it|exit|quit|cls|help)\s*$/.test(r) ? `// ${r}` : r)).join('\n')

export default {
  nome: 'mongo',
  versione: '1',
  async strumento() {
    const v = JSON.parse(readFileSync(join(moduliStrumenti, 'esbuild', 'package.json'), 'utf8')).version
    return `esbuild ${v} (sintassi JavaScript di mongosh)`
  },
  async prova(elementi) {
    esbuild ??= await import('esbuild')
    return elementi.map((el) => {
      const t0 = performance.now()
      try {
        esbuild.transformSync(senzaComandiShell(el.testo), { loader: 'js', format: 'esm', target: 'esnext', logLevel: 'silent' })
        return { ok: true, livello: 'sintassi', ms: performance.now() - t0 }
      } catch (e) {
        const msg = (e.errors ?? []).map((x) => `${x.location ? `riga ${x.location.line}, colonna ${x.location.column + 1}: ` : ''}${x.text}`).join('\n') || e.message
        return { ok: false, livello: 'sintassi', errore: breve(msg), ms: performance.now() - t0 }
      }
    })
  },
}
