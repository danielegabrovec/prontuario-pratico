// Unisce a registro/concetti.mjs i concetti proposti dagli agenti in _lavoro/proposte/*.md.
// Riga valida: `dominio.azione | Etichetta italiana | id delle voci`.
// Idempotente: le chiavi già presenti si saltano. Uso: node strumenti/unisci-proposte.mjs [--prova]
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = fileURLToPath(new URL('..', import.meta.url))
const fileConcetti = join(radice, 'registro', 'concetti.mjs')
const { domini, concetti } = await import(new URL('../registro/concetti.mjs', import.meta.url))
const soloProva = process.argv.includes('--prova')

const nuovi = new Map()
const scartati = []
const etichette = new Set(Object.values(concetti).map((e) => e.toLowerCase()))
const cartella = join(radice, '_lavoro', 'proposte')
for (const nome of readdirSync(cartella).filter((f) => f.endsWith('.md')).sort()) {
  for (const riga of readFileSync(join(cartella, nome), 'utf8').split(/\r?\n/)) {
    const m = /^\s*[-*]?\s*`?([a-z]+)\.([a-z0-9]+(?:-[a-z0-9]+)*)`?\s*\|\s*([^|]+?)\s*(?:\|.*)?$/.exec(riga)
    if (!m) continue
    const [, dominio, azione] = m
    const chiave = `${dominio}.${azione}`
    let etichetta = m[3].replaceAll("'", '’').replaceAll('"', '').trim()
    if (dominio === 'dominio' || chiave in concetti || nuovi.has(chiave)) continue
    if (!(dominio in domini)) { scartati.push(`${nome}: ${chiave} — dominio «${dominio}» inesistente`); continue }
    if (etichetta.length > 40) { scartati.push(`${nome}: ${chiave} — etichetta oltre 40 caratteri`); continue }
    if (etichette.has(etichetta.toLowerCase())) { scartati.push(`${nome}: ${chiave} — etichetta già usata «${etichetta}»`); continue }
    etichette.add(etichetta.toLowerCase())
    nuovi.set(chiave, etichetta)
  }
}

console.log(`${nuovi.size} concetti nuovi, ${scartati.length} scartati`)
for (const s of scartati) console.log('  scartato:', s)
if (!nuovi.size || soloProva) process.exit(0)

const sorgente = readFileSync(fileConcetti, 'utf8')
const inizio = sorgente.indexOf('export const concetti = {')
const fine = sorgente.indexOf('\n}\n', inizio)
if (inizio < 0 || fine < 0) throw new Error('Struttura di concetti.mjs non riconosciuta')
const righe = [...nuovi].sort(([a], [b]) => a.localeCompare(b)).map(([k, e]) => `  '${k}': '${e}',`).join('\n')
const marcatore = '  // — uniti dalle proposte degli agenti (strumenti/unisci-proposte.mjs) —'
const blocco = sorgente.slice(inizio, fine).includes(marcatore) ? `\n${righe}` : `\n${marcatore}\n${righe}`
writeFileSync(fileConcetti, sorgente.slice(0, fine) + blocco + sorgente.slice(fine))
console.log('Scritti in registro/concetti.mjs')
