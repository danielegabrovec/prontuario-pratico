// Linguaggi ammessi nei blocchi di codice (CONTRATTO §3.4).
// chiave = nome scritto dopo i tre apici del blocco
// nome   = titolo completo (intestazioni, vista Confronta)
// breve  = etichetta della linguetta, massimo 4 caratteri
// Controllo: `node registro/linguaggi.mjs`.

export const linguaggi = {
  js: { nome: 'JavaScript', breve: 'JS' },
  ts: { nome: 'TypeScript', breve: 'TS' },
  jsx: { nome: 'JSX', breve: 'JSX' },
  tsx: { nome: 'TSX', breve: 'TSX' },
  html: { nome: 'HTML', breve: 'HTML' },
  css: { nome: 'CSS', breve: 'CSS' },
  slint: { nome: 'Slint', breve: 'Sl' },
  qml: { nome: 'QML', breve: 'QML' },
  python: { nome: 'Python', breve: 'Py' },
  c: { nome: 'C', breve: 'C' },
  cpp: { nome: 'C++', breve: 'C++' },
  csharp: { nome: 'C#', breve: 'C#' },
  java: { nome: 'Java', breve: 'Java' },
  go: { nome: 'Go', breve: 'Go' },
  rust: { nome: 'Rust', breve: 'Rs' },
  kotlin: { nome: 'Kotlin', breve: 'Kt' },
  swift: { nome: 'Swift', breve: 'Sw' },
  php: { nome: 'PHP', breve: 'PHP' },
  dart: { nome: 'Dart', breve: 'Dart' },
  sql: { nome: 'SQL', breve: 'SQL' },
  bash: { nome: 'Bash', breve: 'Bash' },
  powershell: { nome: 'PowerShell', breve: 'PS' },
  cmd: { nome: 'Prompt dei comandi', breve: 'cmd' },
  json: { nome: 'JSON', breve: 'JSON' },
  yaml: { nome: 'YAML', breve: 'YML' },
  toml: { nome: 'TOML', breve: 'TOML' },
  xml: { nome: 'XML', breve: 'XML' },
  ini: { nome: 'INI', breve: 'INI' },
  cmake: { nome: 'CMake', breve: 'CM' },
  make: { nome: 'Makefile', breve: 'Make' },
  dockerfile: { nome: 'Dockerfile', breve: 'Dock' },
  http: { nome: 'HTTP', breve: 'HTTP' },
  redis: { nome: 'Redis', breve: 'Rd' },
  mongo: { nome: 'MongoDB', breve: 'Mg' },
  cypher: { nome: 'Cypher', breve: 'Cyph' },
  cuda: { nome: 'CUDA', breve: 'CUDA' },
  markdown: { nome: 'Markdown', breve: 'MD' },
  text: { nome: 'Testo', breve: 'Txt' },
}

// Controllo: `node registro/linguaggi.mjs`
import { pathToFileURL } from 'node:url'

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ammessi = 'js ts jsx tsx html css python qml slint c cpp csharp java go rust kotlin swift php dart sql bash powershell cmd json yaml toml xml ini cmake make dockerfile http redis mongo cypher cuda markdown text'.split(' ')
  const errori = []
  for (const l of ammessi) if (!(l in linguaggi)) errori.push(`manca il linguaggio: ${l}`)
  for (const [l, v] of Object.entries(linguaggi)) {
    if (!ammessi.includes(l)) errori.push(`linguaggio non ammesso dal contratto: ${l}`)
    if (!v.nome) errori.push(`${l}: nome mancante`)
    if (!v.breve || v.breve.length > 4) errori.push(`${l}: «breve» assente o oltre 4 caratteri («${v.breve}»)`)
  }
  console.log(`${Object.keys(linguaggi).length} linguaggi`)
  if (errori.length) {
    console.error(`\n${errori.length} errori:\n- ${errori.join('\n- ')}`)
    process.exit(1)
  }
  console.log('OK')
}
