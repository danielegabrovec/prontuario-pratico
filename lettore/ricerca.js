// Motore di ricerca del Prontuario Pratico. Nessun DOM: si prova con `node --test`.
//
// Una ricerca passa per tre fasi.
//  1. analizza(): divide la domanda in gruppi (parole, frasi tra virgolette, codice
//     letterale come `?.` o `std::vector<int>`), riconosce il prefisso di catalogo
//     («py: ordinare») e i nomi dei linguaggi dentro la domanda («rust stringa in numero»).
//  2. cerca(): tiene le voci che contengono tutti i gruppi e le ordina per punteggio:
//     titolo ≫ sintassi > parole dell’id > parole chiave e «cosa» > contesto > nota > codice.
//     Il nome di un linguaggio vale come una parola del titolo per le voci di quel linguaggio.
//     Poi i bonus: titolo identico alla domanda, titolo/id/argomento fatti delle parole
//     della domanda, voce che apre il suo argomento.
//     Un refuso in una domanda di più parole si corregge subito («pyhton togliere doppioni»).
//     I cataloghi «per tema» (PDF, Excel, Word, XML, immagini, archivi, Markdown, NumPy, pandas, PyTorch,
//     Database dal codice) hanno voci in tanti linguaggi: partono con una penalità, tolta e trasformata in
//     spinta se la domanda nomina il tema o uno strumento («pdf», «openpyxl», «tensore»). Una domanda fatta
//     solo del nome di un catalogo («dom») mostra prima le sue voci. «differenza» non esclude nessuna voce.
//  3. Se nessuna voce li contiene tutti: «voci più vicine» (ne basta una parte e
//     contano di più le parole rare) e, per i refusi, «Forse cercavi…».
//
// Collaudo sui dati veri: lettore/test/domande-reali.test.mjs.
//
// L’indice è solo una cache: per ogni voce i campi già normalizzati e il vocabolario.
// Si costruisce a pezzi (avanza) nei momenti liberi; finché non è pronto la ricerca
// prepara le voci al volo, con lo stesso risultato.

export const normale = (s) => {
  const testo=String(s ?? '')
  if(!/[^\x00-\x7f]/.test(testo))return testo.toLowerCase()
  return testo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’‘]/g, "'")
}

const LETTERA = /[\p{L}\p{N}_]/u
const diParola = (c) => c !== undefined && LETTERA.test(c)
// «c» non è una parola intera dentro «c#» o «c++».
const continuaNome = (c) => c === '#' || c === '+'

// Parole che non aiutano a trovare niente («come si fa a leggere un file»).
export const VUOTE = new Set(('a ad al allo alla ai agli alle all anche che chi ci come con col coi da dal dallo dalla dai ' +
  'dagli dalle dall dei degli delle del dello della dell di e ed fa fai fare faccio gli ho i il io la le lo l li ma mi mio mia ' +
  'miei mie ne nel nello nella nell nei negli nelle non o od per piu posso puo qual quale quali quando questo questa quello ' +
  'quella se si sia sono su sul sullo sulla sull sui sugli sulle ti tra fra tu un una uno un vorrei voglio devo modo ' +
  'in sapere cm cmq usare usa usando utilizzare utilizza ' +
  'the of to how by is are do does what an my your can into').split(' '))

// Parole che introducono un confronto («differenza put patch»): se una voce le ha meglio, ma non
// devono escludere le voci che spiegano i due termini senza dirlo.
const FACOLTATIVE = new Set(['differenza', 'differenze', 'versus', 'vs'])

// Radici italiane: «ordinare», «ordinata», «ordinamento» → «ordin».
const SUFFISSI = /(?<=^[a-z]{4,})(?:amento|amenti|imento|imenti|azione|azioni|izione|izioni|ando|endo|are|ere|ire|ato|ata|ati|ate|ito|ita|iti|ite|uto|uta|uti|ute|[aeio])$/
// Parole che restano intere: quelle brevi e quelle la cui radice ne incontrerebbe altre
// («lista» → «listener», «posta» → «post», «resto» → «rest», «altrimenti» → «altro», «guida» → «guid»).
const INTATTE = new Set(['testo', 'testi', 'data', 'date', 'dati', 'tipo', 'tipi', 'file', 'riga', 'righe',
  'lista', 'liste', 'testa', 'formato', 'formati', 'posta', 'resto', 'altrimenti', 'guida', 'compare', 'require', 'close'])
// Participi che sono termini tecnici: «campo controllato» (React) non è «controllo» né «controllare».
const PARTICIPI = /^(controllat)[aeio]$/
export const radice = (p) => (PARTICIPI.test(p) ? p.replace(PARTICIPI, '$1') : p.length > 4 && !INTATTE.has(p) && /^[a-z]+$/.test(p) ? p.replace(SUFFISSI, '') : p)

// Parole diverse per la stessa cosa (si aggiungono a quelle del registro).
export const SIMILI = [
  'togliere rimuovere eliminare cancellare delete remove', 'doppioni doppione duplicati duplicato ripetuti duplicates unique distinct dedup',
  'lista liste elenco elenchi array vettore vettori list vec vector', 'dizionario dizionari mappa mappe map dict hashmap',
  'testo testi stringa stringhe string str', 'riga righe linea linee line lines', 'leggere lettura legge read',
  'scrivere scrittura scrive write', 'ordinare ordinamento ordine sort sorted', 'cercare trovare ricerca find search',
  'filtrare filtro filter where', 'trasformare mappare map', 'unire unione unisci join merge concatenare',
  'dividere divisione separare spezzare split', 'annullare annulla undo revert reset', 'ultimo ultima last',
  'sinistro sinistra left', 'destro destra right', 'convertire conversione trasformare parse cast',
  'numero numeri number intero interi int', 'ciclo cicli loop iterare ripetere for', 'funzione funzioni function metodo',
  'errore errori eccezione eccezioni error exception', 'stampare stampa mostrare print log', 'maiuscolo maiuscole uppercase upper',
  'minuscolo minuscole lowercase lower', 'contare conteggio count', 'sommare somma sum totale', 'data date giorno',
  'adesso ora oggi now', 'cartella cartelle directory', 'contiene contenere includes contains', 'vuoto vuota empty',
  'chiave chiavi key', 'valore valori value', 'aggiungere inserire append push insert add', 'modificare cambiare aggiornare update',
  'raggruppare gruppo gruppi group', 'ramo rami branch', 'casuale random', 'pulsante bottone button',
  'centrare centrato center', 'colonna colonne column', 'tabella tabelle table', 'formattare formato format',
]

// Accorcia l’HTML già pronto a testo semplice (per cercare in «cosa» e nella nota).
const ENTITA = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", '#39': "'", nbsp: ' ' }
export const testoDaHtml = (h) => {
  let s = String(h ?? '')
  if (s.includes('<')) s = s.replace(/<[^>]*>/g, '')
  return s.includes('&') ? s.replace(/&(lt|gt|amp|quot|apos|#39|nbsp);/g, (_, x) => ENTITA[x]) : s
}

// ---------- sinonimi ----------
export function creaSinonimi(...elenchi) {
  const mappa = new Map()
  for (const gruppo of elenchi.flat()) {
    const parole = (typeof gruppo === 'string' ? gruppo.split(' ') : gruppo).map(normale).filter((p) => /^[\p{L}\p{N}_]+$/u.test(p))
    const radici = [...new Set(parole.map(radice))]
    for (const r of radici) {
      const s = mappa.get(r) ?? new Set()
      for (const x of radici) if (x !== r) s.add(x)
      mappa.set(r, s)
    }
  }
  return mappa
}

// ---------- analisi della domanda ----------
const SOLO_PAROLA = /^[\p{L}\p{N}_'-]+$/u
const PREFISSO = /^\s*([\p{L}\p{N}#+.]+)\s*:(?!:)\s*/u

// Nomi di due parole: «react native» è un linguaggio solo, non React più «native».
const BIGRAMMI = { 'sql server':'sqlserver', 'qt quick':'qml', 'razor pages':'razor', 'fast api':'fastapi', 'entity framework': 'entityframework', 'react native': 'rn', 'next js': 'next', 'node js': 'node', 'three js': 'threejs', 'asp net': 'aspnet' }

// Restituisce { cat, gruppi: [{ tipo, orig, alt: [{ v, peso, coda }], lingua? }], frase, termini }.
// `lingua`: il gruppo è il nome di un linguaggio o di uno strumento (vedi creaLingue).
export function analizza(testo, { alias, sinonimi, lingue } = {}) {
  let resto = String(testo ?? '').slice(0, 300)
  let cat = null
  const m = PREFISSO.exec(resto)
  if (m && alias?.has(normale(m[1]))) {
    cat = alias.get(normale(m[1]))
    resto = resto.slice(m[0].length)
  }
  const pezzi = []
  // Nomi di più parole che per il lettore sono una parola sola: «foglio di calcolo» → «excel».
  const unite = normale(resto).replace(/(^|\s)fogli?o?\s+di\s+calcolo(?=\s|$)/g, '$1excel').replace(/(^|\s)(?:codice\s+qr|qr\s+code)(?=\s|$)/g, '$1qr').replace(/(^|\s)base\s+64(?=\s|$)/g, '$1base64').replace(/(^|\s)data\s*-?\s*frames?(?=\s|$)/g, '$1dataframe')
  for (const x of unite.matchAll(/["“«]([^"”»]*)["”»]?|(\S+)/g)) {
    if (x[1] !== undefined) { const f = x[1].trim().replace(/\s+/g, ' '); if (f) pezzi.push({ tipo: 'frase', v: f }) }
    else pezzi.push({ tipo: 'grezzo', v: x[2] })
  }
  // Le parole: si tolgono le vuote, ma solo se resta qualcosa.
  const parole = [], codici = [], frasi = pezzi.filter((p) => p.tipo === 'frase')
  for (const { tipo, v } of pezzi) {
    if (tipo !== 'grezzo') continue
    const pulita = v.replace(/^['"(]+|[,;:!?.)'"]+$/g, '')
    if (pulita && SOLO_PAROLA.test(pulita)) {
      // Le elisioni di una lettera («c’è», «l’ultimo») non sono parole da cercare.
      const pezzi = pulita.split(/'+/)
      pezzi.forEach((x, i) => { if (x && (i === pezzi.length - 1 || x.length > 1)) parole.push(...x.split(/-+/).filter(Boolean)) })
    } else codici.push(v)
  }
  const utili = parole.filter((p) => !VUOTE.has(p))
  const scelte = utili.length || codici.length || frasi.length ? utili : parole
  const gruppi = []
  const viste = new Set()
  for (let i = 0; i < scelte.length; i++) {
    const doppio = `${scelte[i]} ${scelte[i + 1]}`
    if (lingue && BIGRAMMI[doppio] && lingue.has(BIGRAMMI[doppio])) {
      const id = BIGRAMMI[doppio]
      const alt = doppio.endsWith(' js') ? [{ v: scelte[i], peso: 1, coda: 0 }] : [{ v: doppio, peso: 1, coda: 0 }, { v: id, peso: 1, coda: 0 }]
      gruppi.push({ tipo: 'parola', orig: doppio, alt, lingua: id })
      viste.add(doppio)
      i++
      continue
    }
    const p = scelte[i]
    const r = radice(p)
    if (viste.has(r)) continue
    viste.add(r)
    const alt = [{ v: r, peso: 1, coda: r === p ? 0 : 4 }]
    const g = { tipo: 'parola', orig: p, alt }
    // Il nome di un linguaggio non ha sinonimi: «node» non è il nodo di un albero.
    if (lingue?.has(p)) g.lingua = lingue.get(p)
    else for (const s of sinonimi?.get(r) ?? []) if (s !== r) alt.push({ v: s, peso: 0.75, coda: 4 })
    gruppi.push(g)
  }
  for (const c of codici) {
    const g = { tipo: 'codice', orig: c, alt: [{ v: c, peso: 1, coda: 0 }] }
    const nome = c.replace(/[,;:!?.)'"]+$/, '')
    if (lingue?.has(nome)) { g.lingua = lingue.get(nome); g.alt[0].v = nome }
    gruppi.push(g)
  }
  for (const f of frasi) gruppi.push({ tipo: 'frase', orig: f.v, alt: [{ v: f.v, peso: 1, coda: 0 }] })
  const meta = gruppi.filter((g) => g.tipo === 'parola' && !g.lingua && FACOLTATIVE.has(g.orig))
  if (meta.length && meta.length < gruppi.length) for (const g of meta) g.facoltativo = true
  const termini = gruppi.flatMap((g) => g.alt.map((a) => ({ v: a.v, parola: g.tipo === 'parola' })))
  const frase = normale(resto).trim().replace(/\s+/g, ' ')
  return { cat, gruppi, frase, esatta: frase.replace(/[^\p{L}\p{N}_#+]+/gu, ' ').trim(), termini, testo: resto }
}

// ---------- punteggi ----------
// [parola intera, inizio di parola, dentro una parola]
// i = le parole dell’id («sql.join-sinistro» → «join sinistro»): l’autore le sceglie come un secondo titolo.
const PESI_PAROLA = { t: [100, 70, 25], s: [60, 45, 18], i: [50, 38, 0], q: [40, 32, 10], c: [30, 24, 8], x: [22, 15, 0], n: [12, 9, 3], k: [8, 6, 3] }
const PESI_CODICE = { t: 90, s: 70, i: 20, q: 30, c: 30, x: 10, n: 10, k: 24 }
const CAMPI = ['t', 's', 'i', 'q', 'c', 'x', 'n', 'k']
// Il nome del linguaggio vale quanto una parola del titolo per le voci di quel linguaggio,
// e qualcosa in più nel suo catalogo: «leggere file c» porta al catalogo C prima delle ricette.
const PESO_LINGUA = 100
const PESO_LINGUA_CATALOGO = 45
const PESO_TEMA = 100

function puntiParola(campo, p, coda, pesi) {
  let at = campo.indexOf(p)
  if (at < 0) return 0
  let meglio = 0, giri = 0
  while (at >= 0 && giri++ < 24) {
    if (!diParola(campo[at - 1])) {
      let fine = at + p.length
      while (diParola(campo[fine])) fine++
      if (fine - at - p.length <= coda && !continuaNome(campo[fine])) return pesi[0]
      if (p.length > 1) meglio = Math.max(meglio, pesi[1])
    } else if (p.length >= 3) meglio = Math.max(meglio, pesi[2])
    at = campo.indexOf(p, at + 1)
  }
  return meglio
}

// Il campo migliore conta per intero, gli altri campi dove compare la parola aggiungono un quinto:
// una voce con la parola nel titolo *e* fra le parole chiave batte quella che l’ha solo nel titolo.
function puntiGruppo(prep, g) {
  let meglio = 0
  for (const a of g.alt) {
    if (!prep.tutto.includes(a.v)) continue
    let max = 0, somma = 0
    for (const f of CAMPI) {
      const campo = prep[f]
      if (!campo) continue
      const p = g.tipo === 'parola' ? puntiParola(campo, a.v, a.coda, PESI_PAROLA[f]) : campo.includes(a.v) ? PESI_CODICE[f] : 0
      somma += p
      if (p > max) max = p
    }
    const tot = (max + (somma - max) * 0.2) * a.peso
    if (tot > meglio) meglio = tot
  }
  return meglio
}

// ---------- indice ----------
import { estensioni } from '../registro/estensioni.mjs'
const NOMI_LINGUE = {
  ...Object.fromEntries(estensioni.map(x=>[x.id,x.id+' '+x.titolo.toLowerCase().replaceAll(' ','')])),
  sqlserver:'sqlserver mssql tsql', qml:'qml qtquick', razor:'razor razorpages cshtml',
  py: 'python', js: 'javascript', ts: 'typescript', cs: 'c# csharp', cpp: 'c++ cpp', c: 'c', rust: 'rust', go: 'go golang',
  java: 'java', kotlin: 'kotlin', swift: 'swift', php: 'php', dart: 'dart', sql: 'sql', pg: 'postgresql postgres',
  sqlite: 'sqlite', mysql: 'mysql mariadb', mongo: 'mongodb mongo', redis: 'redis', bash: 'bash shell sh terminale',
  ps: 'powershell pwsh', cmd: 'cmd prompt', git: 'git', node: 'node nodejs', dom: 'dom browser', react: 'react',
  next: 'next nextjs', rn: 'react native', html: 'html', css: 'css', jsx: 'jsx', tsx: 'tsx', docker: 'docker',
  json: 'json', regex: 'regex regexp', http: 'http rest', electron: 'electron', tauri: 'tauri', tokio: 'tokio', axum: 'axum',
  cmake: 'cmake', make: 'make makefile ninja', npm: 'npm vite', cargo: 'cargo', dotnet: 'dotnet', maven: 'maven gradle',
  compilatori: 'gcc clang msvc', formati: 'yaml toml xml', nosql: 'nosql dynamodb elasticsearch cassandra neo4j',
  // Framework e servizi: il nome (con le sigle e le grafie comuni) li rende «linguaggio nominato».
  tailwind: 'tailwind tailwindcss tw', htmx: 'htmx', threejs: 'threejs three.js three', qt: 'qt qt6', pyside: 'pyside pyside6',
  tkinter: 'tkinter', slint: 'slint', ftxui: 'ftxui', aspnet: 'aspnet asp.net aspnetcore', supabase: 'supabase', stripe: 'stripe',
  resend: 'resend', claude: 'claude anthropic',
}
// Nomi che valgono solo come nome di linguaggio nella domanda, non come prefisso «xx:» (sarebbero
// in conflitto con la sigla di un altro catalogo: «tk:» è Tokio).
const NOMI_SOLO_DOMANDA = { tkinter: 'tk' }
// Cataloghi di framework e servizi: se la domanda non li nomina partono con una piccola penalità,
// così per le domande generiche («spazio tra elementi flex») vincono i cataloghi di base
// (CSS, JS, Python…). Se il framework è nominato, la spinta del nome lo porta avanti.
export const FRAMEWORK = new Set(['tailwind', 'htmx', 'threejs', 'qt', 'pyside', 'tkinter', 'slint', 'ftxui', 'aspnet', 'supabase', 'stripe',
  'resend', 'claude', 'rn',...estensioni.map(c=>c.id)])
const PENALITA_FRAMEWORK = 120
// Cataloghi «per tema»: formati di file (PDF, Excel, Word, XML, immagini, archivi, Markdown e simili),
// librerie di dati (NumPy, pandas, PyTorch) e database dal codice. Hanno voci in tanti linguaggi
// (Python, Java, C#…) su un tema solo: per «leggere un file» o «go leggere file» non devono
// passare avanti alle voci dei linguaggi. Se la domanda nomina il tema («pdf», «word», «tensore»)
// o uno strumento («openpyxl», «sqlalchemy»), il catalogo non ha penalità e riceve una spinta.
export const TEMATICI = new Set(['pdf', 'excel', 'office', 'xml', 'immagini', 'archivi', 'md', 'numpy', 'pandas', 'pytorch', 'dbcodice'])
const PENALITA_TEMATICO = 150
const SPINTA_TEMATICO = 70
// Una domanda fatta solo del nome di un catalogo («dom», «pdf», «numpy») mostra prima le sue voci.
const SPINTA_SOLO_NOME = 250
// Parole che nominano il tema: valgono come parole qualunque (con sinonimi e radici), ma
// tolgono la penalità al catalogo e lo spingono. Quelle ambigue («csv», «json») non ci sono.
const FORMATI = {
  pdf: 'pdf pdfs',
  excel: 'excel xlsx xls ods spreadsheet',
  office: 'word docx dotx powerpoint pptx office presentazione presentazioni diapositiva diapositive',
  xml: 'xml xpath xsd xslt dtd xxe rss atom sitemap',
  immagini: 'immagine immagini image images foto png jpg jpeg gif webp exif miniatura thumbnail',
  archivi: 'zip unzip tar gzip gz bz2 archivio archivi compressione comprimere',
  md: 'markdown qr qrcode vcard vcf ics icalendar base64 eml msgpack messagepack scraping',
  numpy: 'numpy np ndarray',
  pandas: 'pandas pd dataframe dataframes',
  pytorch: 'pytorch torch tensore tensori tensor tensors autograd dataloader',
  dbcodice: 'orm connessione connessioni connettere collegamento backend',
}
// Strumenti e librerie dei cataloghi per tema: valgono come il nome di un linguaggio (la voce
// «parla» di quello strumento se il suo argomento o il suo id lo nominano, e la parola non ha
// sinonimi: «sqlalchemy» non è «prisma»). «sigla=id» dà a una sigla l’id dello strumento.
const STRUMENTI = {
  pdf: 'reportlab pypdf pdfplumber pdfbox pdfsharp questpdf pdflib pdfcpu qpdf pdfjs fpdf2 lopdf printpdf pdfpig',
  excel: 'openpyxl xlsxwriter exceljs closedxml excelize calamine papaparse csvhelper',
  office: 'mammoth xwpf pptxgenjs',
  xml: 'lxml elementtree xdocument roxmltree',
  immagini: 'pillow imagesharp',
  md: 'beautifulsoup bs4 cheerio jsoup markdig goldmark turndown anglesharp qrcoder zxing',
  dbcodice: 'sqlalchemy jdbc jpa hibernate dapper gorm sqlx diesel drizzle prisma psycopg pymongo mysql2 npgsql pgx rusqlite entityframework ef=entityframework',
}
const STRUMENTO_CAT = new Map()
const STRUMENTO_ID = new Map()
for (const [cat, nomi] of Object.entries(STRUMENTI)) {
  for (const n of nomi.split(' ')) { const [parola, id = parola] = n.split('='); STRUMENTO_CAT.set(id, cat); STRUMENTO_ID.set(parola, id) }
}
const RADICE_FORMATO = new Map()
for (const [cat, nomi] of Object.entries(FORMATI)) for (const n of nomi.split(' ')) RADICE_FORMATO.set(radice(n), cat)
// Database e linguaggi di programmazione: «sqlite python» chiede il catalogo «Database dal codice».
const CAT_DATABASE = new Set(['sql', 'sqlite', 'mysql', 'pg', 'mongo', 'redis', 'nosql', 'sqlserver', 'supabase'])
const CAT_PROGRAMMAZIONE = new Set(['py', 'js', 'ts', 'cs', 'cpp', 'c', 'rust', 'go', 'java', 'kotlin', 'swift', 'php', 'dart', 'ps', 'node'])
// Parole di NOMI_LINGUE troppo generiche per valere come nome di un linguaggio.
const GENERICHE = new Set(['terminale', 'shell', 'prompt', 'browser', 'rest', 'native', 'formati'])
// Lingua dei blocchi di codice → catalogo (solo i linguaggi di programmazione veri e propri).
const CODICE_LINGUA = { python: 'py', js: 'js', ts: 'ts', jsx: 'jsx', tsx: 'tsx', csharp: 'cs', cpp: 'cpp', c: 'c', java: 'java', go: 'go', rust: 'rust', kotlin: 'kotlin', swift: 'swift', php: 'php', dart: 'dart', powershell: 'ps' }

// Nomi di linguaggi e strumenti → catalogo: id, nomi comuni, titolo di una parola.
// «rust stringa in numero» vale come «stringa in numero» nelle voci di Rust.
export function creaLingue(cataloghi) {
  const lingue = new Map()
  const metti = (k, id) => { const n = normale(k).trim(); if (n && !/\s/.test(n) && !GENERICHE.has(n) && !lingue.has(n)) lingue.set(n, id) }
  // Prima gli alias storici dei linguaggi.
  const conNome = cataloghi.filter((c) => NOMI_LINGUE[c.id])
  for (const c of conNome) metti(c.id, c.id)
  for (const c of conNome) for (const n of NOMI_LINGUE[c.id].split(' ')) metti(n, c.id)
  for (const c of conNome) metti(c.titolo, c.id)
  for (const c of conNome) for (const n of (NOMI_SOLO_DOMANDA[c.id] ?? '').split(' ')) metti(n, c.id)
  // Strumenti dei cataloghi per tema: ognuno ha un id suo (non il catalogo), così «sqlalchemy»
  // porta alle voci di SQLAlchemy e non a quelle di Prisma o Diesel.
  const presenti = new Set(cataloghi.map((c) => c.id))
  for (const [parola, id] of STRUMENTO_ID) if (presenti.has(STRUMENTO_CAT.get(id))) metti(parola, id)
  return lingue
}

// Alias per il prefisso di catalogo: id, sigla, titolo di una parola, nomi comuni del linguaggio.
export function creaAlias(cataloghi) {
  const alias = new Map()
  const metti = (k, id) => { const n = normale(k).trim(); if (n && !/\s/.test(n) && !alias.has(n)) alias.set(n, id) }
  for (const c of cataloghi) metti(c.id, c.id)
  for (const c of cataloghi) {
    metti(c.sigla, c.id)
    metti(c.titolo, c.id)
    for (const n of (NOMI_LINGUE[c.id] ?? '').split(' ')) metti(n, c.id)
  }
  // «word: tabella», «torch: salvare», «openpyxl: formula»: le parole che nominano un tema o uno strumento.
  const presenti = new Set(cataloghi.map((c) => c.id))
  for (const [cat, nomi] of Object.entries(FORMATI)) if (presenti.has(cat)) for (const n of nomi.split(' ')) metti(n, cat)
  for (const [parola, id] of STRUMENTO_ID) if (presenti.has(STRUMENTO_CAT.get(id))) metti(parola, STRUMENTO_CAT.get(id))
  return alias
}

// Codice dell’esempio, della ricetta, delle varianti e anche il «prepara» (l’HTML di un esempio CSS:
// «centrare un div» trova la voce che centra un <div>).
// La maggioranza delle voci contiene un solo blocco. Evita le liste temporanee in quel caso.
const codiceDi = (v) => !v.cm && !v.ps?.length && !v.va?.length && !v.p?.length
  ? (v.k?.t || '').slice(0, 4000)
  : [v.k?.t, v.cm?.t, ...(v.ps ?? []).map((p) => p.k?.t), ...(v.va ?? []).map((x) => x.t), ...(v.p ?? []).map((x) => x?.t)].filter(Boolean).join('\n').slice(0, 4000)
const paroleDi = (v) => (Array.isArray(v) ? v.join(' ') : v ?? '')
const SEP = String.fromCharCode(1)
const NOMI = /[\p{L}\p{N}_#+]+/gu
// Parole che contano per la copertura del titolo: niente parole vuote.
const paroleTitolo = (t) => (t.match(NOMI) ?? []).filter((w) => !VUOTE.has(w))

export function creaIndice(dati, { sinonimi } = {}) {
  const voci = dati.voci
  const cat = new Map(dati.cataloghi.map((c) => [c.id, c]))
  const arg = new Map(dati.argomenti.map((a) => [a.id, a]))
  // Posto della voce nel suo argomento: gli autori mettono prima le voci di base.
  const posti = new Map()
  for (const a of dati.argomenti) (a.voci ?? []).forEach((id, n) => posti.set(id, n))
  const concetti = dati.concetti ?? {}
  const lingue = creaLingue(dati.cataloghi)
  const contesti = new Map()
  const contesto = (v) => {
    const chiave = `${v.cat}|${v.arg}`
    if (!contesti.has(chiave)) {
      const c = cat.get(v.cat)
      const titolo = normale(arg.get(v.arg)?.titolo)
      // Linguaggi nominati dal titolo dell’argomento («Python con SQLite»).
      const nominati = (titolo.match(NOMI) ?? []).map((w) => lingue.get(w)).filter(Boolean)
      contesti.set(chiave, { x: normale([v.cat, c?.sigla, c?.titolo, NOMI_LINGUE[v.cat], titolo].filter(Boolean).join(' ')), lingue: nominati, pa: paroleTitolo(titolo) })
    }
    return contesti.get(chiave)
  }
  // Di quali linguaggi parla la voce: il catalogo, l’argomento, le parole dell’id, il codice.
  const lingueDi = (v, ctx, parole) => {
    const s = new Set([v.cat, ...ctx.lingue])
    for (const w of parole) if (lingue.has(w)) s.add(lingue.get(w))
    if (CODICE_LINGUA[v.k?.l]) s.add(CODICE_LINGUA[v.k.l])
    if (CODICE_LINGUA[v.cm?.l]) s.add(CODICE_LINGUA[v.cm.l])
    if (v.va) for (const x of v.va) if (CODICE_LINGUA[x.l]) s.add(CODICE_LINGUA[x.l])
    return s
  }
  const prep = new Array(voci.length)
  // Le frequenze precompilate sono già riferite a questo stesso insieme di voci.
  const precompilato = Array.isArray(dati.frequenze)
  const vocabolario = new Map(dati.frequenze ?? [])
  let fatti = 0
  const prepara = (i) => {
    if (prep[i]) return prep[i]
    const v = voci[i]
    const tipo = v.tp === 'r' ? ' ricetta' : v.tp === 'a' ? ' algoritmo' : ''
    const ctx = contesto(v)
    const slug = normale(String(v.id ?? '').slice(String(v.id ?? '').indexOf('.') + 1)).replace(/[-_.]+/g, ' ').trim()
    const parole = slug.split(' ')
    const nota = v.ps?.length || v.pa?.length
      ? [v.n, ...(v.ps ?? []).map((s) => `${s.t} ${s.c}`), ...(v.pa ?? [])].filter(Boolean).join(' ')
      : v.n
    const p = {
      t: normale(v.t), s: normale(v.s), i: slug, q: normale(paroleDi(v.q)), c: normale(testoDaHtml(v.c)),
      x: ctx.x + tipo + (v.co && concetti[v.co] ? ` ${normale(concetti[v.co].t)}` : ''),
      n: normale(testoDaHtml(nota)),
      k: normale(codiceDi(v)),
      lingue: lingueDi(v, ctx, parole),
    }
    // Il linguaggio principale: quello nominato dall’id («py-docx-crea», «node-sqlite-apri») o, se manca, quello del primo blocco di codice.
    p.lp = (lingue.get(parole[0]) || lingue.get(parole[1])) ?? CODICE_LINGUA[v.k?.l]
    p.pt = paroleTitolo(p.t)
    // Nell’id anche le parole brevi contano: «form-non-controllato» non è «form controllato».
    p.pi = slug ? parole : []
    p.pa = ctx.pa
    p.posto = posti.get(v.id) ?? 9
    p.tutto = [p.t, p.s, p.i, p.q, p.c, p.x, p.n, p.k].join(SEP)
    return (prep[i] = p)
  }
  let ordinate = null, titoli = null
  const indice = {
    voci, prep, prepara, vocabolario, lingue,
    alias: creaAlias(dati.cataloghi),
    sinonimi: sinonimi ?? creaSinonimi(SIMILI, dati.sinonimi ?? []),
    catalogo: cat,
    get pronto() { return fatti >= voci.length },
    // Vero se la domanda (senza punteggiatura) è identica al titolo di una voce.
    titoloEsatto(testo) {
      titoli ??= new Set(voci.map((v) => pulita(normale(v.t))))
      return titoli.has(pulita(normale(testo)))
    },
    // Il vocabolario in ordine alfabetico, per sapere in fretta se una parola esiste.
    get ordinate() { return indice.pronto ? (ordinate ??= [...vocabolario.keys()].sort()) : null },
    // Prepara le prossime `quante` voci; vero quando ha finito.
    avanza(quante = 250) {
      const fine = Math.min(voci.length, fatti + quante)
      for (; fatti < fine; fatti++) {
        const p = prepara(fatti)
        if (precompilato) continue
        for (const w of new Set(`${p.t} ${p.s} ${p.q} ${p.c} ${p.n}`.match(/[\p{L}\p{N}_]{3,}/gu) ?? [])) vocabolario.set(w, (vocabolario.get(w) ?? 0) + 1)
      }
      return fatti >= voci.length
    },
    tutto() { while (!indice.avanza(5000)); return indice },
  }
  return indice
}

// ---------- ricerca ----------
// `lingua`: il prefisso («py: …»): le voci del catalogo e quelle di altri cataloghi che parlano di
// quel linguaggio (le ricette «Python: …», «Python con SQLite» di Database dal codice).
function candidati(indice, { area, cat, lingua, lv, solo, aree }) {
  const livelli = lv && lv.length ? new Set([...String(lv)].map(Number)) : null
  const catArea = area && aree ? new Set(aree.get(area)?.cataloghi ?? []) : null
  const out = []
  const voci = indice.voci
  if (solo) {
    for (let i = 0; i < voci.length; i++) if (solo.has(voci[i].id)) out.push(i)
  } else for (let i = 0; i < voci.length; i++) out.push(i)
  return out.filter((i) => {
    const v = voci[i]
    return (!cat || (Array.isArray(cat) ? cat.includes(v.cat) : v.cat === cat)) && (!lingua || v.cat === lingua || indice.prepara(i).lingue?.has(lingua)) &&
      (!catArea || catArea.has(v.cat)) && (!livelli || livelli.has(v.lv ?? 1))
  })
}

// Il nome di un linguaggio vale come una parola del titolo nelle voci di quel linguaggio.
function puntiVoce(prep, v, g) {
  // Una parola che nomina il tema di un catalogo («dataframe», «zip», «xml») vale come una parola del titolo per le sue voci.
  if (g.tema && v.cat === g.tema) return Math.max(puntiGruppo(prep, g), PESO_TEMA)
  if (g.lingua) {
    // Il testo della voce si legge solo se il nome compare nel titolo (solo lì può valere più del linguaggio):
    // leggerlo sempre è la parte più lenta della ricerca.
    const nelTitolo = () => (g.alt.some((a) => prep.t.includes(a.v)) ? puntiGruppo(prep, g) : 0)
    if (v.cat === g.lingua) return Math.max(nelTitolo(), PESO_LINGUA) + PESO_LINGUA_CATALOGO
    // Fuori dal suo catalogo, il linguaggio pesa di più se è quello principale della voce.
    if (prep.lingue?.has(g.lingua)) return Math.max(nelTitolo(), prep.lp && prep.lp !== g.lingua ? PESO_LINGUA - 20 : PESO_LINGUA)
  }
  return puntiGruppo(prep, g)
}

// Quanto una parola del titolo (o dell’id) è «coperta» dalla domanda: 1 se c’è la parola stessa,
// meno se c’è solo un sinonimo o una correzione (il peso dell’alternativa).
function coperta(w, gruppi, lingue) {
  let meglio = 0
  for (const g of gruppi) {
    if (g.lingua && lingue?.get(w) === g.lingua) return 1
    for (const a of g.alt) if (a.peso > meglio && (g.tipo === 'parola' ? w.startsWith(a.v) && w.length - a.v.length <= a.coda : w === a.v)) meglio = a.peso
  }
  return meglio
}
const somma = (xs, f) => xs.reduce((s, x) => s + f(x), 0)
// Quanto un titolo (o un id) e la domanda si somigliano, da 0 a 1: la parte delle sue parole
// che la domanda contiene × la parte delle parole della domanda (escluso il linguaggio) che
// ci sono. `unito`: l’id scritto tutto attaccato («query-selector» → «queryselector»).
function somiglianza(parole, gruppi, lingue, unito) {
  if (!parole?.length) return 0
  const interi = unito ? gruppi.filter((g) => g.tipo === 'parola' && g.alt.some((a) => a.v === unito)) : []
  if (interi.length) parole = [unito]
  const coperte = interi.length ? 1 : somma(parole, (w) => coperta(w, gruppi, lingue)) / parole.length
  const contenuto = gruppi.filter((g) => !g.lingua && !g.facoltativo)
  if (!contenuto.length) return coperte
  const presenti = somma(contenuto, (g) => (interi.includes(g) ? 1 : Math.max(0, ...parole.map((w) => coperta(w, [g], lingue)))))
  return coperte * (presenti / contenuto.length)
}
const pulita = (s) => s.replace(/[^\p{L}\p{N}_#+]+/gu, ' ').trim()

function bonus(prep, analisi, v, lingue) {
  let b = 0
  const f = analisi.frase
  if (f.length >= 4 && analisi.gruppi.length > 1) {
    if (prep.t.includes(f)) b += 50
    else if (prep.s.includes(f)) b += 30
    // La frase intera fra le parole chiave scelte dall’autore («optional chaining»).
    if (prep.q.includes(f)) b += 30
  }
  // Il confronto esatto viene applicato separatamente prima del limite dei risultati.
  const primo = analisi.gruppi[0]?.alt[0]?.v
  if (primo && prep.t.startsWith(primo)) b += 8
  if ((v.lv ?? 1) === 1) b += 1
  // Fra voci simili vince quella che apre l’argomento («tauri comando» → «Definire un comando Rust»).
  b += 16 / (1 + (prep.posto ?? 9))
  // Titolo e id fatti delle parole della domanda: per «ricerca binaria» la voce «Ricerca binaria»
  // viene prima di «Ricerca binaria con bisect in Python»; per «git stash» la voce `git.stash`
  // prima di `git.stash-pop`. L’id pesa di più: è il nome che l’autore ha dato alla voce.
  // Anche l’argomento conta un po’: «variabili css» → l’argomento «Variabili CSS».
  const sT = somiglianza(prep.pt, analisi.gruppi, lingue)
  // Una voce «-base» (lambda-base) è la voce di partenza dell’argomento: «lambda» basta a nominarla.
  const pi = prep.pi?.length > 1 ? prep.pi.filter((w, i) => !(w === 'base' && i === prep.pi.length - 1 && !prep.t.includes('base'))) : prep.pi
  const sI = somiglianza(pi, analisi.gruppi, lingue, pi?.length > 1 ? pi.join('') : null)
  const sA = somiglianza(prep.pa, analisi.gruppi, lingue)
  b += 50 * sT * sT + 100 * sI * sI + 60 * sA * sA
  return b - prep.t.length / 100
}

// ---------- refusi dentro la domanda ----------
// Vero se la parola esiste nel vocabolario: intera, o con al più `coda` lettere in più.
function conosciuta(ordinate, r, coda) {
  let lo = 0, hi = ordinate.length
  while (lo < hi) { const m = (lo + hi) >> 1; if (ordinate[m] < r) lo = m + 1; else hi = m }
  for (let i = lo; i < ordinate.length && ordinate[i].startsWith(r); i++) if (ordinate[i].length - r.length <= coda) return true
  return false
}

// In una domanda di più parole, a una parola che non esiste da nessuna parte si aggiungono le
// correzioni più vicine («pyhton» → «python»). Le altre parole fanno da controllo: la correzione
// vale solo se sta nella stessa voce. Con una parola sola, o tutte sbagliate, si propone soltanto
// «Forse cercavi…».
function correggi(indice, analisi) {
  const ordinate = indice.ordinate
  if (!ordinate?.length || analisi.gruppi.length < 2) return []
  const sbagliati = analisi.gruppi.filter((g) => g.tipo === 'parola' && !g.lingua && g.orig.length >= 4 && /^[\p{L}\p{N}_]+$/u.test(g.orig) &&
    !g.alt.some((a) => a.v.length >= 3 && conosciuta(ordinate, a.v, a.coda)))
  if (!sbagliati.length || sbagliati.length === analisi.gruppi.length) return []
  const corretti = []
  for (const g of sbagliati) {
    const proposte = suggerisci(g.orig, indice.vocabolario)
    if (!proposte.length) continue
    const aggiungi = (v, peso, coda) => { if (!g.alt.some((a) => a.v === v)) { g.alt.push({ v, peso, coda }); analisi.termini.push({ v, parola: true }) } }
    // La correzione più probabile vale di più e porta anche i suoi sinonimi; le altre no.
    proposte.forEach((w, n) => {
      const r = radice(w)
      aggiungi(r, n ? 0.55 : 0.7, r === w ? 0 : 4)
      if (!n) for (const s of indice.sinonimi?.get(r) ?? []) aggiungi(s, 0.5, 4)
      if (!g.lingua && indice.lingue?.has(w)) g.lingua = indice.lingue.get(w)
    })
    corretti.push({ g, proposte })
  }
  return corretti
}

// Riscrive la domanda con le correzioni: [[parola sbagliata, parola giusta]].
function riscrivi(analisi, cambi) {
  let testo = normale(analisi.testo.toLowerCase())
  for (const [da, a] of cambi) testo = testo.replace(new RegExp(`(^|[^\\p{L}\\p{N}_])${da.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}_])`, 'u'), `$1${a}`)
  return (analisi.cat ? `${analisi.cat}: ` : '') + testo.trim()
}

// Quali cataloghi per tema nomina la domanda: con una parola del tema («pdf», «tensore»), con uno
// strumento («openpyxl»), con il prefisso, oppure — per «Database dal codice» — con un database e
// un linguaggio insieme («transazione node postgres»).
function cataloghiNominati(analisi, nominati) {
  const out = new Set()
  if (analisi.cat) out.add(analisi.cat)
  for (const g of analisi.gruppi) {
    if (g.lingua && STRUMENTO_CAT.has(g.lingua)) out.add(STRUMENTO_CAT.get(g.lingua))
    // «xml» è anche il nome del catalogo «YAML, TOML, XML e INI»: il tema vale in più, non al posto.
    else if (g.tipo === 'parola') { const c = RADICE_FORMATO.get(g.alt[0].v); if (c) { out.add(c); g.tema = c } }
  }
  const lista = [...nominati]
  // "Creare un database" può riguardare anche una ricetta locale, senza alcun backend.
  if (lista.some(c=>['aspnet','fastapi','axum'].includes(c)) || /\bbackend\b/.test(analisi.frase)) {
    for(const g of analisi.gruppi)if(g.tipo==='parola'&&g.alt[0].v===radice('database')){
      g.tema='dbcodice'
      out.add('dbcodice')
    }
  }
  if (lista.some((c) => CAT_DATABASE.has(c)) && lista.some((c) => CAT_PROGRAMMAZIONE.has(c))) out.add('dbcodice')
  return out
}

// Vero se la parola è proprio il nome del catalogo (id o sigla): «pdf», «numpy», non «word» né «foto».
function nomeDelCatalogo(indice, cat, parola) {
  const c = indice.catalogo.get(cat)
  return !!c && [cat, c.sigla].some((n) => normale(n) === parola)
}

// Spinte e penalità dei cataloghi: il catalogo del prefisso, i cataloghi per tema e di framework che la
// domanda non nomina, il catalogo che è l’unica cosa nominata.
function aggiusta(p, v, analisi, nominati, tematici, soloNome) {
  let punti = analisi.cat && v.cat === analisi.cat ? PESO_LINGUA_CATALOGO : 0
  // Chi scrive il titolo di una voce, la vuole: niente penalità.
  const titolo = analisi.esatta && pulita(p.t) === analisi.esatta
  if (TEMATICI.has(v.cat)) punti += tematici.has(v.cat) ? SPINTA_TEMATICO : titolo ? 0 : -PENALITA_TEMATICO
  else if (FRAMEWORK.has(v.cat) && !titolo && ![...nominati].some((l) => p.lingue.has(l))) punti -= PENALITA_FRAMEWORK
  if (soloNome && v.cat === soloNome) punti += SPINTA_SOLO_NOME
  return punti
}

// filtri: { area, cat, lv: '12', solo: Set(id), aree: Map(idArea → area) }
export function cerca(indice, testo, filtri = {}, { quante = 400 } = {}) {
  let analisi = analizza(testo, indice)
  // «Node: validare l’input di un’API» è il titolo di una voce, non il prefisso «node:» + una domanda.
  if (analisi.cat && indice.titoloEsatto?.(testo)) analisi = analizza(testo, { sinonimi: indice.sinonimi, lingue: indice.lingue })
  const risultato = { analisi, voci: [], totale: 0, vicine: false, suggerimento: null, cat: analisi.cat }
  if (!analisi.gruppi.length) return risultato
  const corretti = correggi(indice, analisi)
  const scelti = candidati(indice, { ...filtri, cat: analisi.cat ? null : filtri.cat, lingua: analisi.cat })
  // Linguaggi e framework nominati dalla domanda (con il nome o con il prefisso). Una voce di framework che non
  // parla di nessuno di loro parte con una penalità: per le domande generiche vincono i cataloghi di base.
  const nominati = new Set(analisi.gruppi.map((g) => g.lingua).filter(Boolean))
  if (analisi.cat) nominati.add(analisi.cat)
  const tematici = cataloghiNominati(analisi, nominati)
  // «dom», «pdf», «numpy»: la domanda è solo il nome di un catalogo, si mostrano prima le sue voci.
  const soloNome = analisi.gruppi.length === 1 && !analisi.cat ? [...nominati, ...[...tematici].filter((c) => nomeDelCatalogo(indice, c, analisi.gruppi[0].orig))].find((c) => indice.catalogo.has(c)) : null
  const trovati = [], esatti = []
  // Si controllano prima i linguaggi nominati (quasi gratis), poi le parole più lunghe (più rare), per scartare in fretta.
  const ordine = [...analisi.gruppi].sort((a, b) => !!b.lingua - !!a.lingua || !!a.facoltativo - !!b.facoltativo || b.orig.length - a.orig.length)
  for (const i of scelti) {
    const p = indice.prepara(i)
    const v = indice.voci[i]
    let tot = 0
    for (const g of ordine) {
      const s = puntiVoce(p, v, g)
      if (!s && g.facoltativo) continue
      if (!s) { tot = -1; break }
      tot += s
    }
    if (tot > 0) {
      // Un titolo intero ha precedenza su una semplice affinità con il catalogo.
      const gruppo = analisi.esatta && pulita(p.t) === analisi.esatta ? esatti : trovati
      gruppo.push({ v, punti: tot + bonus(p, analisi, v, indice.lingue) + aggiusta(p, v, analisi, nominati, tematici, soloNome) })
    }
  }
  if (trovati.length || esatti.length) {
    const perPunti = (a,b) => b.punti - a.punti
    trovati.sort(perPunti)
    if (esatti.length) trovati.unshift(...esatti.sort(perPunti))
    risultato.totale = trovati.length
    risultato.voci = trovati.slice(0, quante)
    if (corretti.length) {
      // «Forse cercavi…» con la correzione che compare davvero nella prima voce.
      const primo = indice.prepara(indice.voci.indexOf(trovati[0].v))
      risultato.suggerimento = riscrivi(analisi, corretti.map(({ g, proposte }) => [g.orig, proposte.find((w) => primo.tutto.includes(radice(w))) ?? proposte[0]]))
    }
    return risultato
  }
  // Voci più vicine: ogni gruppo vale quanto è raro.
  const n = analisi.gruppi.length
  const tabella = []
  const df = new Array(n).fill(0)
  for (const i of scelti) {
    const p = indice.prepara(i)
    const riga = analisi.gruppi.map((g) => puntiVoce(p, indice.voci[i], g))
    if (riga.some(Boolean)) { tabella.push([i, riga]); riga.forEach((s, j) => { if (s) df[j]++ }) }
  }
  const idf = df.map((d) => Math.log(1 + scelti.length / (1 + d)))
  const vicine = tabella.map(([i, riga]) => ({
    v: indice.voci[i],
    quanti: riga.filter((x, j) => x && !analisi.gruppi[j].facoltativo).length,
    punti: riga.reduce((s, x, j) => s + x * idf[j], 0) + aggiusta(indice.prepara(i), indice.voci[i], analisi, nominati, tematici, soloNome),
  })).sort((a, b) => b.quanti - a.quanti || b.punti - a.punti).slice(0, 20)
  risultato.voci = vicine
  risultato.totale = vicine.length
  risultato.vicine = true
  risultato.suggerimento = suggerimento(indice, analisi)
  return risultato
}

// ---------- refusi ----------
// Distanza di modifica con lo scambio di due lettere vicine (Damerau ristretta).
export function distanza(a, b) {
  const m = a.length, n = b.length
  let prima = null, ora = Array.from({ length: n + 1 }, (_, j) => j)
  for (let i = 1; i <= m; i++) {
    const nuova = [i]
    for (let j = 1; j <= n; j++) {
      const costo = a[i - 1] === b[j - 1] ? 0 : 1
      nuova[j] = Math.min(nuova[j - 1] + 1, ora[j] + 1, ora[j - 1] + costo)
      if (prima && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) nuova[j] = Math.min(nuova[j], prima[j - 2] + 1)
    }
    prima = ora
    ora = nuova
  }
  return ora[n]
}

// Le parole del vocabolario a distanza 1–2, le più vicine e frequenti prima.
export function suggerisci(parola, vocabolario) {
  const p = normale(parola).trim()
  if (!/^[\p{L}\p{N}_-]{4,30}$/u.test(p)) return []
  const voci = vocabolario instanceof Map ? [...vocabolario] : [...new Set(vocabolario)].map((w) => [w, 1])
  // A parità di distanza vince chi ha in comune più lettere all’inizio e alla fine («ordinre» → «ordinare»).
  const bordi = (w) => {
    let a = 0, b = 0
    while (a < w.length && w[a] === p[a]) a++
    while (b < w.length - a && w[w.length - 1 - b] === p[p.length - 1 - b]) b++
    return a + b
  }
  return voci
    .filter(([w]) => Math.abs(w.length - p.length) <= 2 && w !== p)
    .map(([w, f]) => ({ w, f, d: distanza(p, w) }))
    .filter((x) => x.d > 0 && x.d <= (p.length <= 5 ? 1 : 2))
    .map((x) => ({ ...x, b: bordi(x.w) }))
    .sort((a, b) => a.d - b.d || b.b - a.b || b.f - a.f || a.w.localeCompare(b.w))
    .slice(0, 3)
    .map((x) => x.w)
}

const presente = (vocabolario, r) => { for (const w of vocabolario.keys()) if (w.startsWith(r)) return true; return false }

// Riscrive la domanda correggendo le parole che non compaiono da nessuna parte.
export function suggerimento(indice, analisi) {
  const voc = indice.vocabolario
  if (!voc?.size) return null
  let cambiate = 0
  let testo = analisi.testo.toLowerCase()
  for (const g of analisi.gruppi) {
    if (g.tipo !== 'parola' || g.orig.length < 4 || presente(voc, g.alt[0].v)) continue
    const [meglio] = suggerisci(g.orig, voc)
    if (!meglio) continue
    testo = normale(testo).replace(new RegExp(`(^|[^\\p{L}\\p{N}_])${g.orig.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}_])`, 'u'), `$1${meglio}`)
    cambiate++
  }
  if (!cambiate) return null
  const prefisso = analisi.cat ? `${analisi.cat}: ` : ''
  return prefisso + testo.trim()
}

// ---------- evidenziare ----------
// Intervalli [inizio, fine) nel testo originale, anche con accenti composti, separati o emoji.
// Per le parole l’evidenziazione arriva fino alla fine della parola («ordin» → «ordinare»).
export function intervalli(testo, termini) {
  let piegato = '', offset = 0
  const inizi = [], fini = []
  for (const ch of String(testo)) {
    const pezzo = normale(ch)
    if (!pezzo.length && fini.length) fini[fini.length - 1] = offset + ch.length
    for (let i = 0; i < pezzo.length; i++) { inizi.push(offset); fini.push(offset + ch.length) }
    piegato += pezzo
    offset += ch.length
  }
  const spans = []
  const visti = new Set()
  for (const t of termini) {
    const v = (typeof t === 'string' ? t : t.v).trim()
    const parola = typeof t === 'string' ? true : t.parola
    if (v.length < 2 || visti.has(v)) continue
    visti.add(v)
    let da = 0, at
    while ((at = piegato.indexOf(v, da)) !== -1 && spans.length < 60) {
      // Le parole si evidenziano solo dall’inizio: «read» non accende «BufReader».
      if (parola && diParola(piegato[at - 1])) { da = at + 1; continue }
      let fine = at + v.length
      if (parola) while (diParola(piegato[fine])) fine++
      spans.push([inizi[at], fini[fine - 1]])
      da = fine
    }
  }
  spans.sort((a, b) => a[0] - b[0])
  const uniti = []
  for (const s of spans) {
    const u = uniti.at(-1)
    if (u && s[0] <= u[1]) u[1] = Math.max(u[1], s[1])
    else uniti.push([...s])
  }
  return uniti
}

// Vero se il testo (già normalizzato) contiene tutti i gruppi: per la tavolozza.
export function corrisponde(testoNormale, analisi) {
  return analisi.gruppi.length > 0 && analisi.gruppi.every((g) => g.facoltativo || g.alt.some((a) => {
    if (g.tipo !== 'parola') return testoNormale.includes(a.v)
    return puntiParola(testoNormale, a.v, a.coda, [3, 2, 1]) > 0
  }))
}
