// Tailwind CSS v4 (catalogo tailwind): esempi `html` (markup con le classi), `css` (foglio
// Tailwind, markup in `html prepara`) o `js` (markup in `html prepara`).
//   1. Foglio: l’esempio css e i blocchi `css prepara` senza `file:`; se nessuno contiene
//      `@import "tailwindcss"` lo si aggiunge in testa. Compilato con `compile()` del pacchetto
//      tailwindcss (strumenti/prova-ambiente/node_modules, solo JavaScript: niente CLI né oxide).
//      `@import "./altro.css"` si risolve con i `css prepara` che hanno `file: altro.css`.
//      `@plugin`/`@config` → errore: i plugin non sono installati (voce da segnare `doc`).
//   2. Candidati: tutte le parole del markup, degli script e del foglio (come fa lo scanner di
//      Tailwind): build() genera il CSS solo per quelle che sono classi vere.
//   3. Controllo: ogni classe degli attributi class="…" del markup (e degli argomenti letterali di
//      classList.add/toggle/replace negli script) deve produrre CSS (designSystem.candidatesToCss).
//      Eccezioni: group, peer, group/nome, peer/nome, dark; classi `js-…`; classi definite nel CSS
//      dell’esempio (selettore `.nome` in un blocco css o in <style>). Una classe che non produce
//      niente fa fallire la voce: è l’errore tipico (classe inventata o scritta male).
//   4. Pagina: come browser.mjs (Chromium, zero errori in console), con il CSS compilato al posto
//      dei blocchi css; l’uscita è ciò che stampano gli script.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { breve, filePrepara, inParallelo, moduliAmbiente } from './comune.mjs'
import browser, { provaNelBrowser, versioneDelBrowser } from './browser.mjs'

const RADICE_TW = join(moduliAmbiente, 'tailwindcss')
const CON_NOME = /^\s*(?:\/\/|#|<!--|\/\*)?\s*file:\s*/i
const nominato = (p) => CON_NOME.test(p.testo.split('\n')[0] ?? '')
const IMPORT_TW = /@import\s+(?:url\()?\s*["']tailwindcss["']/

let tw = null
const caricaTailwind = async () => (tw ??= await import(pathToFileURL(join(RADICE_TW, 'dist', 'lib.mjs')).href))
const versioneTw = () => JSON.parse(readFileSync(join(RADICE_TW, 'package.json'), 'utf8')).version

// file CSS del pacchetto: `tailwindcss`, `tailwindcss/theme(.css)`, `tailwindcss/preflight`…
const FILE_TW = { tailwindcss: 'index.css', theme: 'theme.css', preflight: 'preflight.css', utilities: 'utilities.css', index: 'index.css' }

function opzioniCompilazione(fileCss) {
  return {
    base: RADICE_TW,
    async loadStylesheet(id, base) {
      const m = /^tailwindcss(?:\/(\w+)(?:\.css)?)?$/.exec(id)
      if (m) {
        const f = join(RADICE_TW, FILE_TW[m[1] ?? 'tailwindcss'] ?? 'index.css')
        return { path: f, base: dirname(f), content: readFileSync(f, 'utf8') }
      }
      const nome = id.replace(/^\.\//, '')
      if (fileCss.has(nome)) return { path: `/${nome}`, base, content: fileCss.get(nome) }
      throw new Error(`@import «${id}»: il file non c’è (aggiungi un «css prepara» con «file: ${nome}»)`)
    },
    async loadModule(id) {
      throw new Error(`«${id}»: plugin e configurazioni JavaScript non sono installati nelle prove (segna la voce «prova: doc»)`)
    },
  }
}

// parole candidate, come lo scanner di Tailwind: tutto ciò che sta fra spazi e virgolette
export function candidati(testo) {
  const out = new Set()
  for (const pezzo of String(testo).split(/[\s"'`]+/)) {
    const p = pezzo.replace(/^[<>{}(),;=]+|[<>{}(),;=]+$/g, '')
    if (p && p.length < 200 && /[a-z]/i.test(p)) out.add(p)
  }
  return [...out]
}

// classi da controllare: attributi class="…" del markup e classList.add/toggle/replace('…')
export function classiUsate(markup, script = '') {
  const classi = []
  const righe = String(markup).split('\n')
  righe.forEach((riga, i) => {
    for (const m of riga.matchAll(/(?<![\w:-])class\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      for (const c of (m[1] ?? m[2]).split(/\s+/).filter(Boolean)) classi.push({ classe: c, riga: i + 1 })
    }
  })
  for (const m of String(script).matchAll(/classList\.(?:add|toggle|replace)\(([^)]*)\)/g)) {
    for (const s of m[1].matchAll(/'([^']*)'|"([^"]*)"/g)) for (const c of (s[1] ?? s[2]).split(/\s+/).filter(Boolean)) classi.push({ classe: c, riga: 0 })
  }
  return classi
}

// classi definite nel CSS dell’esempio (selettori .nome), fuori da commenti e stringhe
export function classiDefinite(css) {
  const pulito = String(css).replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"|'[^']*'/g, '""').replace(/url\([^)]*\)/g, '')
  return new Set([...pulito.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]))
}

const SEMPRE_AMMESSE = /^(group|peer)(\/[\w-]+)?$|^dark$|^js-/

const sistemi = new Map() // foglio → designSystem
async function sistemaDi(foglio, fileCss) {
  if (!sistemi.has(foglio)) sistemi.set(foglio, (await caricaTailwind()).__unstable__loadDesignSystem(foglio, opzioniCompilazione(fileCss)))
  return sistemi.get(foglio)
}

let versione
export default {
  nome: 'tailwind',
  versione: '1',
  async strumento() {
    versione ??= `Tailwind CSS ${versioneTw()} + ${await versioneDelBrowser()}`
    return versione
  },
  async prova(elementi, ctx) {
    await caricaTailwind()
    return inParallelo(elementi, Math.min(ctx.paralleli, 12), (el) => provaUna(el))
  },
  // il Chromium è quello di browser.mjs: va chiuso anche se l’adattatore browser non è stato usato
  async chiudi() { await browser.chiudi() },
}

async function provaUna(el) {
  const t0 = performance.now()
  const livello = el.prova === 'esegui' ? 'eseguito' : el.prova === 'compila' ? 'compilato' : 'sintassi'
  const fogli = [], fileCss = new Map(), markup = [], script = [], resto = []
  for (const p of el.prepara) {
    if (p.lingua === 'css' && nominato(p)) { const f = filePrepara(p); fileCss.set(f.nome, f.testo); continue }
    if (nominato(p)) { resto.push(p); continue }
    if (p.lingua === 'css') fogli.push(p.testo)
    else if (p.lingua === 'html') markup.push(p.testo)
    else if (p.lingua === 'js') { script.push(p.testo); resto.push(p) } else resto.push(p)
  }
  if (el.lingua === 'css') fogli.push(el.testo)
  if (el.lingua === 'js') script.push(el.testo)
  const html = el.lingua === 'html' ? el.testo : markup.join('\n')
  let foglio = fogli.join('\n')
  if (!IMPORT_TW.test(foglio)) foglio = `@import "tailwindcss";\n${foglio}`

  // 1. compilazione (candidati: le parole di tutto più le classi esatte degli attributi, che
  //    possono contenere apici: content-['x'])
  const tutteLeClassi = classiUsate(html, script.join('\n'))
  let css
  try {
    const compilatore = await (await caricaTailwind()).compile(foglio, opzioniCompilazione(fileCss))
    css = compilatore.build([...new Set([...candidati([html, ...script, foglio, ...fileCss.values()].join('\n')), ...tutteLeClassi.map((c) => c.classe)])])
  } catch (e) {
    return { ok: false, livello, errore: `Tailwind non compila il foglio: ${breve(e.message, 400)}`, ms: Math.round(performance.now() - t0) }
  }

  // 2. classi senza CSS
  const definite = classiDefinite([foglio, ...fileCss.values(), ...[...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1])].join('\n'))
  const usate = tutteLeClassi.filter((c) => !SEMPRE_AMMESSE.test(c.classe) && !definite.has(c.classe))
  if (usate.length) {
    const sistema = await sistemaDi(foglio, fileCss)
    const uniche = [...new Set(usate.map((c) => c.classe))]
    const regole = sistema.candidatesToCss(uniche)
    const vuote = uniche.filter((c, i) => !regole[i])
    if (vuote.length) {
      const dove = (c) => { const x = usate.find((u) => u.classe === c); return x?.riga ? ` (riga ${x.riga}${el.lingua === 'html' ? '' : ' del markup'})` : '' }
      return {
        ok: false, livello, ms: Math.round(performance.now() - t0),
        errore: breve(`Classi che non producono nessun CSS (inesistenti o scritte male): ${vuote.map((c) => `«${c}»${dove(c)}`).join(', ')}. Se una classe è voluta, definiscila in un «css prepara» (.nome {}) o usa il prefisso js-.`),
      }
    }
  }

  // 3. pagina nel browser, con il CSS compilato al posto dei blocchi css
  const pagina = {
    ...el,
    lingua: el.lingua === 'js' ? 'js' : 'html',
    testo: el.lingua === 'js' ? el.testo : html,
    prepara: [
      ...(el.lingua === 'js' ? [{ lingua: 'html', testo: html }] : []),
      { lingua: 'css', testo: css },
      ...resto,
    ],
  }
  const r = await provaNelBrowser(pagina)
  return { ...r, livello, ms: Math.round(performance.now() - t0) }
}
