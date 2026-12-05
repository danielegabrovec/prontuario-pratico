// C: `gcc -std=c23 -Wall -Wextra` (MSYS2 UCRT64 nel PATH), poi esecuzione.
//   Frammenti (niente `main`): le righe #include vanno in cima, il resto dentro
//   `int main(void) { … return 0; }`. Con #line i numeri di riga degli errori restano quelli
//   dell’esempio. prepara c → in cima al file (fuori da main); altri blocchi → file o comandi.
//   compila → solo compilazione; sintassi → -fsyntax-only. Gli avvisi non fanno fallire:
//   finiscono in `avvisi`.
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { rubricaSeServe } from './database.mjs'
import { TIMEOUT_PRIMA, ambienteFigli, chiedi, copiaCampioni, esegui, esitoProcesso, inParallelo, nuovaCartella, preparaCartella, rimuovi, righeUtili } from './comune.mjs'

const INCLUDE = /^\s*#\s*(include|import)\b/

// → testo del file da compilare (programma.c), con #line che rimandano all’esempio originale
// salvato a parte come voce.c: così il compilatore mostra le righe giuste dell’esempio.
export function avvolgiC(testo, { cpp = false, file = 'voce.c', prima = [] } = {}) {
  const righe = testo.split('\n')
  const conMain = /\bmain\s*\(/.test(testo)
  const out = []
  const linea = (n) => out.push(`#line ${n} "${file}"`)
  if (conMain) {
    if (prima.length) out.push('#line 1 "prepara"', ...prima.flatMap((p) => p.split('\n')))
    linea(1)
    out.push(...righe)
    return out.join('\n')
  }
  righe.forEach((r, i) => { if (INCLUDE.test(r)) { linea(i + 1); out.push(r) } })
  if (prima.length) out.push('#line 1 "prepara"', ...prima.flatMap((p) => p.split('\n')))
  out.push(cpp ? 'int main() {' : 'int main(void) {')
  let atteso = -1
  righe.forEach((r, i) => {
    if (INCLUDE.test(r)) return
    if (i !== atteso) linea(i + 1)
    out.push(r)
    atteso = i + 1
  })
  out.push(cpp ? '}' : 'return 0;\n}')
  return out.join('\n')
}

// Opzioni in più (per ftxui.mjs; c e cpp non le usano):
//   librerie  sempre aggiunte al collegamento (dopo quelle decise dal codice)
//   versione  versione dell’adattatore (predefinita '1')
//   extra     testo aggiunto al nome dello strumento («GCC 16.2.0 + FTXUI 7.0.3»)
//   pulisci   trasforma lo stdout del programma prima della normalizzazione
export function adattatoreC({ nome, compilatore, standard, estensione, cpp, librerie: sempre = [], versione: v = '1', extra, pulisci }) {
  let versione
  return {
    nome,
    versione: v,
    async strumento() {
      versione ??= `GCC ${/(\d+\.\d+\.\d+)/.exec(chiedi(compilatore, ['--version']))?.[1] ?? '?'}${extra ? ` + ${extra()}` : ''}`
      return versione
    },
    async prova(elementi, ctx) {
      return inParallelo(elementi, ctx.paralleli, async (el) => {
        const dir = nuovaCartella(el.chiave)
        try {
          const env = ambienteFigli()
          copiaCampioni(el, dir)
          const prep = await preparaCartella(dir, el.prepara, el.lingua, { env })
          if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
          await rubricaSeServe(dir, [el.testo, ...prep.stessi].join(String.fromCharCode(10)))
          const file = `voce.${estensione}`
          writeFileSync(join(dir, file), `${el.testo}\n`)
          const programma = `programma.${estensione}`
          writeFileSync(join(dir, programma), `${avvolgiC(el.testo, { cpp, file, prima: prep.stessi })}\n`)
          const opzioni = [`-std=${standard}`, '-Wall', '-Wextra', '-fdiagnostics-color=never']
          if (el.prova === 'sintassi') {
            const r = await esegui(compilatore, [...opzioni, '-fsyntax-only', programma], { cwd: dir, env, timeout: TIMEOUT_PRIMA })
            return { ...esitoProcesso(r, { livello: 'sintassi', percorsi: [dir], uscita: false, errore: (e) => righeUtili(e, /error|errore/) }), ms: r.ms }
          }
          // Le librerie si decidono guardando l'esempio E i blocchi `prepara` (che finiscono nello stesso programma).
          const tutto = [el.testo, ...(el.prepara ?? []).map((p) => p.testo ?? '')].join('\n')
          const librerie = cpp && /#\s*include\s*<(print|stacktrace)>|\bstd::(print|println)\b/.test(tutto) ? ['-lstdc++exp'] : []
          // SQLite della toolchain msys2: l'header c'è, la libreria va chiesta.
          if (/#\s*include\s*<sqlite3\.h>/.test(tutto)) librerie.push('-lsqlite3')
          librerie.push(...sempre)
          const c = await esegui(compilatore, [...opzioni, '-o', 'voce.exe', programma, ...librerie], { cwd: dir, env, timeout: TIMEOUT_PRIMA })
          const compilato = esitoProcesso(c, { livello: el.prova === 'esegui' ? 'eseguito' : 'compilato', percorsi: [dir], uscita: false, errore: (e) => righeUtili(e, /error|errore/) })
          if (!compilato.ok || el.prova !== 'esegui') return { ...compilato, ms: c.ms }
          const r = await esegui(join(dir, 'voce.exe'), [], { cwd: dir, env })
          if (pulisci) r.stdout = pulisci(r.stdout)
          const esito = esitoProcesso(r, { percorsi: [dir] })
          return { ...esito, avvisi: compilato.avvisi ?? esito.avvisi, ms: c.ms + r.ms }
        } finally {
          if (!ctx.tieni) rimuovi(dir)
        }
      })
    },
  }
}

export default adattatoreC({ nome: 'c', compilatore: 'gcc', standard: 'c23', estensione: 'c', cpp: false })
