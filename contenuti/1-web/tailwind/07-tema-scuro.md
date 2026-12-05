---
argomento: tema-scuro
titolo: Tema scuro
intro: La variante dark: segue il sistema oppure una classe o un attributo che decidi tu.
---

## Tema scuro che segue il sistema {#dark-sistema}
sintassi: bg-white dark:bg-slate-900
cosa: Il prefisso `dark:` applica la classe quando l’utente ha scelto il tema scuro nel sistema operativo o nel browser.
cerca: dark mode scuro prefers-color-scheme notte sistema automatico variante buio
livello: base
concetto: web.tema-scuro
vedi: tailwind.dark-classe, css.resp-color-scheme

Non serve nessuna configurazione: Tailwind 4 usa per default la media query `prefers-color-scheme: dark`.

```html
<div class="bg-white p-4 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
  <h2 class="text-lg font-bold">Anna Bianchi</h2>
  <p class="text-slate-600 dark:text-slate-400">333 000 0101</p>
</div>
```

## Tema scuro scelto con una classe {#dark-classe}
sintassi: @custom-variant dark (&:where(.dark, .dark *));
cosa: Ridefinisci la variante `dark` perché dipenda dalla classe `dark` su un antenato (di solito `<html>`) e non dal sistema.
cerca: custom-variant classe dark manuale selettore interruttore toggle class strategy
livello: medio
concetto: web.tema-scuro
vedi: tailwind.dark-sistema, tailwind.dark-interruttore, tailwind.variante-propria

Metti la dichiarazione nel CSS, dopo `@import "tailwindcss"`. Da quel momento il tema dipende solo dalla classe `dark`, non più dal sistema.

```css prepara
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
```

```html
<div class="dark">
  <p class="bg-white p-4 text-slate-900 dark:bg-slate-900 dark:text-white">
    Scuro, perché un antenato ha la classe dark.
  </p>
</div>
```

## Tema scuro scelto con un attributo {#dark-attributo}
sintassi: @custom-variant dark (&:where([data-tema=scuro], [data-tema=scuro] *));
cosa: Come con la classe, ma la variante dipende da un attributo, per esempio `data-tema="scuro"` su `<html>`.
cerca: data attribute attributo tema custom-variant data-theme selettore html
livello: medio
concetto: web.tema-scuro
vedi: tailwind.dark-classe, css.var-tema-data

L’attributo è comodo se il tema ha più di due valori (chiaro, scuro, contrasto): gli altri si aggiungono con altre `@custom-variant`.

```css prepara
@import "tailwindcss";
@custom-variant dark (&:where([data-tema=scuro], [data-tema=scuro] *));
```

```html
<section data-tema="scuro">
  <p class="bg-white p-4 text-slate-900 dark:bg-slate-900 dark:text-white">
    Scuro per l’attributo data-tema.
  </p>
</section>
```

## Interruttore del tema con una riga di JavaScript {#dark-interruttore}
sintassi: document.documentElement.classList.toggle('dark')
cosa: Un pulsante aggiunge o toglie la classe `dark` su `<html>`; con la variante a classe lo stile cambia subito.
cerca: toggle interruttore cambia tema pulsante classList javascript localStorage scelta utente
livello: medio
vedi: tailwind.dark-classe, dom.classlist-toggle

Per ricordare la scelta salvala in `localStorage` e rileggila all’avvio, prima del disegno della pagina, per evitare il lampo di tema sbagliato.

```css prepara
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));
```

```html
<button
  type="button"
  class="rounded bg-slate-200 px-3 py-1 dark:bg-slate-700 dark:text-white"
  onclick="document.documentElement.classList.toggle('dark')"
>
  Cambia tema
</button>
```

## Colori leggibili in entrambi i temi {#dark-colori}
sintassi: bg-white dark:bg-slate-900 · text-slate-900 dark:text-slate-100 · border-slate-200 dark:border-slate-700
cosa: In ogni coppia di classi cambia sfondo, testo e bordo: il tema scuro non è il chiaro invertito, ha il suo contrasto.
cerca: contrasto leggibilità coppie colori sfondo testo bordo palette scuro accessibilità card
livello: medio
vedi: tailwind.dark-sistema, tailwind.colori

Evita il nero puro e il bianco puro: un grigio molto scuro e un grigio molto chiaro affaticano meno la vista. Controlla il contrasto del testo secondario.

```html
<article class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm
                dark:border-slate-700 dark:bg-slate-800 dark:shadow-none">
  <h2 class="font-bold text-slate-900 dark:text-slate-100">Marco Conti</h2>
  <p class="text-slate-600 dark:text-slate-300">marco@example.com</p>
  <a href="#scrivi" class="text-sky-700 underline dark:text-sky-300">Scrivi un messaggio</a>
</article>
```
