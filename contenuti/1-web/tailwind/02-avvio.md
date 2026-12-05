---
argomento: avvio
titolo: Installare e collegare Tailwind
intro: Tailwind 4 con Vite o con la CLI: un pacchetto, una riga di CSS, nessun file di configurazione.
---

## Installare Tailwind in un progetto Vite {#installa-vite}
sintassi: npm install tailwindcss @tailwindcss/vite
cosa: Aggiunge il framework e il plugin ufficiale per Vite, che compila le utility durante lo sviluppo e la build.
cerca: npm installazione setup vite plugin pacchetto dipendenza react vue
livello: base
vedi: tailwind.plugin-vite, tailwind.import-css
prova: fermo

Il plugin `@tailwindcss/vite` sostituisce PostCSS e `autoprefixer`: con la versione 4 non servono più.

```bash
npm create vite@latest rubrica -- --template react
cd rubrica
npm install tailwindcss @tailwindcss/vite
```

## Registrare il plugin in vite.config {#plugin-vite}
sintassi: plugins: [tailwindcss()]
cosa: Collega Tailwind a Vite importando il plugin e aggiungendolo all’elenco `plugins`.
cerca: vite.config configurazione plugin tailwindcss defineConfig bundler
livello: base
vedi: tailwind.installa-vite
prova: fermo

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

## Importare Tailwind nel CSS {#import-css}
sintassi: @import "tailwindcss";
cosa: Una sola riga nel file CSS principale carica reset, tema e utility: è l’unica configurazione obbligatoria.
cerca: import css ingresso stile principale index.css app.css tailwind base
livello: base
vedi: tailwind.prima-utility, tailwind.cli-compila

Importa questo file una volta sola, dal punto d’ingresso dell’app (`import './index.css'`). Le vecchie direttive `@tailwind base` non servono più.

```html prepara
<h1 class="text-2xl font-bold text-sky-700">Rubrica</h1>
```

```css
@import "tailwindcss";
```

## Scrivere la prima utility {#prima-utility}
sintassi: class="utility utility utility"
cosa: Ogni classe applica una sola regola CSS; le combini nell’attributo `class` invece di scrivere un foglio di stile.
cerca: class primo esempio utility test funziona classe prova titolo
livello: base
vedi: tailwind.import-css, tailwind.padding-margini

Se la pagina non cambia, controlla che il CSS con `@import "tailwindcss"` sia davvero caricato.

```html
<h1 class="text-3xl font-bold text-sky-700">Rubrica</h1>
<p class="mt-2 text-slate-600">Anna Bianchi, Marco Conti, Giulia Amato.</p>
```

## Compilare con la CLI {#cli-compila}
sintassi: npx @tailwindcss/cli -i ingresso.css -o uscita.css --watch
cosa: Per progetti senza Vite: legge il CSS d’ingresso e scrive il foglio compilato con le sole classi usate.
cerca: cli comando npx build watch minify compilare progetto statico output
livello: base
vedi: tailwind.installa-vite, tailwind.cdn-prova
prova: fermo

Aggiungi `--minify` per la versione di produzione. Poi collega `uscita.css` alla pagina con un normale `<link rel="stylesheet">`.

```bash
npm install tailwindcss @tailwindcss/cli
echo '@import "tailwindcss";' > ingresso.css
npx @tailwindcss/cli -i ingresso.css -o uscita.css --watch
```

## Provare Tailwind senza installare niente {#cdn-prova}
sintassi: <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
cosa: Uno script nell’`<head>` compila le classi direttamente nel browser: comodo per un esperimento, da non usare in produzione.
cerca: cdn script browser prototipo playground prova rapida jsdelivr
livello: base
vedi: tailwind.cli-compila
prova: fermo

Lo script compila a ogni caricamento e richiede la rete. Per un sito vero usa la CLI o Vite.

```html
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
</head>
<body class="p-6">
  <h1 class="text-2xl font-bold">Prova</h1>
</body>
</html>
```

## Come Tailwind trova le classi {#sorgenti-auto}
sintassi: @import "tailwindcss" source("../src");
cosa: Tailwind cerca da solo le classi nei file del progetto, ignorando `.gitignore` e i file binari; `source()` cambia la cartella di partenza.
cerca: rilevamento automatico scansione file sorgenti gitignore base cartella detection
livello: medio
vedi: tailwind.sorgente-extra, tailwind.classi-dinamiche
prova: fermo

Tailwind legge i file come testo semplice: trova le classi scritte per esteso, non quelle costruite con codice.

```css
/* cerca le classi solo dentro ../src */
@import "tailwindcss" source("../src");
```

## Tenere un vecchio tailwind.config.js {#config-js}
sintassi: @config "./tailwind.config.js";
cosa: La versione 4 non legge più `tailwind.config.js` da sola; se ne hai uno lo carichi dal CSS con `@config`.
cerca: configurazione javascript legacy v3 migrazione plugin file config theme
livello: medio
vedi: tailwind.migra-v3, tailwind.tema-variabili
prova: fermo

Per i progetti nuovi scrivi il tema nel CSS con `@theme`: `@config` serve solo durante la migrazione.

```css
@import "tailwindcss";
@config "./tailwind.config.js";
```
