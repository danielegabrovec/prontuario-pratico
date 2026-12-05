// Go: `go run voce.go` (niente modulo: solo libreria standard).
//   Frammenti (niente `func main()`): `package main` e gli import in cima, le dichiarazioni
//   `func` e `type` di primo livello a livello di pacchetto, il resto dentro `func main()`.
//   Le direttive //line tengono i numeri di riga degli errori uguali a quelli dell’esempio.
//   prepara go → dichiarazioni in più in fondo al file; altri blocchi → file o comandi.
//   compila → go build; sintassi → gofmt -e.
//   Cache di compilazione in %TEMP%\prontuario-prove\.go-cache (resta fra un giro e l’altro).
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { TIMEOUT_PRIMA, ambienteFigli, chiedi, esegui, esitoProcesso, inParallelo, nuovaCartella, preparaCartella, radiceTemp, rimuovi, separaDichiarazioni } from './comune.mjs'

const MAIN = /\bfunc\s+main\s*\(\s*\)/
const DICHIARAZIONE = /^(func|type)\s/

export function avvolgiGo(testo, prima = [], file = 'voce.go') {
  const righe = testo.split('\n')
  const out = []
  const linea = (n) => out.push(`//line ${file}:${n}`)
  if (MAIN.test(testo)) {
    if (!/^\s*package\s+\w+/m.test(testo)) { out.push('package main'); linea(1) }
    out.push(...righe)
    if (prima.length) out.push(...prima)
    return out.join('\n')
  }
  out.push('package main', '')
  const resto = []
  for (let i = 0; i < righe.length; i++) {
    const r = righe[i]
    if (/^\s*package\s+\w+/.test(r)) continue
    if (/^\s*import\s*\($/.test(r)) {
      linea(i + 1)
      while (i < righe.length) { out.push(righe[i]); if (/^\s*\)\s*$/.test(righe[i])) break; i++ }
      continue
    }
    if (/^\s*import\s+(\w+\s+|\.\s+|_\s+)?"[^"]+"\s*$/.test(r)) { linea(i + 1); out.push(r); continue }
    resto.push({ r, n: i + 1 })
  }
  const { dichiarazioni, istruzioni } = separaDichiarazioni(resto.map((x) => x.r).join('\n'), DICHIARAZIONE, { backtick: true, annotazione: /^$a/ })
  const blocco = (indici) => {
    let atteso = -1
    for (const k of indici) {
      if (resto[k].n !== atteso) linea(resto[k].n)
      out.push(resto[k].r)
      atteso = resto[k].n + 1
    }
  }
  out.push('func main() {')
  blocco(istruzioni)
  out.push('}')
  for (const d of dichiarazioni) blocco(d)
  if (prima.length) out.push('//line prepara.go:1', ...prima)
  return out.join('\n')
}

let versione

export default {
  nome: 'go',
  versione: '1',
  async strumento() {
    versione ??= `Go ${/go(\d+\.\d+(?:\.\d+)?)/.exec(chiedi('go', ['version']))?.[1] ?? '?'}`
    return versione
  },
  async prova(elementi, ctx) {
    const cache = join(radiceTemp, '.go-cache')
    mkdirSync(cache, { recursive: true })
    // il primo da solo: riempie la cache della libreria standard (può volerci qualche secondo)
    const una = (el, timeout) => provaUna(el, ctx, cache, timeout)
    if (!elementi.length) return []
    const [prima, ...altre] = elementi
    const r0 = await una(prima, TIMEOUT_PRIMA)
    return [r0, ...(await inParallelo(altre, ctx.paralleli, (el) => una(el, 30_000)))]
  },
}

async function provaUna(el, ctx, cache, timeout) {
  const dir = nuovaCartella(el.chiave)
  try {
    const env = ambienteFigli({ GOCACHE: cache, GOTMPDIR: dir, GOTELEMETRY: 'off', GOFLAGS: '', GO111MODULE: 'on', GOTOOLCHAIN: 'local' })
    const prep = await preparaCartella(dir, el.prepara, 'go', { env })
    if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
    writeFileSync(join(dir, 'voce.go'), `${avvolgiGo(el.testo, prep.stessi)}\n`)
    const pulisci = (e) => e.split('\n').filter((r) => !/^# command-line-arguments/.test(r)).join('\n').trim()
    if (el.prova === 'sintassi') {
      const r = await esegui('gofmt', ['-e', '-l', 'voce.go'], { cwd: dir, env })
      return { ...esitoProcesso({ ...r, stdout: '' }, { livello: 'sintassi', percorsi: [dir], uscita: false, errore: pulisci }), ms: r.ms }
    }
    if (el.prova === 'compila') {
      const r = await esegui('go', ['build', '-o', 'voce.exe', 'voce.go'], { cwd: dir, env, timeout })
      return { ...esitoProcesso(r, { livello: 'compilato', percorsi: [dir], uscita: false, errore: pulisci }), ms: r.ms }
    }
    const r = await esegui('go', ['run', 'voce.go'], { cwd: dir, env, timeout })
    // go run stampa «exit status N» quando il programma esce con un codice diverso da zero
    const e = esitoProcesso(r, { percorsi: [dir], errore: (x) => pulisci(x).replace(/\nexit status \d+$/, '') })
    return { ...e, ms: r.ms }
  } finally {
    if (!ctx.tieni) rimuovi(dir)
  }
}
