---
argomento: responsive
titolo: Design responsive
intro: Breakpoint mobile first, intervalli, valori propri e container query.
---

## Adattare lo stile alla larghezza con sm, md, lg {#mobile-first}
sintassi: classe md:classe lg:classe
cosa: Una classe senza prefisso vale sempre; con `sm:`, `md:`, `lg:`, `xl:` o `2xl:` vale da quella larghezza in su.
cerca: breakpoint responsive mobile first media query schermo larghezza prefisso adattivo
livello: base
concetto: web.media-query
vedi: tailwind.max-breakpoint, css.resp-mobile-first, css.resp-min-width

Le soglie della versione 4 sono 40rem (`sm`), 48rem (`md`), 64rem (`lg`), 80rem (`xl`) e 96rem (`2xl`). Scrivi prima lo stile per i telefoni, poi correggilo per gli schermi più larghi.

```html
<p class="bg-rose-100 p-3 text-sm md:bg-sky-100 md:text-lg lg:bg-emerald-100 lg:text-2xl">
  Piccolo e rosa sul telefono, medio e azzurro da 48rem, grande e verde da 64rem.
</p>
```

## Colonne che aumentano con lo schermo {#colonne-breakpoint}
sintassi: grid-cols-1 sm:grid-cols-2 lg:grid-cols-4
cosa: Parte da una colonna sui telefoni e ne aggiunge via via che lo spazio cresce, cambiando solo il numero di colonne.
cerca: griglia responsive colonne breakpoint card elenco schermi larghi layout adattivo
livello: base
concetto: web.media-query
vedi: tailwind.grid-colonne, tailwind.griglia-card

```html
<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
  <p class="bg-sky-100 p-4">Anna Bianchi</p>
  <p class="bg-sky-100 p-4">Marco Conti</p>
  <p class="bg-sky-100 p-4">Giulia Amato</p>
  <p class="bg-sky-100 p-4">Luca Ferri</p>
</div>
```

## Mostrare o nascondere secondo lo schermo {#mostra-nascondi}
sintassi: hidden md:block · md:hidden
cosa: `hidden md:block` nasconde l’elemento sui telefoni e lo mostra da `md` in su; `md:hidden` fa il contrario.
cerca: nascondere mostrare menu hamburger desktop mobile visibilità responsive display
livello: base
vedi: tailwind.nascondi, tailwind.barra-navigazione

Se nascondi una voce di menu sui telefoni, offri un’alternativa: non lasciare le stesse funzioni raggiungibili solo da schermo largo.

```html
<nav class="bg-slate-100 p-3">
  <button type="button" class="rounded bg-sky-600 px-3 py-1 text-white md:hidden">Menu</button>
  <ul class="hidden gap-4 md:flex">
    <li>Contatti</li>
    <li>Gruppi</li>
    <li>Impostazioni</li>
  </ul>
</nav>
```

## Stile solo sotto una soglia {#max-breakpoint}
sintassi: max-md:classe · max-sm:classe
cosa: Con `max-*` la classe vale solo sotto il breakpoint: l’opposto di `md:`, che vale da quel punto in su.
cerca: max-width schermi stretti sotto soglia telefono eccezione media query inversa
livello: medio
concetto: web.media-query
vedi: tailwind.intervallo-breakpoint, css.resp-max-width

Preferisci lo stile mobile first: `max-*` serve per le eccezioni che valgono solo sugli schermi piccoli.

```html
<p class="bg-slate-100 p-3 max-md:bg-amber-100 max-md:text-center">
  Centrato e giallo sotto 48rem, normale da 48rem in su.
</p>
```

## Stile solo tra due soglie {#intervallo-breakpoint}
sintassi: md:max-lg:classe
cosa: Combinando `md:` e `max-lg:` la classe vale solo nell’intervallo: da 48rem fino a 64rem escluso.
cerca: intervallo range tra due breakpoint tablet combinare min max fascia
livello: medio
vedi: tailwind.max-breakpoint, css.resp-intervallo

```html
<p class="bg-slate-100 p-3 md:max-lg:bg-sky-200 md:max-lg:font-bold">
  Evidenziato solo sui tablet, cioè da md a lg.
</p>
```

## Soglia personalizzata nella classe {#soglia-arbitraria}
sintassi: min-[600px]:classe · max-[900px]:classe
cosa: Se nessun breakpoint va bene, scrivi la soglia tra parentesi quadre direttamente nella classe.
cerca: breakpoint arbitrario valore pixel min-width soglia custom min-[ parentesi
livello: medio
vedi: tailwind.valori-arbitrari, tailwind.breakpoint-proprio

Se usi la stessa soglia in molti punti, definiscila come breakpoint nel tema invece di ripeterla.

```html
<p class="bg-slate-100 p-3 min-[600px]:bg-emerald-100 min-[600px]:text-lg">
  Cambia a 600 pixel di larghezza.
</p>
```

## Adattarsi al contenitore con le container query {#container-query}
sintassi: @container · @sm:classe · @md:classe
cosa: Il genitore con `@container` diventa un riferimento: i figli con `@sm:`, `@md:` e simili reagiscono alla larghezza di lui, non dello schermo.
cerca: container query contenitore componente card dimensione genitore @container @sm
livello: medio
concetto: web.container-query
vedi: tailwind.container-nome, css.resp-container-query

Una scheda con le container query si adatta da sola, ovunque la metti: in una colonna stretta o a tutta pagina. Le soglie sono più piccole di quelle dello schermo: `@sm` è 24rem, `@md` 28rem.

```html
<div class="@container w-72 bg-slate-100 p-2">
  <div class="flex flex-col gap-2 @sm:flex-row @sm:items-center">
    <span class="size-12 rounded-full bg-sky-600"></span>
    <p>Elena Costa, 333 000 0107</p>
  </div>
</div>
```

## Dare un nome al contenitore {#container-nome}
sintassi: @container/scheda · @md/scheda:classe
cosa: Con `/nome` scegli a quale contenitore guardare quando ce ne sono più di uno annidati.
cerca: container nominato nome query annidati scheda riferimento @max
livello: avanzato
vedi: tailwind.container-query, css.resp-container-nome

Per le soglie massime usa `@max-md:`, e per un valore preciso `@min-[400px]:`.

```html
<div class="@container/scheda w-96 bg-slate-100 p-3">
  <div class="@container/riga bg-white p-2">
    <p class="@md/scheda:text-xl @md/scheda:font-bold">Titolo che segue la scheda</p>
  </div>
</div>
```

## Stile solo in stampa {#stampa}
sintassi: print:hidden · print:text-black
cosa: Il prefisso `print:` applica la classe solo quando la pagina viene stampata o salvata in PDF.
cerca: stampa print pdf carta nascondere pulsanti media print foglio
livello: medio
concetto: web.stampa
vedi: css.stampa-media, css.stampa-nascondi

Nasconde in stampa i pulsanti e la navigazione, che su carta non servono.

```html
<nav class="print:hidden bg-slate-100 p-2">
  <button type="button" class="rounded bg-sky-600 px-3 py-1 text-white">Stampa</button>
</nav>
<article class="p-3 print:text-black">
  <h1 class="text-xl font-bold">Elenco contatti</h1>
</article>
```
