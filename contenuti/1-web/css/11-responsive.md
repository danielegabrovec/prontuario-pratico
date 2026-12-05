---
argomento: responsive
titolo: Layout adattabile
intro: Media query, mobile first, container query, immagini fluide e tipografia che si adatta.
---

## Regole per schermi larghi {#resp-min-width}
sintassi: @media (min-width: 40rem) { … }
cosa: Le regole dentro il blocco valgono solo quando la finestra è larga almeno quanto il valore indicato.
cerca: media query min-width breakpoint larghezza minima schermo largo desktop
concetto: web.media-query
livello: base
vedi: css.resp-mobile-first, css.resp-max-width
ex: pl:css/css-rif-responsive-e-media-query#1

```html prepara
<div class="pannello">Rubrica</div>
```

```css
.pannello {
  padding: 8px;
  background: #2c628533;
}
@media (min-width: 40rem) {
  .pannello {
    padding: 24px;
  }
}
```

## Regole per schermi stretti {#resp-max-width}
sintassi: @media (max-width: 40rem) { … }
cosa: Le regole valgono solo quando la finestra è larga al massimo quanto il valore: il contrario di `min-width`.
cerca: media query max-width schermo piccolo telefono desktop first larghezza massima
concetto: web.media-query
livello: base
vedi: css.resp-min-width
ex: pl:css/css-rif-responsive-e-media-query#2

```html prepara
<nav class="menu"><a href="#a">Anna</a><a href="#b">Marco</a></nav>
```

```css
.menu {
  display: flex;
  gap: 12px;
}
@media (max-width: 40rem) {
  .menu {
    flex-direction: column;
  }
}
```

## Approccio mobile first {#resp-mobile-first}
sintassi: stili base + @media (min-width: …) { … }
cosa: Scrivi prima lo stile per lo schermo piccolo, senza media query, e aggiungi con `min-width` solo quello che cambia sugli schermi più grandi.
cerca: mobile first approccio telefono progressivo breakpoint base responsive viewport
livello: base
vedi: css.resp-min-width
ex: pl:css/css-rif-responsive-e-media-query#1

Ricorda `<meta name="viewport" content="width=device-width, initial-scale=1">` nell’HTML: senza, i telefoni fingono di avere uno schermo largo.

```html prepara
<div class="contatti"><p>Anna</p><p>Marco</p><p>Giulia</p></div>
```

```css
.contatti {
  display: grid;
  gap: 8px;
}
@media (min-width: 30rem) {
  .contatti {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

## Intervallo di larghezze {#resp-intervallo}
sintassi: @media (400px <= width <= 800px)
cosa: La sintassi a intervallo usa `<=`, `>=`, `<` e `>` al posto di `min-width` e `max-width`: più corta e senza il problema dei decimali.
cerca: media range syntax width intervallo tra due larghezze min max operatori confronto
livello: medio
vedi: css.resp-min-width

```html prepara
<p class="avviso">Schermo medio</p>
```

```css
.avviso {
  display: none;
}
@media (400px <= width <= 800px) {
  .avviso {
    display: block;
    background: #ffe08a;
  }
}
```

## Breakpoint in em o rem {#resp-breakpoint-em}
sintassi: @media (min-width: 48em)
cosa: Con `em` o `rem` nelle media query il breakpoint segue la dimensione del testo scelta dall’utente, non solo i pixel dello schermo.
cerca: breakpoint em rem zoom testo accessibilità dimensione carattere media
livello: medio
vedi: css.resp-min-width, css.unita-rem

Nelle media query `1em` vale sempre quanto il carattere predefinito del browser, di solito 16px.

```html prepara
<main class="pagina">Contenuto</main>
```

```css
.pagina {
  max-width: 30em;
  margin: 0 auto;
}
@media (min-width: 48em) {
  .pagina {
    max-width: 44em;
  }
}
```

## Orientamento dello schermo {#resp-orientation}
sintassi: @media (orientation: landscape | portrait)
cosa: Distingue la finestra in orizzontale (`landscape`, più larga che alta) da quella in verticale (`portrait`).
cerca: orientation landscape portrait orizzontale verticale telefono ruotare
livello: medio
vedi: css.resp-min-width

```html prepara
<section class="galleria"><div>Anna</div><div>Marco</div></section>
```

```css
.galleria {
  display: grid;
  gap: 8px;
}
@media (orientation: landscape) {
  .galleria {
    grid-template-columns: 1fr 1fr;
  }
}
```

## Tema chiaro o scuro del sistema {#resp-color-scheme}
sintassi: @media (prefers-color-scheme: dark)
cosa: Applica le regole quando il sistema operativo o il browser dell’utente usa il tema scuro.
cerca: prefers-color-scheme dark mode tema scuro sistema automatico notte
concetto: web.tema-scuro
livello: base
vedi: css.var-tema-sistema, css.colore-light-dark
ex: pl:css/css-rif-responsive-e-media-query#4

```html prepara
<p class="scheda">Rubrica</p>
```

```css
.scheda {
  padding: 12px;
  background: white;
  color: #1f2933;
}
@media (prefers-color-scheme: dark) {
  .scheda {
    background: #1f2933;
    color: #e6edf2;
  }
}
```

## Rispettare chi riduce il movimento {#resp-reduced-motion}
sintassi: @media (prefers-reduced-motion: reduce)
cosa: Rileva chi ha chiesto al sistema meno animazioni: dentro il blocco togli o attenua transizioni e movimenti.
cerca: prefers-reduced-motion reduce animazioni vestibolare accessibilità movimento ridotto
livello: base
vedi: css.acc-movimento-ridotto, css.anim-animation
ex: pl:css/css-rif-responsive-e-media-query#5

```html prepara
<div class="pallina"></div>
```

```css
.pallina {
  width: 24px;
  height: 24px;
  background: #2c6285;
  animation: rimbalzo 1s infinite alternate;
}
@keyframes rimbalzo { to { translate: 0 20px; } }
@media (prefers-reduced-motion: reduce) {
  .pallina { animation: none; }
}
```

## Distinguere mouse e tocco: hover {#resp-hover}
sintassi: @media (hover: hover)
cosa: Applica l’effetto `:hover` solo ai dispositivi che possono davvero passare sopra un elemento, evitando effetti «incollati» sui telefoni.
cerca: hover hover none touch effetto mouse telefono dispositivo puntatore
livello: medio
vedi: css.resp-pointer
ex: pl:css/css-rif-responsive-e-media-query#9

```html prepara
<button class="pulsante">Chiama</button>
```

```css
.pulsante {
  padding: 8px 16px;
  background: #2c6285;
  color: white;
  border: 0;
}
@media (hover: hover) {
  .pulsante:hover {
    background: #1d4560;
  }
}
```

## Bersagli più grandi con il dito {#resp-pointer}
sintassi: @media (pointer: coarse)
cosa: `coarse` indica un puntatore poco preciso (il dito): ingrandisci pulsanti e link, `fine` indica il mouse.
cerca: pointer coarse fine tocco touch dito area cliccabile dimensione pulsante
livello: medio
vedi: css.resp-hover, css.acc-bersaglio-minimo

```html prepara
<a class="link" href="#a">Anna</a>
```

```css
.link {
  display: inline-block;
  padding: 4px 8px;
}
@media (pointer: coarse) {
  .link {
    padding: 12px 16px;
    min-height: 44px;
  }
}
```

## Più contrasto su richiesta {#resp-contrast}
sintassi: @media (prefers-contrast: more)
cosa: Rileva chi ha chiesto più contrasto al sistema: rafforza bordi e colori del testo.
cerca: prefers-contrast more less contrasto alto accessibilità bordi
livello: medio
vedi: css.acc-contrasto

```html prepara
<p class="nota">Nota</p>
```

```css
.nota {
  color: #52606d;
  border: 1px solid #cbd2d9;
}
@media (prefers-contrast: more) {
  .nota {
    color: black;
    border-color: black;
  }
}
```

## Schermi ad alta densità {#resp-resolution}
sintassi: @media (min-resolution: 2dppx)
cosa: Distingue gli schermi con più pixel fisici per pixel CSS (retina), per esempio per scegliere uno sfondo più nitido.
cerca: resolution dppx retina dpi alta densità schermo pixel ratio
livello: medio
vedi: css.resp-min-width

```html prepara
<div class="bordo">Nitido</div>
```

```css
.bordo {
  border: 1px solid #52606d;
  padding: 8px;
}
@media (min-resolution: 2dppx) {
  .bordo {
    border-width: 0.5px;
  }
}
```

## Combinare le condizioni {#resp-combina}
sintassi: @media (cond1) and (cond2), (cond3)
cosa: `and` richiede tutte le condizioni, la virgola ne accetta una qualsiasi (come «o»), `not` nega la query intera.
cerca: media and or not virgola combinare condizioni screen print query multipla
livello: medio
vedi: css.resp-intervallo

```html prepara
<p class="info">Info</p>
```

```css
.info {
  background: #2c628533;
}
@media screen and (min-width: 30rem) and (orientation: landscape),
  (min-width: 60rem) {
  .info {
    background: #ffe08a;
  }
}
```

## Immagini che non escono dal contenitore {#resp-immagine-fluida}
sintassi: img { max-width: 100%; height: auto }
cosa: L’immagine si riduce se il contenitore è stretto, ma non si ingrandisce oltre la sua dimensione, e mantiene le proporzioni.
cerca: immagini fluide responsive max-width 100% height auto adattabile img
livello: base
vedi: css.pos-object-fit-cover, css.resp-media-fluidi

```html prepara
<div class="colonna"><img alt="Segnaposto" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200'%3E%3Crect width='400' height='200' fill='%232c6285'/%3E%3C/svg%3E"></div>
```

```css
.colonna {
  width: 200px;
}
img {
  max-width: 100%;
  height: auto;
}
```

## Video e mappe incorporati {#resp-media-fluidi}
sintassi: iframe { width: 100%; aspect-ratio: 16 / 9 }
cosa: Un `iframe` o `video` incorporato prende tutta la larghezza e l’altezza si adegua alle proporzioni indicate.
cerca: iframe video embed mappa responsive aspect-ratio 16:9 youtube fluido
livello: medio
vedi: css.resp-immagine-fluida, css.box-aspect-ratio

```html prepara
<iframe class="video" title="Anteprima" srcdoc="<p>Anteprima</p>"></iframe>
```

```css
.video {
  display: block;
  width: 100%;
  max-width: 480px;
  aspect-ratio: 16 / 9;
  border: 0;
}
```

## Query sul contenitore {#resp-container-query}
sintassi: container-type: inline-size; @container (min-width: 30rem) { … }
cosa: Gli stili dei figli dipendono dalla larghezza del contenitore, non della finestra: il componente si adatta ovunque lo metti.
cerca: container query @container container-type inline-size componente responsive
concetto: web.container-query
livello: medio
vedi: css.resp-container-nome, css.resp-container-esempio
ex: pl:css/css-rif-responsive-e-media-query#7

Il contenitore deve avere una larghezza che non dipende dai figli: per questo `inline-size` isola quell’asse. Un elemento non può interrogare se stesso, solo i suoi discendenti.

```html prepara
<div class="scatola"><p class="voce">Anna Bianchi</p></div>
```

```css
.scatola {
  container-type: inline-size;
  width: 360px;
}
.voce {
  margin: 0;
}
@container (min-width: 300px) {
  .voce { font-size: 1.5rem; }
}
```

## Dare un nome al contenitore {#resp-container-nome}
sintassi: container-name: nome; @container nome (…)
cosa: Un nome permette di scegliere a quale contenitore antenato si riferisce la query, quando ce ne sono di annidati.
cerca: container-name nome contenitore annidati @container nominato query
livello: medio
vedi: css.resp-container-query, css.resp-container-abbreviato
ex: pl:css/css-rif-responsive-e-media-query#8

```html prepara
<aside class="barra"><p class="titolo">Gruppi</p></aside>
```

```css
.barra {
  container-name: laterale;
  container-type: inline-size;
  width: 240px;
}
.titolo {
  margin: 0;
}
@container laterale (min-width: 200px) {
  .titolo { text-transform: uppercase; }
}
```

## Contenitore in forma abbreviata {#resp-container-abbreviato}
sintassi: container: nome / inline-size
cosa: `container` imposta insieme nome e tipo: prima il nome, poi dopo la barra `container-type`.
cerca: container shorthand abbreviazione container-name container-type nome barra
livello: medio
vedi: css.resp-container-nome

```html prepara
<div class="scheda"><span class="etichetta">Lavoro</span></div>
```

```css
.scheda {
  container: scheda / inline-size;
  width: 300px;
}
@container scheda (width > 250px) {
  .etichetta {
    padding: 4px 12px;
    background: #2c628533;
  }
}
```

## Query a intervallo sul contenitore {#resp-container-intervallo}
sintassi: @container (200px < width < 500px)
cosa: Anche per i contenitori vale la sintassi a intervallo con `<`, `>` e `=`; `height` richiede `container-type: size`.
cerca: container query range intervallo width height size inline-size confronto
livello: avanzato
vedi: css.resp-container-query, css.resp-intervallo

```html prepara
<div class="riquadro"><p class="testo">Larghezza media</p></div>
```

```css
.riquadro {
  container-type: inline-size;
  width: 300px;
}
.testo {
  margin: 0;
}
@container (200px < width < 500px) {
  .testo { background: #ffe08a; }
}
```

## Scheda che cambia disposizione {#resp-container-esempio}
sintassi: @container (min-width: 28rem) { … }
cosa: Nella colonna stretta la scheda è in colonna; appena il contenitore è largo diventa una riga, ovunque la inserisci.
cerca: container query scheda card componente layout colonna riga adattabile esempio
livello: medio
vedi: css.resp-container-query

```html prepara
<div class="zona"><article class="scheda"><b>Anna</b><span>333 000 0101</span></article></div>
```

```css
.zona {
  container-type: inline-size;
}
.scheda {
  display: grid;
  gap: 4px;
}
@container (min-width: 28rem) {
  .scheda {
    grid-auto-flow: column;
    justify-content: space-between;
  }
}
```

## Misure proporzionali al contenitore {#resp-cqi}
sintassi: font-size: 5cqi
cosa: `cqi` è l’1% della larghezza del contenitore: un testo o un margine che seguono il componente, non la finestra.
cerca: cqi cqw cqb unità contenitore container query unit proporzionale larghezza
livello: avanzato
vedi: css.unita-container, css.resp-container-query

```html prepara
<div class="box"><h2 class="titolo">Elenco</h2></div>
```

```css
.box {
  container-type: inline-size;
  width: 50%;
}
.titolo {
  margin: 0;
  font-size: clamp(1rem, 8cqi, 2.5rem);
}
```

## Colori più ampi sugli schermi adatti {#resp-color-gamut}
sintassi: @media (color-gamut: p3)
cosa: Rileva gli schermi che mostrano colori più vivaci dello spazio sRGB, per usare `color(display-p3 …)` solo dove serve.
cerca: color-gamut p3 srgb colori vivaci display-p3 schermo wide gamut
livello: avanzato
vedi: css.colore-oklch

```html prepara
<p class="evidenza">Verde acceso</p>
```

```css
.evidenza {
  color: #00b050;
}
@media (color-gamut: p3) {
  .evidenza {
    color: color(display-p3 0 0.75 0.3);
  }
}
```
