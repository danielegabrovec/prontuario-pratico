---
argomento: moduli
titolo: Moduli e importazioni
intro: import ed export, moduli integrati con node:, import dinamico, JSON e CommonJS.
---

## Importare un modulo integrato {#import-integrato}
sintassi: import nome from 'node:modulo'
cosa: I moduli di Node si importano con il prefisso `node:`, che li distingue dai pacchetti installati con npm.
cerca: node: prefisso builtin integrato fs path os import default libreria standard
concetto: modulo.importa
livello: base
vedi: node.moduli-integrati

Il prefisso `node:` è sempre consigliato: evita ambiguità con un pacchetto che abbia lo stesso nome.

```js
import path from 'node:path'

console.log(path.basename('/archivio/rubrica.json'))
```

```uscita
rubrica.json
```

## Importare solo alcuni nomi {#import-nomi}
sintassi: import { nome1, nome2 } from 'modulo'
cosa: Porta nel file solo le funzioni che servono, senza il prefisso del modulo.
cerca: named import graffe destrutturare esportazioni nominate funzioni selezionare
concetto: modulo.importa-nome
livello: base
vedi: node.import-alias

```js
import { basename, extname } from 'node:path'

console.log(basename('rubrica.json'), extname('rubrica.json'))
```

```uscita
rubrica.json .json
```

## Importare con un altro nome {#import-alias}
sintassi: import { nome as alias } from 'modulo'
cosa: `as` rinomina un nome importato, utile per evitare conflitti o per usare nomi in italiano.
cerca: alias as rinominare conflitto nomi import renaming
concetto: modulo.alias
livello: base

```js
import { readFile as leggi, writeFile as scrivi } from 'node:fs/promises'

await scrivi('saluto.txt', 'ciao')
console.log(await leggi('saluto.txt', 'utf8'))
```

```uscita
ciao
```

## Importare tutto un modulo come oggetto {#import-namespace}
sintassi: import * as nome from 'modulo'
cosa: Raccoglie tutte le esportazioni in un solo oggetto; l’eventuale valore predefinito sta in `.default`.
cerca: namespace star asterisco tutto oggetto modulo import * esportazioni
livello: medio

```js
import * as percorsi from 'node:path'

console.log(typeof percorsi.join, typeof percorsi.default)
```

```uscita
function object
```

## Esportare più nomi da un modulo {#export-nomi}
sintassi: export const nome = … · export function nome() {}
cosa: `export` rende visibile un nome agli altri file; chi importa usa lo stesso nome tra graffe.
cerca: export esportare modulo funzione costante condividere mjs named export
concetto: modulo.esporta
livello: base
vedi: node.export-default

L’esempio crea il modulo `saluti.mjs` con `writeFile` per restare in un solo file.

```js
import { writeFile } from 'node:fs/promises'

await writeFile('saluti.mjs', `
export const lingua = 'it'
export function saluta(nome) { return 'Ciao ' + nome }
`)

const { saluta, lingua } = await import('./saluti.mjs')
console.log(saluta('Anna'), lingua)
```

```uscita
Ciao Anna it
```

## Esportare un valore predefinito {#export-default}
sintassi: export default valore
cosa: Ogni modulo può avere un solo `export default`; chi importa gli dà il nome che vuole, senza graffe.
cerca: export default predefinito esportazione unica nome libero import modulo
livello: base
vedi: node.export-nomi

Nei moduli ES conviene preferire le esportazioni con nome: si trovano con la ricerca e non si possono sbagliare di nome.

```js
import { writeFile } from 'node:fs/promises'

await writeFile('formato.mjs', `export default (n) => n.toFixed(2)`)

const { default: formatta } = await import('./formato.mjs')
console.log(formatta(3.14159))
```

```uscita
3.14
```

## Caricare un modulo quando serve {#import-dinamico}
sintassi: await import('modulo')
cosa: `import()` è una funzione che restituisce una promessa con le esportazioni; il nome può essere calcolato.
cerca: import dinamico lazy caricamento condizionale plugin import() promessa
concetto: modulo.importa-dinamico
livello: medio

Funziona anche nei file CommonJS, dove è l’unico modo di caricare un modulo ES.

```js
const nome = 'path'
const percorsi = await import(`node:${nome}`)

console.log(percorsi.basename('cartella/nota.txt'))
```

```uscita
nota.txt
```

## Usare await fuori da una funzione {#top-level-await}
sintassi: const valore = await promessa
cosa: Nei moduli ES `await` si scrive direttamente al livello più alto del file, senza `async function`.
cerca: top-level await asincrono modulo livello superiore async mjs cjs errore
livello: base
vedi: js.top-level-await

Nei file CommonJS dà un errore di sintassi: lì servirebbe una funzione `async`.

```js
import { readFile, writeFile } from 'node:fs/promises'

await writeFile('numero.txt', '42')
const numero = Number(await readFile('numero.txt', 'utf8'))
console.log(numero + 1)
```

```uscita
43
```

## Sapere dove si trova il file del modulo {#import-meta-dirname}
sintassi: import.meta.dirname · import.meta.filename
cosa: Danno il percorso assoluto del file e della cartella che lo contiene, al posto di `__dirname` e `__filename`.
cerca: dirname filename __dirname __filename import.meta posizione file percorso assoluto
livello: base
da: Node 20.11
vedi: node.import-meta-url, js.import-meta

Valgono solo per file locali; per un modulo caricato da un URL diverso sono `undefined`.

```js
import { isAbsolute, join } from 'node:path'

const dati = join(import.meta.dirname, 'dati', 'contatti.json')
console.log(isAbsolute(dati), dati.endsWith('contatti.json'))
```

```uscita
true true
```

## Aprire un file accanto al modulo {#import-meta-url}
sintassi: new URL('./file', import.meta.url)
cosa: Costruisce l’indirizzo di un file relativo al modulo, indipendente dalla cartella da cui lanci Node.
cerca: import.meta.url URL relativo file accanto cartella modulo percorso fileURLToPath
livello: medio
vedi: node.import-meta-dirname, node.percorso-file-url

Le funzioni di `node:fs` accettano un oggetto `URL` al posto di un percorso.

```js
import { readFile, writeFile } from 'node:fs/promises'

const nota = new URL('./nota.txt', import.meta.url)
await writeFile(nota, 'accanto al modulo')
console.log(await readFile(nota, 'utf8'))
```

```uscita
accanto al modulo
```

## Usare require in un modulo ES {#require-esm}
sintassi: createRequire(import.meta.url)
cosa: Crea una funzione `require` anche dentro un modulo ES, per caricare file CommonJS o `.json`.
cerca: createRequire require esm commonjs cjs compatibilità node:module ERR_REQUIRE_ESM
livello: medio
vedi: node.import-da-cjs, js.commonjs-esm

Dalle versioni recenti `require()` può caricare anche moduli ES senza `await` top-level, ma `createRequire` serve ancora per ottenere la funzione.

```js
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const os = require('node:os')
console.log(typeof os.platform)
```

```uscita
function
```

## Importare un file CommonJS da un modulo ES {#import-da-cjs}
sintassi: import valore from './file.cjs'
cosa: L’import predefinito di un file CommonJS è il suo `module.exports`; i nomi tra graffe funzionano solo a volte.
cerca: cjs commonjs interoperabilità module.exports default import esm pacchetto vecchio
livello: medio
vedi: node.require-esm, js.commonjs-esm

```js
import { writeFile } from 'node:fs/promises'

await writeFile('rubrica.cjs', `module.exports = { totale: 8 }`)

const { default: rubrica } = await import('./rubrica.cjs')
console.log(rubrica.totale)
```

```uscita
8
```

## Importare un file JSON {#json-import}
sintassi: import dati from './file.json' with { type: 'json' }
cosa: Carica un file JSON come modulo; l’attributo `with { type: 'json' }` è obbligatorio.
cerca: json import attributes with type json assert importare configurazione dati
concetto: file.leggi-json
livello: medio
vedi: node.json-leggi-scrivi, js.import-json

I dati arrivano come valore predefinito. Il modulo è messo in cache: due import danno lo stesso oggetto.

```js
import { writeFile } from 'node:fs/promises'

await writeFile('contatti.json', '[{"nome":"Anna Bianchi"},{"nome":"Marco Conti"}]')

const { default: contatti } = await import('./contatti.json', { with: { type: 'json' } })
console.log(contatti.length, contatti[0].nome)
```

```uscita
2 Anna Bianchi
```

## Elencare i moduli integrati {#moduli-integrati}
sintassi: import { builtinModules } from 'node:module'
cosa: `builtinModules` è la lista dei nomi dei moduli che Node porta con sé, senza installare niente.
cerca: builtinModules builtin moduli integrati elenco lista libreria standard isBuiltin
livello: avanzato
vedi: node.import-integrato

```js
import { builtinModules } from 'node:module'

console.log(builtinModules.includes('fs'), builtinModules.includes('express'))
```

```uscita
true false
```
