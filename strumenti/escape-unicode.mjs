// Gli strumenti di scrittura degli agenti trasformano le sequenze «barra rovesciata + u + 4 cifre»
// nel carattere vero. Per mostrare un escape Unicode in una voce si scrive il segnaposto
// ⟪u00A0⟫ (o ⟪u{1F600}⟫) e poi si lancia:
//   node strumenti/escape-unicode.mjs <file.md> [altri file…]
// che lo sostituisce con l'escape vero. Il sorgente di questo programma non contiene escape
// letterali: la barra rovesciata si costruisce dal suo codice.
import { readFileSync, writeFileSync } from 'node:fs'

const BARRA = String.fromCharCode(92)
const APRI = String.fromCharCode(0x27ea)
const CHIUDI = String.fromCharCode(0x27eb)
const segnaposto = new RegExp(`${APRI}u(\\{[0-9A-Fa-f]{1,6}\\}|[0-9A-Fa-f]{4})${CHIUDI}`, 'g')

let totale = 0
for (const file of process.argv.slice(2)) {
  const testo = readFileSync(file, 'utf8')
  let n = 0
  const nuovo = testo.replace(segnaposto, (_, cifre) => { n++; return `${BARRA}u${cifre}` })
  if (n) writeFileSync(file, nuovo)
  totale += n
  console.log(`${file}: ${n} sostituzioni`)
}
console.log(`Totale: ${totale}`)
