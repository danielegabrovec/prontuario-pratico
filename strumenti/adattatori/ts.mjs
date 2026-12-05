// Controllo dei tipi (TypeScript 7, `tsc` nativo) per ts, tsx, jsx e per i js con `prova: compila`
// o dei cataloghi electron e tauri. Un solo `tsc -p` per gruppo (profilo × modo), con un file
// per esempio: ogni file è un modulo a sé (moduleDetection: force), quindi i nomi non si toccano.
//
//   modo  ts  → ts e tsx, `strict: true`
//         js  → js e jsx, `checkJs` senza strict (gli errori di null e di any impliciti non
//               contano); in più si ignora «Property 'x' does not exist on type 'HTMLElement'»
//               (e Element, EventTarget, Node): in JavaScript `getElementById(…).value` è normale.
//               Idem per l’unione `QueryResult` di mysql2: in TypeScript si sceglie il tipo con il
//               generico (`db.execute<ResultSetHeader>(…)`), in JavaScript no, quindi
//               `esito.insertId` e `for (const riga of righe)` sono normali.
//               `window` accetta proprietà qualsiasi (window.api di Electron).
//   profilo web      lib DOM + tipi di Node; React 19 (react, react-dom) se importato
//           next     come web + tipi di next (16)
//           rn       niente DOM; tipi veri di react-native (0.88)
//           electron DOM + Node + tipi di electron
//           tauri    DOM + @tauri-apps/api
// I pacchetti stanno in strumenti/node_modules e strumenti/prova-ambiente/node_modules: per
// questo i file del controllo vivono in strumenti/prova-ambiente/.tipi/ (la ricerca dei moduli
// risale le cartelle) e non in %TEMP%. La cartella viene cancellata alla fine.
//
// Moduli locali: un blocco `prepara` js/jsx/ts/tsx che comincia con `// file: Saluto.jsx`
// diventa un file accanto all’esempio (non viene messo in testa), così
// `import Saluto from './Saluto'` si risolve. Un esempio con file così ha una sua sottocartella
// nel controllo dei tipi; gli errori dentro quei file sono segnalati come «prepara (nome)».
//
// Dopo il controllo, solo per `prova: esegui`:
//   ts            → node --experimental-transform-types (o nel browser se usa document/window…)
//   tsx / jsx     → se esporta un componente `default`: esbuild + disegno lato server
//                   (renderToStaticMarkup: lo stesso disegno di renderToString, senza i
//                   segnaposto <!-- -->), zero errori in console; l’uscita è ciò che stampa il
//                   modulo seguito dall’HTML disegnato.
//                   Altrimenti il modulo viene solo eseguito.
//   rn, electron, tauri → non si eseguono: restano «compilato».
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { TIMEOUT_PRIMA, ambiente, ambienteFigli, breve, copiaCampioni, esegui, esitoProcesso, filePrepara, inParallelo, moduliAmbiente, moduliStrumenti, normalizza, nuovaCartella, preparaCartella, rimuovi } from './comune.mjs'
import { databaseSeServe, erroreNode, eseguiNode } from './js.mjs'
import { vaNelBrowser } from './indice.mjs'

const TSC = join(moduliStrumenti, 'typescript', 'bin', 'tsc')
const LAVORO = join(ambiente, '.tipi')
// .ts e .js come li scrive chi legge (in un .mts `<T>(x: T) => x` sarebbe vietato: TS7060);
// moduleDetection: force li rende comunque moduli, e per Node c’è un package.json "type": "module".
const ESTENSIONE = { ts: 'ts', tsx: 'tsx', js: 'js', jsx: 'jsx' }
const CON_DOM = ['ESNext', 'DOM', 'DOM.Iterable', 'DOM.AsyncIterable']

const PROFILI = {
  web: { lib: CON_DOM, types: ['node'] },
  next: { lib: CON_DOM, types: ['node'], extra: '/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n', senzaImmagini: true },
  rn: { lib: ['ESNext'], types: [], extra: '/// <reference types="react-native" />\n', nonEseguire: true },
  electron: { lib: CON_DOM, types: ['node'], nonEseguire: true },
  tauri: { lib: CON_DOM, types: [], nonEseguire: true },
}
export const profiloDi = (el) => ({ next: 'next', rn: 'rn', electron: 'electron', tauri: 'tauri' })[el.catalogo] ?? 'web'
const modoDi = (el) => (el.lingua === 'ts' || el.lingua === 'tsx' ? 'ts' : 'js')

const DICHIARAZIONI = `declare module '*.module.css' { const classi: { readonly [nome: string]: string }; export default classi }
declare module '*.css'
`
const IMMAGINI = ['svg', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'ico'].map((e) => `declare module '*.${e}' { const indirizzo: string; export default indirizzo }`).join('\n')
const WINDOW = 'interface Window { [chiave: string]: any }\n'
// Errori che in JavaScript non contano (vedi sopra).
const TOLLERATO_JS = /error TS2339: Property '[^']+' does not exist on type '(HTML\w*Element|Element|EventTarget|Node|ChildNode|ParentNode|Event|QueryResult)'|error TS2488: Type 'QueryResult' must have a '\[Symbol\.iterator\]\(\)' method/

let versioni

export default {
  nome: 'tipi',
  versione: '4', // 2: file .ts/.js (non più .mts/.mjs) · 3: prepara `// file: nome` = modulo locale; più pacchetti in prova-ambiente · 4: QueryResult di mysql2 tollerato in JS; drizzle-orm, @types/pg, redis, mongodb
  async strumento(elementi) {
    versioni ??= {
      ts: `TypeScript ${JSON.parse(readFileSync(join(moduliStrumenti, 'typescript', 'package.json'), 'utf8')).version}`,
      react: `React ${JSON.parse(readFileSync(join(moduliStrumenti, 'react', 'package.json'), 'utf8')).version}`,
    }
    const conReact = elementi?.some((e) => e.lingua === 'tsx' || e.lingua === 'jsx')
    return conReact ? `${versioni.ts} + ${versioni.react}` : versioni.ts
  },
  async prova(elementi, ctx) {
    pulisciVecchi()
    const giro = join(LAVORO, `giro-${process.pid}-${Date.now().toString(36)}`)
    const risultati = new Array(elementi.length)
    try {
      // 1. controllo dei tipi, un gruppo per profilo e modo
      const gruppi = new Map()
      elementi.forEach((el, i) => {
        const k = `${profiloDi(el)}-${modoDi(el)}`
        gruppi.set(k, [...(gruppi.get(k) ?? []), i])
      })
      await Promise.all([...gruppi].map(async ([k, indici]) => {
        const [profilo, modo] = k.split('-')
        const esiti = await controlla(join(giro, k), profilo, modo, indici.map((i) => elementi[i]))
        indici.forEach((i, j) => { risultati[i] = esiti[j] })
      }))
      // 2. esecuzione di quelli che l’hanno chiesta e hanno passato il controllo
      const daEseguire = elementi.map((el, i) => i).filter((i) => risultati[i].ok && elementi[i].prova === 'esegui' && !PROFILI[profiloDi(elementi[i])].nonEseguire && elementi[i].lingua !== 'js')
      await inParallelo(daEseguire, ctx.paralleli, async (i) => {
        const r = await eseguiUna(elementi[i], ctx)
        risultati[i] = { ...r, avvisi: r.avvisi ?? risultati[i].avvisi, ms: (risultati[i].ms ?? 0) + (r.ms ?? 0) }
      })
      return risultati
    } finally {
      if (!ctx.tieni) try { rmSync(giro, { recursive: true, force: true, maxRetries: 3 }) } catch {}
    }
  },
}

function pulisciVecchi() {
  if (!existsSync(LAVORO)) return
  const limite = Date.now() - 12 * 3600_000
  for (const n of readdirSync(LAVORO)) {
    try { if (statSync(join(LAVORO, n)).mtimeMs < limite) rmSync(join(LAVORO, n), { recursive: true, force: true }) } catch {}
  }
}

// Blocchi prepara js/jsx/ts/tsx con `// file: nome` nella prima riga: moduli locali dell’esempio.
const FAMIGLIA = ['js', 'jsx', 'ts', 'tsx']
const CON_NOME = /^\s*(?:\/\/|\/\*)\s*file:\s*[\w.\-/]+\s*(?:\*\/)?\s*$/i
const eModulo = (p) => FAMIGLIA.includes(p.lingua) && CON_NOME.test(p.testo.split('\n')[0] ?? '')
const moduliLocali = (el) => el.prepara.filter(eModulo).map(filePrepara)

// Testo del file da controllare: i blocchi prepara della stessa lingua in testa (non i moduli locali).
// Alias `@/` (Next.js, Vite): se l’esempio ha moduli locali, `from '@/lib/x'` diventa
// `from './lib/x'` (la radice del progetto è la cartella dell’esempio). Stessa riga: i numeri
// di riga non cambiano.
function sorgente(el) {
  const prima = el.prepara.filter((p) => !eModulo(p) && (p.lingua === el.lingua || (modoDi(el) === 'ts' && (p.lingua === 'ts' || p.lingua === 'tsx')))).map((p) => p.testo)
  const testa = prima.length ? `${prima.join('\n')}\n` : ''
  const testo = moduliLocali(el).length ? el.testo.replace(/((?:\bfrom|\bimport)\s*\(?\s*['"])@\//g, '$1./') : el.testo
  return { testo: `${testa}${testo}\n`, scarto: testa ? testa.split('\n').length - 1 : 0 }
}

async function controlla(dir, profilo, modo, elementi) {
  mkdirSync(dir, { recursive: true })
  const p = PROFILI[profilo]
  const file = elementi.map((el, i) => {
    const base = `v${String(i).padStart(4, '0')}`
    const locali = moduliLocali(el)
    // con moduli locali: sottocartella vNNNN/ con l’esempio e i suoi file
    const nome = `${locali.length ? `${base}/` : ''}${base}.${ESTENSIONE[el.lingua]}`
    if (locali.length) mkdirSync(join(dir, base), { recursive: true })
    for (const m of locali) {
      const dove = join(dir, base, ...m.nome.split('/'))
      mkdirSync(dirname(dove), { recursive: true })
      writeFileSync(dove, `${m.testo}\n`)
    }
    const { testo, scarto } = sorgente(el)
    writeFileSync(join(dir, nome), testo)
    return { nome, scarto, el }
  })
  writeFileSync(join(dir, 'globale.d.ts'), `${p.extra ?? ''}${DICHIARAZIONI}${p.senzaImmagini ? '' : IMMAGINI}\n${modo === 'js' && p.lib.includes('DOM') ? WINDOW : ''}`)
  const js = modo === 'js'
  writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ESNext', module: 'preserve', moduleResolution: 'bundler', moduleDetection: 'force',
      lib: p.lib, types: p.types, jsx: 'react-jsx', noEmit: true, skipLibCheck: true,
      strict: !js, allowJs: js, checkJs: js, allowImportingTsExtensions: true, resolveJsonModule: true,
      noUncheckedSideEffectImports: false, allowArbitraryExtensions: true, useDefineForClassFields: true,
    },
    include: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
  }, null, 2))
  const r = await esegui(process.execPath, [TSC, '-p', dir, '--pretty', 'false'], { cwd: dir, env: ambienteFigli(), timeout: TIMEOUT_PRIMA + elementi.length * 300 })
  const livello = (el) => (el.prova === 'sintassi' ? 'sintassi' : el.prova === 'esegui' && !PROFILI[profilo].nonEseguire && el.lingua !== 'js' ? 'eseguito' : 'compilato')
  if (r.scaduto || !r.avviato) return elementi.map((el) => ({ ok: false, livello: livello(el), errore: r.scaduto ? 'Tempo scaduto nel controllo dei tipi.' : `tsc non parte: ${r.stderr}` }))
  // errori: «vNNNN.ext(riga,col): error TSnnnn: …» (o «vNNNN/nome(…)» per gli esempi con
  // moduli locali) con eventuali righe di seguito rientrate
  const perFile = new Map(), generali = []
  let ultimo = null
  for (const riga of `${r.stdout}\n${r.stderr}`.replace(/\r/g, '').split('\n')) {
    const m = /^v(\d{4})(?:\.\w+|[\\/]([^(]+))\((\d+),(\d+)\): (error|warning) (TS\d+): (.*)$/.exec(riga)
    if (m) {
      const f = file[Number(m[1])]
      if (js && TOLLERATO_JS.test(riga)) { ultimo = null; continue }
      const locale = m[2] && m[2] !== f.nome.split('/').pop() ? m[2].replace(/\\/g, '/') : null
      const n = Number(m[3]) - f.scarto
      const dove = locale ? `prepara (${locale}, riga ${m[3]})` : n > 0 ? `voce.${ESTENSIONE[f.el.lingua]}(${n},${m[4]})` : 'prepara'
      const testo = `${dove}: ${m[5]} ${m[6]}: ${m[7]}`
      ultimo = [...(perFile.get(f.nome) ?? []), testo]
      perFile.set(f.nome, ultimo)
    } else if (/^\s+\S/.test(riga) && ultimo) {
      ultimo[ultimo.length - 1] += `\n${riga}`
    } else if (/error TS\d+/.test(riga)) {
      generali.push(riga.trim())
      ultimo = null
    }
  }
  const ms = r.ms / elementi.length
  return file.map(({ nome, el }) => {
    const e = [...(perFile.get(nome) ?? []), ...generali.filter((g) => !/^v\d{4}/.test(g))]
    if (e.length) return { ok: false, livello: livello(el), errore: breve(normalizza(e.join('\n'), [dir])), ms }
    return { ok: true, livello: livello(el), ms }
  })
}

// ─────────────────────────────── esecuzione ───────────────────────────────

let esbuild
const caricaEsbuild = async () => (esbuild ??= await import('esbuild'))

async function eseguiUna(el, ctx) {
  const dir = nuovaCartella(el.chiave)
  let pg = null
  try {
    pg = await databaseSeServe(el.testo)
    const env = ambienteFigli(pg?.db.env ?? {})
    copiaCampioni(el, dir)
    const prep = await preparaCartella(dir, el.prepara.filter((p) => p.lingua !== el.lingua && !eModulo(p)), el.lingua, { env })
    if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
    for (const m of moduliLocali(el)) {
      const dove = join(dir, ...m.nome.split('/'))
      mkdirSync(dirname(dove), { recursive: true })
      writeFileSync(dove, `${m.testo}\n`)
    }
    const { testo } = sorgente(el)
    if (el.lingua === 'ts' && vaNelBrowser(el)) {
      const { eseguiNelBrowser } = await import('./browser.mjs')
      const js = (await caricaEsbuild()).transformSync(testo, { loader: 'ts', format: 'esm', target: 'es2024' }).code
      return eseguiNelBrowser({ ...el, lingua: 'js', testo: js })
    }
    if (el.lingua === 'ts') {
      writeFileSync(join(dir, 'package.json'), '{ "type": "module" }\n')
      writeFileSync(join(dir, 'voce.ts'), testo)
      const r = await eseguiNode(dir, 'voce.ts', { env, argomenti: ['--experimental-transform-types'] })
      return { ...esitoProcesso(r, { percorsi: [dir], errore: erroreNode }), ms: r.ms }
    }
    // tsx / jsx: un pacchetto unico con esbuild (React compreso), poi node
    const ext = el.lingua
    writeFileSync(join(dir, `voce.${ext}`), testo)
    const disegna = /\bexport\s+default\b/.test(el.testo)
    const ingresso = disegna
      ? `import * as modulo from './voce.${ext}'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
const errori = []
const originale = console.error
console.error = (...a) => { errori.push(a.map(String).join(' ')); originale(...a) }
const html = renderToStaticMarkup(createElement(modulo.default))
console.log(html)
if (errori.length) process.exitCode = 1
`
      : `import './voce.${ext}'\n`
    try {
      await (await caricaEsbuild()).build({
        stdin: { contents: ingresso, resolveDir: dir, loader: 'js', sourcefile: 'disegna.mjs' },
        bundle: true, platform: 'node', format: 'esm', target: 'node24', jsx: 'automatic',
        outfile: join(dir, 'pacchetto.mjs'), nodePaths: [moduliAmbiente, moduliStrumenti], logLevel: 'silent',
        banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
        loader: { '.css': 'empty', '.svg': 'dataurl', '.png': 'dataurl', '.jpg': 'dataurl' },
      })
    } catch (e) {
      return { ok: false, livello: 'eseguito', errore: breve(normalizza((e.errors ?? []).map((x) => `${x.location ? `riga ${x.location.line}: ` : ''}${x.text}`).join('\n') || e.message, [dir])) }
    }
    const r = await eseguiNode(dir, 'pacchetto.mjs', { env })
    const esito = esitoProcesso(r, { percorsi: [dir], errore: erroreNode })
    // gli avvisi di React (chiavi mancanti, prop sbagliate…) contano come errori
    if (disegna && r.codice !== 0 && !r.scaduto) esito.errore = `Il componente si disegna con errori in console:\n${breve(normalizza(r.stderr, [dir]), 500)}`
    return { ...esito, ms: r.ms }
  } finally {
    pg?.db.rilascia()
    if (!ctx.tieni) rimuovi(dir)
  }
}
