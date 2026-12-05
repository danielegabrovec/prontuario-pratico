// Punto d’ingresso di `node --test strumenti/test/`: Node 24 tratta la cartella come un modulo
// e carica questo file, che importa tutti i file *.test.mjs della cartella (anche quelli
// aggiunti da altri programmi del libro).
import { readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const qui = dirname(fileURLToPath(import.meta.url))
for (const f of readdirSync(qui).filter((f) => f.endsWith('.test.mjs')).sort())
  await import(pathToFileURL(join(qui, f)).href)
