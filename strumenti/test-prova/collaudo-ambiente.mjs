// Collaudo dell'ambiente dell'ondata 7 (formati di file, dati, database): una voce minima per
// ogni libreria, in ogni linguaggio (Python, JavaScript, TypeScript, C#, Java, Rust, Go,
// PowerShell, Bash), con i file campione, i server di database e le librerie locali.
//   node strumenti/test-prova/collaudo-ambiente.mjs
// Esce con codice 1 se un esempio fallisce. Gli esiti vanno in una cartella temporanea, mai in
// verifiche/. I contenuti stanno in ambiente-documenti/contenuti (cataloghi pdf, excel, office, xml,
// immagini, archivi, md, numpy, pandas, pytorch, dbcodice); le convenzioni sono in
// _lavoro/PROVE-DOCUMENTI.md. Dura un minuto o due (server PostgreSQL, MariaDB e MongoDB inclusi).
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { prova } from '../prova.mjs'

const qui = dirname(fileURLToPath(import.meta.url))
const esiti = mkdtempSync(join(tmpdir(), 'collaudo-ambiente-'))
try {
  const { falliti } = await prova({
    cataloghi: ['pdf', 'excel', 'office', 'xml', 'immagini', 'archivi', 'md', 'numpy', 'pandas', 'pytorch', 'dbcodice'],
    radice: join(qui, 'ambiente-documenti', 'contenuti'), esiti, forza: true, paralleli: 3,
  })
  process.exitCode = falliti.length ? 1 : 0
} finally {
  rmSync(esiti, { recursive: true, force: true })
}
