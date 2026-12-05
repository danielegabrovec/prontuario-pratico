---
argomento: trappole
titolo: Trappole e migrazione
intro: Gli errori più comuni con Tailwind e il passaggio dalla versione 3 alla 4.
---

## Classi costruite con il codice non generate {#classi-dinamiche}
sintassi: 'bg-' + colore (sbagliato) · { rose: 'bg-rose-600' } (giusto)
cosa: Tailwind legge il sorgente come testo: una classe composta con una variabile non compare per esteso, quindi non viene generata.
cerca: dinamiche stringhe template interpolazione classe mancante non-generata non funziona sorgente scansione safelist
livello: base
vedi: tailwind.varianti-mappa, tailwind.sorgente-extra, tailwind.sorgenti-auto

A runtime le due stringhe sono uguali, ma solo la seconda contiene `bg-rose-600` scritta per intero nel sorgente. Scrivi sempre i nomi completi, in una mappa o in un `if`.

```js
const colore = 'rose'
const sbagliata = `bg-${colore}-600`
const giusta = { rose: 'bg-rose-600', sky: 'bg-sky-600' }[colore]

console.log(sbagliata === giusta)
```

```uscita
true
```

## Due classi per la stessa proprietà {#conflitti}
sintassi: p-8 p-2 (conflitto) · una sola classe per proprietà
cosa: Se metti due classi che impostano la stessa proprietà, vince quella scritta dopo nel CSS di Tailwind, non nell’attributo `class`.
cerca: conflitto override sovrascrivere ordine classi tailwind-merge twMerge clsx duplicato ultima vince
livello: medio
vedi: tailwind.important, tailwind.varianti-mappa

L’ordine in cui scrivi le classi non conta. Per un componente che riceve classi dall’esterno e deve lasciarle vincere, la libreria `tailwind-merge` elimina i conflitti.

```html
<!-- sbagliato: due padding insieme -->
<p class="bg-sky-100 p-8 p-2">Quale padding vince?</p>
<!-- giusto: una sola classe -->
<p class="bg-sky-100 p-2">Un solo padding</p>
```

## Forzare una utility con il punto esclamativo {#important}
sintassi: text-rose-600!
cosa: Un `!` in fondo alla classe aggiunge `!important` a quella regola: è l’ultima risorsa quando una regola esterna la batte.
cerca: important specificità forzare sovrascrivere esclamativo priorità cascata ! css esterno
livello: medio
vedi: tailwind.css-fuori-layer, css.cascata-important

La forma della versione 3, con il `!` all’inizio (`!text-rose-600`), funziona ancora ma è deprecata. Prima di usare `!` chiediti perché la classe non vince: di solito c’è un modo più pulito.

```html
<p class="bg-slate-100 p-3 text-slate-500 text-rose-600!">
  Il colore rosa vince sul grigio grazie al punto esclamativo.
</p>
```

## Il tuo CSS batte le utility {#css-fuori-layer}
sintassi: @layer base { … } · @layer components { … }
cosa: Il CSS fuori da ogni `@layer` batte le utility (che stanno in `@layer utilities`), anche con specificità minore. Messo in `@layer base` o `components`, invece, le utility vincono.
cerca: layer cascata specificità fuori livello override sovrascrive utility base components
livello: avanzato
vedi: tailwind.apply, css.layer-ordine, css.layer-specificita

Metti le tue regole di base in `@layer base` e i componenti in `@layer components`: così le classi utility, che vengono dopo, possono sempre correggerli.

```css prepara
@import "tailwindcss";
@layer base {
  h2 {
    font-size: 1.5rem;
    color: #334155;
  }
}
```

```html
<h2 class="text-sky-700">Titolo che prende il colore dalla classe</h2>
<h2>Titolo con lo stile di base</h2>
```

## Passare da Tailwind 3 a Tailwind 4 {#migra-v3}
sintassi: @tailwind base → @import "tailwindcss" · shadow-sm → shadow-xs · bg-gradient-to-r → bg-linear-to-r
cosa: La versione 4 sostituisce le tre direttive `@tailwind` con un import, rinomina alcune utility e cambia alcuni predefiniti (colore del bordo, anello, container).
cerca: migrazione aggiornare v3 v4 rinominate differenze cambiamenti upgrade guida passaggio
livello: medio
vedi: tailwind.upgrade-cli, tailwind.classi-rimosse, tailwind.import-css

Cambi di nome: `shadow-sm` → `shadow-xs`, `shadow` → `shadow-sm`, `rounded-sm` → `rounded-xs`, `rounded` → `rounded-sm`, `outline-none` → `outline-hidden`, `ring` → `ring-3`, `flex-shrink-0` → `shrink-0`.

```html
<button
  type="button"
  class="shrink-0 rounded-sm bg-linear-to-r from-sky-500 to-indigo-600 px-4 py-2
         text-white shadow-xs outline-hidden ring-3 ring-sky-300"
>
  Salva
</button>
```

## Aggiornare un progetto con lo strumento ufficiale {#upgrade-cli}
sintassi: npx @tailwindcss/upgrade
cosa: Il comando legge il progetto e riscrive CSS, configurazione e classi per la versione 4, poi mostra le differenze.
cerca: upgrade migrazione automatica comando npx codemod v3 v4 aggiornamento progetto
livello: medio
vedi: tailwind.migra-v3, tailwind.config-js
prova: fermo

Lancialo su un ramo Git pulito, così vedi con `git diff` cosa ha cambiato. Richiede una versione recente di Node.

```bash
git switch -c aggiorna-tailwind
npx @tailwindcss/upgrade
git diff --stat
```

## Classi della versione 3 che non esistono più {#classi-rimosse}
sintassi: bg-opacity-50 → bg-black/50 · flex-grow → grow · overflow-ellipsis → text-ellipsis
cosa: Alcune classi deprecate nella 3 sono state tolte: usa il modificatore di opacità `/50` e i nomi brevi.
cerca: rimosse deprecate bg-opacity text-opacity flex-grow decoration-slice classe non esiste v3
livello: medio
vedi: tailwind.migra-v3, tailwind.opacita-colore

Le coppie principali sono `bg-opacity-*` e `text-opacity-*` → `bg-black/50`, `flex-shrink-*` → `shrink-*`, `flex-grow-*` → `grow-*`, `decoration-slice` → `box-decoration-slice`.

```html
<div class="bg-black/50 p-4 text-white">
  <p class="grow text-ellipsis">Opacità sul colore, non su una classe a parte</p>
</div>
```
