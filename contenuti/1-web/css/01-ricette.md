---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si cercano più spesso: centrare, colonne, schede, pulsanti, testi troncati.
---

## Centrare con grid e place-items {#centra-grid}
sintassi: display: grid; place-items: center
cosa: Centra uno o più figli in orizzontale e in verticale dentro il contenitore.
cerca: center centrare allineare verticale orizzontale al centro middle
concetto: web.centra-elemento
livello: base
vedi: css.centra-flex, css.grid-place-items
ex: rp:css/1#1

Il contenitore ha bisogno di un’altezza (qui `min-height`), altrimenti non c’è spazio in cui centrare.

```html prepara
<div class="riquadro"><strong>Al centro</strong></div>
```

```css
.riquadro {
  display: grid;
  place-items: center;
  min-height: 120px;
  outline: 1px dashed #8fa5b3;
}
```

## Centrare con flexbox {#centra-flex}
sintassi: display: flex; justify-content: center; align-items: center
cosa: Centra i figli nei due assi con flexbox, utile quando il contenitore è già flex.
cerca: center centrare flex allineare verticale orizzontale middle
concetto: web.centra-elemento
livello: base
vedi: css.centra-grid

```html prepara
<div class="riquadro"><span>Anna Bianchi</span></div>
```

```css
.riquadro {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 120px;
  outline: 1px dashed #8fa5b3;
}
```

## Centrare un blocco in orizzontale {#centra-blocco}
sintassi: width: 300px; margin-inline: auto
cosa: Un blocco con larghezza definita si centra con i margini laterali automatici.
cerca: margin auto center centrare orizzontale blocco larghezza
concetto: web.centra-elemento
livello: base
vedi: css.box-margin-auto

Senza una larghezza (o `max-width`) il blocco occupa già tutta la riga e non c’è niente da centrare.

```html prepara
<div class="scheda">Marco Conti</div>
```

```css
.scheda {
  width: 200px;
  margin-inline: auto;
  padding: 12px;
  background: #2c628533;
}
```

## Colonna centrata di larghezza massima {#colonna-centrata}
sintassi: width: min(700px, 100% - 32px); margin-inline: auto
cosa: Una colonna di testo larga al massimo 700 pixel, con un po’ di margine sui telefoni.
cerca: container larghezza massima pagina centrata contenitore responsive wrapper
livello: base
vedi: css.unita-min
ex: rp:css/1#2

```html prepara
<div class="pagina">Contenuto della pagina</div>
```

```css
.pagina {
  width: min(700px, 100% - 32px);
  margin-inline: auto;
  padding: 10px;
  background: #2c628533;
}
```

## Tre colonne uguali {#colonne-uguali}
sintassi: display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px
cosa: Divide lo spazio in tre colonne della stessa larghezza, con uno spazio fisso tra l’una e l’altra.
cerca: colonne columns layout griglia uguali tre column grid
concetto: web.colonne-uguali
livello: base
vedi: css.grid-repeat

```html prepara
<div class="colonne"><p>Famiglia</p><p>Amici</p><p>Lavoro</p></div>
```

```css
.colonne {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.colonne p {
  margin: 0;
  padding: 12px;
  background: #2c628533;
}
```

## Griglia di schede che si adatta {#griglia-schede}
sintassi: grid-template-columns: repeat(auto-fill, minmax(min(130px, 100%), 1fr))
cosa: Mette in riga tutte le schede che ci stanno e va a capo da sola, senza regole per ogni schermo.
cerca: card responsive griglia auto-fill minmax colonne adattive layout
concetto: web.griglia-adattiva
livello: medio
vedi: css.grid-auto-fill
ex: rp:css/1#3

```html prepara
<div class="griglia"><p>Anna</p><p>Marco</p><p>Sara</p><p>Luca</p><p>Elena</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(130px, 100%), 1fr));
  gap: 12px;
}
.griglia p {
  margin: 0;
  padding: 18px;
  background: #2c628533;
}
```

## Menu laterale e contenuto {#barra-laterale}
sintassi: grid-template-columns: 140px minmax(0, 1fr)
cosa: Il menu ha una larghezza fissa e il contenuto prende tutto lo spazio che resta.
cerca: sidebar layout due colonne menu fisso pagina aside
livello: base
vedi: css.grid-minmax-zero
ex: rp:css/1#5

```html prepara
<div class="app"><nav>Menu</nav><main>Contenuto</main></div>
```

```css
.app {
  display: grid;
  grid-template-columns: 140px minmax(0, 1fr);
  gap: 16px;
}
.app > * {
  padding: 14px;
  background: #2c628533;
}
```

## Titolo a sinistra, pulsanti a destra {#testata-spazio-tra}
sintassi: display: flex; justify-content: space-between; align-items: center
cosa: La testata di quasi ogni pagina: titolo da una parte, azioni dall’altra, anche quando va a capo.
cerca: header barra testata space-between azioni toolbar navbar
livello: base
vedi: css.flex-space-between
ex: rp:css/1#4

```html prepara
<div class="testata"><strong>Contatti</strong><span><button>Nuovo</button></span></div>
```

```css
.testata {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
```

## Piè di pagina sempre in fondo {#footer-in-fondo}
sintassi: display: flex; flex-direction: column; min-height: 100dvh
cosa: Tiene il footer in fondo alla finestra anche quando il contenuto è poco.
cerca: footer basso sticky footer pagina corta altezza finestra
livello: medio
vedi: css.flex-margin-auto
ex: rp:css/1#6

Il margine superiore automatico spinge il footer verso il basso. In una pagina vera `min-height` vale `100dvh`.

```html prepara
<div class="pagina"><main>Poco testo</main><footer>In fondo</footer></div>
```

```css
.pagina {
  display: flex;
  flex-direction: column;
  min-height: 160px;
  outline: 1px dashed #8fa5b3;
}
.pagina footer {
  margin-top: auto;
}
```

## Barra in alto che resta visibile {#barra-fissa}
sintassi: position: sticky; top: 0
cosa: La barra scorre con la pagina finché arriva in cima, poi resta lì mentre il resto scorre.
cerca: header fisso sticky navbar fixed intestazione top scroll
livello: base

`sticky` non cambia il flusso della pagina; `fixed` invece toglie la barra dal flusso e serve un margine per il contenuto sotto.

```html prepara
<div class="finestra"><header class="barra">Rubrica</header><p>Anna Bianchi</p><p>Marco Conti</p><p>Giulia Amato</p><p>Luca Ferri</p><p>Sara Bruni</p></div>
```

```css
.finestra {
  height: 120px;
  overflow: auto;
}
.barra {
  position: sticky;
  top: 0;
  padding: 8px;
  background: #1f4a66;
  color: white;
}
```

## Scheda con ombra e angoli arrotondati {#scheda-card}
sintassi: border-radius: 12px; box-shadow: 0 2px 8px #0003
cosa: Una scheda (card) classica: sfondo, spazio interno, bordo sottile, angoli arrotondati e ombra leggera.
cerca: card riquadro box ombra shadow bordo contenitore pannello
livello: base

```html prepara
<article class="scheda"><h3>Anna Bianchi</h3><p>anna@example.com</p></article>
```

```css
.scheda {
  max-width: 260px;
  padding: 16px;
  border: 1px solid #d5dde3;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 8px #0003;
}
.scheda h3 {
  margin: 0 0 4px;
}
```

## Pulsante con tutti gli stati {#pulsante-stati}
sintassi: .bottone:hover, .bottone:focus-visible, .bottone:disabled
cosa: Un pulsante con passaggio del mouse, anello di focus per la tastiera e aspetto da disabilitato.
cerca: button bottone hover focus disabled stati tastiera pulsante
livello: base
ex: rp:css/1#9

```html prepara
<button class="bottone">Salva</button> <button class="bottone" disabled>Spento</button>
```

```css
.bottone {
  padding: 10px 18px;
  border: 0;
  border-radius: 8px;
  color: white;
  background: #2c6285;
  font: inherit;
  cursor: pointer;
}
.bottone:hover { background: #1f4a66; }
.bottone:focus-visible { outline: 3px solid #e2a400; outline-offset: 2px; }
.bottone:disabled { opacity: 0.5; cursor: default; }
```

## Testo su una riga con i puntini {#testo-puntini}
sintassi: overflow: hidden; text-overflow: ellipsis; white-space: nowrap
cosa: Se il testo non ci sta in una riga, lo taglia e aggiunge i puntini di sospensione.
cerca: ellipsis troncare tagliare testo lungo puntini truncate overflow
concetto: web.testo-troncato
livello: base
vedi: css.text-overflow
ex: rp:css/1#7

Servono tutte e tre le proprietà e una larghezza limitata: senza `nowrap` il testo andrebbe a capo.

```html prepara
<div class="riga">Un nome davvero molto lungo che non ci sta</div>
```

```css
.riga {
  width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

## Testo troncato dopo due righe {#testo-due-righe}
sintassi: display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical
cosa: Mostra al massimo due righe di testo e chiude con i puntini la parte che non ci sta.
cerca: line-clamp troncare righe multiriga ellipsis anteprima riassunto
concetto: web.testo-troncato
vedi: css.testo-puntini
livello: medio
ex: rp:css/1#8

Qui i prefissi `-webkit-` servono ancora: sono la forma supportata da tutti i browser.

```html prepara
<div class="sunto">Questa nota è lunga e occupa più di due righe, quindi il resto viene nascosto dopo i puntini.</div>
```

```css
.sunto {
  width: 220px;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}
```

## Immagine che riempie il riquadro {#immagine-riempie}
sintassi: width: 100%; aspect-ratio: 16 / 9; object-fit: cover
cosa: Adatta una foto a un riquadro di proporzioni fisse ritagliandola, senza deformarla.
cerca: cover immagine foto ritaglio crop object-fit proporzioni thumbnail
livello: base
vedi: css.box-aspect-ratio
ex: rp:css/1#10

```html prepara
<div style="width:200px"><img alt="" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Crect width=%22100%22 height=%22100%22 fill=%22teal%22/%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2240%22 fill=%22gold%22/%3E%3C/svg%3E"></div>
```

```css
img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 8px;
}
```

## Riquadro con proporzioni 16:9 {#riquadro-16-9}
sintassi: aspect-ratio: 16 / 9
cosa: Un blocco che mantiene il rapporto 16 a 9 al variare della larghezza, utile per video e anteprime.
cerca: aspect-ratio ratio video proporzioni rapporto embed iframe
livello: base
vedi: css.box-aspect-ratio

```html prepara
<div class="video">Anteprima</div>
```

```css
.video {
  width: 100%;
  max-width: 320px;
  aspect-ratio: 16 / 9;
  background: #1f4a66;
  color: white;
}
```

## Avatar con le iniziali {#avatar-iniziali}
sintassi: width: 46px; aspect-ratio: 1; border-radius: 50%
cosa: Un cerchio colorato con le iniziali di un contatto al centro.
cerca: avatar cerchio tondo iniziali rubrica profilo circle round
livello: base
ex: rp:css/1#11

```html prepara
<span class="avatar">AB</span>
```

```css
.avatar {
  display: grid;
  place-items: center;
  width: 46px;
  aspect-ratio: 1;
  border-radius: 50%;
  color: white;
  background: #8d5a06;
}
```

## Etichetta arrotondata (badge) {#badge}
sintassi: padding: 2px 10px; border-radius: 999px
cosa: Una piccola etichetta a pillola per stati e categorie, come Famiglia o Lavoro.
cerca: badge tag pillola etichetta chip stato categoria pill
livello: base

```html prepara
<span class="badge">Famiglia</span> <span class="badge">Lavoro</span>
```

```css
.badge {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  color: #1f4a66;
  background: #2c628533;
}
```

## Tabella a righe alternate {#tabella-zebra}
sintassi: tbody tr:nth-child(even) { background: colore }
cosa: Colora una riga sì e una no, e unisce i bordi delle celle in un solo filo.
cerca: zebra striping tabella righe alterne table border-collapse nth-child
livello: base
vedi: css.ps-nth-odd

```html prepara
<table class="rubrica"><tbody><tr><td>Anna Bianchi</td><td>333 000 0101</td></tr><tr><td>Marco Conti</td><td>333 000 0102</td></tr><tr><td>Giulia Amato</td><td>333 000 0103</td></tr></tbody></table>
```

```css
.rubrica {
  border-collapse: collapse;
}
.rubrica td {
  padding: 6px 12px;
  border-bottom: 1px solid #d5dde3;
}
.rubrica tr:nth-child(even) {
  background: #f1f5f8;
}
```

## Testo solo per i lettori di schermo {#solo-lettori-schermo}
sintassi: position: absolute; width: 1px; height: 1px; clip-path: inset(50%)
cosa: Nasconde un testo alla vista ma lo lascia leggere agli screen reader.
cerca: sr-only visually-hidden accessibilità screen reader nascosto a11y
livello: medio
ex: rp:css/1#12

Con `display: none` il testo sparirebbe anche per i lettori di schermo: qui serve invece ridurlo a un punto invisibile.

```html prepara
<button>✕ <span class="solo-voce">Chiudi</span></button>
```

```css
.solo-voce {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```

## Rotella di attesa {#rotella-attesa}
sintassi: animation: gira 0.8s linear infinite
cosa: Un cerchio con un bordo colorato che ruota, da mostrare mentre arrivano i dati.
cerca: spinner loading caricamento attesa animation ruota loader
livello: medio
vedi: css.anim-keyframes, css.anim-iterazioni
ex: rp:css/1#13

```html prepara
<div class="attesa"></div>
```

```css
.attesa {
  width: 32px;
  aspect-ratio: 1;
  border: 4px solid #c7d5de;
  border-top-color: #2c6285;
  border-radius: 50%;
  animation: gira 0.8s linear infinite;
}
@keyframes gira {
  to { rotate: 1turn; }
}
```

## Regole di partenza per ogni progetto {#reset-iniziale}
sintassi: *, *::before, *::after { box-sizing: border-box }
cosa: Un piccolo reset: box-sizing uniforme, margine del body azzerato, immagini fluide e controlli che ereditano il font.
cerca: reset normalize base punto di partenza stile iniziale boilerplate
livello: base
vedi: css.box-sizing-globale
ex: rp:css/1#14

```html prepara
<p>Testo di prova</p><img alt="" width="40" height="40" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 10 10%22%3E%3Crect width=%2210%22 height=%2210%22 fill=%22teal%22/%3E%3C/svg%3E">
```

```css
*, *::before, *::after {
  box-sizing: border-box;
}
body {
  margin: 0;
  line-height: 1.5;
}
img, svg, video {
  display: block;
  max-width: 100%;
}
button, input, select, textarea {
  font: inherit;
}
```
