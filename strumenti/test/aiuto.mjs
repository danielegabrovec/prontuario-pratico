// Aiuti comuni ai test: crea un libro di prova in una cartella temporanea.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const quiTest = dirname(fileURLToPath(import.meta.url))
export const fixture = join(quiTest, 'fixture')

// Scheda minima valida del catalogo py.
export const CATALOGO_PY = `---
catalogo: py
titolo: Python
descrizione: Linguaggio di prova.
---

## Scheda

| Voce | Valore |
|---|---|
| Tipizzazione | dinamica |
| Esecuzione | interpretato |
| Estensione | \`.py\` |
| Pipe | \`a \\| b\` |

## Fonti

- [Documentazione](https://docs.python.org/3/)
`

// files: { 'percorso/relativo/a/contenuti.md': 'testo' } → { radice, base, pulisci }
export function creaContenuti(files) {
  const base = mkdtempSync(join(tmpdir(), 'prontuario-test-'))
  const radice = join(base, 'contenuti')
  for (const [p, testo] of Object.entries(files)) {
    const dove = join(radice, ...p.split('/'))
    mkdirSync(dirname(dove), { recursive: true })
    writeFileSync(dove, testo)
  }
  return { radice, base, pulisci: () => rmSync(base, { recursive: true, force: true }) }
}

// Un file di argomento con le voci date.
export const argomento = (corpo, slug = 'collezioni') => `---
argomento: ${slug}
titolo: Prova
---

${corpo}`

export const soloErrori = (problemi) => problemi.filter((p) => p.livello === 'errore')
