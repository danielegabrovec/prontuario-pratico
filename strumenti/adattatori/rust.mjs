// Rust (edizione 2024).
//   Solo libreria standard → `rustc --edition 2024 voce.rs`, poi esecuzione.
//   Cataloghi tokio, axum, tauri e voci che usano crate esterni (tokio, serde, rand, regex,
//   rusqlite…) → spazio di lavoro Cargo in strumenti/prova-ambiente/rust/: ogni esempio diventa
//   examples/<nome>.rs del pacchetto del suo catalogo e si compilano tutti insieme
//   (`cargo build --example … --keep-going`); poi si eseguono quelli con `prova: esegui`.
//   Tauri si compila soltanto (aprirebbe una finestra).
//   rusqlite (0.32, bundled) sta solo in prove-axum, accanto a sqlx: le voci di altri cataloghi
//   che lo usano (dbcodice, rust) vanno lì. Un esempio che apre `rubrica.db` senza creare lui
//   la tabella `contatti` trova nella sua cartella il file con la rubrica già caricata
//   (registro/dataset.md), come il database PostgreSQL di `pg` e psycopg.
// Frammenti (niente `fn main`): `use`, `#![…]` ed `extern crate` in cima, il resto dentro
// `fn main()`; con `.await` diventa `#[tokio::main] async fn main()`; se il frammento usa
// l’operatore `?`, main restituisce `Result<(), Box<dyn std::error::Error>>` e finisce con Ok(()).
// I numeri di riga degli errori sono riportati a quelli dell’esempio. Gli avvisi non fanno
// fallire: finiscono in `avvisi`. prepara rust → elementi in più in fondo al file.
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { TIMEOUT_PRIMA, ambiente, ambienteFigli, breve, chiedi, esegui, esitoProcesso, inParallelo, normalizza, nomeSicuro, nuovaCartella, preparaCartella, profondita, rimuovi } from './comune.mjs'
import { creaFileRubrica } from './rubrica.mjs'

export const SPAZIO = join(ambiente, 'rust')
const CARGO_HOME = join(SPAZIO, '.cargo-home')
const CRATE = /\b(tokio_util|tokio_stream|tokio|serde_json|serde|anyhow|thiserror|rand|regex|chrono|uuid|futures|bytes|tracing_subscriber|tracing|axum|tower_http|tower|tauri|rusqlite)::|#\[(tokio|tauri)::/
const PACCHETTI = { tokio: 'prove-tokio', axum: 'prove-axum', tauri: 'prove-tauri' }
const CON_RUSQLITE = /\brusqlite::/

// cargo se il catalogo lo chiede, se usa un crate esterno o se è un frammento con .await
// (che verrà avvolto in #[tokio::main])
export const usaCargo = (el) => Boolean(PACCHETTI[el.catalogo]) || CRATE.test(el.testo) ||
  (!/\bfn\s+main\s*\(/.test(el.testo) && /\.await\b/.test(soloCodice(el.testo)))

// ─────────────────────────────── avvolgimento ───────────────────────────────

// Toglie stringhe e commenti (per cercare `?` e `.await` solo nel codice).
const soloCodice = (t) => t.replace(/\/\/.*$/gm, '').replace(/r#*"[\s\S]*?"#*|"(?:\\.|[^"\\])*"/g, '""')

// → { codice, mappa: [riga dell’esempio per ogni riga del file | 0] }
export function avvolgiRust(testo, { prima = [], asincrono = false } = {}) {
  const righe = testo.split('\n')
  const out = [], mappa = []
  const metti = (r, n = 0) => { out.push(r); mappa.push(n) }
  if (/\bfn\s+main\s*\(/.test(testo)) {
    righe.forEach((r, i) => metti(r, i + 1))
    for (const p of prima) for (const r of p.split('\n')) metti(r)
    return { codice: out.join('\n'), mappa }
  }
  const prof = profondita(testo)
  const corpo = []
  for (let i = 0; i < righe.length; i++) {
    const r = righe[i]
    if (prof[i] === 0 && /^\s*(pub\s+)?(use\s|extern\s+crate\s)|^\s*#!\[/.test(r)) {
      // `use` su più righe: fino al punto e virgola
      while (i < righe.length) { metti(righe[i], i + 1); if (/;\s*(\/\/.*)?$/.test(righe[i]) || /^\s*#!\[.*\]\s*$/.test(righe[i])) break; i++ }
      continue
    }
    corpo.push({ r, n: i + 1 })
  }
  const codice = soloCodice(corpo.map((x) => x.r).join('\n'))
  const conAwait = asincrono || /\.await\b/.test(codice)
  const conPunto = /[\w)\]>]\?(?=\s*(?:[;.)?,]|$))/m.test(codice)
  metti(`${conAwait ? '#[tokio::main]\nasync ' : ''}fn main()${conPunto ? ' -> Result<(), Box<dyn std::error::Error>>' : ''} {`)
  if (conAwait) mappa.push(0) // la riga in più dell’attributo
  for (const x of corpo) metti(x.r, x.n)
  if (conPunto) {
    const ultimo = corpo.map((x) => x.r).join('\n').trimEnd()
    if (ultimo && !/[;}]$/.test(ultimo)) metti(';')
    metti('Ok(())')
  }
  metti('}')
  for (const p of prima) for (const r of p.split('\n')) metti(r)
  return { codice: out.join('\n'), mappa }
}

// Riporta ai numeri di riga dell’esempio: «voce.rs:12:5» e il margine «12 |» degli estratti.
export function rimappa(testo, file, mappa) {
  const nome = file.replace(/[.]/g, '\\.')
  let s = String(testo ?? '').replace(new RegExp(`${nome}:(\\d+):(\\d+)`, 'g'), (t, n, c) => (mappa[n - 1] ? `${file}:${mappa[n - 1]}:${c}` : t))
  s = s.replace(/^(\s*)(\d+)( \|)/gm, (t, sp, n, resto) => {
    const m = mappa[Number(n) - 1]
    if (!m) return t
    const nuovo = String(m)
    return `${' '.repeat(Math.max(0, sp.length + n.length - nuovo.length))}${nuovo}${resto}`
  })
  return s
}

// ─────────────────────────────── adattatore ───────────────────────────────

let versione

export default {
  nome: 'rust',
  versione: '2', // 2: rusqlite (in prove-axum) e rubrica.db già caricata
  async strumento(elementi) {
    versione ??= `Rust ${/rustc (\S+)/.exec(chiedi('rustc', ['--version']))?.[1] ?? '?'}`
    return elementi?.some(usaCargo) ? `${versione} (cargo)` : versione
  },
  async prova(elementi, ctx) {
    const risultati = new Array(elementi.length)
    const conCargo = [], conRustc = []
    elementi.forEach((el, i) => (usaCargo(el) ? conCargo : conRustc).push(i))
    const lavori = [inParallelo(conRustc, ctx.paralleli, (i) => conRustcUna(elementi[i], ctx)).then((r) => r.forEach((x, k) => { risultati[conRustc[k]] = x }))]
    if (conCargo.length) lavori.push(conCargoTutti(conCargo.map((i) => elementi[i]), ctx).then((r) => r.forEach((x, k) => { risultati[conCargo[k]] = x })))
    await Promise.all(lavori)
    return risultati
  },
}

async function conRustcUna(el, ctx) {
  const dir = nuovaCartella(el.chiave)
  try {
    const env = ambienteFigli()
    const prep = await preparaCartella(dir, el.prepara, 'rust', { env })
    if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
    const { codice, mappa } = avvolgiRust(el.testo, { prima: prep.stessi })
    writeFileSync(join(dir, 'voce.rs'), `${codice}\n`)
    const sistema = (t) => rimappa(t, 'voce.rs', mappa)
    const livello = { esegui: 'eseguito', compila: 'compilato', sintassi: 'sintassi' }[el.prova]
    const opzioni = ['--edition', '2024', '--color', 'never', '-C', 'debuginfo=0']
    const c = el.prova === 'esegui' || el.prova === 'compila'
      ? await esegui('rustc', [...opzioni, '-o', 'voce.exe', 'voce.rs'], { cwd: dir, env, timeout: TIMEOUT_PRIMA })
      : await esegui('rustc', [...opzioni, '--emit=metadata', '-o', 'voce.rmeta', 'voce.rs'], { cwd: dir, env, timeout: TIMEOUT_PRIMA })
    const compilato = esitoProcesso(c, { livello, percorsi: [dir], uscita: false, errore: (e) => erroriRust(sistema(e)) })
    if (compilato.avvisi) compilato.avvisi = breve(sistema(compilato.avvisi).replace(/\n*warning: \d+ warnings? emitted\s*$/, '')) || undefined
    if (!compilato.ok || el.prova !== 'esegui') return { ...compilato, ms: c.ms }
    const r = await esegui(join(dir, 'voce.exe'), [], { cwd: dir, env })
    const e = esitoProcesso(r, { percorsi: [dir], errore: (x) => sistema(x) })
    return { ...e, avvisi: compilato.avvisi ?? e.avvisi, ms: c.ms + r.ms }
  } finally {
    if (!ctx.tieni) rimuovi(dir)
  }
}

// Solo i blocchi «error…» del messaggio di rustc (gli avvisi stanno altrove).
function erroriRust(testo) {
  const blocchi = String(testo).split(/\n(?=(?:error|warning)(?:\[\w+\])?:)/)
  const errori = blocchi.filter((b) => /^error/.test(b) && !/^error: aborting due to/.test(b))
  return breve((errori.length ? errori : blocchi).join('\n').trim())
}

// ─────────────────────────────── cargo ───────────────────────────────

function pacchettoDi(el, forzato) { return forzato ?? PACCHETTI[el.catalogo] ?? (CON_RUSQLITE.test(el.testo) ? 'prove-axum' : 'prove-rust') }

// `rubrica.db` con la rubrica, se l’esempio lo apre senza creare la tabella e prepara non l’ha fatto.
async function rubricaSeServe(dir, testo) {
  const file = join(dir, 'rubrica.db')
  if (/"rubrica\.db"/.test(testo) && !/CREATE TABLE (IF NOT EXISTS )?contatti\b/i.test(testo) && !existsSync(file)) await creaFileRubrica(file)
}

function pulisciVecchiEsempi(cartella) {
  if (!existsSync(cartella)) return
  const limite = Date.now() - 24 * 3600_000
  for (const f of readdirSync(cartella)) {
    try { if (statSync(join(cartella, f)).mtimeMs < limite) rmSync(join(cartella, f), { force: true }) } catch {}
  }
}

// Opzioni (per slint.mjs; rust non le usa):
//   pacchetto  tutti gli esempi in questo pacchetto dello spazio di lavoro
//   trasforma  (codice) → codice con lo stesso numero di righe (es. una chiamata in testa a main)
export async function conCargoTutti(elementi, ctx, { pacchetto: forzato, trasforma } = {}) {
  const env = ambienteFigli({ CARGO_HOME, CARGO_TERM_COLOR: 'never', CARGO_INCREMENTAL: '0' })
  const prefisso = `e${process.pid.toString(36)}`
  const risultati = new Array(elementi.length)
  const perPacchetto = new Map()
  elementi.forEach((el, i) => perPacchetto.set(pacchettoDi(el, forzato), [...(perPacchetto.get(pacchettoDi(el, forzato)) ?? []), i]))
  for (const [pacchetto, indici] of perPacchetto) {
    const cartella = join(SPAZIO, pacchetto, 'examples')
    mkdirSync(cartella, { recursive: true })
    pulisciVecchiEsempi(cartella)
    const voci = []
    for (const i of indici) {
      const el = elementi[i]
      const nome = `${prefisso}_${nomeSicuro(el.chiave)}`.slice(0, 60)
      const prima = el.prepara.filter((p) => p.lingua === 'rust').map((p) => p.testo)
      const { codice, mappa } = avvolgiRust(el.testo, { prima, asincrono: false })
      writeFileSync(join(cartella, `${nome}.rs`), `${trasforma ? trasforma(codice) : codice}\n`)
      voci.push({ i, el, nome, mappa })
    }
    try {
      // prima compilazione delle dipendenze (tauri: alcuni minuti) → tempo molto più lungo
      const segno = join(SPAZIO, 'target', `.dipendenze-pronte-${pacchetto}`)
      const pronti = existsSync(segno)
      const timeout = pronti ? TIMEOUT_PRIMA + voci.length * 3_000 : 20 * 60_000
      if (!pronti) ctx.log(`  cargo: prima compilazione delle dipendenze di ${pacchetto} (può richiedere qualche minuto)…`)
      const t0 = performance.now()
      const r = await esegui('cargo', ['build', '-p', pacchetto, '--keep-going', '--message-format=json', ...voci.flatMap((v) => ['--example', v.nome])], { cwd: SPAZIO, env, timeout })
      if (!pronti && /"reason":"build-finished"/.test(r.stdout)) writeFileSync(segno, `${new Date().toISOString()}\n`)
      const msCompilazione = (performance.now() - t0) / voci.length
      const messaggi = new Map(voci.map((v) => [v.nome, { errori: [], avvisi: [], exe: null }]))
      for (const riga of r.stdout.split('\n')) {
        if (!riga.startsWith('{')) continue
        let m
        try { m = JSON.parse(riga) } catch { continue }
        const dove = messaggi.get(m.target?.name)
        if (!dove) continue
        if (m.reason === 'compiler-artifact' && m.executable) dove.exe = m.executable
        if (m.reason === 'compiler-message' && m.message?.rendered) {
          if (m.message.level === 'error') dove.errori.push(m.message.rendered)
          else if (m.message.level === 'warning') dove.avvisi.push(m.message.rendered)
        }
      }
      const generico = r.scaduto ? `Tempo scaduto durante cargo build (${Math.round(r.ms / 1000)} s).` : normalizza(r.stderr).split('\n').filter((x) => /^error/.test(x)).slice(0, 5).join('\n')
      await inParallelo(voci, ctx.paralleli, async (v) => {
        const m = messaggi.get(v.nome)
        const file = `${v.nome}.rs`
        const sistema = (t) => normalizza(rimappa(t, file, v.mappa).replaceAll(v.nome, 'voce').replace(/prove-\w+[\\/]examples[\\/]/g, ''), [SPAZIO])
        const avvisi = m.avvisi.filter((a) => !/warnings? emitted/.test(a)).map(sistema).join('\n').trim()
        const livello = { esegui: 'eseguito', compila: 'compilato', sintassi: 'sintassi' }[v.el.prova]
        if (m.errori.length || !m.exe) {
          const testo = m.errori.filter((e) => !/aborting due to/.test(e)).map(sistema).join('\n') || generico || 'Compilazione non riuscita.'
          risultati[v.i] = { ok: false, livello, errore: breve(testo), ms: msCompilazione }
          return
        }
        if (v.el.prova !== 'esegui' || pacchetto === 'prove-tauri') {
          risultati[v.i] = { ok: true, livello: pacchetto === 'prove-tauri' ? 'compilato' : livello, avvisi: avvisi ? breve(avvisi) : undefined, ms: msCompilazione }
          return
        }
        const dir = nuovaCartella(v.el.chiave)
        try {
          const prep = await preparaCartella(dir, v.el.prepara, 'rust', { env: ambienteFigli() })
          if (prep.errore) { risultati[v.i] = { ok: false, livello, errore: prep.errore }; return }
          await rubricaSeServe(dir, v.el.testo)
          const x = await esegui(m.exe, [], { cwd: dir, env: ambienteFigli() })
          const e = esitoProcesso(x, { percorsi: [dir], errore: (t) => sistema(t) })
          risultati[v.i] = { ...e, avvisi: avvisi ? breve(avvisi) : e.avvisi, ms: msCompilazione + x.ms }
        } finally {
          if (!ctx.tieni) rimuovi(dir)
        }
      })
    } finally {
      for (const v of voci) rmSync(join(cartella, `${v.nome}.rs`), { force: true })
      // gli eseguibili di questi esempi non servono più: non lasciarli accumulare in target/
      const binari = join(SPAZIO, 'target', 'debug', 'examples')
      if (existsSync(binari)) for (const f of readdirSync(binari)) if (f.startsWith(`${prefisso}_`) && voci.some((v) => f.startsWith(v.nome))) rmSync(join(binari, f), { force: true, recursive: true })
    }
  }
  return risultati
}
