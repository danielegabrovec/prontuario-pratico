// Quale adattatore prova un esempio, in base alla lingua del blocco e al catalogo.
//
//   python                          → python.mjs   (python -I -X utf8)
//   js        esegui                → js.mjs       (node, modulo ES)
//             esegui + browser (*)  → browser.mjs  (Chromium con Playwright)
//             compila, o cataloghi electron/tauri → ts.mjs (controllo dei tipi in JavaScript)
//             sintassi              → js.mjs       (node --check)
//   ts tsx jsx                      → ts.mjs       (tsc --strict in lotto, poi node o renderToString)
//   html css                        → browser.mjs
//   c / cpp                         → c.mjs / cpp.mjs (gcc / g++)
//   csharp                          → csharp.mjs   (dotnet run voce.cs)
//   java                            → java.mjs     (java Voce.java)
//   go                              → go.mjs       (go run)
//   rust                            → rust.mjs     (rustc; cargo per tokio, axum, tauri e crate esterni)
//   sql                             → sql.mjs      (SQLite e/o PostgreSQL 18, MariaDB per mysql)
//   bash                            → bash.mjs     (Git Bash; catalogo git → git.mjs)
//   powershell / cmd                → powershell.mjs / cmd.mjs
//   cmake                           → cmake.mjs
//   json yaml toml xml              → dati.mjs
//   mongo                           → mongo.mjs    (sintassi JavaScript della shell)
//   altre (redis http dockerfile make kotlin swift php dart cypher ini text) → nessuno: come «doc»
//
// Cataloghi dei framework (regole per gli autori: _lavoro/PROVE-FRAMEWORK.md):
//   tailwind  html css js   → tailwind.mjs (compila Tailwind v4, classi senza CSS = errore, browser)
//   htmx      html js       → htmx.mjs     (htmx.min.js nella pagina, server finto dai prepara)
//   threejs   js            → come js (Node o browser con mappa di import per `three`), compila → tipi
//   qt        cpp           → qt.mjs       (CMake + Ninja + MinGW di Qt, offscreen)
//   ftxui     cpp           → ftxui.mjs    (g++ con le librerie di FTXUI)
//   slint     rust          → slint.mjs    (cargo, pacchetto prove-slint, piattaforma senza finestre)
//   pyside, tkinter: python.mjs con il preludio senza finestre · aspnet: csharp.mjs
//
// Ondata 7 (regole per gli autori: _lavoro/PROVE-DOCUMENTI.md): cataloghi multilingua pdf, excel, office,
//   xml, immagini, archivi, md (File e documenti), numpy, pandas, pytorch (Dati e IA) e dbcodice: nessun
//   adattatore nuovo, ma gli adattatori python, js, ts, csharp, java, go, rust, bash, powershell, c e cpp
//   copiano i file campione (prova-ambiente/campioni) nella cartella dell'esempio, hanno le librerie locali
//   (venv Python, npm, NuGet in prova-ambiente/nuget, jar in java/lib, modulo Go, crate in rust-doc) e,
//   se il codice nomina DATABASE_URL, MARIADB_* o MONGODB_URI, ricevono il server (database.mjs).
//   `markdown` e gli altri linguaggi senza adattatore restano «doc».
//
// (*) va nel browser un esempio js del catalogo dom, oppure con un blocco `html prepara` o
//     `css prepara`, oppure che usa document, window, localStorage, sessionStorage,
//     indexedDB, customElements, HTMLElement, requestAnimationFrame o alert (commenti esclusi).

import frontendLab from '../../registro/frontend.json' with {type:'json'}
import backendLab from '../../registro/backend.json' with {type:'json'}
import scorte from '../../registro/scorte.json' with {type:'json'}
import avanzati from '../../registro/avanzati.json' with {type:'json'}
const MODULI = {
  frontendLab:'./frontend.mjs',
  backendLab:'./backend.mjs',
  scorte:'./scorte.mjs',
  avanzati:'./avanzati.mjs',
  laboratorioDati:'./laboratorio-dati.mjs',
  laboratorioWeb:'./laboratorio-web.mjs',
  laboratorioNet:'./laboratorio-net.mjs',
  bancoQt:'./banco-qt.mjs',
  magazzino:'./magazzino.mjs',
  razor:'./razor.mjs', localdb:'./localdb.mjs', fastapi:'./fastapi.mjs',
  laboratoriPython:'./python-gui.mjs',
  desktop: './desktop.mjs', interfacce:'./interfacce.mjs',
  python: './python.mjs', js: './js.mjs', tipi: './ts.mjs', browser: './browser.mjs',
  c: './c.mjs', cpp: './cpp.mjs', csharp: './csharp.mjs', java: './java.mjs', go: './go.mjs',
  rust: './rust.mjs', sql: './sql.mjs', bash: './bash.mjs', git: './git.mjs',
  powershell: './powershell.mjs', cmd: './cmd.mjs', cmake: './cmake.mjs', dati: './dati.mjs', mongo: './mongo.mjs',
  tailwind: './tailwind.mjs', htmx: './htmx.mjs', qt: './qt.mjs', ftxui: './ftxui.mjs', slint: './slint.mjs',
}
// cataloghi le cui pagine (html, css, js) hanno un adattatore proprio
const PAGINE = { tailwind: 'tailwind', htmx: 'htmx' }

const BROWSER = /\b(document|window|localStorage|sessionStorage|indexedDB|customElements|HTMLElement|requestAnimationFrame|alert)\b/
const senzaCommenti = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1')

export function vaNelBrowser(el) {
  return el.catalogo === 'dom' || el.prepara.some((p) => p.lingua === 'html' || p.lingua === 'css') || BROWSER.test(senzaCommenti(el.testo))
}

export function scegli(el) {
  if(Object.hasOwn(frontendLab,el.id))return 'frontendLab'
  if(Object.hasOwn(backendLab,el.id))return 'backendLab'
  if(Object.hasOwn(scorte,el.id))return 'scorte'
  if(Object.hasOwn(avanzati,el.id))return 'avanzati'
  if(el.id?.startsWith(el.catalogo+'.arch-')&&['dbcodice','pg','mysql','sqlite','sqlserver','mongo','redis','supabase'].includes(el.catalogo))return 'laboratorioDati'
  if(el.id?.startsWith(el.catalogo+'.scorta-'))return 'laboratorioWeb'
  if(el.id?.startsWith(el.catalogo+'.net-')&&['cs','aspnet','efcore','fastapi','razor','blazor','wpf','avalonia','maui'].includes(el.catalogo))return 'laboratorioNet'
  if(el.id?.startsWith(el.catalogo+'.banco-'))return 'bancoQt'
  if(el.id?.startsWith(el.catalogo+'.mag-')&&['gpui','slint','rust','tokio','axum','dbcodice'].includes(el.catalogo))return 'magazzino'
  if(el.catalogo==='razor'&&el.lingua==='html')return 'razor'
  if(el.catalogo==='sqlserver'&&el.lingua==='sql')return 'localdb'
  if(el.catalogo==='fastapi'&&el.prova==='esegui'&&el.lingua==='python')return 'fastapi'
  if(['tkinter','pyqt','pyside','qml'].includes(el.catalogo)&&el.id?.includes('.lab-'))return 'laboratoriPython'
  if(['maui','blazor'].includes(el.catalogo)&&el.prova==='esegui'&&el.lingua==='csharp')return 'interfacce'
  switch (el.lingua) {
    case 'python': return 'python'
    case 'js':
      if (PAGINE[el.catalogo] && el.prova !== 'sintassi') return PAGINE[el.catalogo]
      if (el.catalogo === 'electron' || el.catalogo === 'tauri' || el.prova === 'compila') return 'tipi'
      if (el.prova === 'sintassi') return 'js'
      return vaNelBrowser(el) ? 'browser' : 'js'
    case 'ts': case 'tsx': case 'jsx': return 'tipi'
    case 'html': case 'css': return PAGINE[el.catalogo] ?? 'browser'
    case 'c': return 'c'
    case 'cpp': return el.catalogo === 'qt' ? 'qt' : el.catalogo === 'ftxui' ? 'ftxui' : 'cpp'
    case 'csharp': return ['wpf','avalonia'].includes(el.catalogo) && el.prova==='esegui' ? 'desktop' : 'csharp'
    case 'java': return 'java'
    case 'go': return 'go'
    case 'rust': return el.catalogo === 'slint' ? 'slint' : 'rust'
    case 'sql': return 'sql'
    case 'bash': return el.catalogo === 'git' ? 'git' : 'bash'
    case 'powershell': return 'powershell'
    case 'cmd': return 'cmd'
    case 'cmake': return 'cmake'
    case 'json': case 'yaml': case 'toml': case 'xml': return 'dati'
    case 'mongo': return 'mongo'
    default: return null
  }
}

const caricati = new Map()
export const nonCaricati = new Map() // nome → motivo (modulo mancante o rotto)

// Carica un adattatore solo quando serve. Se il modulo manca o non si carica restituisce null:
// gli esempi di quella lingua finiscono fra i «senza prova» e gli altri vengono provati lo stesso.
export async function carica(nome) {
  if (!MODULI[nome]) throw new Error(`Adattatore sconosciuto «${nome}»`)
  if (nonCaricati.has(nome)) return null
  if (!caricati.has(nome)) {
    try {
      caricati.set(nome, (await import(MODULI[nome])).default)
    } catch (e) {
      nonCaricati.set(nome, e.code === 'ERR_MODULE_NOT_FOUND' ? `manca ${MODULI[nome].slice(2)}` : e.message.split('\n')[0])
      return null
    }
  }
  return caricati.get(nome)
}

export async function chiudiTutti() {
  for (const ad of caricati.values()) if (ad.chiudi) try { await ad.chiudi() } catch {}
}

export const nomiAdattatori = Object.keys(MODULI)
