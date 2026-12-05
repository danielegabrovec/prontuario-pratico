// Importazione del materiale vecchio nella grammatica del Prontuario Pratico.
//
//   node strumenti/importa.mjs            rigenera _lavoro/import/*.md e RIEPILOGO.md
//   node strumenti/importa.mjs --tsv f    scrive anche un elenco riga per riga (debug)
//
// Fonte A: ../Prontuario-Linguaggi (dati-*.js + mappa-colonne.js, caricati con `vm`).
// Fonte B: ../React Pratico/tabelle/*.mjs (importate con import()).
// Le fonti si leggono soltanto. L'esecuzione è deterministica: stessi file in, stessi file out.

import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tuttiICataloghi } from '../registro/aree.mjs'

const QUI = path.dirname(fileURLToPath(import.meta.url))
const RADICE = path.resolve(QUI, '..')
const FONTE_A = path.resolve(RADICE, '..', 'Prontuario-Linguaggi')
const FONTE_B = path.resolve(RADICE, '..', 'React Pratico', 'tabelle')
const USCITA = path.join(RADICE, '_lavoro', 'import')

const CATALOGHI = new Map(tuttiICataloghi().map((c) => [c.id, c]))
const SENZA = 'senza-catalogo'

// ---------------------------------------------------------------------------
// Instradamento: da vecchio argomento (o riga) a nuovo catalogo
// ---------------------------------------------------------------------------

const DEF_A = {
  javascript: 'js', typescript: 'ts', html: 'html', css: 'css', 'framework-web': 'react',
  python: 'py', sql: 'sql', cpp: 'cpp', csharp: 'cs', rust: 'rust', java: 'java', go: 'go',
  php: 'php', kotlin: 'kotlin', c: 'c', bash: 'bash', powershell: 'ps', git: 'git',
  strumenti: 'compilatori', swift: 'swift', dart: 'dart', formati: 'formati', http: 'http',
  docker: 'docker', 'web-integrazione': 'dom',
}

// Stringa = tutto l'argomento; array = una destinazione per ogni riga (null = predefinita).
const ROUTE_A = {
  'js-cap1-output': ['html', 'html', 'js', 'js', 'js', 'js', 'dom', 'dom', 'dom', 'js'],
  'js-cap9-10-bom-dom': 'dom',
  'js-cap11-eventi': 'dom',
  'js-cap12-intermedio': ['regex', 'regex', 'regex', 'js', 'js', 'dom', 'dom', 'js'],
  'js-cap13-14-async-canvas': ['js', 'js', 'js', 'dom', 'dom', 'dom', 'dom', 'dom'],
  'js-rete-errori': ['dom', 'dom', 'dom', 'js', 'js'],
  'js-node-npm': ['node', 'npm', 'npm', 'npm', 'node', 'node'],
  'js-test-debug': ['node', 'node', 'node', 'node', 'js'],
  'js-dom-form-url': ['dom', 'dom', 'dom', 'dom', 'js', 'js'],
  'js-ref-segnali-testo': ['dom', 'dom', 'js', 'js', 'js', 'js', 'dom'],
  'fw-react-hooks': ['react', 'react', 'react', 'react', 'react', 'react', 'jsx'],
  'fw-tailwind-next': [SENZA, SENZA, 'next', 'next', 'next'],
  'fw-electron-htmx': ['electron', 'electron', 'electron', SENZA, SENZA],
  'fw-build-diagnostica': ['next', 'next', 'next', 'electron', 'electron', 'electron'],
  'sql-agg-join-avanzate': [null, null, null, null, null, null, null, null, 'sqlite'],
  'sql-transazioni-parametri': ['sql', 'sql', 'sqlite', 'sqlite', 'sqlite'],
  'sql-cli-diagnostica': ['sqlite', 'sqlite', 'sqlite', 'pg', 'pg'],
  'sql-ref-date-viste': ['sqlite', 'pg', 'sql', 'sql'],
  'cpp-cmake-test': 'cmake',
  'cs-dotnet-cli': 'dotnet',
  'cs-test-debug': ['dotnet', 'cs', 'dotnet', 'cs', 'cs'],
  'rs-cargo-progetti': 'cargo',
  'rs-match-iter-gui': ['rust', 'rust', 'rust', 'rust', 'cargo', 'tauri'],
  'kt-strumenti': ['kotlin', 'kotlin', 'maven', 'maven', 'kotlin'],
  'tool-cmake': 'cmake',
  'tool-ref-build-selezione': 'cmake',
  'tool-web-diagnosi': ['dom', 'dom', 'dom', 'compilatori', 'compilatori', 'compilatori'],
  'formati-json-sintassi': 'json',
  'formati-leggere-validare': ['json', 'json', 'formati', 'json'],
  'formati-config-portabilita': ['json', 'formati', 'formati', 'json'],
  'formati-ref-schema-riferimenti': ['json', 'json', 'json', 'formati', 'formati', 'formati', 'formati', 'formati'],
  'web-rif-dati-richieste-e-typescript': ['dom', 'dom', 'dom', 'dom', 'dom', 'dom', 'ts', 'ts', 'ts', 'ts'],
}

// Motivazioni delle scelte non ovvie (vanno nel RIEPILOGO).
const NOTE_ROUTE = {
  'js-cap1-output': 'righe 1-2 (`<script>`) in html; alert, prompt, confirm in dom; console e commenti in js',
  'js-cap9-10-bom-dom': 'tutto DOM/BOM: dom',
  'js-cap11-eventi': 'eventi, mouse, tastiera, drag and drop: dom',
  'js-cap12-intermedio': 'regex nel catalogo regex; Web Storage e cookie in dom; strict mode, try/catch, JSON in js',
  'js-cap13-14-async-canvas': 'timer, Promise, async in js; fetch, FileReader, Geolocation, Canvas in dom',
  'js-rete-errori': 'fetch e AbortController in dom; Promise.all e try/catch in js',
  'js-node-npm': 'comandi `npm` in npm; `node`, `node:fs`, `process` in node',
  'js-test-debug': '`node --check/--test/--inspect-brk` e `node:test` in node; `debugger` in js',
  'js-dom-form-url': 'eventi, FormData, URL in dom; Intl in js',
  'js-ref-segnali-testo': 'AbortSignal e URL.canParse (legati a fetch e URL) in dom; microtask, Intl, normalize in js',
  'fw-react-hooks': 'tutto in react tranne «Liste e condizioni JSX» (jsx)',
  'fw-tailwind-next': 'classi Tailwind: nessun catalogo (_senza-catalogo.md); App Router in next',
  'fw-electron-htmx': 'Electron in electron; HTMX: nessun catalogo (_senza-catalogo.md)',
  'fw-build-diagnostica': 'next dev/build, eslint, loading.tsx in next; electron e devtools in electron',
  'sql-agg-join-avanzate': 'solo «Comandi CLI SQLite3» in sqlite',
  'sql-transazioni-parametri': 'parametri `?` di sqlite3, PRAGMA, STRICT in sqlite; BEGIN/SAVEPOINT in sql',
  'sql-cli-diagnostica': 'console sqlite3 e EXPLAIN QUERY PLAN in sqlite; EXPLAIN ANALYZE e psql in pg',
  'sql-ref-date-viste': '`date()` in sqlite, `DATE + intero` in pg; CREATE VIEW e RETURNING in sql',
  'cpp-cmake-test': 'CMake e CTest: cmake',
  'cpp-build-cli': 'resta in cpp (g++, clang++, cl): serve all’argomento «avvio» di C++',
  'cs-dotnet-cli': 'comandi `dotnet`: dotnet (invece di cs)',
  'cs-test-debug': '`dotnet new mstest` e `dotnet test` in dotnet; Assert, breakpoint, Debug in cs',
  'rs-cargo-progetti': 'comandi `cargo`: cargo (invece di rust)',
  'rs-match-iter-gui': 'match, iteratori, trait in rust; «Cargo CLI» in cargo; «Slint & Tauri» in tauri',
  'kt-strumenti': 'kotlinc e debugger in kotlin; `gradlew` in maven',
  'tool-fasi-build': '«Build e debug»: compilatori',
  'tool-cmake': 'CMake: cmake',
  'tool-gdb': 'GDB: compilatori',
  'tool-lldb': 'LLDB: compilatori',
  'tool-ide': 'Visual Studio e VS Code (debug): compilatori',
  'tool-web-diagnosi': 'DevTools Console/Network/Sources in dom; errori, test, build in compilatori',
  'tool-ref-debug-mirato': 'GDB: compilatori',
  'tool-ref-build-selezione': '`cmake --build --target`, `ctest -R`: cmake',
  'formati-json-sintassi': 'JSON: json',
  'formati-yaml-sintassi': 'YAML: formati',
  'formati-leggere-validare': 'JSON.parse, json.tool, JSON Schema in json; yaml.safe_load in formati',
  'formati-config-portabilita': 'chiavi univoche e sintassi valida in json; numero/stringa e `${NOME}` (YAML) in formati',
  'formati-ref-schema-riferimenti': 'JSON Schema e JSON Pointer in json; YAML in formati',
  'web-rif-dati-richieste-e-typescript': 'URLSearchParams, fetch, storage in dom; narrowing dei tipi DOM in ts',
}

// Il vecchio Maven/Gradle: ovunque compaia in java/kotlin.
const RX_MAVEN = /\b(mvn|gradlew?|gradle)\b/i

// Fonte B: (tabella, n. gruppo 1-based, n. riga 1-based) -> catalogo
const NOTE_ROUTE_B = []
function routeB(tab, g, r) {
  switch (tab) {
    case 'js':
      if (g === 13 || g === 15) return 'dom'
      if (g === 14) return r <= 2 ? 'js' : 'dom'
      if (g === 16) return 'regex'
      return 'js'
    case 'ts': return 'ts'
    case 'jsx':
      if ([5, 6, 7, 11].includes(g)) return 'react'
      if (g === 4 && r === 8) return 'react'
      return 'jsx'
    case 'tsx': return 'tsx'
    case 'sql': return 'sql'
    case 'sqlite': return g === 1 ? 'dbcodice' : 'sqlite'
    case 'postgresql': return g === 1 ? 'dbcodice' : 'pg'
    case 'html': return 'html'
    case 'css': return 'css'
    case 'terminale': return ['npm', 'ps', 'git', 'react'][g - 1]
    case 'errori':
      if (g === 1) return r === 1 ? 'ps' : 'npm'
      if (g === 2) return 'js'
      if (g === 3 || g === 4 || g === 6) return 'react'
      if (g === 5) return r === 4 ? 'http' : 'dom'
      return 'react'
  }
  throw new Error('tabella B sconosciuta: ' + tab)
}
const NOTE_B = {
  'js': 'gruppi «Richieste a un server» e «Pagina ed eventi» in dom; «Espressioni regolari» in regex; in «JSON e memoria del browser» JSON.stringify/parse in js, storage in dom; il resto in js',
  'ts': 'tutto in ts',
  'jsx': 'hook (gruppi «di ogni giorno» e «per casi particolari»), «Componenti di React», React Router e «Hook personale» in react; il resto in jsx',
  'tsx': 'tutto in tsx',
  'sql': 'tutto in sql',
  'sqlite': 'gruppo «Usarlo da Node» in dbcodice (codice JavaScript); il resto in sqlite',
  'postgresql': 'gruppo «Usarlo da Node» in dbcodice (codice JavaScript); il resto in pg',
  'html': 'tutto in html',
  'css': 'tutto in css (anche «CSS nei progetti React»)',
  'terminale': '«Il progetto» in npm; «Cartelle e file» in ps; «Salvare le versioni con Git» in git; «Dove metto questo file?» (testo sulla struttura del progetto) in react',
  'errori': '«Nel terminale»: `running scripts is disabled` in ps, le altre in npm; «Importazioni» in js; errori e avvisi di React e «Niente errori, ma non funziona» in react; «Rete e server»: fetch/CORS in dom, `500 Internal Server Error` in http',
}

// ---------------------------------------------------------------------------
// Lingue dei blocchi di codice
// ---------------------------------------------------------------------------

const LANG_DEF_A = {
  javascript: 'js', typescript: 'ts', html: 'html', css: 'css', 'framework-web': 'jsx', python: 'python',
  sql: 'sql', cpp: 'cpp', csharp: 'csharp', rust: 'rust', java: 'java', go: 'go', php: 'php',
  kotlin: 'kotlin', c: 'c', bash: 'bash', powershell: 'powershell', git: 'bash', strumenti: 'bash',
  swift: 'swift', dart: 'dart', formati: 'yaml', http: 'http', docker: 'bash', 'web-integrazione': 'js',
}
const LANG_TOPIC_DEF = { 'cpp-cmake-test': 'cmake', 'tool-cmake': 'cmake' }
// stringa = lingua fissa per tutto l'argomento; array = per riga (null = automatica)
const LANG_A = {
  'ts-compilazione': [null, null, null, null, 'json', null],
  'fw-tailwind-next': ['jsx', 'text', 'tsx', 'tsx', 'ts'],
  'fw-electron-htmx': ['js', 'js', 'js', 'html', 'html'],
  'fw-build-diagnostica': [null, null, 'tsx', null, 'js', 'js'],
  'sql-transazioni-parametri': [null, null, 'python', null, null],
  'tool-ide': 'text', 'tool-web-diagnosi': 'text', 'tool-gdb': 'text', 'tool-lldb': 'text', 'tool-ref-debug-mirato': 'text',
  'formati-json-sintassi': 'json',
  'formati-yaml-sintassi': 'yaml',
  'formati-leggere-validare': ['js', 'bash', 'python', 'json'],
  'formati-config-portabilita': ['json', 'yaml', 'yaml', 'json'],
  'formati-ref-schema-riferimenti': ['json', 'json', 'text', 'yaml', 'yaml', 'yaml', 'yaml', 'yaml'],
  'http-timeout-diagnosi': [null, null, null, null, null, 'text'],
}
const DBG_TOPICS = new Set(['cpp-debug-errori', 'c-compila-debug', 'java-toolchain', 'tool-gdb', 'tool-lldb', 'tool-ref-debug-mirato'])

const SHELL_HEADS = String.raw`npm(?:\.cmd)?|npx|pnpm|yarn|node|deno|bun|tsc|git|docker|dotnet|cargo|rustc|rustup|python3?|py|pip3?|java|javac|jshell|jar|kotlinc|kotlin|gradlew?|mvn|go\s+(?:build|run|test|fmt|mod|vet|get|install|version|env|clean|doc|list|generate|work)|gofmt|php|composer|swift|swiftc|dart|flutter|gcc|g\+\+|clang|clang\+\+|cl|make|ninja|cmake|ctest|cpack|gdb|lldb|valgrind|sqlite3|psql|pg_dump|curl(?:\.exe)?|\.\/\S+|\.\\\S+|cd|ls|dir|mkdir|rm|cp|mv|cat|echo|grep|find|chmod|sudo|code|winget|export|nginx|ssh|tar|unzip|zip|wget|touch|pwd|head|tail|sort|uniq|wc|sed|awk|xargs|kill|(?:Get|Set|New|Remove|Write|Invoke|Select|Out|Import|Export|Test|Start|Stop)-\S+|\$env:\S+`
const RX_SHELL = new RegExp('^(?:\\$\\s+)?(?:' + SHELL_HEADS + ')(?=\\s|$)')
const RX_PS = /\$env:|\bGet-|\bSet-|\bNew-|\bRemove-|\bWrite-|\bInvoke-|\.\\|\.exe\b|\.bat\b|\$[A-Za-z_]/
const RX_DBG = /^(?:break|tbreak|b|run|r|next|n|step|s|print|p|backtrace|bt|where|frame|f|continue|c|quit|q|info|watch|disable|enable|set|list|finish|up|down|display|x\/\S+|stop\s+(?:at|in)|locals|cont|clear|thread|breakpoint|target|process|expression|settings|disassemble)(?:\s|$)/

function isShellLine(l) {
  if (RX_SHELL.test(l)) return !/^\w+\s*[=(.[]/.test(l.replace(/^\$\s+/, '')) || /^(?:curl\.exe|npm\.cmd|\.\/|\.\\)/.test(l)
  return false
}

function guessLang(code, def, topicId, dbg) {
  const lines = code.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#') && !l.startsWith('//'))
  if (!lines.length) return def
  const shellLike = def !== 'bash' && def !== 'powershell'
  if (shellLike) {
    let okShell = true
    let prev = false
    for (const l of lines) {
      if (isShellLine(l)) prev = true
      else if (prev && /^(--?\w|[\w.:/\\"'$@%{}-]+)$/.test(l) && !/[;{}]/.test(l) && /^--?\w/.test(l)) prev = true
      else { okShell = false; break }
    }
    if (okShell && lines.some(isShellLine)) return RX_PS.test(code) ? 'powershell' : 'bash'
    if (dbg && lines.every((l) => RX_DBG.test(l))) return 'text'
    if (topicId.startsWith('sql-') && lines.every((l) => /^[.\\][A-Za-z]/.test(l))) return 'text'
  }
  if ((def === 'js' || def === 'ts') && /^\s*<!?[a-zA-Z]/.test(code)) return 'html'
  if (/^(FROM|RUN|COPY|CMD|EXPOSE|WORKDIR|ENTRYPOINT|ARG|ADD|USER|VOLUME|HEALTHCHECK)\s/.test(lines[0]) && topicId.startsWith('docker')) return 'dockerfile'
  if (/^services:/m.test(code) && topicId.startsWith('docker')) return 'yaml'
  if (topicId.startsWith('docker') && lines.length === 1 && /^https?:/.test(lines[0])) return 'text'
  if (topicId.startsWith('http') && def === 'http') {
    if (lines.every((l) => /^(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+\S+(?:\s+HTTP\/[\d.]+)?$/.test(l) || /^HTTP\/[\d.]+\s/.test(l) || /^[A-Za-z][A-Za-z0-9-]*:\s/.test(l) || l === '' || /^\{/.test(l))) {
      return 'http'
    }
  }
  if (def !== 'json' && /^[{[]/.test(code.trim())) {
    try { JSON.parse(code); return 'json' } catch { /* non è JSON */ }
  }
  return def
}

function reactLang(code) {
  return /:\s*Props\b|useRef<|useState<|<HTML\w+Element>|:\s*React\./.test(code) ? 'tsx' : 'jsx'
}

// ---------------------------------------------------------------------------
// HTML -> Markdown
// ---------------------------------------------------------------------------

const ENTITA = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: ' ', rarr: '→', larr: '←', hellip: '…', mdash: '—', ndash: '–', euro: '€' }
function decodifica(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
      return Number.isFinite(n) ? String.fromCodePoint(n) : m
    }
    return ENTITA[e.toLowerCase()] ?? m
  })
}

const NOTI = new Set(['code', 'pre', 'strong', 'b', 'em', 'i', 'span', 'div', 'mark', 'br', 'a', 'p', 'ul', 'ol', 'li', 'kbd', 'sup', 'sub', 'u', 'small', 's', 'del', 'ins'])

// Elementi: {k:'code',v} {k:'t',v} {k:'br'} {k:'b',on}
function elementi(html) {
  const out = []
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^<>]*)>/g
  let ultimo = 0
  let m
  const pezzi = []
  while ((m = re.exec(html)) !== null) {
    const tag = m[2].toLowerCase()
    if (!NOTI.has(tag)) continue
    if (m.index > ultimo) pezzi.push({ k: 't', v: html.slice(ultimo, m.index) })
    pezzi.push({ k: m[1] ? 'c' : 'o', tag })
    ultimo = re.lastIndex
  }
  if (ultimo < html.length) pezzi.push({ k: 't', v: html.slice(ultimo) })
  let incodice = false
  let buf = ''
  for (const p of pezzi) {
    if (incodice) {
      if (p.k === 't') buf += p.v
      else if (p.tag === 'br') buf += '\n'
      else if ((p.tag === 'code' || p.tag === 'pre') && p.k === 'c') {
        out.push({ k: 'code', v: decodifica(buf) })
        incodice = false
        buf = ''
      }
      continue
    }
    if (p.k === 't') out.push({ k: 't', v: decodifica(p.v) })
    else if (p.tag === 'code' || p.tag === 'pre') { if (p.k === 'o') { incodice = true; buf = '' } }
    else if (p.tag === 'br') out.push({ k: 'br' })
    else if (p.tag === 'strong' || p.tag === 'b') out.push({ k: 'b', on: p.k === 'o' })
  }
  if (incodice) out.push({ k: 'code', v: decodifica(buf) })
  return out
}

const spazi = (s) => s.replace(/\s+/g, ' ').trim()
const avvolgiTag = (s) => s.replace(/<\/?[A-Za-z][^<>]*>/g, (m) => '`' + m + '`')
function codiceInLinea(v) {
  v = spazi(v)
  if (!v) return ''
  return v.includes('`') ? '`` ' + v + ' ``' : '`' + v + '`'
}

function md(html) {
  let s = ''
  for (const e of elementi(html || '')) {
    if (e.k === 't') s += avvolgiTag(e.v)
    else if (e.k === 'code') s += codiceInLinea(e.v)
    else if (e.k === 'br') s += ' '
    else if (e.k === 'b') s += '**'
  }
  return spazi(s.replace(/\*\*\s*\*\*/g, ''))
}
function plain(html) {
  let s = ''
  for (const e of elementi(html || '')) {
    if (e.k === 't' || e.k === 'code') s += e.v
    else if (e.k === 'br') s += ' '
  }
  return spazi(s)
}
const haCodice = (html) => /<(?:code|pre)\b/i.test(html || '')
function codici(html) {
  return elementi(html || '').filter((e) => e.k === 'code').map((e) => e.v.replace(/^\s*\n/, '').replace(/\s+$/, '')).filter((v) => v.trim())
}
function fuoriDalCodice(html) {
  let s = ''
  for (const e of elementi(html || '')) if (e.k === 't') s += e.v
  return spazi(s)
}

function estraiNote(html) {
  const note = []
  const principale = (html || '').replace(/<div class=["']cell-note["']>([\s\S]*?)<\/div>/g, (_, dentro) => {
    const m = /^\s*<strong>([^<]*?):?\s*<\/strong>\s*([\s\S]*)$/.exec(dentro)
    note.push(m ? { label: spazi(decodifica(m[1])), html: m[2] } : { label: 'Nota', html: dentro })
    return ''
  })
  return { principale, note }
}

// ---------------------------------------------------------------------------
// Utilità: ancore, parole chiave, euristiche
// ---------------------------------------------------------------------------

const SIMBOLI = {
  '=': 'uguale', '&': 'and', '|': 'or', '!': 'not', '?': 'opz', '+': 'piu', '-': 'meno', '*': 'per', '/': 'diviso',
  '%': 'resto', '<': 'minore', '>': 'maggiore', ':': 'due-punti', '@': 'chiocciola', '#': 'cancelletto', '$': 'dollaro',
  '^': 'cappello', '~': 'tilde', '\\': 'backslash', '.': 'punto', ',': 'virgola', ';': 'punto-e-virgola', '{': 'graffa', '[': 'quadra', '(': 'tonda',
}
function slug(testo) {
  const t = testo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  let base = t.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  const visibili = t.replace(/\s+/g, '').length || 1
  const alfanumerici = (t.match(/[a-z0-9]/g) || []).length
  if (base.length < 3 || alfanumerici / visibili < 0.4) {
    const parti = []
    let cur = ''
    for (const ch of t) {
      if (/[a-z0-9]/.test(ch)) cur += ch
      else {
        if (cur) { parti.push(cur); cur = '' }
        if (SIMBOLI[ch] && !(parti.length && parti[parti.length - 1] === SIMBOLI[ch])) parti.push(SIMBOLI[ch])
      }
    }
    if (cur) parti.push(cur)
    base = parti.join('-').replace(/-+/g, '-').replace(/^-+|-+$/g, '')
  }
  if (base.length > 40) {
    base = base.slice(0, 40)
    const ultimo = base.lastIndexOf('-')
    if (ultimo >= 24) base = base.slice(0, ultimo)
    base = base.replace(/-+$/g, '')
  }
  return base
}

const STOP_IT = new Set(`il lo la i gli le un uno una di del dello della dei degli delle da dal dalla dai dalle in nel nella nei nelle su sul sulla per tra fra con senza e ed o oppure ma che chi cui non si è sono ha può puoi dopo prima anche come cosa fa fanno quando dove solo più meno ogni tutti tutte tutto questo questa quello quella ad al alla ai alle se allo agli
 all dall nell sull dell quell quest esempio esempi note nota usa usare uso serve usato usata dentro fuori ancora già sempre mai vale valgono rispetto invece quindi perché poi ecc via`.split(/\s+/))
const STOP = new Set([...STOP_IT, 'the', 'and', 'for', 'with', 'from'])

function paroleChiave(fonti, titolo, max = 12) {
  const tit = new Set(tokens(titolo))
  const out = []
  for (const f of fonti) {
    for (const t of tokens(f)) {
      if (tit.has(t) || out.includes(t)) continue
      out.push(t)
      if (out.length >= max) return out
    }
  }
  return out
}
// Se le parole ricavate sono meno di 3, si aggiungono quelle del titolo.
function completaCerca(cerca, titolo) {
  for (const t of tokens(titolo)) {
    if (cerca.length >= 3) break
    if (!cerca.includes(t)) cerca.push(t)
  }
}
function tokens(s) {
  return (s || '').toLowerCase()
    .split(/[^\p{L}\p{N}_.$#+-]+/u)
    .map((t) => t.replace(/^[.\-+#$]+|[.\-+]+$/g, ''))
    .filter((t) => t.length >= 3 && t.length <= 24 && /\p{L}/u.test(t) && !STOP.has(t))
}

// «Parametri e risultato», «Selettore di Classe (.)»: nomi, non sintassi.
function sembraProsa(testo) {
  if (!/\s/.test(testo)) return false
  if (/[<>=;{}[\]$@\\|*~^"`]/.test(testo)) return false
  if (/[A-Za-z]\.[A-Za-z]|\w\(/.test(testo)) return false
  return /^[A-ZÀ-Ý][a-zà-ÿ]{2,}/.test(testo)
}
function sembraTesto(codice) {
  const righe = codice.split('\n').filter((r) => r.trim())
  if (righe.length !== 1) return false
  const r = righe[0]
  if (/[()[\]{}=;<>:$#@\\/|*+`"']/.test(r)) return false
  const parole = r.trim().split(/\s+/)
  if (parole.length < 4) return false
  return parole.some((w) => STOP_IT.has(w.toLowerCase())) && !RX_SHELL.test(r)
}
const sintassiProbabile = (s) => /[()<>{}[\]=:;$@#.]/.test(s)

// ---------------------------------------------------------------------------
// Fonte A
// ---------------------------------------------------------------------------

function caricaA() {
  const win = {}
  const ctx = vm.createContext({ window: win, console })
  const files = fs.readdirSync(FONTE_A).filter((f) => /^(dati-.*|mappa-colonne)\.js$/.test(f)).sort()
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(FONTE_A, f), 'utf8'), ctx, { filename: f })
  const originali = [
    ...(win.LINGUAGGI_PARTE_1 || []), ...(win.LINGUAGGI_PARTE_2 || []), ...(win.LINGUAGGI_EXTRA || []),
    ...(win.LINGUAGGI_TERMINALI || []), ...(win.LINGUAGGI_STRUMENTI || []), ...(win.LINGUAGGI_MOBILE || []),
    ...(win.LINGUAGGI_FORMATI_RETE || []),
  ]
  const supplementi = [
    ...(win.LINGUAGGI_PRONTUARIO_WEB?.supplements || []), ...(win.LINGUAGGI_INTEGRAZIONI_WEB || []),
    ...(win.LINGUAGGI_INTEGRAZIONI_SISTEMI || []),
  ]
  const cataloghi = [...originali, ...(win.LINGUAGGI_PRONTUARIO_WEB?.catalogs || [])].map((c) => {
    const aggiunte = supplementi.filter((x) => x.catalogo === c.id)
    return { ...c, argomenti: [...c.argomenti, ...aggiunte.flatMap((x) => x.argomenti)] }
  })
  return { cataloghi, mappa: win.PRONTUARIO_COLONNE || {} }
}

const COLONNE = ['Argomento', 'Sezione', 'Titolo della funzione', 'Cosa fa la funzione', 'Esempio']
const eCinque = (arg) => arg.colonne.length === 5 && arg.colonne.every((n, i) => n === COLONNE[i])
const SUFFISSO_LINGUA = /\s+—\s+((?:HTML|CSS|JS|TS)(?:\s*\/\s*(?:HTML|CSS|JS|TS))*)\s*$/
const LINGUA_SUFFISSO = { HTML: 'html', CSS: 'css', JS: 'js', TS: 'ts' }

function pick(v, i) { return Array.isArray(v) ? v[i] : v }

function convertiA(cat, arg, src, i, mappa) {
  const dubbi = []
  const cinque = eCinque(arg)
  const mp = cinque
    ? { titleIndex: 2, descriptionIndex: 3, exampleIndex: 4, otherIndices: [] }
    : (mappa[arg.id] || { titleIndex: 0, descriptionIndex: 1, exampleIndex: 2, otherIndices: [3] })

  // Destinazione
  let target = pick(ROUTE_A[arg.id], i) ?? DEF_A[cat.id]
  if ((cat.id === 'java' || cat.id === 'kotlin') && RX_MAVEN.test(plain(src[mp.titleIndex]) + ' ' + plain(src[mp.exampleIndex])) && target === DEF_A[cat.id]) target = 'maven'

  // Colonne
  let ei = mp.exampleIndex
  if (!cinque && !haCodice(src[ei])) {
    const alt = mp.otherIndices.find((k) => haCodice(src[k]))
    if (alt !== undefined) ei = alt
    else if (haCodice(src[mp.titleIndex])) ei = mp.titleIndex
  }
  const usate = new Set([mp.titleIndex, mp.descriptionIndex, ei])
  let titoloHtml = src[mp.titleIndex] || ''
  let linguaSuffisso = null
  if (cat.id === 'web-integrazione') {
    const m = SUFFISSO_LINGUA.exec(plain(titoloHtml))
    if (m) {
      const sigle = m[1].split('/').map((x) => x.trim())
      linguaSuffisso = LINGUA_SUFFISSO[sigle[0]]
      if (sigle.length > 1) dubbi.push('più linguaggi in un blocco (' + m[1] + ')')
      titoloHtml = titoloHtml.replace(/\s*—\s*(?:HTML|CSS|JS|TS)(?:\s*\/\s*(?:HTML|CSS|JS|TS))*\s*(<\/code>)?\s*$/, '$1')
      if (SUFFISSO_LINGUA.test(plain(titoloHtml))) titoloHtml = titoloHtml.replace(SUFFISSO_LINGUA, '')
    }
  }
  const esHtml = src[ei] || titoloHtml
  const definizione = cinque ? undefined : mp.otherIndices.find((k) => k !== ei && haCodice(src[k]))
  let defHtml = null
  if (definizione !== undefined && plain(src[definizione]) !== plain(esHtml)) { defHtml = src[definizione]; usate.add(definizione) }
  const extra = []
  src.forEach((c, k) => {
    if (usate.has(k) || !c || (cinque && k < 2)) return
    if (plain(c) === plain(esHtml)) return
    extra.push({ label: spazi(arg.colonne[k]), html: c })
  })

  // Descrizione e note nelle celle
  const { principale: descHtml, note: noteCella } = estraiNote(src[mp.descriptionIndex] || '')
  const noteEsempio = estraiNote(esHtml)
  const esPulito = noteEsempio.principale
  noteCella.push(...noteEsempio.note)

  // Titolo
  const titoloPlain = plain(titoloHtml)
  let titolo
  let titoloProsa = false
  if (!titoloPlain) {
    const d = plain(descHtml).split(' ').slice(0, 6).join(' ')
    titolo = d || `Voce ${i + 1}`
    dubbi.push('titolo vuoto')
  } else if (haCodice(titoloHtml) && sembraProsa(titoloPlain)) { titolo = titoloPlain; titoloProsa = true }
  else titolo = md(titoloHtml).replace(/\*\*/g, '')
  titolo = titolo.replace(/\s*\{#.*$/, '')

  // Descrizione
  let cosa = md(descHtml)
  if (!cosa) { cosa = titoloPlain || titolo; dubbi.push('descrizione vuota') }

  // Codice
  const pezzi = codici(esPulito)
  const note = []
  let codice = ''
  let esempioTesto = false
  let usataSintassi = false
  if (pezzi.length) {
    codice = pezzi.join('\n')
    const fuori = fuoriDalCodice(esPulito)
    if (fuori) {
      const senzaSep = spazi(fuori.replace(/[/,;|→&]/g, ' '))
      if (senzaSep) {
        const dc = defHtml && !/header/i.test(arg.colonne[definizione]) ? codici(defHtml) : []
        if (dc.length) {
          // la cella Esempio è una frase con una parola in <code>; il codice vero è nella colonna di sintassi
          codice = dc.join('\n')
          usataSintassi = true
          dubbi.push('la cella Esempio è testo: come codice è usata la colonna di sintassi')
          note.push('Esempio originale: ' + md(esPulito))
        } else {
          dubbi.push('testo fuori dal codice nella cella Esempio')
          note.push('Esempio originale: ' + md(esPulito))
        }
      } else dubbi.push('esempio composto da più frammenti separati')
    }
  } else if (plain(esPulito)) {
    esempioTesto = true
    dubbi.push('esempio senza codice (solo testo)')
    note.push('Esempio: ' + md(esPulito))
  } else dubbi.push('nessun esempio')

  // Sintassi
  let sintassi = null
  if (defHtml && !usataSintassi) sintassi = plain(defHtml)
  else if (ei !== mp.titleIndex && haCodice(titoloHtml) && !titoloProsa && titoloPlain && titoloPlain !== plain(esPulito)) sintassi = titoloPlain
  if (sintassi && /^\.?[A-Za-zÀ-ÿ ]*$/.test(sintassi) && sembraProsa(sintassi)) sintassi = null

  // Note
  for (const n of noteCella) if (md(n.html)) note.unshift(`${n.label}: ${md(n.html)}`)
  for (const e of extra) { const t = md(e.html); if (t) note.push(`${e.label}: ${t}`) }

  // Lingua
  let lingua = null
  const fissa = LANG_A[arg.id]
  if (typeof fissa === 'string') lingua = fissa
  else if (Array.isArray(fissa) && fissa[i]) lingua = fissa[i]
  if (!lingua && linguaSuffisso) lingua = linguaSuffisso
  if (!lingua && codice) {
    let def = LANG_TOPIC_DEF[arg.id] || LANG_DEF_A[cat.id]
    if (cat.id === 'framework-web' && arg.id.startsWith('fw-react')) def = reactLang(codice)
    lingua = guessLang(codice, def, arg.id, DBG_TOPICS.has(arg.id))
  }
  if (codice && lingua !== 'text' && sembraTesto(codice)) dubbi.push('il codice sembra testo')

  // Parole chiave
  const sezione = cinque ? plain(src[1]) : ''
  const cat2 = /^Cap\.|^Riferimento analitico|^Fondamenti$|^Dati e funzioni$|^Esecuzione e strumenti$|^Debug e test$/.test(arg.categoria || '') ? '' : arg.categoria
  const cerca = paroleChiave([
    sezione, ...noteCella.map((n) => plain(n.html)), ...extra.map((e) => plain(e.html)), plain(descHtml),
    ...(arg.paroleChiave || []), plain(arg.titolo || '').replace(/^\d+\.\s*/, ''), cat2,
  ], titoloPlain || titolo, 12)
  completaCerca(cerca, titoloPlain || titolo)

  return {
    target, titolo, cosa, cerca: cerca.join(' '), sintassi, prova: null, ex: `pl:${cat.id}/${arg.id}#${i + 1}`,
    note, prepara: [], lingua: codice ? lingua : null, codice, dubbi,
    sorgente: { tipo: 'A', chiave: `${cat.id}/${arg.id}`, commento: `Prontuario-Linguaggi / ${cat.id} / ${plain(arg.titolo)}`, nota: arg.nota ? plain(arg.nota) : '' },
    esempioTesto,
  }
}

// ---------------------------------------------------------------------------
// Fonte B
// ---------------------------------------------------------------------------

const ORDINE_B = ['js', 'ts', 'jsx', 'tsx', 'sql', 'sqlite', 'postgresql', 'html', 'css', 'terminale', 'errori']
const LINGUA_B = { js: 'js', ts: 'ts', jsx: 'jsx', tsx: 'tsx', sql: 'sql', sqlite: 'sql', postgresql: 'sql', html: 'html', css: 'css' }

async function caricaB() {
  const tab = {}
  for (const nome of ORDINE_B) {
    const m = await import(pathToFileURL(path.join(FONTE_B, nome + '.mjs')).href)
    tab[nome] = m.tabelle
  }
  return tab
}

function convertiB(nome, gruppo, g, riga, r) {
  const dubbi = []
  const [titolo0, spiegazione, codice0, opz = {}] = riga
  const target = routeB(nome, g, r)
  const titolo = spazi(String(titolo0))
  let cosa = spazi(String(spiegazione || ''))
  if (!cosa) { cosa = titolo; dubbi.push('spiegazione vuota') }
  const codice = String(codice0 || '').replace(/\s+$/, '')
  let lingua
  const shell = () => (target === 'ps' || RX_PS.test(codice) ? 'powershell' : 'bash')
  if (opz.ling) lingua = { terminale: shell(), testo: 'text', js: 'js', json: 'json' }[opz.ling] || opz.ling
  else if (nome === 'terminale') lingua = shell()
  else if (nome === 'errori') lingua = target === 'react' ? 'jsx' : 'js'
  else lingua = LINGUA_B[nome]
  const prepara = []
  if (opz.html) prepara.push({ lingua: 'html', codice: String(opz.html) })
  const cerca = paroleChiave([...(opz.cerca ? String(opz.cerca).split(/\s+/) : []), plain(gruppo), cosa], titolo, 12)
  if (opz.cerca) {
    // le parole scelte dall'autore vengono prima, anche se ripetono il titolo
    const proprie = String(opz.cerca).split(/\s+/).filter(Boolean)
    for (const p of cerca) if (!proprie.includes(p) && proprie.length < 12) proprie.push(p)
    cerca.length = 0
    cerca.push(...proprie)
  }
  if (!cerca.length) cerca.push(...tokens(gruppo))
  completaCerca(cerca, titolo)
  return {
    target, titolo, cosa, cerca: cerca.join(' '),
    sintassi: sintassiProbabile(titolo) && !sembraProsa(titolo) ? titolo : null,
    prova: opz.fermo ? 'fermo' : null, ex: `rp:${nome}/${g}#${r}`,
    note: [], prepara, lingua: codice ? lingua : null, codice, dubbi,
    sorgente: { tipo: 'B', chiave: `${nome}/${g}`, commento: `React Pratico / tabelle / ${nome} / ${gruppo}`, nota: '' },
    esempioTesto: false,
  }
}

// ---------------------------------------------------------------------------
// Scrittura
// ---------------------------------------------------------------------------

function recinta(lingua, codice, attributo = '') {
  const f = codice.includes('```') ? '~~~~' : '```'
  return `${f}${lingua}${attributo ? ' ' + attributo : ''}\n${codice}\n${f}`
}

function rendi(voci, idFile, etichetta) {
  const usate = new Set()
  const righe = [`# Materiale importato per ${idFile} — ${voci.length} voci`, '']
  let precedente = null
  voci.forEach((v, n) => {
    if (v.sorgente.chiave !== precedente) {
      righe.push(`<!-- Fonte: ${v.sorgente.commento.replace(/--+/g, '-')} -->`)
      if (v.sorgente.nota) righe.push(`<!-- nota dell’argomento: ${v.sorgente.nota.replace(/--+/g, '-').slice(0, 400)} -->`)
      righe.push('')
      precedente = v.sorgente.chiave
    }
    let a = slug(v.titolo) || `voce-${n + 1}`
    if (usate.has(a)) {
      let k = 2
      while (usate.has(`${a.slice(0, 40 - String(k).length - 1)}-${k}`)) k++
      a = `${a.slice(0, 40 - String(k).length - 1)}-${k}`
    }
    usate.add(a)
    v.ancora = a
    for (const d of v.dubbi) righe.push(`<!-- dubbio: ${d.replace(/--+/g, '-')} -->`)
    righe.push(`## ${v.titolo} {#${a}}`)
    righe.push(`cosa: ${v.cosa}`)
    righe.push(`cerca: ${v.cerca}`)
    if (v.sintassi) righe.push(`sintassi: ${v.sintassi}`)
    if (v.prova) righe.push(`prova: ${v.prova}`)
    righe.push(`ex: ${v.ex}`)
    righe.push('')
    if (v.note.length) { righe.push(v.note.join('\n')); righe.push('') }
    for (const p of v.prepara) { righe.push(recinta(p.lingua, p.codice, 'prepara')); righe.push('') }
    if (v.codice) { righe.push(recinta(v.lingua, v.codice)); righe.push('') }
  })
  return righe.join('\n').replace(/\n{3,}/g, '\n\n').replace(/\s+$/, '') + '\n'
}

// ---------------------------------------------------------------------------
// Programma principale
// ---------------------------------------------------------------------------

const args = process.argv.slice(2)
const tsvPath = args.includes('--tsv') ? args[args.indexOf('--tsv') + 1] : null

const { cataloghi, mappa } = caricaA()
const tabB = await caricaB()

const voci = []
let lettiA = 0
let lettiB = 0
let scartate = 0
const elencoArgomenti = []
for (const cat of cataloghi) {
  for (const arg of cat.argomenti) {
    const instr = ROUTE_A[arg.id]
    if (Array.isArray(instr) && instr.length !== arg.righe.length) throw new Error(`${arg.id}: instradamento di ${instr.length} righe, l'argomento ne ha ${arg.righe.length}`)
    const arrLang = LANG_A[arg.id]
    if (Array.isArray(arrLang) && arrLang.length !== arg.righe.length) throw new Error(`${arg.id}: lingue di ${arrLang.length} righe, l'argomento ne ha ${arg.righe.length}`)
    const entry = { cat: cat.id, arg: arg.id, titolo: plain(arg.titolo), n: arg.righe.length, dest: new Map() }
    elencoArgomenti.push(entry)
    arg.righe.forEach((src, i) => {
      lettiA++
      if (src.every((c) => !String(c || '').trim())) { scartate++; return }
      const v = convertiA(cat, arg, src, i, mappa)
      voci.push(v)
      entry.dest.set(v.target, (entry.dest.get(v.target) || 0) + 1)
    })
  }
}
const elencoB = []
for (const nome of ORDINE_B) {
  const entry = { tab: nome, n: 0, dest: new Map() }
  elencoB.push(entry)
  tabB[nome].forEach((gr, gi) => {
    const [titoloGruppo, righe] = gr
    righe.forEach((riga, ri) => {
      lettiB++
      entry.n++
      const v = convertiB(nome, titoloGruppo, gi + 1, riga, ri + 1)
      voci.push(v)
      entry.dest.set(v.target, (entry.dest.get(v.target) || 0) + 1)
    })
  })
}

// raggruppa per catalogo
const perCat = new Map()
for (const v of voci) {
  if (v.target !== SENZA && !CATALOGHI.has(v.target)) throw new Error('catalogo inesistente: ' + v.target)
  if (!perCat.has(v.target)) perCat.set(v.target, [])
  perCat.get(v.target).push(v)
}

fs.mkdirSync(USCITA, { recursive: true })
for (const f of fs.readdirSync(USCITA)) if (f.endsWith('.md')) fs.unlinkSync(path.join(USCITA, f))

const ordineCat = [...CATALOGHI.keys(), SENZA]
const righeTab = []
let dubbiTot = 0
const dubbiTipo = new Map()
const dubbiPerCat = new Map()
let totA = 0
let totB = 0
for (const id of ordineCat) {
  const lista = perCat.get(id)
  if (!lista) continue
  // ordine stabile: tutta la fonte A (come nel vecchio libro), poi la B
  const ordinata = [...lista]
  let contenuto = rendi(ordinata, id)
  if (id === SENZA) contenuto = contenuto.replace(/^# Materiale importato per senza-catalogo/, '# Materiale importato senza catalogo')
  fs.writeFileSync(path.join(USCITA, (id === SENZA ? '_' + SENZA : id) + '.md'), contenuto, 'utf8')
  const a = lista.filter((v) => v.sorgente.tipo === 'A').length
  const b = lista.length - a
  const d = lista.reduce((s, v) => s + v.dubbi.length, 0)
  const dv = lista.filter((v) => v.dubbi.length).length
  totA += a; totB += b; dubbiTot += d
  dubbiPerCat.set(id, { d, dv })
  for (const v of lista) for (const x of v.dubbi) {
    const k = x.replace(/\(.*\)$/, '').trim()
    dubbiTipo.set(k, (dubbiTipo.get(k) || 0) + 1)
  }
  righeTab.push({ id, a, b, tot: lista.length, d, dv })
}

// ---------------------------------------------------------------------------
// RIEPILOGO
// ---------------------------------------------------------------------------

const attesoA = 1749
const attesoB = 683
const R = []
R.push('# Riepilogo dell’importazione', '')
R.push('Generato da `node strumenti/importa.mjs`. Non modificare a mano: rigenera tutto da zero.', '')
R.push('## Controllo dei conteggi', '')
R.push('| Fonte | Voci lette | Voci importate | Attese |', '|---|---:|---:|---:|')
R.push(`| A · Prontuario-Linguaggi | ${lettiA} | ${totA} | ${attesoA} |`)
R.push(`| B · React Pratico (tabelle) | ${lettiB} | ${totB} | ${attesoB} |`)
R.push(`| **Totale** | ${lettiA + lettiB} | ${totA + totB} | ${attesoA + attesoB} |`, '')
const ok = lettiA === attesoA && lettiB === attesoB && totA + totB === lettiA + lettiB - scartate
R.push(ok
  ? `La somma torna: ${totA} + ${totB} = ${totA + totB} voci importate. Righe vuote scartate: ${scartate}. Nessuna voce persa, nessun doppione eliminato (i doppioni si uniscono nella fase di scrittura dei cataloghi).`
  : `ATTENZIONE: i conti non tornano (lette A ${lettiA}, B ${lettiB}; importate ${totA + totB}; scartate ${scartate}).`, '')

R.push('## Voci per nuovo catalogo', '')
R.push('| Catalogo | Da A | Da B | Totale | Voci con dubbi | Dubbi |', '|---|---:|---:|---:|---:|---:|')
for (const r of righeTab) R.push(`| \`${r.id === SENZA ? '_senza-catalogo' : r.id}\` | ${r.a} | ${r.b} | ${r.tot} | ${r.dv} | ${r.d} |`)
R.push(`| **Totale** | ${totA} | ${totB} | ${totA + totB} | ${righeTab.reduce((s, r) => s + r.dv, 0)} | ${dubbiTot} |`, '')
const senzaMateriale = [...CATALOGHI.keys()].filter((id) => !perCat.has(id))
R.push(`Cataloghi senza materiale importato (${senzaMateriale.length}): ${senzaMateriale.map((x) => '`' + x + '`').join(', ')}.`, '')

R.push('## Scelte di mappatura', '')
R.push('Regola generale: ogni vecchio argomento va nel catalogo del suo vecchio catalogo secondo la tabella dell’incarico; dove l’argomento mescola cose di cataloghi diversi, la scelta è fatta riga per riga guardando titolo e contenuto. Le deviazioni dalla tabella dell’incarico sono segnate con «(scelta)».', '')
R.push('Predefiniti fonte A: ' + Object.entries(DEF_A).map(([k, v]) => `${k} → ${v}`).join('; ') + '.', '')
R.push('Deviazioni e scelte non ovvie (scelta del regista da confermare o correggere):', '')
R.push('- (scelta) comandi `dotnet` (`cs-dotnet-cli`, parte di `cs-test-debug`) in `dotnet`; comandi `cargo` e «Cargo CLI» in `cargo`; `gradlew` in `maven`; test di Node in `node`; comandi `npm` in `npm`: i cataloghi dedicati esistono in `registro/aree.mjs`.')
R.push('- (scelta) espressioni regolari JavaScript in `regex`; Web Storage, Canvas, FileReader, Geolocation, `fetch`, `AbortController` in `dom`.')
R.push('- (scelta) DevTools (Console, Network, Sources) in `dom`; il resto di «Browser, test e diagnosi sistematica» in `compilatori`.')
R.push('- (scelta) B: gruppi «Usarlo da Node» di SQLite e PostgreSQL (codice JavaScript) in `dbcodice`; tabella `terminale`: «Dove metto questo file?» in `react` (non sono comandi); tabella `errori`: errori di terminale in `npm`/`ps`, errori di rete in `dom`/`http`, errori di importazione in `js`.')
R.push('- Classi Tailwind e HTMX non hanno un catalogo: finiscono in `_senza-catalogo.md`, da assegnare.')
R.push('- `cpp-build-cli` (g++, clang++, cl) resta in `cpp`, `c-compila-debug` in `c`, `java-toolchain` in `java`: servono agli argomenti «avvio» dei linguaggi. In `compilatori` arrivano solo «Build e debug» (strumenti) e le righe che li citano.')
R.push('- Se una riga di `java` o `kotlin` cita `mvn`/`gradle` va in `maven`.', '')

R.push('### Fonte A: argomento per argomento', '')
R.push('| Vecchio catalogo | Argomento | Voci | Destinazione (voci) | Nota |', '|---|---|---:|---|---|')
for (const e of elencoArgomenti) {
  const dest = [...e.dest.entries()].map(([k, n]) => `${k === SENZA ? '_senza-catalogo' : k} (${n})`).join(', ')
  R.push(`| ${e.cat} | \`${e.arg}\` | ${e.n} | ${dest} | ${(NOTE_ROUTE[e.arg] || '').replace(/\|/g, '\\|')} |`)
}
R.push('', '### Fonte B: tabella per tabella', '')
R.push('| Tabella | Voci | Destinazione (voci) | Nota |', '|---|---:|---|---|')
for (const e of elencoB) {
  const dest = [...e.dest.entries()].map(([k, n]) => `${k} (${n})`).join(', ')
  R.push(`| ${e.tab} | ${e.n} | ${dest} | ${NOTE_B[e.tab].replace(/\|/g, '\\|')} |`)
}

R.push('', '## Come sono convertite le voci', '')
R.push('- Titolo: dalla cella del titolo (`<code>` → backtick, `<strong>` → `**`, altri tag tolti, entità decodificate). Nei titoli che sono nomi in prosa («Parametri e risultato») il `<code>` di stile viene tolto. Nelle righe di `web-integrazione` il suffisso « — JS», « — HTML»… è tolto dal titolo e usato come lingua del blocco.')
R.push('- `cosa`: la cella «Cosa fa» (fonte A) o la spiegazione (fonte B), su una riga, non accorciata: molte superano i 200 caratteri e vanno riscritte.')
R.push('- `sintassi`: una colonna di sintassi diversa dall’esempio (se c’è) oppure il titolo quando è scritto in `<code>` e non è un nome in prosa. Nella fonte B, il nome quando contiene simboli di codice.')
R.push('- Blocco di codice: tutte le celle `<code>` dell’esempio, una per riga (`<br>` e a capo restano a capo). La lingua è quella del vecchio catalogo, corretta dalle euristiche: comandi di shell → `bash`/`powershell`, comandi di debugger → `text`, Dockerfile, richieste HTTP, JSON valido. Nella fonte B vale `ling`, altrimenti la lingua della tabella.')
R.push('- Altre colonne della riga e i `<div class="cell-note">` diventano righe della nota («Ambiente / Note: …»). Nessuna colonna viene persa, tranne le duplicate dell’esempio.')
R.push('- `cerca`: ricavate dal titolo dell’argomento vecchio, dalle sue parole chiave, dalla sezione, dalle note e dalla descrizione, senza le parole del titolo (fonte A); `cerca` dell’autore più parole ricavate (fonte B). Sono materia prima: vanno riviste.')
R.push('- Fonte B: `fermo: true` → `prova: fermo`; `html` → blocco `html prepara` prima dell’esempio; `vedi` e `alto` sono ignorati.')
R.push('- `ex:` = `pl:<catalogo>/<argomento>#<n>` (fonte A) o `rp:<tabella>/<n. gruppo>#<n>` (fonte B); `n` è la posizione nella tabella, da 1.')
R.push('- Ancore: ASCII minuscolo con trattini, massimo 40 caratteri, uniche nel file; per i titoli fatti solo di simboli (`&&`, `=>`) il nome dei simboli (`and-and`) o `voce-N`.')
R.push('- I tag HTML sconosciuti nel testo (per esempio `<iostream>` nelle descrizioni C++, che il vecchio lettore faceva sparire) sono conservati e messi tra backtick.', '')

R.push('## Dubbi', '')
R.push(`Righe segnate con \`<!-- dubbio: … -->\`: ${righeTab.reduce((s, r) => s + r.dv, 0)} voci su ${totA + totB} (${dubbiTot} segnalazioni).`, '')
R.push('| Tipo di dubbio | Segnalazioni |', '|---|---:|')
for (const [k, n] of [...dubbiTipo.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) R.push(`| ${k} | ${n} |`)
R.push('')

fs.writeFileSync(path.join(USCITA, 'RIEPILOGO.md'), R.join('\n') + '\n', 'utf8')

if (tsvPath) {
  const tsv = voci.map((v) => [v.target, v.ex, v.titolo, v.lingua || '', v.sintassi || '', v.dubbi.join('; ')].join('\t'))
  fs.writeFileSync(tsvPath, tsv.join('\n') + '\n', 'utf8')
}

console.log(`Fonte A: ${lettiA} lette; fonte B: ${lettiB}; importate ${totA + totB}; scartate ${scartate}.`)
for (const r of righeTab) console.log(`${r.id.padEnd(14)} A ${String(r.a).padStart(4)}  B ${String(r.b).padStart(4)}  tot ${String(r.tot).padStart(4)}  dubbi ${r.dv}`)
if (!ok) { console.error('I conti non tornano.'); process.exit(1) }
