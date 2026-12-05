// Qt 6 in C++ (catalogo qt): CMake + Ninja con il MinGW di Qt, un solo progetto per giro.
//   Ogni esempio è una cartella eNNNN/ con main.cpp (l’esempio) e i file dei blocchi prepara; il
//   CMakeLists.txt generato fa un eseguibile per esempio (CMAKE_AUTOMOC/AUTOUIC/AUTORCC ON, C++20)
//   collegato a Core Gui Widgets Sql Network Concurrent, più Charts Svg SvgWidgets PrintSupport
//   Xml Test Qml Quick se il codice li usa. Una configurazione, poi `ninja -k 0 -j N` (N ≤ 8:
//   Qt è pesante) compila tutto in parallelo; gli errori si attribuiscono dalle righe FAILED.
//   A ogni eseguibile si aggiunge qt-uscita.cpp: qDebug()/qInfo() su stdout, e ogni ciclo degli
//   eventi chiuso con QCoreApplication::exit(0) 1 s dopo la partenza (app.exec() non blocca).
//   Esecuzione con QT_QPA_PLATFORM=offscreen (nessuna finestra sullo schermo), i font di Windows,
//   bin di Qt e del suo MinGW in testa al PATH (prima di MSYS2, che ha un altro libstdc++).
// Frammenti (niente `main`): #include in cima, più `#include <QtWidgets>`; classi, struct, enum,
//   funzioni e template restano fuori; il resto va in
//   `int main(int argc, char *argv[]) { QApplication app(argc, argv); … return 0; }`.
//   Con #line gli errori riportano le righe dell’esempio (voce.cpp).
// Q_OBJECT nel file dell’esempio senza `#include "main.moc"`: lo aggiunge in fondo.
// prepara cpp con `// file: nome.h` → file accanto a main.cpp; prepara cpp senza nome → in testa;
// altri blocchi → file o comandi (comune.mjs). Variabili per un altro Qt: PRONTUARIO_QT
// (es. C:/Qt/6.12.0/mingw_64) e PRONTUARIO_QT_MINGW (es. C:/Qt/Tools/mingw1310_64).
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { TIMEOUT, TIMEOUT_PRIMA, ambienteFigli, breve, chiedi, esegui, esitoProcesso, filePrepara, inParallelo, leggiEnv, normalizza, nuovaCartella, preparaCartella, rimuovi, righeUtili, separaDichiarazioni } from './comune.mjs'

export const QT = (process.env.PRONTUARIO_QT ?? 'C:/Qt/6.12.0/mingw_64').replace(/\\/g, '/')
export const MINGW = (process.env.PRONTUARIO_QT_MINGW ?? 'C:/Qt/Tools/mingw1310_64').replace(/\\/g, '/')
const USCITA = join(dirname(fileURLToPath(import.meta.url)), 'qt-uscita.cpp')
const FONT = join(process.env.SystemRoot ?? 'C:\\Windows', 'Fonts')
const MAX_COMPILAZIONI = 8

// moduli facoltativi: collegati se il codice li usa (e se esistono)
const MODULI = [
  ['Charts', /\bQ(Chart|ChartView|LineSeries|BarSeries|PieSeries|ValueAxis|BarSet|ScatterSeries|SplineSeries|AreaSeries)\b|QtCharts/],
  ['Svg', /\bQSvg(Renderer|Generator)\b|<QtSvg/],
  ['SvgWidgets', /\bQSvgWidget\b|\bQGraphicsSvgItem\b|QtSvgWidgets/],
  ['PrintSupport', /\bQPrint(er|Dialog|PreviewDialog|PreviewWidget)\b|QtPrintSupport/],
  ['Xml', /\bQDom\w+|<QtXml/],
  ['Test', /\bQTest\b|QTEST_|\bQSignalSpy\b|<QtTest/],
  ['Qml', /\bQQml\w*|QtQml/],
  ['Quick', /\bQQuick\w*|QtQuick/],
]
const CON_MAIN = /\bmain\s*\(|\bQ(?:TEST|GUITEST)_(?:APPLESS_|GUILESS_)?MAIN\b/
const INCLUDE = /^\s*#\s*(include|import)\b/
// dichiarazioni di primo livello da lasciare fuori da main in un frammento
const DICHIARAZIONE = /^\s*(template\s*<|(class|struct|union|enum|namespace)\b|using\s+\w+\s*=|typedef\b|(static\s+|inline\s+|constexpr\s+|virtual\s+)*[\w:<>,*&\s]*[\w>*&]\s+[*&]?[\w:~]+\s*\([^;=]*\)\s*(const\s*)?(noexcept\s*)?(override\s*)?(->\s*[\w:<>]+\s*)?\{?\s*$)/
const PAROLE_NON_TIPO = /^\s*(return|else|if|for|while|switch|case|do|delete|new|throw|co_return|co_await|emit)\b/

// → testo di main.cpp con #line che rimandano all’esempio (voce.cpp)
export function avvolgiQt(testo, prima = []) {
  const out = []
  const linea = (n) => out.push(`#line ${n} "voce.cpp"`)
  const testa = prima.length ? ['#line 1 "prepara"', ...prima.flatMap((p) => p.split('\n'))] : []
  if (CON_MAIN.test(testo)) {
    out.push(...testa)
    linea(1)
    out.push(...testo.split('\n'))
  } else {
    const righe = testo.split('\n')
    righe.forEach((r, i) => { if (INCLUDE.test(r)) { linea(i + 1); out.push(r) } })
    out.push('#include <QtWidgets>', ...testa)
    const senzaInclude = righe.map((r) => (INCLUDE.test(r) ? '' : r)).join('\n')
    const { dichiarazioni, istruzioni } = separaDichiarazioni(senzaInclude, { test: (r) => DICHIARAZIONE.test(r) && !PAROLE_NON_TIPO.test(r) })
    for (const blocco of dichiarazioni) {
      let atteso = -1
      for (const i of blocco) { if (i !== atteso) linea(i + 1); out.push(righe[i]); atteso = i + 1 }
    }
    out.push('int main(int argc, char *argv[])', '{', 'QApplication app(argc, argv);')
    let atteso = -1
    for (const i of istruzioni) {
      if (INCLUDE.test(righe[i]) || !righe[i].trim()) continue
      if (i !== atteso) linea(i + 1)
      out.push(righe[i])
      atteso = i + 1
    }
    out.push('return 0;', '}')
  }
  if (/\bQ_OBJECT\b/.test(testo) && !/#\s*include\s*["<]main\.moc[">]/.test(testo)) out.push('#include "main.moc"')
  return out.join('\n')
}

function cmakeLists(voci) {
  const righe = [
    '# Generato da strumenti/adattatori/qt.mjs: un eseguibile per esempio.',
    'cmake_minimum_required(VERSION 3.21)',
    'project(prove_qt LANGUAGES CXX)',
    'set(CMAKE_CXX_STANDARD 20)',
    'set(CMAKE_CXX_STANDARD_REQUIRED ON)',
    'set(CMAKE_AUTOMOC ON)',
    'set(CMAKE_AUTOUIC ON)',
    'set(CMAKE_AUTORCC ON)',
    'find_package(Qt6 REQUIRED COMPONENTS Core Gui Widgets Sql Network Concurrent)',
    `find_package(Qt6 QUIET COMPONENTS ${MODULI.map(([m]) => m).join(' ')})`,
    'add_library(prova_uscita OBJECT _prova/uscita.cpp)',
    'target_link_libraries(prova_uscita PRIVATE Qt6::Core)',
    'function(voce nome)',
    '  file(GLOB sorgenti ${nome}/*.cpp ${nome}/*.cc ${nome}/*.h ${nome}/*.hpp ${nome}/*.ui ${nome}/*.qrc)',
    '  add_executable(${nome} ${sorgenti} $<TARGET_OBJECTS:prova_uscita>)',
    '  target_include_directories(${nome} PRIVATE ${CMAKE_CURRENT_SOURCE_DIR}/${nome})',
    '  target_link_libraries(${nome} PRIVATE Qt6::Core Qt6::Gui Qt6::Widgets Qt6::Sql Qt6::Network Qt6::Concurrent)',
    '  foreach(modulo ${ARGN})',
    '    if(TARGET Qt6::${modulo})',
    '      target_link_libraries(${nome} PRIVATE Qt6::${modulo})',
    '    endif()',
    '  endforeach()',
    'endfunction()',
    ...voci.map((v) => `voce(${v.nome}${v.moduli.length ? ` ${v.moduli.join(' ')}` : ''})`),
  ]
  return `${righe.join('\n')}\n`
}

function percorso(env) {
  const p = leggiEnv(env, 'PATH') ?? ''
  return [join(QT, 'bin'), join(MINGW, 'bin'), p].join(';').replace(/\//g, '\\')
}

let versione
function versioneQt() {
  const f = join(QT, 'lib', 'cmake', 'Qt6Core', 'Qt6CoreConfigVersion.cmake')
  const qt = existsSync(f) ? /PACKAGE_VERSION "([^"]+)"/.exec(readFileSync(f, 'utf8'))?.[1] : null
  const gcc = /(\d+\.\d+\.\d+)/.exec(chiedi(join(MINGW, 'bin', 'g++.exe'), ['--version']))?.[1]
  return `Qt ${qt ?? '?'} + MinGW ${gcc ?? '?'} (CMake + Ninja)`
}

export default {
  nome: 'qt',
  versione: '1',
  async strumento() {
    versione ??= versioneQt()
    return versione
  },
  async prova(elementi, ctx) {
    if (!existsSync(join(QT, 'lib', 'cmake', 'Qt6')) || !existsSync(join(MINGW, 'bin', 'g++.exe'))) {
      return elementi.map(() => ({ ok: false, livello: 'compilato', errore: `Qt non trovato: servono ${QT} e ${MINGW} (o le variabili PRONTUARIO_QT e PRONTUARIO_QT_MINGW).` }))
    }
    const lotto = nuovaCartella('qt-lotto')
    const base = ambienteFigli()
    const env = ambienteFigli({ PATH: percorso(base), CMAKE_COLOR_DIAGNOSTICS: 'OFF', CLICOLOR_FORCE: '0' })
    const risultati = new Array(elementi.length)
    try {
      mkdirSync(join(lotto, '_prova'), { recursive: true })
      copyFileSync(USCITA, join(lotto, '_prova', 'uscita.cpp'))
      // 1. una cartella per esempio
      const voci = []
      await inParallelo(elementi, ctx.paralleli, async (el, i) => {
        const nome = `e${String(i).padStart(4, '0')}`
        const dir = join(lotto, nome)
        mkdirSync(dir, { recursive: true })
        const prima = [], altri = []
        for (const p of el.prepara) {
          if (p.lingua !== 'cpp') { altri.push(p); continue }
          const f = filePrepara(p)
          if (/^\s*(\/\/|\/\*)?\s*file:/i.test(p.testo.split('\n')[0] ?? '')) {
            mkdirSync(dirname(join(dir, ...f.nome.split('/'))), { recursive: true })
            writeFileSync(join(dir, ...f.nome.split('/')), `${f.testo}\n`)
          } else prima.push(p.testo)
        }
        const prep = await preparaCartella(dir, altri, 'cpp', { env })
        if (prep.errore) { risultati[i] = { ok: false, livello: 'eseguito', errore: prep.errore }; return }
        writeFileSync(join(dir, 'main.cpp'), `${avvolgiQt(el.testo, prima)}\n`)
        const tutto = [el.testo, ...el.prepara.map((p) => p.testo)].join('\n')
        voci.push({ i, el, nome, dir, moduli: MODULI.filter(([, re]) => re.test(tutto)).map(([m]) => m) })
      })
      voci.sort((a, b) => a.i - b.i)
      if (!voci.length) return risultati
      writeFileSync(join(lotto, 'CMakeLists.txt'), cmakeLists(voci))
      const livello = (el) => ({ esegui: 'eseguito', compila: 'compilato', sintassi: 'sintassi' })[el.prova]
      // 2. configurazione
      const conf = await esegui('cmake', ['-S', '.', '-B', 'build', '-G', 'Ninja', `-DCMAKE_CXX_COMPILER=${MINGW}/bin/g++.exe`, `-DCMAKE_PREFIX_PATH=${QT}`, '-DCMAKE_BUILD_TYPE='], { cwd: lotto, env, timeout: TIMEOUT_PRIMA + voci.length * 1_000 })
      if (conf.codice !== 0 || conf.scaduto) {
        const errore = `Configurazione CMake non riuscita${conf.scaduto ? ' (tempo scaduto)' : ''}:\n${righeUtili(normalizza(conf.stdout + conf.stderr, [lotto]), /Error|error/, 4)}`
        for (const v of voci) risultati[v.i] = { ok: false, livello: livello(v.el), errore, ms: conf.ms / voci.length }
        return risultati
      }
      // 3. compilazione di tutti gli esempi
      const j = Math.max(1, Math.min(MAX_COMPILAZIONI, ctx.paralleli))
      const t0 = performance.now()
      const build = await esegui('cmake', ['--build', 'build', '--', '-k', '0', '-j', String(j)], { cwd: lotto, env, timeout: TIMEOUT_PRIMA + Math.ceil(voci.length / j) * 30_000 })
      const msCompilazione = (conf.ms + performance.now() - t0) / voci.length
      const falliti = erroriPerEsempio(build.stdout + build.stderr)
      // 4. esecuzione
      const envProva = ambienteFigli({ PATH: percorso(base), QT_QPA_PLATFORM: 'offscreen', QT_QPA_FONTDIR: FONT, QT_PLUGIN_PATH: join(QT, 'plugins'), QT_QUICK_BACKEND: 'software' })
      await inParallelo(voci, ctx.paralleli, async (v) => {
        const exe = join(lotto, 'build', `${v.nome}.exe`)
        const pulisci = (t) => normalizza(String(t).split(`${v.dir.replace(/\\/g, '/')}/`).join('').split(`${v.dir}\\`).join(''), [v.dir, lotto])
        if (!existsSync(exe)) {
          const testo = falliti.get(v.nome) ?? (build.scaduto ? `Tempo scaduto durante la compilazione (${Math.round(build.ms / 1000)} s).` : 'Compilazione non riuscita.')
          risultati[v.i] = { ok: false, livello: livello(v.el), errore: breve(pulisci(testo)), ms: msCompilazione }
          return
        }
        if (v.el.prova !== 'esegui') { risultati[v.i] = { ok: true, livello: livello(v.el), ms: msCompilazione }; return }
        const r = await esegui(exe, [], { cwd: v.dir, env: envProva, timeout: TIMEOUT })
        risultati[v.i] = { ...esitoProcesso(r, { percorsi: [v.dir, lotto] }), ms: msCompilazione + r.ms }
      })
      return risultati
    } finally {
      if (!ctx.tieni) rimuovi(lotto)
    }
  },
}

// Uscita di ninja → Map(nome esempio → righe utili dell’errore). Ogni blocco comincia con
// «FAILED: …eNNNN…» e finisce alla riga di avanzamento successiva («[12/40] …») o a «ninja: …».
export function erroriPerEsempio(testo) {
  const mappa = new Map()
  let attuale = null, righe = []
  const chiudi = () => {
    if (attuale) {
      const utili = righe.filter((r) => !/^\s*\S*(g\+\+|ld|moc|uic|rcc|cmake)(\.exe)?\s+-/.test(r) && !/^\s*C:\\Qt\\Tools\\/.test(r))
      const errori = righeUtili(utili.join('\n'), /error|errore|undefined reference|Error|fatal/, 3, 900)
      mappa.set(attuale, [mappa.get(attuale), errori].filter(Boolean).join('\n'))
    }
    attuale = null
    righe = []
  }
  for (const r of String(testo).replace(/\r/g, '').split('\n')) {
    if (r.startsWith('FAILED:')) { chiudi(); attuale = /\b(e\d{4})\b/.exec(r)?.[1] ?? null; continue }
    if (/^\[\d+\/\d+\]/.test(r) || /^ninja: /.test(r)) { chiudi(); continue }
    if (attuale) righe.push(r)
  }
  chiudi()
  return mappa
}
