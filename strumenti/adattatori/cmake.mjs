// CMake: cartella temporanea con l’esempio come CMakeLists.txt e i blocchi prepara come file
// (`cpp prepara` → main.cpp, `c prepara` → main.c; più file: `// file: nome` nella prima riga).
//   sintassi / compila → configurazione: `cmake -S . -B build -G Ninja` (gcc e g++ di MSYS2)
//   esegui             → configurazione + `cmake --build build`
// L’uscita è quella della configurazione (stdout e stderr insieme, come nel terminale) senza le
// righe di rito che cambiano da un computer all’altro (rilevamento del compilatore, tempi
// «Configuring done (0.3s)», cartella di build). «CMake Warning» → anche in `avvisi`.
// Catalogo qt: compilatore MinGW di Qt, bin di Qt in testa al PATH e CMAKE_PREFIX_PATH verso Qt
// (qt.mjs), così find_package(Qt6 …) trova Qt 6.12.
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { TIMEOUT_PRIMA, ambienteFigli, breve, chiedi, coda, esegui, inParallelo, leggiEnv, normalizza, nuovaCartella, preparaCartella, rimuovi } from './comune.mjs'

async function ambienteQt() {
  const { QT, MINGW } = await import('./qt.mjs')
  const percorso = [join(QT, 'bin'), join(MINGW, 'bin'), leggiEnv(process.env, 'PATH') ?? ''].join(';').replace(/\//g, '\\')
  return { CC: `${MINGW}/bin/gcc.exe`, CXX: `${MINGW}/bin/g++.exe`, CMAKE_PREFIX_PATH: QT, PATH: percorso }
}

const RUMORE = /^-- (The (C|CXX|ASM\w*) compiler identification is|Detecting (C|CXX) compile|Detecting (C|CXX) compiler ABI|Check for working (C|CXX) compiler|Configuring done|Generating done|Build files have been written to|Configuring incomplete|Looking for pthread|Performing Test CMAKE_HAVE_LIBC_PTHREAD)/
let versione

export function pulisciUscita(testo) {
  return testo.split('\n').filter((r) => !RUMORE.test(r)).join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

export default {
  nome: 'cmake',
  versione: '1', // invariato per i cataloghi cmake/compilatori; il catalogo qt è nuovo
  async strumento() {
    if (!versione) {
      const c = /cmake version (\S+)/.exec(chiedi('cmake', ['--version']))?.[1] ?? '?'
      const n = chiedi('ninja', ['--version']).split('\n')[0]
      versione = `CMake ${c} + Ninja ${n}`
    }
    return versione
  },
  async prova(elementi, ctx) {
    return inParallelo(elementi, ctx.paralleli, async (el) => {
      const dir = nuovaCartella(el.chiave)
      try {
        const env = ambienteFigli({ CC: 'gcc', CXX: 'g++', CMAKE_GENERATOR: 'Ninja', CMAKE_COLOR_DIAGNOSTICS: 'OFF', CLICOLOR_FORCE: '0', ...(el.catalogo === 'qt' ? await ambienteQt() : {}) })
        const prep = await preparaCartella(dir, el.prepara, 'cmake', { env })
        if (prep.errore) return { ok: false, livello: 'eseguito', errore: prep.errore }
        writeFileSync(join(dir, 'CMakeLists.txt'), `${[...prep.stessi, el.testo].join('\n')}\n`)
        const livello = { esegui: 'eseguito', compila: 'compilato', sintassi: 'sintassi' }[el.prova]
        const percorsi = [[join(dir, 'build'), '<tmp>/build'], dir]
        // stdout e stderr insieme (message() senza modo scrive su stderr)
        const conf = await esegui('cmd', ['/d', '/s', '/c', '"cmake -S . -B build -G Ninja 2>&1"'], { cwd: dir, env, timeout: TIMEOUT_PRIMA, verbatim: true })
        const uscita = pulisciUscita(normalizza(conf.stdout, percorsi))
        const avvisi = /CMake (Deprecation )?Warning/.test(uscita) ? breve(uscita.split('\n').filter((r, i, a) => /CMake (Deprecation )?Warning/.test(r) || /CMake (Deprecation )?Warning/.test(a[i - 1] ?? '')).join('\n')) : undefined
        if (conf.scaduto) return { ok: false, livello, uscita, errore: 'Tempo scaduto durante la configurazione.', ms: conf.ms }
        if (conf.codice !== 0) return { ok: false, livello, uscita, errore: breve(uscita.split('\n').filter((r) => !/^-- /.test(r)).join('\n') || `cmake: codice ${conf.codice}`), ms: conf.ms }
        if (el.prova !== 'esegui') return { ok: true, livello, uscita, avvisi, ms: conf.ms }
        const b = await esegui('cmake', ['--build', 'build'], { cwd: dir, env, timeout: TIMEOUT_PRIMA })
        if (b.codice !== 0 || b.scaduto) return { ok: false, livello, uscita, errore: `La compilazione (cmake --build) non è riuscita:\n${coda(normalizza(b.stdout + b.stderr, percorsi), 500)}`, ms: conf.ms + b.ms }
        return { ok: true, livello, uscita, avvisi, ms: conf.ms + b.ms }
      } finally {
        if (!ctx.tieni) rimuovi(dir)
      }
    })
  },
}
