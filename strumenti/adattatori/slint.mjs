// Slint (catalogo slint): esempi Rust con l’interfaccia in `slint::slint! { … }`, compilati come
// examples/ del pacchetto prove-slint dello spazio di lavoro Cargo (strumenti/prova-ambiente/rust),
// con lo stesso meccanismo di rust.mjs (frammenti avvolti in `fn main`, compilazione in lotto,
// numeri di riga riportati all’esempio).
// prove-slint usa Slint SENZA backend a finestre (solo il disegno software): nessun esempio può
// aprire una finestra. All’inizio di `main`, sulla stessa riga della graffa (i numeri di riga non
// cambiano), l’adattatore aggiunge `prove_slint::prova();`: installa una piattaforma finta
// (prove-slint/src/lib.rs) dove `ui.run()` e `slint::run_event_loop()` elaborano i timer per al
// massimo 1 s e ritornano. Così `prova: esegui` stampa ciò che l’esempio scrive con println!.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { chiedi } from './comune.mjs'
import { SPAZIO, conCargoTutti } from './rust.mjs'

const PACCHETTO = 'prove-slint'

// `fn main(…) … {` → `fn main(…) … { prove_slint::prova();` (stessa riga)
export function iniettaProva(codice) {
  const righe = codice.split('\n')
  const i = righe.findIndex((r) => /\bfn\s+main\s*\(/.test(r))
  if (i < 0) return codice
  for (let j = i; j < Math.min(righe.length, i + 6); j++) {
    const k = righe[j].indexOf('{', j === i ? righe[j].search(/\bfn\s+main\s*\(/) : 0)
    if (k >= 0) {
      righe[j] = `${righe[j].slice(0, k + 1)} prove_slint::prova();${righe[j].slice(k + 1)}`
      return righe.join('\n')
    }
  }
  return codice
}

let versione
function versioneSlint() {
  // versione risolta nel Cargo.lock dello spazio di lavoro
  const lock = join(SPAZIO, 'Cargo.lock')
  const m = existsSync(lock) ? /name = "slint"\nversion = "([^"]+)"/.exec(readFileSync(lock, 'utf8')) : null
  return m ? m[1] : '1'
}

export default {
  nome: 'slint',
  versione: '1',
  async strumento() {
    versione ??= `Rust ${/rustc (\S+)/.exec(chiedi('rustc', ['--version']))?.[1] ?? '?'} + Slint ${versioneSlint()} (cargo)`
    return versione
  },
  async prova(elementi, ctx) {
    return conCargoTutti(elementi, ctx, { pacchetto: PACCHETTO, trasforma: iniettaProva })
  },
}
