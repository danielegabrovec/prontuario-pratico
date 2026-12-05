// Python: `python -I -X utf8 voce.py` in una cartella temporanea.
//   prepara python → messo in testa al file; altri blocchi → file o comandi (comune.mjs).
//   Se prepara crea file .py da importare, si usa `-E -s` al posto di `-I` (così la cartella
//   dell’esempio resta in sys.path).
//   compila / sintassi → py_compile, senza eseguire.
// Pacchetti esterni: un esempio che importa `psycopg`, `PySide6`, `anthropic` o uno dei pacchetti dell’ondata 7
//   (numpy, pandas, openpyxl, pypdf, docx, PIL, lxml, sqlalchemy, pymongo, torch… elenco in PACCHETTI_VENV) gira con il Python
//   dell’ambiente virtuale LOCALE strumenti/prova-ambiente/python/.venv (pacchetti in
//   python/requirements.txt, mai pip globale). Con psycopg riceve un database PostgreSQL con la
//   rubrica, come `pg` in JavaScript: DATABASE_URL e PGHOST/PGPORT/PGUSER/PGDATABASE sono impostati; lo stesso
//   per ogni esempio che nomina le variabili di database.mjs (PG_SQLALCHEMY_URL, MARIADB_*, MONGODB_URI).
//   Gli esempi dei cataloghi di documenti e dati trovano i file campione (campioni/) nella loro cartella;
//   matplotlib parte con MPLBACKEND=Agg.
// Finestre (tkinter, PySide6): l’esempio parte attraverso preludio_gui.py (copiato accanto come
//   _preludio_gui.py), che nasconde le finestre e fa finire da solo il ciclo degli eventi
//   (mainloop, app.exec) entro 1 s; i dialoghi stampano «[funzione] titolo: testo» e rispondono
//   da soli. Qt usa la piattaforma «offscreen». Regole per gli autori: _lavoro/PROVE-FRAMEWORK.md.
import { copyFileSync, existsSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ambiente, ambienteFigli, chiedi, coda, copiaCampioni, esegui, esitoProcesso, inParallelo, nuovaCartella, preparaCartella, rimuovi } from './comune.mjs'
import { chiudiDatabase, prendiDatabase, rubricaSeServe } from './database.mjs'

export const VENV = join(ambiente, 'python', '.venv')
const PYTHON_VENV = process.platform === 'win32' ? join(VENV, 'Scripts', 'python.exe') : join(VENV, 'bin', 'python')
const PRELUDIO_GUI = join(dirname(fileURLToPath(import.meta.url)), 'preludio_gui.py')
// pacchetti che stanno solo nell’ambiente virtuale; psycopg vuole anche il database
// Ondata 7: formati di file, dati (numpy, pandas), PyTorch, database (SQLAlchemy, pymongo, redis…):
// nome dell’import → pacchetto pip. Gli esempi che nominano le variabili di database.mjs
// (DATABASE_URL, MARIADB_*, MONGODB_URI) ricevono anche il server.
const PACCHETTI_VENV = {
  psycopg: 'psycopg', PySide6: 'PySide6', anthropic: 'anthropic',
  numpy: 'numpy', pandas: 'pandas', matplotlib: 'matplotlib', pyarrow: 'pyarrow',
  openpyxl: 'openpyxl', xlsxwriter: 'XlsxWriter', xlrd: 'xlrd', odf: 'odfpy',
  pypdf: 'pypdf', pdfplumber: 'pdfplumber', reportlab: 'reportlab', fpdf: 'fpdf2', cryptography: 'cryptography',
  docx: 'python-docx', pptx: 'python-pptx',
  lxml: 'lxml', defusedxml: 'defusedxml', bs4: 'beautifulsoup4', markdown: 'Markdown', markdownify: 'markdownify',
  PIL: 'pillow', icalendar: 'icalendar', vobject: 'vobject', qrcode: 'qrcode', msgpack: 'msgpack',
  sqlalchemy: 'SQLAlchemy', pymysql: 'PyMySQL', pymongo: 'pymongo', mongomock: 'mongomock', redis: 'redis', fakeredis: 'fakeredis',
  torch: 'torch', torchvision: 'torchvision',
}
const DEL_VENV = new RegExp(`^\\s*(?:import|from)\\s+(?:${[...Object.keys(PACCHETTI_VENV), 'shiboken6'].join('|')})\\b`, 'm')
const CON_POSTGRES = /^\s*(?:import|from)\s+psycopg\b/m
const CON_TK = /^\s*(?:import|from)\s+tkinter\b/m
const CON_QT = /^\s*(?:import|from)\s+PySide6\b/m

const codiceDi = (el) => [...el.prepara.filter((p) => p.lingua === 'python').map((p) => p.testo), el.testo].join('\n')
export const usaVenv = (el) => DEL_VENV.test(codiceDi(el))
// 'tk', 'qt', 'tk,qt' oppure '' (nessuna finestra)
export const modiGui = (el) => {
  const c = codiceDi(el)
  return [CON_TK.test(c) && 'tk', CON_QT.test(c) && 'qt'].filter(Boolean).join(',')
}

let versione
const versioniPacchetti = new Map()
function strumentoVenv(codice) {
  const usati = Object.keys(PACCHETTI_VENV).filter((p) => new RegExp(`^\\s*(?:import|from)\\s+${p}\\b`, 'm').test(codice))
  for (const p of usati) {
    if (!versioniPacchetti.has(p)) versioniPacchetti.set(p, chiedi(PYTHON_VENV, ['-I', '-c', `import importlib.metadata as m; print(m.version('${PACCHETTI_VENV[p]}'))`]))
  }
  return usati.map((p) => `${p} ${versioniPacchetti.get(p)}`).join(' + ')
}

export default {
  nome: 'python',
  versione: '3', // 2: ambiente virtuale locale e PostgreSQL per psycopg · 3: PySide6 e anthropic nel venv; preludio per tkinter e PySide6 (niente finestre)
  async strumento() {
    versione ??= chiedi('python', ['--version'])
    return versione
  },
  async prova(elementi, ctx) {
    return inParallelo(elementi, ctx.paralleli, async (el) => {
      const dir = nuovaCartella(el.chiave)
      let pg = null
      try {
        const venv = usaVenv(el)
        if (venv && el.prova === 'esegui' && !existsSync(PYTHON_VENV)) {
          return { ok: false, livello: 'eseguito', errore: `Manca l’ambiente virtuale ${VENV}: crealo con «python -m venv python/.venv» e «python/.venv/Scripts/python.exe -m pip install -r python/requirements.txt» (in strumenti/prova-ambiente).` }
        }
        if (venv && el.prova === 'esegui') pg = await prendiDatabase(codiceDi(el), { extraPostgres: CON_POSTGRES.test(codiceDi(el)) })
        const gui = modiGui(el)
        // offscreen: Qt disegna in memoria, nessuna finestra sullo schermo; Agg: matplotlib senza finestre
        const env = ambienteFigli({ ...(venv ? { MPLBACKEND: 'Agg', MPLCONFIGDIR: join(dir, '.mpl'), OMP_NUM_THREADS: '4', MKL_NUM_THREADS: '4' } : {}), ...(pg?.env ?? {}), ...(gui.includes('qt') ? { QT_QPA_PLATFORM: 'offscreen', QT_QUICK_BACKEND: 'software' } : {}) })
        copiaCampioni(el, dir)
        const prep = await preparaCartella(dir, el.prepara, 'python', { env })
        if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
        await rubricaSeServe(dir, codiceDi(el))
        const testo = [...prep.stessi, el.testo].join('\n')
        writeFileSync(join(dir, 'voce.py'), `${testo}\n`)
        const isolamento = prep.file.some((f) => f.endsWith('.py')) ? ['-E', '-s'] : ['-I']
        if (el.prova !== 'esegui') {
          const r = await esegui('python', [...isolamento, '-X', 'utf8', '-m', 'py_compile', 'voce.py'], { cwd: dir, env })
          return { ...esitoProcesso(r, { livello: el.prova === 'compila' ? 'compilato' : 'sintassi', percorsi: [dir], uscita: false }), ms: r.ms }
        }
        if (gui) copyFileSync(PRELUDIO_GUI, join(dir, '_preludio_gui.py'))
        const programma = gui ? ['_preludio_gui.py', gui, 'voce.py'] : ['voce.py']
        const r = await esegui(venv ? PYTHON_VENV : 'python', [...isolamento, '-X', 'utf8', ...programma], { cwd: dir, env })
        // di un traceback conta la fine: l’eccezione e la riga che l’ha causata
        const esito = { ...esitoProcesso(r, { percorsi: [dir], errore: (err, out) => coda(err || out) }), ms: r.ms }
        if (venv) {
          versione ??= chiedi('python', ['--version'])
          esito.strumento = `${versione} + ${strumentoVenv(codiceDi(el))}`
        }
        return esito
      } finally {
        pg?.rilascia()
        if (!ctx.tieni) rimuovi(dir)
      }
    })
  },
  async chiudi() {
    await chiudiDatabase()
  },
}
