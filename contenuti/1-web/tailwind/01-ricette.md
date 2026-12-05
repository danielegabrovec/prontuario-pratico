---
argomento: ricette
titolo: Ricette pronte
intro: Schede, barre, pulsanti, moduli, tabelle e finestre già composte con le utility.
---

## Scheda di un contatto {#scheda-contatto}
sintassi: flex items-center gap-4 rounded-xl border bg-white p-4 shadow-sm
cosa: Una scheda con le iniziali in un cerchio, il nome che si tronca se è lungo, il telefono e l’email.
cerca: card contatto rubrica profilo scheda persona avatar nome telefono email
livello: base
vedi: tailwind.avatar-iniziali, tailwind.flex-crescere, css.scheda-card

`min-w-0` sul blocco del testo permette a `truncate` di funzionare dentro un contenitore flex.

```html
<article class="flex max-w-sm items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
  <span class="grid size-14 shrink-0 place-items-center rounded-full bg-sky-100 text-lg font-bold text-sky-700">AB</span>
  <div class="min-w-0">
    <h3 class="truncate font-semibold text-slate-900">Anna Bianchi</h3>
    <p class="text-sm text-slate-600">333 000 0101</p>
    <a href="mailto:anna@example.com" class="text-sm text-sky-700 underline hover:text-sky-900">
      anna@example.com
    </a>
  </div>
</article>
```

## Barra di navigazione {#barra-navigazione}
sintassi: flex items-center justify-between bg-slate-900 px-4 py-3 text-white
cosa: Una barra con il nome del sito a sinistra e i link a destra; la pagina corrente è segnata con `aria-current`.
cerca: navbar menu navigazione header intestazione link nav barra superiore sito
livello: base
vedi: tailwind.flex-riga, tailwind.mostra-nascondi, css.testata-spazio-tra

La variante `aria-[current=page]:` stila il link attivo in base all’attributo, così lo stato visivo e quello per gli screen reader non possono divergere.

```html
<header class="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
  <a href="#home" class="text-lg font-bold">Rubrica</a>
  <nav aria-label="Principale">
    <ul class="flex gap-1 text-sm">
      <li><a href="#contatti" aria-current="page" class="block rounded px-3 py-2 hover:bg-white/10 aria-[current=page]:bg-white/20">Contatti</a></li>
      <li><a href="#gruppi" class="block rounded px-3 py-2 hover:bg-white/10">Gruppi</a></li>
      <li><a href="#aiuto" class="block rounded px-3 py-2 hover:bg-white/10">Aiuto</a></li>
    </ul>
  </nav>
</header>
```

## Pulsante con varianti {#pulsante-varianti}
sintassi: rounded-lg px-4 py-2 font-medium · bg-sky-600 text-white · border border-slate-300
cosa: Tre pulsanti dallo stesso schema (pieno, bordato, pericolo) con hover, focus da tastiera e stato disabilitato.
cerca: button pulsante primario secondario pericolo outline varianti stati bottone
livello: base
vedi: tailwind.varianti-mappa, tailwind.focus-visible, tailwind.stato-disabled, css.pulsante-stati

Ripeti nella base le classi comuni (`rounded-lg px-4 py-2 font-medium`) e cambia solo i colori: se i pulsanti sono molti, fai un componente.

```html
<div class="flex flex-wrap gap-3">
  <button type="button" class="rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:opacity-50">
    Salva
  </button>
  <button type="button" class="rounded-lg border border-slate-300 px-4 py-2 font-medium text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500">
    Annulla
  </button>
  <button type="button" disabled class="rounded-lg bg-rose-600 px-4 py-2 font-medium text-white disabled:opacity-50">
    Elimina
  </button>
</div>
```

## Modulo con etichette e campi {#modulo-contatto}
sintassi: grid gap-4 · block text-sm font-medium · rounded border px-3 py-2
cosa: Un modulo a una colonna con etichette collegate ai campi, focus ben visibile e un pulsante di invio.
cerca: form modulo input label campo textarea invio contatti iscrizione accessibile
livello: base
vedi: tailwind.focus-campo, tailwind.campo-errore, css.sel-input-tipo

Ogni `label` ha `for` uguale all’`id` del campo: è ciò che permette di cliccare sull’etichetta e agli screen reader di leggerla.

```html
<form class="grid max-w-sm gap-4">
  <div>
    <label for="nome" class="block text-sm font-medium">Nome</label>
    <input id="nome" name="nome" class="mt-1 w-full rounded border border-slate-300 px-3 py-2 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-hidden">
  </div>
  <div>
    <label for="messaggio" class="block text-sm font-medium">Messaggio</label>
    <textarea id="messaggio" rows="3" class="mt-1 w-full rounded border border-slate-300 px-3 py-2 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:outline-hidden"></textarea>
  </div>
  <button type="submit" class="rounded-lg bg-sky-600 px-4 py-2 font-medium text-white hover:bg-sky-700">Invia</button>
</form>
```

## Griglia di card responsive {#griglia-card}
sintassi: grid gap-4 sm:grid-cols-2 lg:grid-cols-4
cosa: Le card stanno in una colonna sul telefono, in due sui tablet e in quattro sugli schermi larghi.
cerca: card griglia responsive colonne breakpoint elenco schede layout adattivo
livello: base
concetto: web.griglia-adattiva
vedi: tailwind.grid-adattiva, tailwind.colonne-breakpoint, css.griglia-schede

Se non vuoi decidere i punti di rottura, la classe `grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]` adatta il numero di colonne da sola.

```html
<ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
  <li class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <h3 class="font-semibold">Famiglia</h3>
    <p class="text-sm text-slate-600">12 contatti</p>
  </li>
  <li class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <h3 class="font-semibold">Amici</h3>
    <p class="text-sm text-slate-600">34 contatti</p>
  </li>
  <li class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
    <h3 class="font-semibold">Lavoro</h3>
    <p class="text-sm text-slate-600">8 contatti</p>
  </li>
</ul>
```

## Badge ed etichette di stato {#badge}
sintassi: inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium
cosa: Piccole etichette arrotondate con sfondo chiaro e testo scuro dello stesso colore, per stati e gruppi.
cerca: badge etichetta tag stato pillola chip pill gruppo contrasto
livello: base
vedi: tailwind.colori, css.badge

Sfondo `-100` e testo `-800` dello stesso colore danno un buon contrasto. Non affidare il significato al solo colore: scrivi anche il testo.

```html
<div class="flex gap-2">
  <span class="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">Attivo</span>
  <span class="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">In attesa</span>
  <span class="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-medium text-rose-800">Bloccato</span>
</div>
```

## Tabella a righe alternate {#tabella-zebra}
sintassi: odd:bg-white even:bg-slate-100 · hover:bg-sky-50
cosa: Le righe del corpo della tabella alternano due sfondi con `odd:` ed `even:` e si evidenziano al passaggio del mouse.
cerca: tabella zebra righe alternate table tr th td dati elenco striped
livello: base
vedi: tailwind.primo-ultimo, tailwind.overflow, css.tabella-zebra

Per le tabelle larghe avvolgi la `table` in un `div` con `overflow-x-auto`. La `caption` con `sr-only` descrive la tabella agli screen reader.

```html
<table class="w-full text-left text-sm">
  <caption class="sr-only">Contatti della rubrica</caption>
  <thead class="bg-slate-800 text-white">
    <tr><th scope="col" class="p-2">Nome</th><th scope="col" class="p-2">Telefono</th></tr>
  </thead>
  <tbody>
    <tr class="odd:bg-white even:bg-slate-100 hover:bg-sky-50"><td class="p-2">Anna Bianchi</td><td class="p-2">333 000 0101</td></tr>
    <tr class="odd:bg-white even:bg-slate-100 hover:bg-sky-50"><td class="p-2">Marco Conti</td><td class="p-2">333 000 0102</td></tr>
    <tr class="odd:bg-white even:bg-slate-100 hover:bg-sky-50"><td class="p-2">Giulia Amato</td><td class="p-2">333 000 0103</td></tr>
  </tbody>
</table>
```

## Finestra modale centrata {#modale}
sintassi: fixed inset-0 z-50 grid place-items-center bg-slate-900/50
cosa: Un velo scuro copre la pagina e una scheda bianca sta al centro, con titolo, testo e due pulsanti.
cerca: modal dialog popup finestra overlay conferma centrata sfondo scuro lightbox
livello: medio
vedi: tailwind.z-index, tailwind.centra-grid, tailwind.posizione

Questo è solo l’aspetto. Per fermare il focus dentro la finestra e chiuderla con Esc usa l’elemento `<dialog>` con `showModal()`, che offre anche la variante `backdrop:`.

```html
<div class="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4">
  <div role="dialog" aria-modal="true" aria-labelledby="titolo-modale" class="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
    <h2 id="titolo-modale" class="text-lg font-bold">Eliminare il contatto?</h2>
    <p class="mt-2 text-slate-600">Luca Ferri sarà tolto dalla rubrica.</p>
    <div class="mt-6 flex justify-end gap-2">
      <button type="button" class="rounded-lg px-4 py-2 hover:bg-slate-100">Annulla</button>
      <button type="button" class="rounded-lg bg-rose-600 px-4 py-2 text-white hover:bg-rose-700">Elimina</button>
    </div>
  </div>
</div>
```

## Avatar sovrapposti {#avatar-iniziali}
sintassi: flex -space-x-2 · size-10 rounded-full ring-2 ring-white
cosa: Una fila di cerchi con le iniziali che si sovrappongono un poco, per mostrare i membri di un gruppo.
cerca: avatar gruppo iniziali sovrapposti membri cerchio pila profilo stack
livello: base
vedi: tailwind.scheda-contatto, css.avatar-iniziali

Un `ring-2 ring-white` attorno a ogni avatar separa visivamente i cerchi dove si sovrappongono.

```html
<div class="flex -space-x-2" role="group" aria-label="Membri del gruppo Amici">
  <span class="grid size-10 place-items-center rounded-full bg-sky-200 text-sm font-bold text-sky-900 ring-2 ring-white">SB</span>
  <span class="grid size-10 place-items-center rounded-full bg-emerald-200 text-sm font-bold text-emerald-900 ring-2 ring-white">PG</span>
  <span class="grid size-10 place-items-center rounded-full bg-amber-200 text-sm font-bold text-amber-900 ring-2 ring-white">EC</span>
  <span class="grid size-10 place-items-center rounded-full bg-slate-200 text-sm font-bold text-slate-700 ring-2 ring-white">+4</span>
</div>
```

## Avviso con messaggio {#avviso}
sintassi: rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900
cosa: Un riquadro colorato per un messaggio importante; `role="alert"` lo fa leggere subito dagli screen reader.
cerca: alert messaggio avviso errore warning notifica banner callout attenzione
livello: base
vedi: tailwind.colori, tailwind.badge

Per gli avvisi non urgenti usa `role="status"`: `alert` interrompe la lettura in corso.

```html
<div role="alert" class="flex gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
  <span aria-hidden="true" class="font-bold">!</span>
  <p>
    <strong class="font-semibold">Attenzione.</strong>
    Il numero di Paolo Galli è già in rubrica.
  </p>
</div>
```

## Interruttore acceso e spento {#interruttore}
sintassi: peer sr-only · peer-checked:bg-sky-600 · peer-checked:after:translate-x-5
cosa: Una casella di spunta vera, nascosta alla vista, comanda un interruttore disegnato con `peer` e lo pseudo-elemento `after`.
cerca: switch toggle on off casella checkbox peer after interruttore impostazione
livello: medio
vedi: tailwind.peer, tailwind.solo-lettori

Il campo resta una vera checkbox: funziona con la tastiera, con gli screen reader e nei moduli.

```html
<label class="inline-flex cursor-pointer items-center gap-3">
  <input type="checkbox" class="peer sr-only">
  <span class="relative h-6 w-11 rounded-full bg-slate-300 transition-colors
               after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:transition-transform
               peer-checked:bg-sky-600 peer-checked:after:translate-x-5
               peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sky-600"></span>
  <span>Notifiche attive</span>
</label>
```

## Piè di pagina sempre in fondo {#footer-in-fondo}
sintassi: flex min-h-screen flex-col · flex-1 · mt-auto
cosa: Con una pagina in colonna e il contenuto a `flex-1`, il piè di pagina resta in fondo anche se il contenuto è poco.
cerca: footer piè pagina fondo sticky footer altezza schermo layout pagina colonna
livello: base
vedi: tailwind.flex-colonna, tailwind.flex-crescere, css.footer-in-fondo

`min-h-screen` fa crescere la pagina se il contenuto è lungo, e `flex-1` prende lo spazio avanzato.

```html
<div class="flex min-h-screen flex-col">
  <header class="bg-slate-900 p-4 text-white">Rubrica</header>
  <main class="flex-1 p-4">
    <p>Pochi contatti: il contenuto è breve.</p>
  </main>
  <footer class="bg-slate-100 p-4 text-center text-sm text-slate-600">
    Rubrica di famiglia
  </footer>
</div>
```
