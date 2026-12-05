---
argomento: animazioni
titolo: Transizioni e animazioni
intro: Passaggi morbidi tra stati, trasformazioni e le animazioni già pronte.
---

## Passaggio morbido tra due stili {#transizione}
sintassi: transition · transition-colors · transition-opacity · transition-transform
cosa: `transition` anima i cambi di colore, ombra, opacità e trasformazione: senza, il passaggio tra due stati è istantaneo.
cerca: transition animare passaggio morbido hover fluido durata proprietà transizione css
livello: base
concetto: web.transizione
vedi: tailwind.durata-curva, css.anim-transition

`transition-colors` anima solo i colori ed è più leggero di `transition-all`: scegli la variante che serve.

```html
<button
  type="button"
  class="rounded-lg bg-sky-600 px-4 py-2 text-white transition-colors hover:bg-sky-800"
>
  Passa il mouse
</button>
```

## Durata, ritardo e curva {#durata-curva}
sintassi: duration-300 · delay-150 · ease-in-out · ease-out
cosa: `duration-*` fissa quanti millisecondi dura, `delay-*` quanto aspetta prima di partire, `ease-*` come accelera.
cerca: duration delay ease timing function millisecondi velocità ritardo accelerazione curva
livello: base
vedi: tailwind.transizione, css.anim-timing, css.anim-transition-delay

Per i piccoli feedback bastano 150–200 ms con `ease-out`. Durate lunghe sembrano lente e fanno aspettare chi usa il programma.

```html
<div class="flex gap-3">
  <span class="rounded bg-slate-200 px-3 py-2 transition duration-150 ease-out hover:bg-sky-200">Veloce</span>
  <span class="rounded bg-slate-200 px-3 py-2 transition duration-500 ease-in-out hover:bg-sky-200">Lenta</span>
  <span class="rounded bg-slate-200 px-3 py-2 transition delay-300 duration-200 hover:bg-sky-200">Ritardata</span>
</div>
```

## Ingrandire, ruotare e spostare {#trasforma}
sintassi: scale-105 · rotate-3 · translate-x-2 · -translate-y-1 · origin-top-left
cosa: Le classi `scale-*`, `rotate-*` e `translate-*` trasformano l’elemento senza spostare gli altri; si possono combinare.
cerca: transform scale rotate translate ingrandire ruotare spostare zoom inclinare hover card
livello: base
vedi: tailwind.transizione, tailwind.stato-active, css.trasf-scale, css.trasf-translate

Un valore negativo si scrive con il segno meno davanti: `-rotate-6`, `-translate-y-1`. Per cambiare il punto fisso della trasformazione usa `origin-*`.

```html
<div
  class="w-40 rounded-lg bg-white p-4 shadow-sm transition duration-200
         hover:-translate-y-1 hover:scale-105 hover:rotate-1 hover:shadow-md"
>
  Giulia Amato
</div>
```

## Rotella di attesa {#rotella-attesa}
sintassi: animate-spin
cosa: `animate-spin` fa girare l’elemento in modo continuo: con un cerchio parziale diventa il classico indicatore di caricamento.
cerca: spinner caricamento loading rotazione attesa cerchio animate-spin girare attendere
livello: base
vedi: tailwind.movimento-ridotto, css.rotella-attesa

`role="status"` fa annunciare l’attesa agli screen reader: tieni sempre un testo che dica che cosa si sta caricando.

```html
<div role="status" class="flex items-center gap-2">
  <span
    class="size-5 animate-spin rounded-full border-2 border-slate-300 border-t-sky-600"
  ></span>
  <span>Carico i contatti…</span>
</div>
```

## Impulso, rimbalzo e onda {#pulsa-rimbalza}
sintassi: animate-pulse · animate-bounce · animate-ping
cosa: `animate-pulse` fa dissolvere e riapparire (ottimo per i segnaposto), `animate-bounce` fa saltare, `animate-ping` espande un cerchio.
cerca: pulse bounce ping skeleton scheletro segnaposto notifica animazione caricamento
livello: base
vedi: tailwind.rotella-attesa, tailwind.movimento-ridotto

Un blocco `animate-pulse` con barre grigie annuncia dove arriveranno i contenuti mentre si caricano, senza spostare nulla all’arrivo dei dati.

```html
<div class="flex animate-pulse items-center gap-3">
  <span class="size-10 rounded-full bg-slate-300"></span>
  <span class="h-4 w-40 rounded bg-slate-300"></span>
</div>
<div class="relative mt-4 size-4">
  <span class="absolute inline-flex size-full animate-ping rounded-full bg-sky-400"></span>
  <span class="relative inline-flex size-4 rounded-full bg-sky-600"></span>
</div>
```

## Una animazione tutta tua con @keyframes {#animazione-propria}
sintassi: @theme { --animate-comparsa: comparsa 0.4s ease-out; @keyframes comparsa { … } }
cosa: Definisci la variabile `--animate-*` e i suoi `@keyframes` nel tema: ottieni la classe `animate-comparsa`.
cerca: keyframes animazione personalizzata fotogrammi custom comparsa fade tema animate theme
livello: medio
concetto: web.animazione-keyframes
vedi: tailwind.tema-variabili, css.anim-keyframes

I `@keyframes` messi dentro `@theme` finiscono nel CSS finale solo se la classe viene usata.

```css prepara
@import "tailwindcss";
@theme {
  --animate-comparsa: comparsa 0.4s ease-out;
  @keyframes comparsa {
    from { opacity: 0; transform: translateY(0.5rem); }
    to { opacity: 1; transform: translateY(0); }
  }
}
```

```html
<p class="animate-comparsa rounded bg-sky-100 p-3">Sara Bruni è stata aggiunta.</p>
```

## Rispettare chi riduce i movimenti {#movimento-ridotto}
sintassi: motion-safe:animate-spin · motion-reduce:animate-none · motion-reduce:transition-none
cosa: `motion-safe:` applica l’animazione solo se l’utente non ha chiesto di ridurre i movimenti; `motion-reduce:` la toglie.
cerca: reduced motion accessibilità vestibolare prefers-reduced-motion disattivare animazioni movimento
livello: medio
vedi: tailwind.rotella-attesa, css.resp-reduced-motion, css.acc-movimento-ridotto

Le animazioni grandi o continue possono dare nausea: è una scelta che il sistema operativo comunica al browser, rispettala.

```html
<span class="inline-block size-5 rounded-full border-2 border-slate-300 border-t-sky-600 motion-safe:animate-spin"></span>
<button
  type="button"
  class="rounded bg-sky-600 px-4 py-2 text-white transition hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100"
>
  Apri
</button>
```
