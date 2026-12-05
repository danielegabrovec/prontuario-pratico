---
argomento: moduli
titolo: Moduli ES
intro: import, export, esportazione predefinita, importazione dinamica, import.meta e top-level await.
---

## Esportare e importare nomi {#export-nominati}
sintassi: export const nome = … · import { nome } from './file.mjs'
cosa: `export` rende visibile un nome, `import { … } from` lo porta in un altro file. Il percorso relativo comincia con `./` e include l’estensione.
cerca: export import modulo nominati named esportare importare file mjs esm
concetto: modulo.importa-nome
livello: base
vedi: js.export-default, js.import-alias, js.export-elenco, node.export-nomi
ex: pl:javascript/js-moduli-collezioni#1

I file dei moduli finiscono in `.mjs`, oppure `.js` con `"type": "module"` nel `package.json`.

```text prepara
file: matematica.mjs
export const IVA = 0.22
export function conIva(prezzo) {
  return prezzo * (1 + IVA)
}
```

```js
import { IVA, conIva } from './matematica.mjs'
console.log(IVA, conIva(100).toFixed(2))
```

```uscita
0.22 122.00
```

## Esportare un solo valore predefinito {#export-default}
sintassi: export default valore · import qualunqueNome from './file.mjs'
cosa: Ogni modulo ha al massimo un `export default`. Chi importa lo scrive senza graffe e può dargli il nome che preferisce.
cerca: export default predefinito unico import senza graffe nome libero modulo
concetto: modulo.importa
livello: base
vedi: js.export-nominati, js.import-alias, node.export-default
ex: rp:js/17#2

```text prepara
file: saluto.mjs
export default function saluta(nome) {
  return `Ciao ${nome}`
}
```

```js
import ciao from './saluto.mjs'
console.log(ciao('Anna'))
```

```uscita
Ciao Anna
```

## Rinominare un nome importato con as {#import-alias}
sintassi: import { nome as altroNome } from './file.mjs'
cosa: `as` rinomina il nome importato. Serve per evitare conflitti con nomi già presenti o per un nome più chiaro.
cerca: alias as rinominare importare nome conflitto import named
concetto: modulo.alias
livello: base
vedi: js.export-nominati, js.import-namespace, node.import-alias
ex: rp:js/17#3

```text prepara
file: statistiche.mjs
export const somma = (numeri) => numeri.reduce((a, b) => a + b, 0)
export const media = (numeri) => somma(numeri) / numeri.length
```

```js
import { somma as totale, media } from './statistiche.mjs'
console.log(totale([2, 4, 6]), media([2, 4, 6]))
```

```uscita
12 4
```

## Importare tutto in un oggetto con * as {#import-namespace}
sintassi: import * as nome from './file.mjs'
cosa: Raccoglie tutti gli export nominati in un oggetto namespace di sola lettura. Utile per mantenere il prefisso e capire da dove viene una funzione.
cerca: namespace import * as tutto oggetto modulo prefisso esportazioni
livello: medio
vedi: js.import-alias, js.re-export, node.import-namespace

```text prepara
file: matematica.mjs
export const IVA = 0.22
export const conIva = (prezzo) => prezzo * (1 + IVA)
```

```js
import * as mate from './matematica.mjs'
console.log(mate.IVA, Object.keys(mate))
```

```uscita
0.22 [ 'IVA', 'conIva' ]
```

## Esportare tutto in fondo al file {#export-elenco}
sintassi: export { nome1, nome2 as altro }
cosa: Invece di scrivere `export` su ogni dichiarazione puoi elencare i nomi in un solo punto, anche rinominandoli.
cerca: export elenco fondo file rinominare as raggruppare esportazioni
livello: medio
vedi: js.export-nominati

```text prepara
file: giorni.mjs
const nomi = ['lun', 'mar', 'mer']
function primoGiorno() { return nomi[0] }
export { nomi as giorni, primoGiorno }
```

```js
import { giorni, primoGiorno } from './giorni.mjs'
console.log(giorni.length, primoGiorno())
```

```uscita
3 lun
```

## Ri-esportare da un altro modulo {#re-export}
sintassi: export { nome } from './file.mjs' · export * from './file.mjs'
cosa: Un file indice raccoglie e ri-esporta i nomi di più moduli, così chi importa usa un solo percorso. Il nome non diventa disponibile nel file indice.
cerca: re-export barrel indice raccolta export from export * riesportare cartella
concetto: modulo.riesporta
livello: medio
vedi: js.import-namespace

```text prepara
file: a.mjs
export const uno = 1
```

```text prepara
file: b.mjs
export const due = 2
export const tre = 3
```

```text prepara
file: indice.mjs
export { uno } from './a.mjs'
export * from './b.mjs'
```

```js
import { uno, due, tre } from './indice.mjs'
console.log(uno + due + tre)
```

```uscita
6
```

## Capire i collegamenti vivi delle importazioni {#binding-vivi}
sintassi: import { variabile } from './file.mjs'
cosa: Un nome importato non è una copia: riflette sempre il valore attuale nel modulo che lo esporta. Dal file che importa non puoi assegnarlo: è di sola lettura.
cerca: live binding collegamento vivo variabile esportata let modifica sola lettura import
livello: avanzato
vedi: js.export-nominati

```text prepara
file: contatore.mjs
export let conteggio = 0
export function incrementa() {
  conteggio++
}
```

```js
import { conteggio, incrementa } from './contatore.mjs'
console.log(conteggio)
incrementa()
console.log(conteggio)
```

```uscita
0
1
```

## Capire che un modulo gira una sola volta {#modulo-una-volta}
sintassi: import './file.mjs'
cosa: Anche se lo importi più volte, il codice del modulo gira alla prima richiesta e il risultato viene riusato. `import './file.mjs'` da solo serve per i soli effetti collaterali.
cerca: cache modulo una volta effetto collaterale side effect import senza nomi inizializzazione
livello: medio
vedi: js.import-dinamico

```text prepara
file: avvio.mjs
console.log('modulo caricato')
export const versione = 1
```

```js
import './avvio.mjs'
import { versione } from './avvio.mjs'
await import('./avvio.mjs')
console.log('versione', versione)
```

```uscita
modulo caricato
versione 1
```

## Caricare un modulo quando serve con import() {#import-dinamico}
sintassi: const modulo = await import('./file.mjs')
cosa: `import()` è una funzione che restituisce una Promise con il namespace del modulo. Permette di caricare codice in base a una condizione e funziona anche negli script non-modulo.
cerca: import() dinamico lazy caricamento condizionale promise code splitting await import
concetto: modulo.importa-dinamico
livello: medio
vedi: js.top-level-await, js.modulo-una-volta, node.import-dinamico
ex: pl:javascript/js-moduli-collezioni#2

```text prepara
file: matematica.mjs
export const quadrato = (n) => n * n
export default 'predefinito'
```

```js
const { quadrato, default: predefinito } = await import('./matematica.mjs')
console.log(quadrato(7), predefinito)
```

```uscita
49 predefinito
```

## Attendere in cima al modulo {#top-level-await}
sintassi: const valore = await promessa
cosa: Nei moduli ES `await` si usa fuori da una funzione. Il modulo, e chi lo importa, aspetta che la Promise sia risolta. Non funziona negli script CommonJS.
cerca: top-level await await fuori funzione modulo asincrono attendere promise cima
livello: medio
da: ES2022
vedi: js.import-dinamico, js.async-await, node.top-level-await

```js
import { setTimeout as attendi } from 'node:timers/promises'

console.log('inizio')
await attendi(20)
console.log('fine')
```

```uscita
inizio
fine
```

## Sapere dove si trova il modulo {#import-meta}
sintassi: import.meta.url · import.meta.dirname · import.meta.filename
cosa: `import.meta` descrive il modulo in esecuzione. `url` è l’indirizzo `file://`, `dirname` e `filename` sono il percorso della cartella e del file (in Node).
cerca: import.meta url dirname filename __dirname __filename percorso modulo corrente
livello: medio
vedi: js.commonjs-esm, node.import-meta-dirname

```js
import { basename } from 'node:path'

console.log(import.meta.url.startsWith('file://'))
console.log(typeof import.meta.dirname, basename(import.meta.filename).endsWith('.mjs'))
```

```uscita
true
string true
```

## Importare un JSON con gli import attributes {#import-json}
sintassi: import dati from './file.json' with { type: 'json' }
cosa: Con gli attributi di importazione un file JSON diventa un modulo: ottieni direttamente l’oggetto già letto, come valore predefinito. L’attributo `type: 'json'` è obbligatorio.
cerca: json import attributes with type json leggere file configurazione modulo
livello: avanzato
da: ES2025
vedi: js.export-default, node.json-import

```json prepara
{ "contatti": ["Anna Bianchi", "Marco Conti"] }
```

```js
import rubrica from './dati.json' with { type: 'json' }
console.log(rubrica.contatti.length, rubrica.contatti[0])
```

```uscita
2 Anna Bianchi
```

## Importare i moduli di Node {#import-node}
sintassi: import { funzione } from 'node:modulo'
cosa: I moduli integrati di Node si importano con il prefisso `node:`, che li distingue dai pacchetti installati con lo stesso nome. Quelli con Promise stanno sotto `/promises`.
cerca: node: prefisso fs path os moduli integrati core builtin import node
livello: base
vedi: js.export-nominati, node.import-integrato

```js
import { basename, extname } from 'node:path'
import { setTimeout as attendi } from 'node:timers/promises'

await attendi(5)
console.log(basename('/dati/rubrica.json'), extname('rubrica.json'))
```

```uscita
rubrica.json .json
```

## Usare un modulo CommonJS {#commonjs-esm}
sintassi: import modulo from './file.cjs' · createRequire(import.meta.url)
cosa: Un modulo ES può importare un file CommonJS: `module.exports` diventa il valore predefinito. Per chiamare `require` dentro un modulo ES serve `createRequire`.
cerca: commonjs cjs require module.exports createRequire interoperabilità esm vecchio
livello: avanzato
vedi: js.import-meta, js.package-type-module, node.import-da-cjs

```text prepara
file: vecchio.cjs
module.exports = { saluta: (nome) => `Ciao ${nome}` }
```

```js
import vecchio from './vecchio.cjs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
console.log(vecchio.saluta('Marco'), require('./vecchio.cjs').saluta('Sara'))
```

```uscita
Ciao Marco Ciao Sara
```

## Risolvere l’errore di estensione mancante {#import-estensione}
sintassi: import './file.mjs'  (non './file')
cosa: Negli ES module di Node il percorso va scritto per intero, con estensione. Senza, l’import fallisce con `ERR_MODULE_NOT_FOUND`. I bundler e TypeScript sono più permissivi, Node no.
cerca: ERR_MODULE_NOT_FOUND cannot find module estensione mancante percorso errore import
livello: medio
vedi: js.export-nominati

```text prepara
file: matematica.mjs
export const uno = 1
```

```js
try {
  await import('./matematica')
} catch (errore) {
  console.log(errore.code)
}
```

```uscita
ERR_MODULE_NOT_FOUND
```

## Attivare i moduli ES in un progetto {#package-type-module}
sintassi: "type": "module"
cosa: Nel `package.json` questa riga fa trattare come moduli ES tutti i file `.js` della cartella. Senza, i `.js` sono CommonJS e per i moduli serve l’estensione `.mjs`.
cerca: package.json type module mjs cjs esm commonjs attivare moduli progetto node
livello: base
vedi: js.commonjs-esm, js.export-nominati, node.package-type

```json
{
  "name": "rubrica",
  "type": "module"
}
```

## Usare un modulo in una pagina web {#modulo-browser}
sintassi: <script type="module">
cosa: Gli script `type="module"` sono differiti: partono dopo che la pagina è stata letta, in modalità strict, e possono usare `import`. Nel browser i file si caricano da un server, non da `file://`.
cerca: script type module browser html defer import pagina web strict
livello: base
vedi: js.import-dinamico, js.avvio-modulo-import, js.avvio-ordine-script

```html
<script type="module">
  console.log(document.querySelector('#titolo').textContent)
</script>
<h1 id="titolo">Rubrica</h1>
```
