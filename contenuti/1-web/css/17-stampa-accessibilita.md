---
argomento: stampa-accessibilita
titolo: Stampa e accessibilità
intro: Un foglio di stile per la stampa e le regole che rendono la pagina usabile da tutti: focus, contrasto, movimento ridotto.
---

## Stile per la stampa {#stampa-media}
sintassi: @media print { … }
cosa: Le regole dentro il blocco valgono solo quando la pagina viene stampata o salvata in PDF: testo nero su bianco, niente decorazioni.
cerca: print stampa stampante pdf media print foglio di stile carta inchiostro
concetto: web.stampa
livello: base
vedi: css.stampa-nascondi, css.stampa-page
ex: pl:css/css-rif-responsive-e-media-query#6

```html prepara
<main class="pagina"><h1>Rubrica</h1><p>Anna Bianchi</p></main>
```

```css
.pagina {
  background: #2c628533;
  color: #1f2933;
}
@media print {
  .pagina {
    background: none;
    color: black;
    font-size: 12pt;
  }
}
```

## Nascondere parti nella stampa {#stampa-nascondi}
sintassi: @media print { .non-stampare { display: none } }
cosa: Menu, pulsanti e pubblicità non servono sulla carta: nascondili in stampa con `display: none`.
cerca: nascondere stampa display none menu navigazione pulsanti non stampare print
livello: base
vedi: css.stampa-media

```html prepara
<nav class="menu">Menu</nav><article>Elenco contatti</article>
```

```css
@media print {
  .menu,
  button,
  .pubblicita {
    display: none;
  }
}
```

## Non spezzare un blocco tra due pagine {#stampa-break-inside}
sintassi: break-inside: avoid
cosa: Chiede di non interrompere l’elemento tra due pagine: se non entra, passa intero alla successiva. Vale anche per le colonne.
cerca: break-inside avoid page-break-inside spezzare pagina scheda tabella riga stampa
livello: medio
vedi: css.stampa-break-page
ex: pl:css/css-rif-responsive-e-media-query#12

```html prepara
<article class="scheda">Marco Conti</article>
```

```css
@media print {
  .scheda,
  tr,
  figure {
    break-inside: avoid;
  }
}
```

## Iniziare una nuova pagina {#stampa-break-page}
sintassi: break-before: page | break-after: page
cosa: Forza un’interruzione di pagina prima o dopo l’elemento: per far iniziare ogni capitolo su un foglio nuovo.
cerca: break-before break-after page-break-before nuova pagina interruzione capitolo stampa
livello: medio
vedi: css.stampa-break-inside

```html prepara
<h2 class="capitolo">Famiglia</h2><h2 class="capitolo">Amici</h2>
```

```css
@media print {
  .capitolo {
    break-before: page;
  }
  .capitolo:first-child {
    break-before: auto;
  }
}
```

## Titolo mai da solo in fondo alla pagina {#stampa-titoli-orfani}
sintassi: break-after: avoid; orphans: 3; widows: 3
cosa: `break-after: avoid` tiene il titolo unito al testo che segue; `orphans` e `widows` evitano righe sole all’inizio o alla fine della pagina.
cerca: orphans widows break-after avoid titolo orfano riga sola pagina tipografia stampa
livello: avanzato
vedi: css.stampa-break-inside

```html prepara
<h2>Gruppi</h2><p class="testo">Elenco dei gruppi della rubrica.</p>
```

```css
@media print {
  h2 {
    break-after: avoid;
  }
  .testo {
    orphans: 3;
    widows: 3;
  }
}
```

## Formato e margini della pagina {#stampa-page}
sintassi: @page { size: A4; margin: 2cm }
cosa: `@page` imposta il formato del foglio e i margini; `@page :first` cambia solo la prima pagina, e `size` accetta anche `landscape`.
cerca: @page size margin A4 margini foglio formato orientamento landscape stampa pdf
livello: medio
vedi: css.stampa-media, css.unita-assolute
ex: pl:css/css-rif-responsive-e-media-query#13

```html prepara
<p>Documento da stampare</p>
```

```css
@page {
  size: A4;
  margin: 2cm;
}
@page :first {
  margin-top: 4cm;
}
```

## Mostrare gli indirizzi dei link nella stampa {#stampa-url-link}
sintassi: a[href]::after { content: " (" attr(href) ")" }
cosa: Sulla carta i link non si cliccano: scrivi l’indirizzo tra parentesi accanto al testo del link.
cerca: stampa url link href attr content indirizzo carta collegamenti print after
livello: medio
vedi: css.ps-content-attr, css.stampa-media

```html prepara
<a href="https://example.com/rubrica">Rubrica online</a>
```

```css
@media print {
  a[href^='http']::after {
    content: ' (' attr(href) ')';
    font-size: 0.85em;
    word-break: break-all;
  }
}
```

## Stampare anche i colori di sfondo {#stampa-colori}
sintassi: print-color-adjust: exact
cosa: I browser tolgono di default sfondi e colori per risparmiare inchiostro: con `exact` chiedi di stamparli com’è nel disegno.
cerca: print-color-adjust exact economy sfondi colori stampa inchiostro -webkit-print-color-adjust
livello: medio
vedi: css.stampa-media

```html prepara
<table class="tabella"><tr><th>Nome</th></tr><tr><td>Anna</td></tr></table>
```

```css
@media print {
  th {
    background: #2c6285;
    color: white;
    print-color-adjust: exact;
  }
}
```

## Link per saltare al contenuto {#acc-skip-link}
sintassi: .solo-lettore-schermo:not(:focus) { … }
cosa: Un link nascosto all’inizio della pagina che compare alla prima pressione di Tab: chi usa la tastiera salta il menu e va al contenuto.
cerca: skip link salta al contenuto tastiera solo-lettore-schermo visually hidden focus accessibilità
livello: medio
vedi: css.solo-lettori-schermo, css.acc-focus

```html prepara
<a class="solo-lettore-schermo" href="#principale">Vai al contenuto</a><main id="principale">Rubrica</main>
```

```css
.solo-lettore-schermo:not(:focus) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```

## Anello del focus ben visibile {#acc-focus}
sintassi: :focus-visible { outline: 3px solid colore; outline-offset: 2px }
cosa: Chi naviga con la tastiera deve vedere dove si trova: non togliere mai `outline` senza sostituirlo con un indicatore chiaro.
cerca: focus visibile outline accessibilità tastiera indicatore anello wcag nessun outline
concetto: web.focus-visibile
livello: base
vedi: css.ps-focus-visible, css.box-outline

Usa un colore che contrasti almeno 3:1 con lo sfondo vicino.

```html prepara
<a class="link" href="#a">Anna</a> <button class="tasto">Salva</button>
```

```css
:focus-visible {
  outline: 3px solid #1d4560;
  outline-offset: 2px;
}
.tasto:focus-visible {
  outline-color: #c0392b;
}
```

## Ridurre il movimento per tutti {#acc-movimento-ridotto}
sintassi: @media (prefers-reduced-motion: reduce) { * { animation: none } }
cosa: Una regola globale che azzera animazioni e transizioni per chi ha chiesto meno movimento al sistema: salvaguarda chi soffre di vertigini.
cerca: prefers-reduced-motion reduce animazioni disattivare vestibolare accessibilità regola globale
livello: medio
vedi: css.resp-reduced-motion, css.anim-animation

```html prepara
<div class="rimbalzo">Pallina</div>
```

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

## Contrasto sufficiente tra testo e sfondo {#acc-contrasto}
sintassi: color: #52606d; background: #ffffff
cosa: Il testo normale deve avere un rapporto di contrasto di almeno 4,5 a 1 con lo sfondo (3 a 1 per il testo grande): un grigio chiaro su bianco spesso non è sufficiente.
cerca: contrasto colore testo sfondo wcag 4.5 leggibilità accessibilità grigio chiaro
livello: base
vedi: css.resp-contrast, css.colore-testo

Controlla i colori con uno strumento di contrasto o con quello degli strumenti di sviluppo del browser.

```html prepara
<p class="nota">Telefono: 333 000 0101</p>
```

```css
.nota {
  /* grigio scuro su bianco: contrasto circa 6,5 a 1 */
  color: #52606d;
  background: #ffffff;
}
```

## Bersagli abbastanza grandi {#acc-bersaglio-minimo}
sintassi: min-width: 44px; min-height: 44px
cosa: Pulsanti e link devono avere un’area cliccabile di almeno 24 pixel CSS (consigliati 44): è più facile da toccare con il dito o con un tremore.
cerca: target size area cliccabile 44px 24px tocco pulsante piccolo accessibilità dimensione
livello: medio
vedi: css.resp-pointer

```html prepara
<button class="icona" aria-label="Chiudi">x</button>
```

```css
.icona {
  min-width: 44px;
  min-height: 44px;
  border: 1px solid #cbd2d9;
  background: white;
}
```

## Rispettare i colori forzati di sistema {#acc-forced-colors}
sintassi: @media (forced-colors: active)
cosa: Con la modalità a contrasto elevato di Windows il browser impone i suoi colori: usa parole chiave di sistema e bordi veri al posto di sfondi.
cerca: forced-colors high contrast alto contrasto windows colori sistema ButtonText CanvasText
livello: avanzato
vedi: css.acc-contrasto
ex: pl:css/css-rif-responsive-e-media-query#11

```html prepara
<button class="tasto">Invia</button>
```

```css
.tasto {
  padding: 8px 16px;
  border: 0;
  background: #2c6285;
  color: white;
}
@media (forced-colors: active) {
  .tasto {
    border: 2px solid ButtonText;
  }
}
```
