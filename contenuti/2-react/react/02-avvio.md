---
argomento: avvio
titolo: Avvio e struttura del progetto
intro: Creare un progetto con Vite, collegare React alla pagina e sapere dove mettere i file.
---

## Creare un progetto React con Vite {#vite-crea}
sintassi: npm create vite@latest nome-progetto -- --template react
cosa: Crea una cartella con un progetto React pronto: `index.html`, `src/main.jsx` e `src/App.jsx`.
cerca: scaffold nuovo progetto create-vite template npm init iniziare
concetto: build.crea-progetto
livello: base
prova: fermo

Per usare TypeScript scegli il modello `react-ts`.

```bash
npm create vite@latest rubrica -- --template react
cd rubrica
```

## Installare i pacchetti e avviare il server {#vite-avvia}
sintassi: npm install && npm run dev
cosa: Scarica le dipendenze e apre il server di sviluppo; ogni salvataggio aggiorna la pagina da solo.
cerca: dev server localhost 5173 hot reload fast refresh npm start
concetto: web.server-sviluppo
livello: base
prova: fermo

Vite stampa l’indirizzo, di solito `http://localhost:5173`.

```bash
npm install
npm run dev
```

## Costruire l’app per la produzione {#vite-build}
sintassi: npm run build
cosa: Crea nella cartella `dist` i file ottimizzati da pubblicare; `npm run preview` li prova in locale.
cerca: build produzione dist deploy pubblicare minificare preview
concetto: web.pacchetto-app
livello: base
prova: fermo

```bash
npm run build
npm run preview
```

## Collegare React alla pagina con createRoot {#crea-root}
sintassi: createRoot(elemento).render(<App />)
cosa: Dice a React in quale elemento HTML disegnare l’app. Si scrive una volta sola, in `main.jsx`.
cerca: root render react-dom client main.jsx punto ingresso mount avvio
concetto: web.avvio-app
livello: base
vedi: react.html-radice

Nel progetto vero `App` si importa da `./App.jsx`.

```jsx
import { createRoot } from 'react-dom/client'

function App() {
  return <h1>Rubrica</h1>
}

createRoot(document.getElementById('root')).render(<App />)
```

## Attivare StrictMode {#strict-mode}
sintassi: <StrictMode><App /></StrictMode>
cosa: In sviluppo disegna i componenti due volte e riavvia gli effetti, per far emergere errori nascosti.
cerca: StrictMode doppio render controlli sviluppo avvisi effetti due volte
livello: base
vedi: react.effetto-strict

Non cambia nulla nella build di produzione.

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

function App() {
  return <h1>Rubrica</h1>
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

## L’elemento radice in index.html {#html-radice}
sintassi: <div id="root"></div>
cosa: Il file HTML contiene un elemento vuoto: React ci disegna dentro l’app e carica `main.jsx` con uno script.
cerca: index.html root div script module vite pagina contenitore
livello: base
prova: fermo

L’identificatore `root` deve coincidere con quello cercato in `createRoot`.

```html
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
```

## Struttura delle cartelle di un progetto {#cartelle}
cosa: Una disposizione semplice: `src` per il codice, `public` per i file serviti così come sono.
cerca: struttura cartelle organizzare src components pages public file posizione
livello: base
prova: fermo

Dividi per ruolo: componenti riusabili, pagine intere, dati.

```text
rubrica/
├── index.html
├── public/favicon.svg
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── componenti/Scheda.jsx
    ├── pagine/Contatti.jsx
    └── dati/contatti.js
```

## Un file per componente {#file-componente}
sintassi: export default function Nome() {}
cosa: Ogni componente sta nel proprio file, che ha il suo stesso nome con l’iniziale maiuscola.
cerca: file componente nome maiuscola esportare default import organizzare
livello: base
vedi: react.export-nome-default

```jsx
// src/componenti/Saluto.jsx
export default function Saluto({ nome }) {
  return <p>Ciao, {nome}</p>
}
```

## Esportare con nome o di default {#export-nome-default}
sintassi: export default Nome  ·  export function Nome
cosa: Un file ha al massimo un export `default`, che si importa senza graffe, e quanti export con nome vuoi.
cerca: export import default named graffe moduli ES esportazione
livello: base

Con l’export con nome devi usare le graffe e lo stesso nome nell’import.

```jsx
// src/componenti/Bottoni.jsx
export function Salva() {
  return <button>Salva</button>
}

export default function Annulla() {
  return <button>Annulla</button>
}
// altrove: import Annulla, { Salva } from './Bottoni.jsx'
```

## Servire un’immagine dalla cartella public {#cartella-public}
cosa: I file in `public` si raggiungono con un indirizzo che parte dalla radice del sito, senza `import`.
cerca: public immagini asset statici favicon src percorso logo
livello: base

`/logo.svg` indica il file `public/logo.svg`; non scrivere `public` nel percorso.

```jsx
export default function Logo() {
  return <img src="/logo.svg" alt="Logo della rubrica" />
}
```

## Inoltrare le richieste al server con un proxy {#vite-proxy}
sintassi: server: { proxy: { '/api': 'http://localhost:3000' } }
cosa: In sviluppo il server Vite passa le richieste `/api` al tuo server, evitando i problemi di CORS.
cerca: proxy vite.config CORS backend api localhost server sviluppo
livello: medio

Il proxy esiste solo in sviluppo: in produzione serve una configurazione del server.

```js
// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:3000' } },
})
```

## Variabili d’ambiente in Vite {#variabili-ambiente}
sintassi: import.meta.env.VITE_NOME
cosa: Le variabili del file `.env` il cui nome comincia con `VITE_` sono lette dal codice con `import.meta.env`.
cerca: env dotenv configurazione chiavi VITE_ import.meta.env indirizzo api
livello: medio

Tutto ciò che è in `VITE_` finisce nel codice che il browser scarica: niente segreti.

```ts prepara
// file: vite-env.d.ts
/// <reference types="vite/client" />
```

```jsx
// .env  →  VITE_URL_API=http://localhost:3000
const base = import.meta.env.VITE_URL_API

export default function Info() {
  return <p>Server: {base}</p>
}
```

## Passare a una nuova versione di React {#aggiorna-react}
sintassi: npm install react@latest react-dom@latest
cosa: Aggiorna insieme `react` e `react-dom`: devono avere sempre la stessa versione.
cerca: aggiornare upgrade versione npm react-dom latest ls dipendenze
livello: medio
prova: fermo

Con `npm ls react` vedi quale versione è installata.

```bash
npm install react@latest react-dom@latest
npm ls react
```

## Collegare React a una pagina già disegnata {#hydrate-root}
sintassi: hydrateRoot(elemento, <App />)
cosa: Se il server ha già prodotto l’HTML, `hydrateRoot` lo adotta e aggiunge solo gli eventi, senza ridisegnarlo.
cerca: hydrate SSR server rendering idratazione hydration mismatch renderToString
livello: avanzato

Il disegno del client deve dare lo stesso HTML del server, altrimenti React segnala un errore di idratazione.

```jsx
import { hydrateRoot } from 'react-dom/client'

function App() {
  return <h1>Rubrica</h1>
}

hydrateRoot(document.getElementById('root'), <App />)
```
