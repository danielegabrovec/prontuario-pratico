---
argomento: compilazione
titolo: Dal JSX al JavaScript: compilatore e configurazione
intro: Come i compilatori trasformano il JSX, le opzioni di tsconfig, Babel, esbuild e Vite, e che cosa cambia tra runtime automatico e classico.
---

## Attivare il JSX in tsconfig {#tsconfig-react-jsx}
sintassi: "jsx": "react-jsx"
cosa: Con `"jsx": "react-jsx"` TypeScript compila il JSX con il runtime automatico: non serve importare React in ogni file. È l’impostazione di tutti i progetti React moderni.
cerca: tsconfig jsx react-jsx configurazione compilatore opzione typescript impostare
livello: base
prova: sintassi

Con `react-jsxdev` gli avvisi di React indicano anche file e riga.

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "strict": true,
    "module": "esnext",
    "moduleResolution": "bundler"
  }
}
```

## Le opzioni di jsx in tsconfig {#tsconfig-opzioni}
sintassi: "jsx": "react-jsx" | "react-jsxdev" | "preserve" | "react" | "react-native"
cosa: `react-jsx` e `react-jsxdev` producono chiamate a `jsx()`; `preserve` lascia il JSX al compilatore successivo; `react` è il vecchio `createElement`; `react-native` mantiene il JSX.
cerca: tsconfig jsx preserve react-native react-jsxdev opzioni differenza valori next vite
livello: medio
prova: sintassi
vedi: jsx.tsconfig-react-jsx

Next.js e altri strumenti riscrivono il valore da soli: lasciali fare.

```json
{
  "compilerOptions": {
    "jsx": "preserve"
  }
}
```

## Usare un’altra libreria con jsxImportSource {#jsx-import-source}
sintassi: "jsxImportSource": "preact"
cosa: Con `jsxImportSource` il compilatore importa `jsx()` da un pacchetto diverso da React (`preact`, `@emotion/react`): il codice JSX non cambia.
cerca: jsxImportSource preact emotion solid libreria diversa runtime jsx tsconfig pragma
livello: avanzato
prova: sintassi

Lo stesso si può scegliere per un solo file con il commento `/** @jsxImportSource preact */` in cima.

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "preact"
  }
}
```

## Scegliere il runtime di un file con un commento {#pragma-classic}
sintassi: /** @jsxRuntime classic */   /** @jsx h */
cosa: I commenti `@jsxRuntime`, `@jsx` e `@jsxImportSource` in cima al file cambiano la trasformazione di quel file: con `classic` serve `React` (o la funzione indicata) in scope.
cerca: pragma jsxRuntime classic jsx h commento file runtime automatico createElement hyperscript
livello: avanzato
prova: esegui

Con `@jsx h` i tag diventano chiamate a `h(...)`, utile con librerie leggere.

```jsx
/** @jsxRuntime classic */
/** @jsx h */
function h(tipo, props, ...figli) {
  return { tipo, figli }
}

console.log(<p>Ciao</p>)
```

```uscita
{ tipo: 'p', figli: [ 'Ciao' ] }
```

## La funzione jsx e la funzione jsxs {#jsx-jsxs}
sintassi: jsx(tipo, props)   jsxs(tipo, props)
cosa: Il compilatore usa `jsx` quando i figli sono al massimo uno e `jsxs` quando sono più di uno (passati come array già staticamente noto). Ottengono lo stesso risultato.
cerca: jsx jsxs react/jsx-runtime compilato figli multipli statici trasformazione automatica chiamata
livello: avanzato
prova: esegui
vedi: jsx.jsx-compilato

Non le scrivi tu: le produce il compilatore.

```jsx
import { jsx, jsxs } from 'react/jsx-runtime'

const uno = jsx('p', { children: 'Ciao' })
const due = jsxs('p', { children: ['Ciao ', 'Anna'] })

console.log(uno.props)
console.log(due.props)
```

```uscita
{ children: 'Ciao' }
{ children: [ 'Ciao ', 'Anna' ] }
```

## Come diventa un componente con le props {#compilato-componente}
sintassi: <Scheda nome="Anna" /> → jsx(Scheda, { nome: 'Anna' })
cosa: Un componente è una funzione e il suo nome è il primo argomento di `jsx`: gli attributi diventano un oggetto di props. Un tag in minuscolo diventa invece una stringa.
cerca: compilato componente props jsx funzione tipo stringa maiuscola minuscola trasformazione
livello: medio
prova: esegui

Per questo i componenti vogliono la maiuscola: `scheda` sarebbe letto come il tag HTML `"scheda"`.

```jsx
import { jsx } from 'react/jsx-runtime'

function Scheda({ nome }) {
  return <p>{nome}</p>
}

const elemento = jsx(Scheda, { nome: 'Anna' })
console.log(elemento.type === Scheda, elemento.props)
console.log((<p />).type)
```

```uscita
true { nome: 'Anna' }
p
```

## Che cosa diventa un frammento {#compilato-frammento}
sintassi: <>…</> → jsxs(Fragment, { children: […] })
cosa: Il frammento `<>…</>` è un’abbreviazione di `Fragment`: il compilatore lo importa da `react/jsx-runtime` e lo passa come tipo.
cerca: fragment compilato frammento jsx-runtime tipo simbolo abbreviazione trasformazione
livello: avanzato
prova: esegui

`Fragment` è un simbolo speciale, non un tag del browser.

```jsx
import { Fragment } from 'react'

const elemento = <><b>Anna</b><i>Marco</i></>

console.log(elemento.type === Fragment)
console.log(elemento.props.children.length)
```

```uscita
true
2
```

## Lo spread di una key in JSX {#key-spread}
sintassi: <div key={id} {...resto} />
cosa: Se una prop `key` arriva dentro un oggetto con lo spread, React avvisa: scrivila sempre a parte, prima o dopo lo spread, come attributo esplicito.
cerca: key spread avviso props object containing key spread into jsx errore oggetto
livello: avanzato
prova: esegui
atteso: errore

L’avviso dice che un oggetto di props con una `key` viene riversato nel JSX.

```jsx
export default function Voce() {
  const props = { key: 1, className: 'voce' }
  return <li {...props}>Anna</li>
}
```

## Errore «React is not defined» {#react-non-definito}
sintassi: import React from 'react'
cosa: Se il progetto usa il runtime classico (`"jsx": "react"`) ogni file con JSX deve importare `React`. Passa al runtime automatico, oppure aggiungi l’import.
cerca: React is not defined errore runtime classico import react jsx classic ReferenceError
livello: base
prova: esegui
atteso: errore
vedi: jsx.import-react-no

Messaggio a runtime: `ReferenceError: React is not defined`.

```jsx
/** @jsxRuntime classic */
export default function Saluto() {
  return <p>Ciao</p>
}
```

## Usare JSX in un file .js con Vite {#vite-js-jsx}
sintassi: esbuild: { loader: 'jsx', include: /src\/.*\.js$/ }
cosa: Vite vuole l’estensione `.jsx` per i file con JSX. Se hai file `.js` con JSX rinominali: è la strada più semplice, mentre la configurazione `esbuild.loader` è un ripiego.
cerca: vite errore jsx in file js loader esbuild estensione .jsx rinominare
livello: medio
prova: esegui

L’errore tipico è «Failed to parse source for import analysis because the content contains invalid JS syntax».

```js
const configurazione = {
  esbuild: { loader: 'jsx', include: /src\/.*\.js$/ },
}

console.log(configurazione.esbuild.loader)
```

```uscita
jsx
```

## Configurare Babel per il JSX {#babel-preset}
sintassi: ["@babel/preset-react", { "runtime": "automatic" }]
cosa: Con Babel il JSX lo gestisce il preset `@babel/preset-react`: con `"runtime": "automatic"` ottieni la stessa trasformazione di TypeScript, senza importare React.
cerca: babel preset-react runtime automatic configurazione babelrc jsx trasformazione plugin
livello: medio
prova: sintassi

Senza `runtime` Babel usa il vecchio `createElement`.

```json
{
  "presets": [
    ["@babel/preset-env", { "targets": "defaults" }],
    ["@babel/preset-react", { "runtime": "automatic" }]
  ]
}
```

## Compilare JSX con esbuild da riga di comando {#esbuild-jsx}
sintassi: esbuild app.jsx --bundle --jsx=automatic
cosa: `esbuild` capisce il JSX dei file `.jsx` e `.tsx`. L’opzione `--jsx=automatic` sceglie il runtime moderno; `--jsx-dev` aggiunge le informazioni per gli avvisi.
cerca: esbuild jsx automatic bundle riga di comando compilare jsx cli minify opzione
livello: medio
prova: sintassi

Senza opzioni esbuild usa `React.createElement` e richiede l’import di React.

```bash
npx esbuild src/main.jsx --bundle --jsx=automatic --outfile=dist/main.js --minify
```

## Attivare il JSX in Vite {#vite-plugin-react}
sintassi: plugins: [react()]
cosa: In Vite il JSX si attiva con `@vitejs/plugin-react` in `vite.config.js`: usa il runtime automatico e aggiunge il ricaricamento istantaneo dei componenti.
cerca: vite plugin-react configurazione vite.config jsx fast refresh plugin react installare
livello: base
prova: sintassi

`npm create vite@latest` lo configura già.

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

## Avere file e righe negli avvisi con react-jsxdev {#jsx-dev}
sintassi: "jsx": "react-jsxdev"
cosa: Il runtime di sviluppo (`jsxDEV`) passa a React il file e la riga di ogni elemento: gli avvisi e gli strumenti per sviluppatori indicano dove si trova il codice.
cerca: react-jsxdev jsxDEV sviluppo avvisi file riga source debug stack componente
livello: avanzato
prova: sintassi

I bundler lo attivano da soli in modalità sviluppo: in produzione si usa `react-jsx`.

```json
{
  "compilerOptions": {
    "jsx": "react-jsxdev"
  }
}
```
