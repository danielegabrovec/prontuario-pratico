---
argomento: vite
titolo: Vite
intro: Creare un progetto con Vite, usare dev, build e preview, configurare vite.config.js e le variabili VITE_.
---

## Creare un progetto con Vite {#vite-crea}
sintassi: npm create vite@latest nome-progetto
cosa: Avvia il generatore di Vite: scegli framework e variante da un menu, e crea la cartella con `index.html`, `src/` e `package.json`. Poi installi e avvii.
cerca: vite create nuovo progetto scaffold generatore create-vite iniziare menu framework
concetto: build.crea-progetto
livello: base
vedi: react.vite-crea, ts.vite-ts, npm.vite-template
prova: sintassi

Il comando non installa i pacchetti: lo fai tu con `npm install`.

```bash
npm create vite@latest rubrica
cd rubrica
npm install
npm run dev
```

## Scegliere il modello con --template {#vite-template}
sintassi: npm create vite@latest nome -- --template modello
cosa: Salta il menu e crea subito il progetto con il modello scelto: `vanilla`, `react`, `vue`, `svelte` e così via. Con il suffisso `-ts` ottieni la variante TypeScript.
cerca: template modello react-ts vanilla vue svelte typescript senza domande non interattivo
livello: base
vedi: npm.vite-crea, react.vite-crea
prova: sintassi

I due trattini servono per far arrivare `--template` al generatore e non a npm.

```bash
npm create vite@latest rubrica -- --template react-ts
```

## Avviare il server di sviluppo {#vite-dev}
sintassi: npm run dev
cosa: Lancia `vite`: serve il progetto in locale, di solito su `http://localhost:5173`, e aggiorna la pagina nel browser a ogni salvataggio, senza ricaricarla tutta.
cerca: dev server sviluppo localhost 5173 hot reload hmr avviare vite serve
concetto: web.server-sviluppo
livello: base
vedi: react.vite-avvia, npm.vite-porta-cli
prova: sintassi

Il server si ferma con Ctrl + C.

```bash
npm run dev
```

## Cambiare porta o aprire il browser dal comando {#vite-porta-cli}
sintassi: npm run dev -- --port N --open --host
cosa: Le opzioni dopo `--` vanno a Vite: `--port` cambia la porta, `--open` apre il browser, `--host` rende il server visibile agli altri dispositivi della rete.
cerca: port porta open host rete lan telefono mobile opzioni cli
livello: medio
vedi: npm.vite-porta, npm.run-argomenti
prova: sintassi

Se la porta 5173 è occupata, Vite ne prova un’altra e stampa quella scelta.

```bash
npm run dev -- --port 3000 --open
npm run dev -- --host
```

## Creare la versione per la produzione {#vite-build}
sintassi: npm run build
cosa: Lancia `vite build`: unisce, minimizza e ottimizza il codice e scrive i file pronti da pubblicare nella cartella `dist`, con i nomi che contengono un codice di controllo.
cerca: build produzione dist ottimizzare minificare bundle compilare pubblicare vite build
concetto: build.compila-release
livello: base
vedi: react.vite-build, npm.vite-outdir, npm.vite-preview
prova: sintassi

I file di `dist` vanno su qualsiasi hosting di file statici.

```bash
npm run build
```

## Provare la versione di produzione {#vite-preview}
sintassi: npm run preview
cosa: Lancia `vite preview`: serve in locale, di solito su `http://localhost:4173`, i file già costruiti in `dist`. Serve per controllare il risultato prima di pubblicare.
cerca: preview anteprima dist 4173 provare produzione locale verificare build server statico
livello: base
vedi: npm.vite-build
prova: sintassi

Non sostituisce un server di produzione: serve solo per controllare.

```bash
npm run build
npm run preview
```

## Gli script di un progetto Vite {#vite-scripts}
sintassi: "scripts": { "dev": "vite", "build": "vite build", "preview": "vite preview" }
cosa: Un progetto creato con il generatore ha questi tre script in `package.json`. Nei modelli TypeScript `build` controlla prima i tipi con `tsc -b`.
cerca: scripts package.json dev build preview vite comandi tsc lint script predefiniti
livello: base
vedi: npm.scripts, npm.vite-dev
prova: sintassi

Puoi aggiungere i tuoi script accanto a questi, per esempio `lint` o `test`.

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

## Il file vite.config.js e i plugin {#vite-config}
sintassi: export default defineConfig({ opzioni })
cosa: Il file di configurazione sta nella radice del progetto. `defineConfig` aiuta l’editor a suggerire le opzioni; `plugins` aggiunge funzioni come il supporto a React.
cerca: vite.config configurazione defineConfig plugins plugin-react opzioni file config
concetto: build.configurazione
livello: base
vedi: npm.vite-plugin, npm.vite-porta
prova: compila

Il plugin si installa con `npm install -D @vitejs/plugin-react`. Il file può chiamarsi anche `vite.config.ts`.

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

## Scrivere un plugin minimo {#vite-plugin}
sintassi: { name: 'nome', hook() {} }
cosa: Un plugin è un oggetto con un `name` e uno o più hook. In questo esempio `transformIndexHtml` sostituisce un segnaposto in `index.html`.
cerca: plugin personalizzato hook transformIndexHtml name estendere vite sostituire html
livello: avanzato
vedi: npm.vite-config
prova: compila

I plugin dell’ecosistema si usano allo stesso modo: si importano e si elencano in `plugins`.

```js
import { defineConfig } from 'vite'

const saluto = {
  name: 'saluto',
  transformIndexHtml: (html) => html.replace('%SALUTO%', 'Ciao dalla rubrica'),
}

export default defineConfig({
  plugins: [saluto],
})
```

## Importare con un alias breve {#vite-alias}
sintassi: resolve: { alias: { '@': percorso } }
cosa: Un alias come `@` permette di scrivere `import x from '@/utili/formato'` invece di lunghi percorsi relativi con `../../..`.
cerca: alias resolve import percorso assoluto at src scorciatoia percorsi relativi tsconfig paths
livello: medio
vedi: npm.vite-config
prova: compila

Se usi TypeScript, aggiungi lo stesso alias anche in `paths` di `tsconfig.json`: Vite non lo legge da lì.

```js
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
```

## Cambiare la porta del server {#vite-porta}
sintassi: server: { port, strictPort, open }
cosa: `port` sceglie la porta, `strictPort` fa fallire l’avvio se è occupata invece di cercarne un’altra, `open` apre il browser all’avvio.
cerca: server port porta strictPort open host configurazione dev server 5173 occupata
livello: base
vedi: npm.vite-porta-cli
prova: compila

Con `host: true` il server ascolta su tutte le interfacce di rete.

```js
import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    port: 3000,
    strictPort: true,
    open: true,
  },
})
```

## Inoltrare le richieste al server con server.proxy {#vite-proxy}
sintassi: server: { proxy: { '/percorso': destinazione } }
cosa: Le richieste che cominciano con `/api` vengono girate dal server di sviluppo a un altro indirizzo. Il browser vede un solo sito e non servono le regole CORS.
cerca: proxy server api cors backend inoltrare richieste target changeOrigin sviluppo 3001
livello: medio
vedi: react.vite-proxy
prova: compila

Vale solo nello sviluppo: in produzione serve un proxy vero, come quello del tuo hosting.

```js
import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
```

## Pubblicare in una sottocartella con base {#vite-base}
sintassi: base: '/percorso/'
cosa: Se il sito non sta nella radice del dominio (per esempio su GitHub Pages) imposta `base`: Vite scrive nei file costruiti gli indirizzi con quel prefisso.
cerca: base percorso pubblico sottocartella github pages deploy indirizzi assets 404 relativo
livello: medio
vedi: npm.vite-build
prova: compila

Il valore comincia e finisce con una barra. Con `base: './'` gli indirizzi diventano relativi.

```js
import { defineConfig } from 'vite'

export default defineConfig({
  base: '/rubrica/',
})
```

## Leggere le variabili con import.meta.env {#vite-env}
sintassi: import.meta.env.VITE_NOME
cosa: Nel codice del browser le variabili si leggono da `import.meta.env`, non da `process.env`. Contiene anche `MODE`, `DEV`, `PROD` e `BASE_URL`.
cerca: import.meta.env variabili ambiente VITE_ process.env mode dev prod base_url configurazione
livello: base
vedi: react.variabili-ambiente, npm.vite-env-file
prova: compila

Vite sostituisce i valori durante la build: cambiarli dopo richiede una nuova build.

```js prepara
/// <reference types="vite/client" />
```

```js
console.log(import.meta.env.VITE_API_URL)
console.log(import.meta.env.MODE)

if (import.meta.env.DEV) {
  console.log('Sviluppo')
}
```

## Definire le variabili in un file .env {#vite-env-file}
sintassi: VITE_NOME=valore
cosa: Vite legge `.env` dalla radice e rende visibili al browser solo le variabili che cominciano con `VITE_`. Le altre restano private.
cerca: .env file variabili VITE_ prefisso segreti api url envPrefix configurazione ambiente
livello: base
vedi: npm.vite-env, react.variabili-ambiente
prova: doc

Tutto ciò che è visibile al browser è pubblico: non mettere chiavi segrete nemmeno con il prefisso.

```ini
VITE_API_URL=http://localhost:3001
VITE_TITOLO=Rubrica
CHIAVE_SEGRETA=non-arriva-al-browser
```

## Usare un file .env per modalità {#vite-modalita}
sintassi: vite build --mode modalità
cosa: Con `--mode` scegli quali file `.env` leggere: `.env.staging` si aggiunge a `.env`, e `.env.staging.local` ha la precedenza. Predefiniti: `development` per `dev`, `production` per `build`.
cerca: mode modalità staging env file produzione sviluppo ambienti test .env.local build
livello: medio
vedi: npm.vite-env-file
prova: sintassi

I file con `.local` non vanno in Git: aggiungili a `.gitignore`.

```bash
npm run build -- --mode staging
```

## Scegliere la cartella dei file costruiti {#vite-outdir}
sintassi: build: { outDir, emptyOutDir, sourcemap }
cosa: `outDir` cambia la cartella di destinazione di `vite build` (predefinita `dist`). `sourcemap` aggiunge i file per il debug del codice originale.
cerca: build outDir dist cartella output sourcemap emptyOutDir minify destinazione configurazione
livello: medio
vedi: npm.vite-build
prova: compila

Vite svuota la cartella a ogni build, se sta dentro il progetto.

```js
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    outDir: 'public_html',
    emptyOutDir: true,
    sourcemap: true,
  },
})
```
