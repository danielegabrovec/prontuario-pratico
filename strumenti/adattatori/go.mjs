// Go: `go run voce.go` (niente modulo: solo libreria standard).
//   Frammenti (niente `func main()`): `package main` e gli import in cima, le dichiarazioni
//   `func` e `type` di primo livello a livello di pacchetto, il resto dentro `func main()`.
//   Le direttive //line tengono i numeri di riga degli errori uguali a quelli dell’esempio.
//   prepara go → dichiarazioni in più in fondo al file; altri blocchi → file o comandi.
//   compila → go build; sintassi → gofmt -e.
//   Cache di compilazione in %TEMP%\prontuario-prove\.go-cache (resta fra un giro e l’altro).
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { TIMEOUT_PRIMA, ambiente, ambienteFigli, chiedi, copiaCampioni, esegui, esitoProcesso, inParallelo, nuovaCartella, preparaCartella, radiceTemp, rimuovi, separaDichiarazioni } from './comune.mjs'
import { chiudiDatabase, prendiDatabase, rubricaSeServe } from './database.mjs'

// Pacchetti di terzi (excelize, fpdf, pdfcpu, goldmark, goquery, imaging, modernc.org/sqlite, pgx, GORM,
// mongo-driver, go-redis…): un solo modulo in prova-ambiente/go (go.mod e go.sum, elenco in
// dipendenze.go), con cache LOCALE in prova-ambiente/go-cache (moduli, compilazioni). Un esempio che
// importa un percorso con il dominio (github.com/…, gorm.io/…, modernc.org/…) viene compilato in una
// cartella che contiene una COPIA di quel go.mod e go.sum, senza rete (GOPROXY=off): un pacchetto che
// non c’è dà «no required module provides package». Gli esempi con la sola libreria standard restano
// come prima (niente modulo, cache in %TEMP%).
const MODULO = join(ambiente, 'go')
const CACHE_LOCALE = join(ambiente, 'go-cache')
const IMPORT_ESTERNO = /^\s*(?:import\s+)?(?:[\w.]+\s+)?"([a-z0-9-]+(?:\.[a-z0-9-]+)+\/[^"\s]*)"\s*$/im
export const usaModulo = (testo) => IMPORT_ESTERNO.test(testo) && existsSync(join(MODULO, 'go.mod'))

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
  versione: '2', // 2: pacchetti di terzi dal modulo prova-ambiente/go, file campione e database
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
  async chiudi() {
    await chiudiDatabase()
  },
}

async function provaUna(el, ctx, cache, timeout) {
  const dir = nuovaCartella(el.chiave)
  let db = null
  try {
    const sorgenti = [el.testo, ...el.prepara.filter((p) => p.lingua === 'go').map((p) => p.testo)].join('\n')
    const modulo = usaModulo(sorgenti)
    if (modulo) timeout = Math.max(timeout, 60_000) // moduli grandi (modernc.org/sqlite, mongo-driver): il collegamento è lento
    if (el.prova === 'esegui') db = await prendiDatabase(sorgenti)
    const env = ambienteFigli({ GOCACHE: modulo ? join(CACHE_LOCALE, 'build') : cache, GOTMPDIR: dir, GOTELEMETRY: 'off', GOFLAGS: '', GO111MODULE: 'on', GOTOOLCHAIN: 'local',
      ...(modulo ? { GOMODCACHE: join(CACHE_LOCALE, 'mod'), GOPATH: join(CACHE_LOCALE, 'gopath'), GOPROXY: 'off', GOSUMDB: 'off' } : {}), ...(db?.env ?? {}) })
    if (modulo) for (const f of ['go.mod', 'go.sum']) copyFileSync(join(MODULO, f), join(dir, f))
    copiaCampioni(el, dir)
    const prep = await preparaCartella(dir, el.prepara, 'go', { env })
    if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
    await rubricaSeServe(dir, sorgenti)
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
    db?.rilascia()
    if (!ctx.tieni) rimuovi(dir)
  }
}
