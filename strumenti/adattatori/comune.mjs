// Attrezzi comuni agli adattatori di strumenti/prova.mjs.
//
// Un adattatore è un modulo che esporta per default un oggetto:
//   {
//     nome: 'python',              // nome nel resoconto
//     versione: '1',               // entra nell’impronta: cambiarla rifà tutte le prove
//     async strumento() → 'Python 3.13.17'
//     async prova(elementi, ctx) → [{ ok, livello, uscita, errore, avvisi, strumento? }]  (stesso ordine)
//     async chiudi()               // facoltativo: ferma server, browser…
//   }
//   ok       false = l’esempio non è andato (compilazione, esecuzione, eccezione, tempo scaduto)
//   livello  'eseguito' | 'compilato' | 'sintassi' — che cosa si è davvero verificato
//   uscita   testo prodotto (stdout, console.log, tabella SQL…), già normalizzato
//   errore   messaggio utile se ok è false (il pezzo importante, non tutto il rumore)
//   avvisi   avvisi del compilatore o testo su stderr con esito positivo (non fanno fallire)
//
// Il confronto con l’uscita attesa, `atteso: errore` e `uscita: varia` li gestisce prova.mjs.

import { spawn, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { availableParallelism, homedir, tmpdir } from 'node:os'
import { dirname, join, normalize } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

export const strumenti = join(dirname(fileURLToPath(import.meta.url)), '..')
export const libro = join(strumenti, '..')
export const ambiente = join(strumenti, 'prova-ambiente')
export const moduliStrumenti = join(strumenti, 'node_modules')
export const moduliAmbiente = join(ambiente, 'node_modules')
export const radiceTemp = join(tmpdir(), 'prontuario-prove')

export const TIMEOUT = 15_000 // per esempio
export const TIMEOUT_PRIMA = 90_000 // prima compilazione (cargo, dotnet)
export const PARALLELI = Math.max(1, availableParallelism() - 1)
export const GIT_BASH = 'C:\\Program Files\\Git\\bin\\bash.exe'
export const MASSIMO_USCITA = 2_000_000 // byte: oltre, il processo viene fermato

// ─────────────────────────────── ambiente dei processi figli ───────────────────────────────

// Copia dell’ambiente senza CLAUDE* e ANTHROPIC_*, con le variabili in più.
// Su Windows i nomi non distinguono maiuscole: `Path` e `PATH` sono la stessa variabile.
export function ambienteFigli(extra = {}) {
  const env = {}
  for (const [k, v] of Object.entries(process.env)) {
    // Gli esempi ereditano solo le variabili necessarie agli strumenti locali.
    // Le connessioni di collaudo si passano esplicitamente in extra.
    if (!/^(PATH|PATHEXT|SYSTEMROOT|WINDIR|COMSPEC|SYSTEMDRIVE|TEMP|TMP|TMPDIR|HOME|USERPROFILE|APPDATA|LOCALAPPDATA|PROGRAMFILES(?:\(x86\))?|PROGRAMDATA|COMMONPROGRAMFILES(?:\(x86\))?|PROCESSOR_ARCHITECTURE|NUMBER_OF_PROCESSORS|OS|LANG|LC_ALL|TZ|JAVA_HOME|DOTNET_ROOT|GOROOT|GOPATH|CARGO_HOME|RUSTUP_HOME|VIRTUAL_ENV|PLAYWRIGHT_BROWSERS_PATH)$/i.test(k)) continue
    env[k] = v
  }
  env.PYTHONUTF8 = '1'
  env.DOTNET_CLI_TELEMETRY_OPTOUT = '1'
  env.DOTNET_NOLOGO = '1'
  env.DOTNET_SKIP_FIRST_TIME_EXPERIENCE = '1'
  env.NO_COLOR = '1'
  for (const [k, v] of Object.entries(extra)) imposta(env, k, v)
  return env
}

export function imposta(env, nome, valore) {
  for (const k of Object.keys(env)) if (k.toLowerCase() === nome.toLowerCase() && k !== nome) delete env[k]
  if (valore === undefined || valore === null) delete env[nome]
  else env[nome] = String(valore)
}

export function leggiEnv(env, nome) {
  const k = Object.keys(env).find((x) => x.toLowerCase() === nome.toLowerCase())
  return k ? env[k] : undefined
}

// ─────────────────────────────── processi ───────────────────────────────

export function uccidiAlbero(pid) {
  if (!pid) return
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' })
  else try { process.kill(-pid, 'SIGKILL') } catch { try { process.kill(pid, 'SIGKILL') } catch {} }
}

// Pagina di codice 850 (OEM, Europa occidentale): i messaggi di cmd.exe arrivano così.
const CP850 = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø×ƒáíóúñÑªº¿®¬½¼¡«»░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ðÐÊËÈıÍÎÏ┘┌█▄¦Ì▀ÓßÔÒõÕµþÞÚÛÙýÝ¯´­±‗¾¶§÷¸°¨·¹³²■ '
const utf8Rigoroso = new TextDecoder('utf-8', { fatal: true })
// UTF-8 se lo è; altrimenti, riga per riga, CP850 per le righe che non sono UTF-8 valido.
export function decodifica(buf) {
  try { return utf8Rigoroso.decode(buf) } catch {}
  const righe = []
  let inizio = 0
  for (let i = 0; i <= buf.length; i++) {
    if (i === buf.length || buf[i] === 0x0a) {
      const pezzo = buf.subarray(inizio, i)
      try { righe.push(utf8Rigoroso.decode(pezzo)) } catch { righe.push([...pezzo].map((b) => (b < 128 ? String.fromCharCode(b) : CP850[b - 128])).join('')) }
      inizio = i + 1
    }
  }
  return righe.join('\n')
}

// Esegue un comando senza shell. Non lancia mai: restituisce sempre un risultato.
//   → { codice, stdout, stderr, scaduto, troppo, ms, avviato }
//   oem: true → l’output che non è UTF-8 valido viene letto come CP850 (cmd.exe)
export function esegui(comando, argomenti = [], { cwd, env, input, timeout = TIMEOUT, verbatim = false, oem = false } = {}) {
  return new Promise((risolvi) => {
    const inizio = performance.now()
    let figlio
    try {
      figlio = spawn(comando, argomenti, {
        cwd, env: env ?? ambienteFigli(), windowsHide: true, windowsVerbatimArguments: verbatim,
        stdio: [input == null ? 'ignore' : 'pipe', 'pipe', 'pipe'],
      })
    } catch (e) {
      risolvi({ codice: -1, stdout: '', stderr: `Non riesco ad avviare ${comando}: ${e.message}`, scaduto: false, troppo: false, ms: 0, avviato: false })
      return
    }
    const out = [], err = []
    let byte = 0, scaduto = false, troppo = false, finito = false, avviato = true
    const accumula = (lista) => (d) => {
      byte += d.length
      if (byte > MASSIMO_USCITA) { if (!troppo) { troppo = true; uccidiAlbero(figlio.pid) } return }
      lista.push(d)
    }
    figlio.stdout.on('data', accumula(out))
    figlio.stderr.on('data', accumula(err))
    const orologio = setTimeout(() => { scaduto = true; uccidiAlbero(figlio.pid) }, timeout)
    const chiudi = (codice) => {
      if (finito) return
      finito = true
      clearTimeout(orologio)
      clearTimeout(attesaFlussi)
      const testo = (lista) => (oem ? decodifica(Buffer.concat(lista)) : Buffer.concat(lista).toString('utf8'))
      risolvi({
        codice: codice ?? 1,
        stdout: testo(out),
        stderr: testo(err),
        scaduto, troppo, avviato, ms: Math.round(performance.now() - inizio),
      })
    }
    let attesaFlussi
    figlio.on('error', (e) => {
      if (e.code === 'ENOENT') avviato = false
      err.push(Buffer.from(`${e.message}\n`))
      chiudi(-1)
    })
    // Un nipote (server lanciato in sottofondo) può tenere aperti i flussi: dopo l’uscita
    // del figlio aspetto al massimo un secondo e poi chiudo comunque.
    figlio.on('exit', (codice) => {
      attesaFlussi = setTimeout(() => { figlio.stdout.destroy(); figlio.stderr.destroy(); chiudi(codice) }, 1000)
    })
    figlio.on('close', (codice) => chiudi(codice))
    if (input != null) {
      figlio.stdin.on('error', () => {})
      figlio.stdin.end(input)
    }
  })
}

// Versione sincrona per le domande veloci («che versione sei?»).
export function chiedi(comando, argomenti = [], opzioni = {}) {
  const r = spawnSync(comando, argomenti, { encoding: 'utf8', windowsHide: true, env: ambienteFigli(), timeout: 30_000, ...opzioni })
  return ((r.stdout ?? '') + (r.stderr ?? '')).trim()
}

// ─────────────────────────────── parallelismo ───────────────────────────────

export async function inParallelo(lista, quanti, funzione) {
  const risultati = new Array(lista.length)
  let prossimo = 0
  const lavoratore = async () => {
    while (prossimo < lista.length) {
      const i = prossimo++
      try { risultati[i] = await funzione(lista[i], i) } catch (e) { risultati[i] = { ok: false, livello: 'eseguito', errore: `Errore interno dell’adattatore: ${e.stack ?? e}` } }
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(quanti, lista.length)) }, lavoratore))
  return risultati
}

// ─────────────────────────────── cartelle temporanee ───────────────────────────────

let cartellaDelGiro = null
let contatore = 0
const daPulire = new Set()

export function cartellaGiro() {
  if (!cartellaDelGiro) {
    pulisciVecchiGiri()
    cartellaDelGiro = join(radiceTemp, `giro-${process.pid}-${Date.now().toString(36)}`)
    mkdirSync(cartellaDelGiro, { recursive: true })
  }
  return cartellaDelGiro
}

// Una cartella nuova e vuota per un esempio (o un lotto).
export function nuovaCartella(nome = 'voce') {
  const d = join(cartellaGiro(), `${String(++contatore).padStart(4, '0')}-${nome.replace(/[^\w.-]+/g, '_').slice(0, 40)}`)
  mkdirSync(d, { recursive: true })
  return d
}

export function rimuovi(cartella) {
  if (!cartella || !existsSync(cartella)) return
  try { rmSync(cartella, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }) } catch { daPulire.add(cartella) }
}

export function pulisciGiro({ tieni = false } = {}) {
  if (!cartellaDelGiro) return
  if (tieni) { console.log(`Cartelle delle prove lasciate in ${cartellaDelGiro}`); return }
  rimuovi(cartellaDelGiro)
  for (const c of daPulire) rimuovi(c)
  cartellaDelGiro = null
}

// Giri rimasti da esecuzioni interrotte (più vecchi di 12 ore).
function pulisciVecchiGiri() {
  if (!existsSync(radiceTemp)) return
  const limite = Date.now() - 12 * 3600_000
  for (const n of readdirSync(radiceTemp)) {
    if (!n.startsWith('giro-')) continue
    const p = join(radiceTemp, n)
    try { if (statSync(p).mtimeMs < limite) rmSync(p, { recursive: true, force: true }) } catch {}
  }
}

// ─────────────────────────────── normalizzazione dell’uscita ───────────────────────────────

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// Tutte le grafie con cui un percorso Windows può comparire nell’output.
function grafie(percorso) {
  const p = normalize(percorso).replace(/[\\/]+$/, '')
  const avanti = p.replace(/\\/g, '/')
  const varianti = new Set([p, avanti, p.replace(/\\/g, '\\\\'), pathToFileURL(p).href, pathToFileURL(p).href.replace(/^file:\/\/\//, '/')])
  const m = /^([A-Za-z]):(.*)$/.exec(avanti)
  if (m) {
    varianti.add(`/${m[1].toLowerCase()}${m[2]}`) // Git Bash: /c/Users/…
    varianti.add(`/mnt/${m[1].toLowerCase()}${m[2]}`)
  }
  // Git Bash monta %TEMP% come /tmp
  const temp = normalize(tmpdir()).replace(/\\/g, '/')
  if (avanti.toLowerCase().startsWith(temp.toLowerCase())) varianti.add(`/tmp${avanti.slice(temp.length)}`)
  return [...varianti].sort((a, b) => b.length - a.length)
}

// Testo dell’output: CRLF→LF, spazi finali tolti, righe vuote in testa e in coda tolte,
// percorsi temporanei → <tmp>, cartella del libro → <libro>, cartella utente → ~.
export function normalizza(testo, percorsi = []) {
  let s = String(testo ?? '').replace(/\r\n?/g, '\n')
  const sostituzioni = [
    ...percorsi.map((p) => (typeof p === 'string' ? [p, '<tmp>'] : p)),
    [radiceTemp, '<tmp>'],
    [tmpdir(), '<temp>'],
    [libro, '<libro>'],
    [homedir(), '~'],
  ]
  for (const [p, segno] of sostituzioni) {
    if (!p) continue
    for (const g of grafie(p)) s = s.replace(new RegExp(escapeRe(g), 'gi'), segno)
  }
  s = s.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '') // colori ANSI
  return s.split('\n').map((r) => r.replace(/[ \t]+$/, '')).join('\n').replace(/^\n+/, '').replace(/\n+$/, '')
}

// Il pezzo utile di un messaggio d’errore: al massimo `quanti` caratteri.
export function breve(testo, quanti = 600) {
  const s = String(testo ?? '').trim()
  return s.length <= quanti ? s : `${s.slice(0, quanti - 1)}…`
}

// La fine di un messaggio (traceback, stack trace): l’eccezione sta in fondo.
export function coda(testo, quanti = 600) {
  const s = String(testo ?? '').trim()
  return s.length <= quanti ? s : `…${s.slice(s.length - quanti + 1)}`
}

// Righe che contengono errori, con un po’ di contesto, per i compilatori molto prolissi.
export function righeUtili(testo, filtro = /error|errore|Error|ERROR|exception|Exception|panicked|fatal/, contesto = 2, massimo = 600) {
  const righe = String(testo ?? '').split('\n')
  const scelte = new Set()
  righe.forEach((r, i) => { if (filtro.test(r)) for (let k = i; k <= Math.min(righe.length - 1, i + contesto); k++) scelte.add(k) })
  if (!scelte.size) return breve(testo, massimo)
  return breve([...scelte].sort((a, b) => a - b).map((i) => righe[i]).join('\n'), massimo)
}

// ─────────────────────────────── preparazione ───────────────────────────────

const NOMI_PREDEFINITI = {
  text: 'dati.txt', json: 'dati.json', yaml: 'dati.yaml', toml: 'dati.toml', xml: 'dati.xml', ini: 'dati.ini',
  html: 'index.html', css: 'stile.css', js: 'modulo.mjs', ts: 'modulo.ts', python: 'modulo.py', c: 'main.c',
  cpp: 'main.cpp', sql: 'dati.sql', cmake: 'CMakeLists.txt', csharp: 'Modulo.cs', java: 'Modulo.java',
  go: 'modulo.go', rust: 'modulo.rs', make: 'Makefile', dockerfile: 'Dockerfile',
}

// Un blocco `prepara` che diventa un file: la prima riga può indicare il nome,
// `file: contatti.csv` (anche dentro un commento: `# file: …`, `// file: …`, `<!-- file: … -->`).
export function filePrepara(p) {
  const righe = p.testo.split('\n')
  const m = /^\s*(?:\/\/|#|--|;|<!--|\/\*|%|rem\s)?\s*file:\s*([\w.\-/]+?)\s*(?:-->|\*\/)?\s*$/i.exec(righe[0] ?? '')
  if (m && !m[1].split('/').includes('..')) return { nome: m[1], testo: righe.slice(1).join('\n') }
  return { nome: NOMI_PREDEFINITI[p.lingua] ?? `dati.${p.lingua}`, testo: p.testo }
}

// Prepara la cartella di un esempio a partire dai blocchi `prepara`:
//  - stessa lingua dell’esempio → restituiti in `stessi` (li usa l’adattatore);
//  - bash / powershell → eseguiti nella cartella (servono a creare file);
//  - altre lingue → scritti come file (nome predefinito o `file: nome` nella prima riga).
// → { stessi: [testo], file: [nome], errore }
export async function preparaCartella(cartella, prepara = [], linguaEsempio, { env, stesse = [] } = {}) {
  const stessi = [], file = []
  const daEseguire = []
  for (const p of prepara) {
    if (p.lingua === linguaEsempio || stesse.includes(p.lingua)) stessi.push(p.testo)
    else if (p.lingua === 'bash' || p.lingua === 'powershell') daEseguire.push(p)
    else {
      const f = filePrepara(p)
      const dove = join(cartella, ...f.nome.split('/'))
      mkdirSync(dirname(dove), { recursive: true })
      writeFileSync(dove, f.testo.endsWith('\n') ? f.testo : `${f.testo}\n`)
      file.push(f.nome)
    }
  }
  for (const p of daEseguire) {
    const nome = p.lingua === 'bash' ? '.prepara.sh' : '.prepara.ps1'
    writeFileSync(join(cartella, nome), `${p.testo}\n`)
    const r = p.lingua === 'bash'
      ? await esegui(GIT_BASH, [nome], { cwd: cartella, env: env ?? ambienteBash(cartella) })
      : await esegui('pwsh', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', nome], { cwd: cartella, env })
    rmSync(join(cartella, nome), { force: true })
    if (r.codice !== 0 || r.scaduto) return { stessi, file, errore: `Il blocco «${p.lingua} prepara» non è andato: ${breve(normalizza(r.stderr || r.stdout, [cartella]), 400)}` }
  }
  return { stessi, file }
}

// Ambiente per Git Bash: messaggi in inglese e stabili, HOME dentro la cartella della prova.
export function ambienteBash(cartella, extra = {}) {
  return ambienteFigli({ LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8', HOME: cartella, CHERE_INVOKING: '1', MSYS: 'winsymlinks:nativestrict', ...extra })
}

// ─────────────────────────────── testo del codice ───────────────────────────────

// Profondità delle graffe all’inizio di ogni riga, ignorando stringhe e commenti
// (sintassi «alla C»: C, C++, Java, Go, Rust, C#, JavaScript).
//   opzioni.raw: tipi di stringa grezza in più — 'backtick' (Go, JS), 'textblock' (Java """)
export function profondita(testo, { backtick = false, textblock = false } = {}) {
  const righe = testo.split('\n')
  const prof = []
  let d = 0, stato = null // null | 'blocco' | 'backtick' | 'textblock'
  for (const riga of righe) {
    prof.push(stato ? -1 : d) // -1: la riga comincia dentro una stringa o un commento
    for (let i = 0; i < riga.length; i++) {
      const c = riga[i], c2 = riga.slice(i, i + 2)
      if (stato === 'blocco') { if (c2 === '*/') { stato = null; i++ } continue }
      if (stato === 'backtick') { if (c === '`') stato = null; continue }
      if (stato === 'textblock') { if (riga.startsWith('"""', i)) { stato = null; i += 2 } continue }
      if (c2 === '//') break
      if (c2 === '/*') { stato = 'blocco'; i++; continue }
      if (textblock && riga.startsWith('"""', i)) { stato = 'textblock'; i += 2; continue }
      if (backtick && c === '`') { stato = 'backtick'; continue }
      if (c === '"' || c === "'") {
        // stringa o carattere su una riga sola
        let j = i + 1
        while (j < riga.length && riga[j] !== c) j += riga[j] === '\\' ? 2 : 1
        if (c === "'" && j - i > 4) continue // apostrofo isolato (vita in Rust): non è una stringa
        i = j
        continue
      }
      if (c === '{') d++
      else if (c === '}') d = Math.max(0, d - 1)
    }
  }
  return prof
}

// Divide il codice in blocchi di primo livello che iniziano con una riga che soddisfa `inizio`
// (dichiarazioni) e tutto il resto (istruzioni). Le righe di annotazioni/attributi subito
// prima di una dichiarazione la seguono.
export function separaDichiarazioni(testo, inizio, { annotazione = /^\s*@\w/, ...opz } = {}) {
  const righe = testo.split('\n')
  const prof = profondita(testo, opz)
  const dichiarazioni = [], istruzioni = []
  // una riga a profondità zero continua l’intestazione della dichiarazione se comincia con
  // `{` `)` `.` `extends` `implements` `throws` `where`, o se la precedente finiva con `(` `,` `->`
  const continua = (riga, prima) => /^\s*([{).]|extends\b|implements\b|throws\b|permits\b|where\b)/.test(riga) || /[(,]\s*$|->\s*$/.test(prima)
  let i = 0
  while (i < righe.length) {
    if (prof[i] === 0 && inizio.test(righe[i])) {
      const annot = [] // annotazioni appena raccolte fra le istruzioni: vanno con la dichiarazione
      while (istruzioni.length && annotazione.test(righe[istruzioni.at(-1)])) annot.unshift(istruzioni.pop())
      const blocco = [...annot, i]
      let j = i + 1
      while (j < righe.length && (prof[j] !== 0 || continua(righe[j], righe[j - 1]))) blocco.push(j++)
      dichiarazioni.push(blocco)
      i = j
    } else {
      istruzioni.push(i)
      i++
    }
  }
  // indici delle righe (da 0): dichiarazioni = [[indici di un blocco]], istruzioni = [indici]
  return { dichiarazioni, istruzioni, righe }
}

export const rientra = (testo, spazi) => testo.split('\n').map((r) => (r.trim() ? ' '.repeat(spazi) + r : r)).join('\n')

// Rende un nome adatto a file e identificatori.
export const nomeSicuro = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'voce'

// Esito standard da un processo: ok se codice 0 e non scaduto.
export function esitoProcesso(r, { livello = 'eseguito', percorsi = [], errore, uscita = true } = {}) {
  const out = normalizza(r.stdout, percorsi)
  const err = normalizza(r.stderr, percorsi)
  if (!r.avviato) return { ok: false, livello, errore: breve(err || 'Strumento non trovato') }
  if (r.scaduto) return { ok: false, livello, uscita: uscita ? out : undefined, errore: `Tempo scaduto (${Math.round(r.ms / 1000)} s): il programma non è terminato.${err ? `\n${breve(err, 400)}` : ''}` }
  if (r.troppo) return { ok: false, livello, errore: 'Uscita troppo lunga: fermato (ciclo infinito?).' }
  if (r.codice !== 0) {
    const testo = (errore ? errore(err, out) : breve(err)) || `Il programma è terminato con codice ${codiceLeggibile(r.codice)}.`
    return { ok: false, livello, uscita: uscita ? out : undefined, errore: testo, codice: r.codice }
  }
  return { ok: true, livello, uscita: uscita ? out : undefined, avvisi: err ? breve(err) : undefined }
}

// Codici di uscita di Windows (0xC0000005 = accesso non valido alla memoria, …) in esadecimale.
export function codiceLeggibile(codice) {
  const u = codice >>> 0
  const nomi = { 0xc0000005: 'accesso non valido alla memoria', 0xc00000fd: 'stack esaurito', 0xc0000094: 'divisione intera per zero', 0xc0000409: 'buffer sovrascritto o abort' }
  return u > 0x7fffffff ? `0x${u.toString(16).toUpperCase()}${nomi[u] ? ` (${nomi[u]})` : ''}` : String(codice)
}

export const scrivi = (file, testo) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, testo) }

// ─────────────────────────────── file campione (ondata 7) ───────────────────────────────

// File campione per gli esempi dei cataloghi di documenti, dati e database (rubrica.csv,
// rubrica.xlsx, rubrica.pdf, foto.jpg…): strumenti/prova-ambiente/campioni/, generati da
// genera-campioni.py. Ogni esempio di questi cataloghi li trova COPIATI nella sua cartella di
// lavoro (può leggerli, modificarli e sovrascriverli senza toccare gli originali).
export const cartellaCampioni = join(ambiente, 'campioni')
export const CATALOGHI_CON_CAMPIONI = new Set(['pdf', 'excel', 'office', 'xml', 'immagini', 'archivi', 'md', 'numpy', 'pandas', 'pytorch', 'dbcodice'])

export function copiaCampioni(el, cartella) {
  if (!CATALOGHI_CON_CAMPIONI.has(el.catalogo) || !existsSync(cartellaCampioni)) return
  for (const f of readdirSync(cartellaCampioni)) {
    if (/^(genera|LEGGIMI)/i.test(f)) continue
    const dove = join(cartella, f)
    if (!existsSync(dove)) copyFileSync(join(cartellaCampioni, f), dove)
  }
}
