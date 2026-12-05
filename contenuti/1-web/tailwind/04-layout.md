---
argomento: layout
titolo: Layout: flex, grid e posizioni
intro: Disporre gli elementi in riga, in colonna e in griglia, centrarli, posizionarli e gestire l’overflow.
---

## Elementi in riga con flex {#flex-riga}
sintassi: flex items-center justify-between gap-4
cosa: `flex` dispone i figli in riga; `items-*` li allinea in verticale, `justify-*` in orizzontale, `gap-*` mette lo spazio tra loro.
cerca: flexbox riga allineare space-between barra header toolbar justify-content align-items
livello: base
vedi: tailwind.flex-colonna, css.flex-contenitore, css.flex-space-between

Per distribuire gli spazi: `justify-start`, `justify-center`, `justify-end`, `justify-between`, `justify-around`, `justify-evenly`.

```html
<div class="flex items-center justify-between gap-4 bg-slate-100 p-3">
  <span class="font-bold">Rubrica</span>
  <span class="text-sm text-slate-600">8 contatti</span>
  <button type="button" class="rounded bg-sky-600 px-3 py-1 text-white">Nuovo</button>
</div>
```

## Elementi in colonna e a capo {#flex-colonna}
sintassi: flex flex-col gap-2 · flex flex-wrap gap-2
cosa: `flex-col` mette i figli uno sotto l’altro; `flex-wrap` li manda a capo quando non c’è più spazio nella riga.
cerca: direzione colonna verticale wrap a capo flex-direction pila tag etichette
livello: base
vedi: tailwind.flex-riga, css.flex-direction, css.flex-wrap

Senza `flex-wrap` i figli si restringono tutti fino al minimo e poi escono dal contenitore.

```html
<div class="flex flex-col gap-2 bg-slate-100 p-3">
  <p class="bg-white p-2">Anna Bianchi</p>
  <p class="bg-white p-2">Marco Conti</p>
</div>
<div class="mt-3 flex w-48 flex-wrap gap-2">
  <span class="rounded bg-sky-100 px-2">Famiglia</span>
  <span class="rounded bg-sky-100 px-2">Amici</span>
  <span class="rounded bg-sky-100 px-2">Lavoro</span>
</div>
```

## Far crescere o restringere un figlio {#flex-crescere}
sintassi: flex-1 · grow · shrink-0 · basis-1/3 · ml-auto
cosa: `flex-1` fa prendere al figlio tutto lo spazio che resta; `shrink-0` gli impedisce di restringersi; `ml-auto` lo spinge a destra.
cerca: grow shrink basis flex-1 spazio rimanente spingere destra fisso elastico
livello: medio
vedi: tailwind.flex-riga, css.flex-grow, css.flex-margin-auto

Un testo lungo in un figlio `flex-1` può allargare il contenitore: aggiungi `min-w-0` per permettere al figlio di restringersi sotto la sua larghezza naturale.

```html
<div class="flex items-center gap-3 bg-slate-100 p-3">
  <span class="size-10 shrink-0 rounded-full bg-sky-600"></span>
  <p class="min-w-0 flex-1 truncate">Paolo Galli, responsabile del gruppo Lavoro</p>
  <button type="button" class="ml-auto shrink-0 rounded bg-white px-2">Apri</button>
</div>
```

## Spazio tra gli elementi con gap {#gap-flex}
sintassi: gap-4 · gap-x-6 · gap-y-2
cosa: `gap-*` crea lo spazio tra figli di un contenitore flex o grid, senza margini sul primo o sull’ultimo elemento.
cerca: gap spazio distanza righe colonne row-gap column-gap spaziatura griglia
livello: base
vedi: tailwind.spazio-figli, css.flex-gap, css.grid-gap

`gap-x-*` agisce tra le colonne e `gap-y-*` tra le righe; `gap-*` fa tutte e due.

```html
<div class="grid grid-cols-2 gap-x-8 gap-y-2 bg-slate-100 p-3">
  <p class="bg-white p-2">Anna</p>
  <p class="bg-white p-2">Marco</p>
  <p class="bg-white p-2">Giulia</p>
  <p class="bg-white p-2">Luca</p>
</div>
```

## Centrare con grid {#centra-grid}
sintassi: grid place-items-center
cosa: Centra uno o più figli in orizzontale e in verticale dentro il contenitore, che ha bisogno di un’altezza.
cerca: centrare centro verticale orizzontale middle place-items allineare al centro
livello: base
concetto: web.centra-elemento
vedi: tailwind.centra-blocco, css.centra-grid

Con `flex items-center justify-center` ottieni lo stesso risultato; `grid place-items-center` è più corto.

```html
<div class="grid min-h-40 place-items-center bg-slate-100">
  <p class="rounded bg-white px-4 py-2 shadow-sm">Al centro</p>
</div>
```

## Centrare un blocco con mx-auto {#centra-blocco}
sintassi: mx-auto max-w-2xl
cosa: Un blocco con una larghezza massima si centra in orizzontale con i margini laterali automatici.
cerca: centrare colonna pagina larghezza massima margin auto wrapper contenuto leggibile
livello: base
concetto: web.centra-elemento
vedi: tailwind.container, tailwind.larghezza, css.centra-blocco

Senza `max-w-*` il blocco occupa già tutta la riga e non c’è niente da centrare. Aggiungi `px-4` per un po’ di aria sui telefoni.

```html
<main class="mx-auto max-w-2xl bg-slate-100 px-4 py-6">
  <h1 class="text-2xl font-bold">Contatti</h1>
  <p class="mt-2">La colonna resta larga al massimo 42rem e sta al centro.</p>
</main>
```

## Colonne di uguale larghezza {#grid-colonne}
sintassi: grid grid-cols-3 gap-4
cosa: `grid-cols-N` divide la riga in N colonne uguali; i figli le riempiono in ordine.
cerca: griglia colonne grid-template-columns tre colonne layout righe divisione
livello: base
concetto: web.colonne-uguali
vedi: tailwind.griglia-card, css.grid-repeat

Per le colonne in numero diverso a seconda dello schermo: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`.

```html
<div class="grid grid-cols-3 gap-4">
  <p class="bg-sky-100 p-3">Famiglia</p>
  <p class="bg-sky-100 p-3">Amici</p>
  <p class="bg-sky-100 p-3">Lavoro</p>
</div>
```

## Estendere una cella su più colonne {#grid-span}
sintassi: col-span-2 · row-span-2 · col-span-full · col-start-2
cosa: `col-span-*` e `row-span-*` fanno occupare a un elemento più colonne o più righe; `col-start-*` lo posiziona.
cerca: span colonne righe cella unire griglia grid-column grid-row sovrapposizione area
livello: medio
vedi: tailwind.grid-colonne, css.grid-column-span

Una griglia da 12 colonne (`grid-cols-12`) con `col-span-*` è lo schema classico dei layout a colonne.

```html
<div class="grid grid-cols-4 gap-2">
  <p class="col-span-2 bg-sky-200 p-3">col-span-2</p>
  <p class="bg-sky-100 p-3">1</p>
  <p class="row-span-2 bg-sky-300 p-3">row-span-2</p>
  <p class="col-span-3 bg-sky-100 p-3">col-span-3</p>
</div>
```

## Griglia che si adatta alla larghezza {#grid-adattiva}
sintassi: grid-cols-[repeat(auto-fill,minmax(8rem,1fr))]
cosa: Mette in riga tutte le schede che ci stanno, ognuna larga almeno 8rem, e va a capo da sola senza breakpoint.
cerca: auto-fill auto-fit minmax responsive colonne automatiche valore arbitrario card
livello: medio
concetto: web.griglia-adattiva
vedi: tailwind.griglia-card, tailwind.valori-arbitrari, css.grid-auto-fill

Le parentesi quadre sono un valore arbitrario: dentro non servono gli spazi, e un trattino basso `_` diventa uno spazio.

```html
<div class="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-3">
  <p class="bg-sky-100 p-4">Anna</p>
  <p class="bg-sky-100 p-4">Marco</p>
  <p class="bg-sky-100 p-4">Sara</p>
  <p class="bg-sky-100 p-4">Luca</p>
  <p class="bg-sky-100 p-4">Elena</p>
</div>
```

## Contenitore di larghezza massima {#container}
sintassi: container mx-auto px-4
cosa: `container` si ferma alla larghezza del breakpoint corrente; centrarlo e dargli il margine laterale spetta a te.
cerca: contenitore wrapper larghezza pagina breakpoint max-width centrato sito
livello: base
vedi: tailwind.centra-blocco, tailwind.estendi-container

Nella versione 4 `container` non si centra più da solo e non ha padding: scrivi `mx-auto px-4`, oppure ridefiniscilo con `@utility container`.

```html
<div class="container mx-auto px-4">
  <h1 class="py-4 text-2xl font-bold">Rubrica</h1>
  <p class="bg-slate-100 p-3">Il contenuto segue i breakpoint.</p>
</div>
```

## Posizionare un elemento sopra un altro {#posizione}
sintassi: relative · absolute · top-2 · right-2 · inset-0 · inset-x-0
cosa: `absolute` posiziona l’elemento rispetto al genitore `relative`; `top-*`, `right-*` e `inset-*` ne fissano i bordi.
cerca: position absolute relative inset sovrapporre badge angolo overlay top left
livello: base
vedi: tailwind.z-index, css.pos-absolute, css.pos-copri-genitore

Se dimentichi `relative` sul genitore, l’elemento `absolute` si posiziona rispetto al primo antenato posizionato o, in mancanza, alla pagina intera.

```html
<div class="relative h-28 w-56 bg-slate-200">
  <span class="absolute top-2 right-2 rounded-full bg-rose-600 px-2 text-xs text-white">3</span>
  <p class="absolute inset-x-0 bottom-0 bg-slate-900/70 p-1 text-center text-sm text-white">
    Marco Conti
  </p>
</div>
```

## Barra che resta in alto durante lo scorrimento {#sticky}
sintassi: sticky top-0 z-10
cosa: `sticky` lascia l’elemento nel flusso finché lo scorrimento non lo porta al bordo indicato da `top-0`, poi lo blocca lì.
cerca: sticky fissa header intestazione scorrimento fixed barra in alto resta
livello: medio
vedi: tailwind.z-index, css.pos-sticky

`sticky` non funziona se un antenato ha `overflow-hidden`. Usa `fixed inset-x-0 top-0` solo se la barra deve restare sempre sulla finestra.

```html
<div class="h-32 overflow-y-auto bg-slate-100">
  <p class="sticky top-0 z-10 bg-sky-700 p-2 text-white">Intestazione fissa</p>
  <p class="h-20 p-2">Anna Bianchi</p>
  <p class="h-20 p-2">Marco Conti</p>
  <p class="h-20 p-2">Giulia Amato</p>
</div>
```

## Ordine di sovrapposizione {#z-index}
sintassi: z-10 · z-50 · -z-10 · isolate
cosa: `z-*` decide quale elemento sta sopra gli altri; funziona solo su elementi posizionati (o figli di flex e grid).
cerca: z-index strati sopra sotto livello sovrapposizione stacking modale menu
livello: medio
concetto: web.sovrapposizione
vedi: css.pos-z-index, css.pos-stacking

`isolate` crea un contesto di sovrapposizione nuovo: i `z-*` interni non si mescolano più con quelli del resto della pagina.

```html
<div class="relative h-24">
  <div class="absolute top-0 left-0 z-10 size-20 bg-sky-600/80"></div>
  <div class="absolute top-4 left-4 z-20 size-20 bg-rose-500/80"></div>
  <div class="absolute top-8 left-8 z-0 size-20 bg-amber-400/80"></div>
</div>
```

## Gestire il contenuto che esce dal riquadro {#overflow}
sintassi: overflow-hidden · overflow-auto · overflow-x-auto · overflow-y-scroll
cosa: `overflow-hidden` taglia ciò che esce; `overflow-auto` aggiunge le barre di scorrimento solo quando servono.
cerca: overflow scroll scorrimento tagliare clip barra orizzontale verticale contenuto
livello: base
vedi: tailwind.sticky, css.box-overflow

Per le tabelle larghe su telefono avvolgile in un `div` con `overflow-x-auto`.

```html
<div class="h-16 w-56 overflow-y-auto bg-slate-100 p-2">
  Anna, Marco, Giulia, Luca, Sara, Paolo, Elena e Davide: la lista è più alta del riquadro.
</div>
<div class="mt-3 w-56 overflow-x-auto bg-slate-100 p-2 whitespace-nowrap">
  Una riga molto lunga che scorre in orizzontale senza andare a capo.
</div>
```
