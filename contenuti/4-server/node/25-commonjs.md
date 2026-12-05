---
argomento: commonjs
titolo: CommonJS: require e module.exports
intro: Il vecchio sistema di moduli di Node, ancora presente in molti progetti. Gli esempi vanno salvati in un file .cjs, oppure in un progetto senza «type»: «module».
---

## Esportare con module.exports {#cjs-module-exports}
sintassi: module.exports = valore · exports.nome = valore
cosa: In CommonJS un file esporta ciò che assegni a `module.exports`: una funzione, un oggetto o una classe. Chi lo carica con `require` riceve quel valore.
cerca: module.exports exports commonjs cjs esportare require modulo oggetto funzione
livello: base
prova: sintassi
vedi: node.cjs-require, node.export-nomi

Questo e gli altri esempi di questa pagina sono CommonJS: salvali come `file.cjs` ed eseguili con `node file.cjs`.

```js
// calcoli.cjs
const somma = (a, b) => a + b
const media = (numeri) => numeri.reduce(somma, 0) / numeri.length

module.exports = { somma, media }

// app.cjs
// const { somma, media } = require('./calcoli.cjs')
```

## Caricare un modulo con require {#cjs-require}
sintassi: const modulo = require('percorso o nome')
cosa: `require` carica un file locale (`./file`), un modulo integrato (`node:fs`) o un pacchetto di `node_modules`, in modo sincrono, e restituisce ciò che esporta.
cerca: require commonjs cjs caricare modulo percorso relativo node_modules destrutturare import vecchio
livello: base
prova: sintassi
vedi: node.cjs-module-exports

Per i file locali il percorso deve iniziare con `./` o `../`; l’estensione `.js` si può omettere.

```js
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const pacchetto = require('./package.json')

const percorso = join(__dirname, 'rubrica.txt')
console.log(pacchetto.name, typeof readFileSync, percorso.length > 0)
```

## Sapere dove sta il file con __dirname e __filename {#cjs-dirname}
sintassi: __dirname · __filename
cosa: In CommonJS due variabili già pronte contengono la cartella e il percorso del file corrente; nei moduli ES si usa `import.meta.dirname`.
cerca: __dirname __filename cartella corrente percorso file commonjs path.join import.meta.dirname
livello: base
prova: sintassi
vedi: node.import-meta-dirname

Sono relative al file, non alla cartella da cui lanci il programma (`process.cwd()`).

```js
const { basename, join } = require('node:path')

console.log(basename(__filename))
console.log(join(__dirname, 'dati', 'contatti.json'))
```

## Capire la differenza tra module.exports ed exports {#cjs-exports-trappola}
sintassi: exports.nome = valore (ok) · exports = valore (non funziona)
cosa: `exports` è solo un’abbreviazione che punta allo stesso oggetto di `module.exports`: aggiungerci proprietà funziona, riassegnarlo no.
cerca: exports module.exports differenza riassegnare trappola undefined oggetto vuoto commonjs bug
livello: base
prova: sintassi

Per esportare una sola funzione o classe devi assegnare `module.exports`.

```js
// giusto: aggiunge proprietà all’oggetto condiviso
exports.saluta = (nome) => `Ciao ${nome}`

// giusto: sostituisce l’intero valore esportato
module.exports = class Contatto {}

// sbagliato: exports punta ora a un altro oggetto, e chi usa require non lo vede
// exports = { saluta: () => 'Ciao' }
```

## Confrontare CommonJS e moduli ES {#cjs-differenze-esm}
sintassi: require / module.exports  ↔  import / export
cosa: CommonJS carica in modo sincrono e dinamico (puoi chiamare `require` ovunque); i moduli ES sono analizzati prima dell’esecuzione e supportano `await` in cima al file.
cerca: commonjs esm differenze import require sincrono asincrono top-level await this confronto
livello: base
prova: sintassi
vedi: node.esm-o-cjs, node.package-type

Gli ES hanno sempre la modalità rigorosa; in CommonJS `this` in cima al file è `module.exports`, negli ES è `undefined`.

```js
// CommonJS: ammesso in un blocco o in un if
if (process.argv.includes('--debug')) {
  const debug = require('node:util').debuglog('app')
  debug('modalità debug')
}

// moduli ES: gli import stanno in cima, il caricamento dinamico usa import()
// import { debuglog } from 'node:util'
// const { debuglog } = await import('node:util')
```

## Usare await in CommonJS {#cjs-async-principale}
sintassi: (async () => { … })() oppure main().catch(…)
cosa: In CommonJS non c’è `await` fuori da una funzione: avvolgi il programma in una funzione `async` e gestisci l’errore nel `catch`.
cerca: await commonjs async main iife top-level await funzione principale async function cjs
livello: base
prova: sintassi
vedi: node.top-level-await

```js
const { readFile } = require('node:fs/promises')

async function main() {
  const testo = await readFile(__filename, 'utf8')
  console.log(testo.length > 0)
}

main().catch((errore) => {
  console.error(errore)
  process.exitCode = 1
})
```

## Caricare un modulo ES con import() da CommonJS {#cjs-import-dinamico}
sintassi: const modulo = await import('modulo')
cosa: In CommonJS l’istruzione `import` non esiste ma l’espressione `import()` sì: restituisce una promessa del modulo, anche se è un pacchetto solo ES.
cerca: import dinamico commonjs cjs esm pacchetto solo es ERR_REQUIRE_ESM chalk node-fetch caricare
livello: medio
prova: sintassi
vedi: node.import-dinamico, node.pkg-require-esm

Dalle versioni recenti di Node anche `require()` carica moduli ES che non usano `await` in cima.

```js
async function stampa() {
  const { setTimeout: attendi } = await import('node:timers/promises')
  await attendi(10)
  console.log('fatto')
}

stampa()
```

## Sapere che un modulo viene eseguito una volta sola {#cjs-cache}
sintassi: require.cache · delete require.cache[require.resolve('./file')]
cosa: Node ricorda ogni modulo caricato: un secondo `require` dello stesso file restituisce lo stesso oggetto senza rieseguirlo. Eliminando la voce dalla cache si ricarica.
cerca: require.cache cache moduli singleton ricaricare invalidare require.resolve commonjs stato condiviso
livello: avanzato
prova: sintassi

Per questo un modulo CommonJS funziona da «singleton»: lo stato modificato è visibile a tutti quelli che lo caricano.

```js
const { writeFileSync } = require('node:fs')
writeFileSync('contatore.cjs', 'let n = 0; module.exports = () => ++n')

const prima = require('./contatore.cjs')
prima()
console.log(require('./contatore.cjs')()) // 2: stesso modulo

delete require.cache[require.resolve('./contatore.cjs')]
console.log(require('./contatore.cjs')()) // 1: ricaricato da zero
```

## Eseguire codice solo se il file è il principale {#cjs-require-main}
sintassi: if (require.main === module) { … }
cosa: Un file può servire sia da modulo importato sia da programma: il blocco con `require.main === module` parte solo con `node file.cjs`, non con `require`.
cerca: require.main module file eseguito direttamente main guard if __name__ commonjs import.meta.main
livello: base
prova: sintassi

Nei moduli ES lo stesso controllo è `import.meta.main` (Node 24).

```js
function elenca() {
  return ['Anna', 'Marco']
}

module.exports = { elenca }

if (require.main === module) {
  console.log(elenca().join(', '))
}
```
