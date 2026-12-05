---
argomento: utility-base
titolo: Utility di base
intro: Spazi, colori, testi, bordi, ombre e dimensioni: le classi che usi in ogni pagina.
---

## Spazio dentro e fuori: p e m {#padding-margini}
sintassi: p-4 · px-6 · py-2 · mt-3 · mx-auto · -mt-2
cosa: `p-*` è lo spazio interno, `m-*` quello esterno. Ogni numero vale un quarto di rem: `p-4` è 1rem, cioè 16 pixel.
cerca: padding margin spaziatura interno esterno px py mt mb margine negativo
livello: base
vedi: tailwind.spazio-figli, css.box-padding, css.box-margin

I suffissi `x`, `y`, `t`, `r`, `b`, `l` scelgono l’asse o il lato; con `s` ed `e` ottieni inizio e fine, utili nelle lingue da destra a sinistra.

```html
<div class="bg-slate-100 p-4">
  <p class="mb-2 bg-white px-6 py-2">Anna Bianchi</p>
  <p class="mt-3 bg-white px-6 py-2">Marco Conti</p>
</div>
```

## Spazio e linee tra i figli {#spazio-figli}
sintassi: space-y-3 · space-x-2 · divide-y divide-slate-200
cosa: `space-y-*` mette spazio verticale tra i figli diretti; `divide-y` aggiunge una linea tra l’uno e l’altro.
cerca: space-between distanza figli separatore linea divisore elenco stack
livello: base
vedi: tailwind.gap-flex, tailwind.padding-margini

Dentro flex o grid preferisci `gap-*`: `space-*` può dare risultati strani con `flex-wrap` e con elementi nascosti.

```html
<ul class="divide-y divide-slate-200 rounded-lg border border-slate-200">
  <li class="p-3">Famiglia</li>
  <li class="p-3">Amici</li>
  <li class="p-3">Lavoro</li>
</ul>
<div class="mt-4 space-y-2">
  <p>Giulia Amato</p>
  <p>Luca Ferri</p>
</div>
```

## Colore del testo e dello sfondo {#colori}
sintassi: text-sky-700 · bg-slate-100 · text-white · bg-transparent
cosa: Le classi `text-*` e `bg-*` usano la tavolozza: un nome di colore e una gradazione da 50 (chiarissimo) a 950 (quasi nero).
cerca: colore color palette scala sfondo testo background slate sky red gradazione 500
livello: base
vedi: tailwind.opacita-colore, tailwind.colore-bordo, css.colore-testo

Le gradazioni si ripetono per ogni colore: `slate`, `red`, `amber`, `emerald`, `sky`, `indigo`, `rose`… Non servono nomi inventati: scegli la gradazione.

```html
<p class="bg-sky-700 p-3 text-white">Sfondo scuro, testo chiaro</p>
<p class="bg-sky-100 p-3 text-sky-900">Sfondo chiaro, testo scuro</p>
<p class="bg-slate-50 p-3 text-slate-500">Testo attenuato</p>
```

## Bordo: spessore, stile e colore {#colore-bordo}
sintassi: border · border-2 · border-b · border-dashed · border-slate-300
cosa: `border` disegna un bordo di 1 pixel su tutti i lati; poi scegli spessore, lati, stile e colore con classi separate.
cerca: bordo border spessore tratteggiato dashed solid colore outline lato
livello: base
vedi: tailwind.arrotondamenti, css.box-border

Dalla versione 4 il bordo prende il colore del testo (`currentColor`) e non più un grigio: indica sempre il colore, per esempio `border-slate-300`.

```html
<div class="border border-slate-300 p-3">Bordo sottile</div>
<div class="mt-2 border-2 border-dashed border-sky-500 p-3">Tratteggiato</div>
<div class="mt-2 border-b-4 border-emerald-600 p-3">Solo sotto</div>
```

## Colore trasparente e opacità {#opacita-colore}
sintassi: bg-sky-500/50 · text-slate-900/70 · opacity-50
cosa: Una barra e un numero dopo un colore (`/50`) lo rendono trasparente al 50%. `opacity-*` invece rende trasparente l’intero elemento.
cerca: trasparenza alfa alpha sfumato percentuale opacity modificatore colore
livello: base
vedi: tailwind.colori, css.colore-opacity-vs-alfa

Con `bg-sky-500/50` il testo resta nitido; con `opacity-50` si attenua anche il testo, i bordi e i figli.

```html
<div class="bg-slate-900 p-4">
  <p class="bg-sky-500/50 p-2 text-white">Sfondo al 50%</p>
  <p class="mt-2 bg-sky-500 p-2 text-white opacity-50">Tutto al 50%</p>
</div>
```

## Dimensione del testo {#dimensione-testo}
sintassi: text-sm · text-base · text-xl · text-3xl · text-sm/6
cosa: Le classi `text-xs … text-9xl` impostano insieme dimensione e interlinea; con `/6` o `/relaxed` cambi solo l’interlinea.
cerca: font-size grandezza carattere titolo piccolo grande rem dimensioni
livello: base
vedi: tailwind.interlinea-spaziatura, css.font-size

`text-base` è 1rem, la dimensione normale. Evita di fissare i pixel: le dimensioni in rem seguono le impostazioni dell’utente.

```html
<h2 class="text-3xl font-bold">Titolo grande</h2>
<p class="text-base">Testo normale</p>
<p class="text-sm text-slate-500">Nota in piccolo</p>
<p class="text-sm/7">Interlinea 7 su testo piccolo</p>
```

## Peso, stile e trasformazione del testo {#peso-font}
sintassi: font-bold · font-medium · italic · uppercase · underline · font-mono
cosa: Con `font-*` scegli il peso (da `thin` a `black`) o la famiglia (`sans`, `serif`, `mono`); altre classi gestiscono corsivo e maiuscole.
cerca: grassetto bold corsivo italic maiuscolo minuscolo sottolineato capitalize monospazio
livello: base
vedi: tailwind.dimensione-testo, css.font-weight

`uppercase` cambia solo come appare il testo: l’HTML resta com’è, e uno screen reader legge il testo originale.

```html
<p class="font-bold">Grassetto</p>
<p class="font-medium italic">Medio e corsivo</p>
<p class="text-sm font-semibold uppercase">Maiuscolo</p>
<p class="font-mono text-sm">333 000 0101</p>
<a class="underline" href="#a">Scrivi ad Anna</a>
```

## Interlinea e spaziatura delle lettere {#interlinea-spaziatura}
sintassi: leading-tight · leading-relaxed · leading-6 · tracking-wide · tracking-tight
cosa: `leading-*` regola l’altezza delle righe, `tracking-*` la distanza tra le lettere.
cerca: line-height letter-spacing interlinea kerning righe spaziatura lettere
livello: base
vedi: tailwind.dimensione-testo, css.line-height, css.letter-spacing

Per i paragrafi lunghi vanno bene `leading-relaxed` o `leading-7`; per i titoli grandi `leading-tight` e magari `tracking-tight`.

```html
<h2 class="text-2xl font-bold leading-tight tracking-tight">Titolo su due righe strette</h2>
<p class="mt-3 max-w-prose leading-relaxed">
  Un paragrafo con le righe più distanziate si legge meglio, soprattutto sugli schermi piccoli.
</p>
<p class="mt-3 text-xs uppercase tracking-widest">Etichetta</p>
```

## Allineare e bilanciare il testo {#allineamento-testo}
sintassi: text-left · text-center · text-right · text-balance · text-pretty
cosa: `text-center` e simili allineano il testo nel blocco; `text-balance` pareggia le righe dei titoli.
cerca: allineamento centrato destra sinistra giustificato balance pretty orfane titolo
livello: base
vedi: css.text-align, css.text-wrap-balance

`text-balance` serve ai titoli corti, `text-pretty` ai paragrafi: evita una parola sola nell’ultima riga.

```html
<h2 class="mx-auto max-w-xs text-center text-2xl font-bold text-balance">
  Tutti i contatti di famiglia, amici e lavoro in un posto solo
</h2>
<p class="mt-3 text-right text-sm">Aggiornato oggi</p>
```

## Angoli arrotondati {#arrotondamenti}
sintassi: rounded-md · rounded-xl · rounded-full · rounded-t-lg
cosa: Le classi `rounded-*` smussano gli angoli; `rounded-full` crea cerchi e pillole, e i suffissi `t`, `b`, `l`, `r` scelgono i lati.
cerca: border-radius angoli tondi cerchio pillola smussati avatar raggio
livello: base
vedi: tailwind.avatar-iniziali, css.box-border-radius

Nella versione 4 la vecchia `rounded-sm` si chiama `rounded-xs`, e la vecchia `rounded` si chiama `rounded-sm`.

```html
<div class="flex items-center gap-3">
  <span class="rounded-md bg-sky-600 px-3 py-1 text-white">md</span>
  <span class="rounded-xl bg-sky-600 px-3 py-1 text-white">xl</span>
  <span class="rounded-full bg-sky-600 px-3 py-1 text-white">full</span>
  <span class="rounded-t-lg bg-sky-600 px-3 py-1 text-white">top</span>
</div>
```

## Ombre {#ombre}
sintassi: shadow-sm · shadow-md · shadow-xl · shadow-sky-500/30 · shadow-none
cosa: Le classi `shadow-*` danno profondità: dalla più leggera `shadow-xs` alla più marcata `shadow-2xl`; l’ombra può avere un colore.
cerca: shadow box-shadow profondità elevazione card rilievo ombreggiatura
livello: base
concetto: web.ombra
vedi: css.eff-box-shadow

Nella versione 4 le ombre sono scalate: la vecchia `shadow-sm` oggi è `shadow-xs`, e la vecchia `shadow` è `shadow-sm`.

```html
<div class="grid grid-cols-3 gap-4 bg-slate-50 p-6 text-center">
  <div class="rounded-lg bg-white p-4 shadow-sm">sm</div>
  <div class="rounded-lg bg-white p-4 shadow-md">md</div>
  <div class="rounded-lg bg-white p-4 shadow-xl shadow-sky-500/30">xl</div>
</div>
```

## Anello attorno a un elemento {#anello}
sintassi: ring-2 · ring-sky-500 · ring-offset-2 · ring-inset
cosa: `ring-*` disegna un contorno con un’ombra piena che non sposta il layout: ideale per evidenziare un elemento selezionato.
cerca: ring contorno outline evidenziare selezione focus alone bordo esterno
livello: medio
vedi: tailwind.focus-visible, css.box-outline

Dalla versione 4 `ring` da solo vale 1 pixel (prima 3): per lo spessore di prima scrivi `ring-3`.

```html
<div class="flex gap-4 p-4">
  <span class="rounded-lg bg-white px-4 py-2 ring-2 ring-sky-500">Selezionato</span>
  <span class="rounded-lg bg-white px-4 py-2 ring-1 ring-slate-300">Normale</span>
  <span class="rounded-lg bg-white px-4 py-2 ring-3 ring-emerald-500 ring-offset-2">Con distacco</span>
</div>
```

## Larghezza di un elemento {#larghezza}
sintassi: w-64 · w-1/2 · w-full · w-fit · max-w-md · min-w-0
cosa: `w-*` fissa la larghezza con la scala di spazi, con frazioni o con parole; `max-w-*` pone un tetto.
cerca: width larghezza massima minima frazione percentuale max-w-prose contenitore stretto
livello: base
vedi: tailwind.altezza, tailwind.centra-blocco, css.box-width-height

`max-w-md` e simili sono in rem (`md` è 28rem). Con `w-full max-w-md` l’elemento è fluido sui telefoni e limitato sugli schermi larghi.

```html
<div class="w-full max-w-md bg-slate-100 p-3">w-full max-w-md</div>
<div class="mt-2 w-1/2 bg-slate-200 p-3">w-1/2</div>
<div class="mt-2 w-64 bg-slate-300 p-3">w-64 (16rem)</div>
<div class="mt-2 w-fit bg-slate-400 p-3">w-fit</div>
```

## Altezza di un elemento {#altezza}
sintassi: h-12 · h-full · min-h-screen · h-dvh · max-h-64
cosa: `h-*` imposta l’altezza; `min-h-screen` riempie la finestra, mentre `h-dvh` e `min-h-dvh` seguono anche la barra del browser che si sposta sui telefoni.
cerca: height altezza schermo viewport screen dvh minima massima scroll pieno
livello: base
vedi: tailwind.larghezza, css.unita-dvh, css.box-min-height

Per una pagina a tutta altezza usa `min-h-screen`: crescerà se il contenuto è più lungo, invece di tagliarlo.

```html
<div class="min-h-40 bg-slate-100 p-4">
  <p class="h-12 bg-sky-200 p-2">h-12</p>
  <p class="mt-2 h-20 bg-sky-300 p-2">h-20</p>
  <p class="mt-2 max-h-10 overflow-y-auto bg-sky-400 p-2">max-h-10: se il testo supera l’altezza compare lo scorrimento.</p>
</div>
```

## Proporzioni e immagini che riempiono {#proporzioni}
sintassi: aspect-video · aspect-square · aspect-[4/3] · object-cover
cosa: `aspect-*` fissa il rapporto tra larghezza e altezza; `object-cover` fa riempire il riquadro da un’immagine senza deformarla.
cerca: aspect-ratio 16/9 quadrato immagine ritaglio object-fit foto copertina
livello: base
concetto: web.proporzioni
vedi: css.box-aspect-ratio, css.pos-object-fit-cover

Metti sempre `alt` alle immagini informative; per quelle solo decorative usa `alt=""`.

```html
<div class="aspect-video w-64 bg-slate-200"></div>
<img
  class="mt-3 aspect-square w-32 rounded-lg object-cover"
  src="anna.jpg"
  alt="Anna Bianchi"
>
```

## Sfondo sfumato {#gradiente}
sintassi: bg-linear-to-r from-sky-500 via-indigo-500 to-violet-600
cosa: `bg-linear-to-*` sceglie la direzione; `from-`, `via-` e `to-` fissano i colori di partenza, centro e arrivo.
cerca: gradient gradiente sfumatura linear degradé sfondo colori direzione
livello: medio
vedi: css.gradiente-lineare

Nella versione 3 la classe si chiamava `bg-gradient-to-r`. In v4 esistono anche `bg-radial` e `bg-conic`, e `bg-linear-45` per un angolo preciso.

```html
<div class="bg-linear-to-r from-sky-500 to-indigo-600 p-6 text-white">
  Da sinistra a destra
</div>
<div class="mt-3 bg-linear-to-br from-amber-300 via-rose-400 to-fuchsia-600 p-6 text-white">
  In diagonale, con tre colori
</div>
```

## Testo su una riga con i puntini {#testo-troncato}
sintassi: truncate
cosa: Taglia il testo che non sta in una riga e aggiunge i puntini di sospensione. Serve una larghezza limitata.
cerca: ellipsis puntini sospensione tagliare overflow nowrap riga unica troncare
livello: base
concetto: web.testo-troncato
vedi: tailwind.testo-righe, css.testo-puntini

`truncate` unisce `overflow-hidden`, `text-ellipsis` e `whitespace-nowrap`. Dentro un flex il figlio ha bisogno anche di `min-w-0`.

```html
<p class="w-48 truncate bg-slate-100 p-2">
  Elena Costa, Davide Marini, Paolo Galli e tutti gli altri contatti
</p>
```

## Testo troncato dopo qualche riga {#testo-righe}
sintassi: line-clamp-2 · line-clamp-3 · line-clamp-none
cosa: Mostra al massimo il numero di righe indicato e chiude con i puntini; il resto del testo resta nell’HTML.
cerca: line-clamp righe massimo troncare paragrafo anteprima riassunto ellipsis multilinea
livello: base
concetto: web.testo-troncato
vedi: tailwind.testo-troncato, css.testo-due-righe

Con `line-clamp-2` la dimensione del riquadro resta quella di due righe: togli la classe al click per mostrare tutto.

```html
<p class="line-clamp-2 w-64 bg-slate-100 p-2">
  Marco Conti ha lasciato questo promemoria: chiamare Sara Bruni giovedì, confermare la
  riunione con il gruppo Lavoro e ricordare gli auguri a Luca Ferri.
</p>
```

## Nascondere un elemento {#nascondi}
sintassi: hidden · invisible · opacity-0 · block · md:block
cosa: `hidden` toglie l’elemento dal layout; `invisible` lo rende non visibile ma ne mantiene lo spazio.
cerca: display none nascondere visibility mostrare toggle sparire collapse
livello: base
concetto: web.nascondi
vedi: tailwind.solo-lettori, css.box-display-none, css.box-visibility

Per nascondere solo sugli schermi piccoli e mostrare dopo: `hidden md:block`. Un elemento con `hidden` non è letto dagli screen reader.

```html
<p class="bg-slate-100 p-2">Sempre visibile</p>
<p class="hidden bg-slate-200 p-2">Rimosso dal layout</p>
<p class="invisible bg-slate-300 p-2">Invisibile, ma occupa spazio</p>
<p class="bg-slate-100 p-2">Ultima riga</p>
```

## Testo solo per screen reader {#solo-lettori}
sintassi: sr-only · not-sr-only
cosa: Nasconde un testo alla vista ma lo lascia disponibile alle tecnologie assistive: per etichette di pulsanti con la sola icona.
cerca: accessibilità screen reader visually hidden etichetta icona aria nascosto a11y
livello: base
vedi: tailwind.nascondi, css.solo-lettori-schermo

Non usare `hidden` per questo scopo: toglierebbe il testo anche agli screen reader.

```html
<button type="button" class="rounded-full bg-sky-600 p-2 text-white">
  <span aria-hidden="true">+</span>
  <span class="sr-only">Aggiungi contatto</span>
</button>
```
