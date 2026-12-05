---
argomento: pacchetti
titolo: Pacchetti e risoluzione dei moduli
intro: Come Node trova i moduli: exports e imports di package.json, doppio formato ES e CommonJS, require di moduli ES, hook di caricamento e cache.
---

## Decidere cosa un pacchetto rende importabile {#pkg-exports}
sintassi: "exports": { ".": "./index.js", "./utile": "./src/utile.js" }
cosa: Il campo `exports` di `package.json` elenca i percorsi che chi usa il pacchetto può importare; tutto il resto è privato e dà l’errore `ERR_PACKAGE_PATH_NOT_EXPORTED`.
cerca: exports package.json sottopercorso export map ERR_PACKAGE_PATH_NOT_EXPORTED pacchetto privato libreria
livello: medio
vedi: node.pkg-exports-condizioni

```json prepara
file: node_modules/mia-lib/package.json
{ "name": "mia-lib", "type": "module", "exports": { ".": "./index.js", "./utile": "./src/utile.js" } }
```

```text prepara
file: node_modules/mia-lib/index.js
export const nome = 'ingresso principale'
```

```text prepara
file: node_modules/mia-lib/src/utile.js
export const utile = 'funzione utile'
```

```js
import { nome } from 'mia-lib'
import { utile } from 'mia-lib/utile'

console.log(nome, '/', utile)

await import('mia-lib/src/utile.js').catch((errore) => console.log(errore.code))
```

```uscita
ingresso principale / funzione utile
ERR_PACKAGE_PATH_NOT_EXPORTED
```

## Offrire una versione ES e una CommonJS {#pkg-exports-condizioni}
sintassi: "exports": { "import": "./esm.mjs", "require": "./cjs.cjs" }
cosa: Dentro `exports` le condizioni `import` e `require` permettono di dare un file diverso a chi usa `import` e a chi usa `require`.
cerca: exports condizioni import require dual package esm cjs doppio formato types
livello: medio
vedi: node.pkg-exports

Altre condizioni usate spesso sono `types`, `node`, `browser` e `default` (l’ultima, come riserva).

```json prepara
file: node_modules/doppia/package.json
{ "name": "doppia", "exports": { "import": "./esm.mjs", "require": "./cjs.cjs" } }
```

```text prepara
file: node_modules/doppia/esm.mjs
export default 'versione ES'
```

```text prepara
file: node_modules/doppia/cjs.cjs
module.exports = 'versione CommonJS'
```

```js
import { createRequire } from 'node:module'
import doppia from 'doppia'

const require = createRequire(import.meta.url)
console.log(doppia, '/', require('doppia'))
```

```uscita
versione ES / versione CommonJS
```

## Creare alias interni con imports {#pkg-imports}
sintassi: "imports": { "#nome/*": "./src/*.js" } → import … from '#nome/file'
cosa: Il campo `imports` definisce scorciatoie che iniziano con `#`, valide solo dentro il tuo progetto: eviti i percorsi lunghi come `../../../utile`.
cerca: imports alias # percorso scorciatoia package.json subpath tsconfig paths
livello: medio
vedi: node.pkg-exports

```json prepara
file: package.json
{ "type": "module", "imports": { "#dati/*": "./src/dati/*.js" } }
```

```text prepara
file: src/dati/contatti.js
export const contatti = ['Anna Bianchi', 'Marco Conti']
```

```js
import { contatti } from '#dati/contatti'

console.log(contatti.length, contatti[0])
```

```uscita
2 Anna Bianchi
```

## Caricare un modulo ES con require() {#pkg-require-esm}
sintassi: const modulo = require('./modulo.mjs')
cosa: Node 24 permette a `require` di caricare moduli ES che non usano `await` in cima: ottieni l’oggetto con i nomi esportati, e `default` per l’export predefinito.
cerca: require esm require(esm) ERR_REQUIRE_ESM modulo es da commonjs namespace default sincrono
livello: medio
vedi: node.require-esm, node.cjs-import-dinamico

Se il modulo usa `await` in cima, `require` fallisce con `ERR_REQUIRE_ASYNC_MODULE`: serve `import()`.

```text prepara
file: modulo.mjs
export const versione = 3
export default function saluta() { return 'ciao' }
```

```js
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const modulo = require('./modulo.mjs')

console.log(modulo.versione, modulo.default())
```

```uscita
3 ciao
```

## Creare un modulo virtuale con registerHooks {#pkg-hooks-virtuale}
sintassi: registerHooks({ resolve(specificatore, contesto, prossimo) {}, load(url, contesto, prossimo) {} })
cosa: `module.registerHooks` intercetta il modo in cui Node risolve e carica i moduli: permette alias, trasformazioni di codice e moduli che non esistono su disco.
cerca: registerHooks module hooks loader resolve load customization alias virtuale trasformare transpile register
livello: avanzato

Gli hook valgono per gli `import` fatti dopo la registrazione.

```js
import { registerHooks } from 'node:module'

registerHooks({
  resolve: (nome, contesto, prossimo) =>
    nome === 'virtuale:saluto' ? { url: nome, shortCircuit: true } : prossimo(nome, contesto),
  load: (url, contesto, prossimo) =>
    url === 'virtuale:saluto'
      ? { format: 'module', source: 'export default "Ciao dal modulo virtuale"', shortCircuit: true }
      : prossimo(url, contesto),
})

console.log((await import('virtuale:saluto')).default)
```

```uscita
Ciao dal modulo virtuale
```

## Trovare il percorso di un modulo o pacchetto {#pkg-risolvi}
sintassi: import.meta.resolve(nome) · require.resolve(nome)
cosa: Per sapere quale file verrebbe caricato per un nome di modulo, senza caricarlo, `import.meta.resolve` dà l’URL e `require.resolve` il percorso.
cerca: resolve import.meta.resolve require.resolve percorso pacchetto installato dove si trova node_modules file url
livello: medio
vedi: node.percorso-file-url

```text prepara
file: node_modules/mia-lib/index.js
export const nome = 'ciao'
```

```json prepara
file: node_modules/mia-lib/package.json
{ "name": "mia-lib", "type": "module", "main": "index.js" }
```

```js
import { createRequire } from 'node:module'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)

console.log(basename(fileURLToPath(import.meta.resolve('mia-lib'))))
console.log(basename(require.resolve('mia-lib')), import.meta.resolve('node:fs'))
```

```uscita
index.js
index.js node:fs
```

## Ricaricare un modulo ES modificato {#pkg-cache-busting}
sintassi: await import(`./file.mjs?v=${Date.now()}`)
cosa: Node mette in cache i moduli ES per URL e non si possono svuotare; aggiungendo una query diversa all’indirizzo ottieni una copia nuova.
cerca: ricaricare modulo esm cache busting import dinamico query string hot reload
livello: avanzato
vedi: node.import-dinamico, node.cjs-cache

Ogni copia resta in memoria: usalo per strumenti di sviluppo, non in produzione.

```js
import { writeFile } from 'node:fs/promises'

await writeFile('config.mjs', 'export default { porta: 3000 }')
const prima = (await import('./config.mjs?v=1')).default

await writeFile('config.mjs', 'export default { porta: 4000 }')
const stessa = (await import('./config.mjs?v=1')).default
const nuova = (await import('./config.mjs?v=2')).default

console.log(prima.porta, stessa.porta, nuova.porta)
```

```uscita
3000 3000 4000
```

## Eseguire codice solo se il modulo è il principale {#pkg-import-meta-main}
sintassi: if (import.meta.main) { … }
cosa: `import.meta.main` è vero solo se il file è quello lanciato con `node file.mjs`, non se è importato da un altro modulo: l’equivalente ES di `require.main === module`.
cerca: import.meta.main main guard entrypoint eseguito direttamente if __name__ main modulo principale esm
livello: base
vedi: node.cjs-require-main

Disponibile da Node 24.2.

```js
export function elenca() {
  return ['Anna', 'Marco']
}

if (import.meta.main) {
  console.log(elenca().join(', '))
}
```

```uscita
Anna, Marco
```

## Indicare il file principale con il campo main {#pkg-main}
sintassi: "main": "lib/inizio.js"
cosa: Senza `exports`, `main` indica il file caricato da `import 'pacchetto'`; se manca Node cerca `index.js` nella cartella del pacchetto.
cerca: main package.json punto di ingresso index.js entry point cartella require
livello: base
vedi: node.pkg-exports

Con `exports` presente, `main` viene ignorato dai Node moderni.

```json prepara
file: node_modules/vecchia/package.json
{ "name": "vecchia", "version": "1.0.0", "main": "lib/inizio.cjs" }
```

```text prepara
file: node_modules/vecchia/lib/inizio.cjs
module.exports = { nome: 'caricato da main' }
```

```js
import vecchia from 'vecchia'

console.log(vecchia.nome)
```

```uscita
caricato da main
```

## Controllare la versione di Node all’avvio {#pkg-engines}
sintassi: "engines": { "node": ">=24" } · process.versions.node
cosa: Il campo `engines` dichiara la versione di Node richiesta (npm avvisa se non corrisponde); per fermarsi davvero controlla `process.versions.node` nel codice.
cerca: engines versione node richiesta process.version versions.node compatibilità semver controllo avvio
livello: base
vedi: node.versione

```js
const [maggiore] = process.versions.node.split('.').map(Number)

if (maggiore < 22) {
  console.error(`Serve Node 22 o più recente (hai ${process.version})`)
  process.exit(1)
}
console.log('versione supportata')
```

```uscita
versione supportata
```
