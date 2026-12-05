// Java 25: `java -Dstdout.encoding=UTF-8 Voce.java` (avvio da sorgente, niente javac a parte).
//   Frammenti (niente `main`): gli import vanno in cima, le istruzioni dentro
//   `public class Voce { public static void main(String[] args) throws Exception { … } }`;
//   classi, record, interfacce ed enum dichiarati nel frammento diventano classi annidate
//   statiche dopo main. I numeri di riga degli errori vengono riportati a quelli dell’esempio.
//   prepara java → tipi in più in fondo al file; altri blocchi → file o comandi.
//   compila / sintassi → javac (il file prende il nome della classe pubblica).
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { CATALOGHI_CON_CAMPIONI, TIMEOUT_PRIMA, ambiente, ambienteFigli, chiedi, copiaCampioni, esegui, esitoProcesso, inParallelo, nuovaCartella, preparaCartella, rimuovi, righeUtili, separaDichiarazioni } from './comune.mjs'
import { chiudiDatabase, prendiDatabase, rubricaSeServe } from './database.mjs'

// Librerie dei cataloghi «File e documenti», «Dati» e «Database dal codice» (POI, PDFBox, JDBC,
// Hibernate, Jackson…): i jar stanno in prova-ambiente/java/lib (pom.xml) e vanno nel class path
// SOLO per quei cataloghi; gli altri esempi girano come prima.
const LIB = join(ambiente, 'java', 'lib')
const conLibrerie = (el) => CATALOGHI_CON_CAMPIONI.has(el.catalogo) && existsSync(LIB)
const classPath = (el) => (conLibrerie(el) ? ['-cp', join(LIB, '*'), '--enable-native-access=ALL-UNNAMED', '-Dorg.jboss.logging.provider=slf4j'] : [])

const MAIN = /\bvoid\s+main\s*\(/
const IMPORT = /^\s*import\s+(?:static\s+|module\s+)?[\w.*]+\s*;\s*$/
const DICHIARAZIONE = /^\s*(?:(?:public|private|protected|static|final|abstract|sealed|non-sealed|strictfp)\s+)*(?:class|record|interface|enum|@interface)\s+\w+/
const PUBBLICA = /^\s*(?:@\w+\s+)*public\s+(?:(?:final|abstract|sealed|non-sealed|strictfp)\s+)*(?:class|record|interface|enum)\s+(\w+)/m

// → { codice, mappa: [riga dell’esempio per ogni riga del file | 0], classe }
export function avvolgiJava(testo, prima = []) {
  const righe = testo.split('\n')
  if (MAIN.test(testo)) {
    const codice = [testo, ...prima].join('\n')
    return { codice, mappa: righe.map((_, i) => i + 1), classe: PUBBLICA.exec(testo)?.[1] ?? 'Voce' }
  }
  const out = [], mappa = []
  const metti = (riga, n = 0) => { out.push(riga); mappa.push(n) }
  const resto = [] // righe non import, con il numero originale
  righe.forEach((r, i) => { if (IMPORT.test(r)) metti(r, i + 1); else if (!/^\s*package\s+[\w.]+\s*;/.test(r)) resto.push({ r, n: i + 1 }) })
  const { dichiarazioni, istruzioni } = separaDichiarazioni(resto.map((x) => x.r).join('\n'), DICHIARAZIONE, { textblock: true })
  metti('public class Voce {')
  metti('    public static void main(String[] args) throws Exception {')
  for (const k of istruzioni) metti(resto[k].r, resto[k].n)
  metti('    }')
  for (const blocco of dichiarazioni) {
    const testa = blocco.find((k) => DICHIARAZIONE.test(resto[k].r))
    for (const k of blocco) {
      const r = resto[k].r
      metti(k === testa && !/\bstatic\b/.test(r) ? r.replace(/\b(class|record|interface|enum|@interface)\b/, 'static $1') : r, resto[k].n)
    }
  }
  for (const p of prima) for (const r of p.split('\n')) metti(r)
  metti('}')
  return { codice: out.join('\n'), mappa, classe: 'Voce' }
}

// Riporta «Voce.java:12» ai numeri di riga dell’esempio.
export const rimappa = (testo, file, mappa) => String(testo ?? '').replace(new RegExp(`${file.replace('.', '\\.')}:(\\d+)`, 'g'), (t, n) => {
  const orig = mappa[Number(n) - 1]
  return orig ? `riga ${orig}` : t
})

let versione

export default {
  nome: 'java',
  versione: '2', // 2: jar di prova-ambiente/java/lib per i cataloghi di documenti, dati e database; file campione e server
  async strumento() {
    versione ??= `Java ${/version "([^"]+)"/.exec(chiedi('java', ['-version']))?.[1] ?? '?'}`
    return versione
  },
  async prova(elementi, ctx) {
    return inParallelo(elementi, ctx.paralleli, async (el) => {
      const dir = nuovaCartella(el.chiave)
      let db = null
      try {
        const sorgenti = [el.testo, ...el.prepara.filter((p) => p.lingua === 'java').map((p) => p.testo)].join('\n')
        if (el.prova === 'esegui') db = await prendiDatabase(sorgenti)
        const env = ambienteFigli({ JAVA_TOOL_OPTIONS: undefined, _JAVA_OPTIONS: undefined, ...(db?.env ?? {}) })
        copiaCampioni(el, dir)
        const prep = await preparaCartella(dir, el.prepara, 'java', { env })
        if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
        await rubricaSeServe(dir, sorgenti)
        const { codice, mappa, classe } = avvolgiJava(el.testo, prep.stessi)
        const file = `${classe}.java`
        writeFileSync(join(dir, file), `${codice}\n`)
        const sistema = (t) => rimappa(t, file, mappa)
        if (el.prova !== 'esegui') {
          mkdirSync(join(dir, 'classi'))
          const r = await esegui('javac', ['-encoding', 'UTF-8', '-Xlint:all', ...(conLibrerie(el) ? ['-cp', join(LIB, '*')] : []), '-d', 'classi', file], { cwd: dir, env, timeout: TIMEOUT_PRIMA })
          const e = esitoProcesso(r, { livello: el.prova === 'compila' ? 'compilato' : 'sintassi', percorsi: [dir], uscita: false, errore: (x) => righeUtili(sistema(x), /error|errore/) })
          return { ...e, avvisi: e.avvisi && sistema(e.avvisi), ms: r.ms }
        }
        const r = await esegui('java', ['-Dstdout.encoding=UTF-8', '-Dstderr.encoding=UTF-8', ...classPath(el), file], { cwd: dir, env })
        const e = esitoProcesso(r, { percorsi: [dir], errore: (x) => righeUtili(sistema(x).split('\n').filter((l) => !/^\s+at (java|jdk)\./.test(l)).join('\n'), /error|Exception|Error/, 3) })
        return { ...e, avvisi: e.avvisi && sistema(e.avvisi), ms: r.ms }
      } finally {
        db?.rilascia()
        if (!ctx.tieni) rimuovi(dir)
      }
    })
  },
  async chiudi() {
    await chiudiDatabase()
  },
}
