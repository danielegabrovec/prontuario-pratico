---
argomento: box
titolo: Box model, dimensioni e display
intro: Contenuto, spazio interno, bordo e margine di ogni elemento; larghezze, overflow e tipi di display.
---

## Le quattro parti di un box {#box-modello}
cosa: Ogni elemento è un rettangolo fatto di contenuto, spazio interno (`padding`), bordo (`border`) e margine (`margin`).
cerca: box model modello scatola content padding border margin parti rettangolo
livello: base
vedi: css.box-sizing
ex: pl:css/css-rif-box-model#10

Con il valore predefinito `content-box` la larghezza indicata riguarda solo il contenuto: qui il box occupa 200 + 40 + 10 = 250 pixel.

```html prepara
<div class="scheda">Anna Bianchi</div>
```

```css
.scheda {
  width: 200px;
  padding: 20px;
  border: 5px solid #1f4a66;
  margin: 10px;
  background: #2c628533;
}
```

## Larghezza che include padding e bordo {#box-sizing}
sintassi: box-sizing: border-box
cosa: Con `border-box` `width` comprende anche spazio interno e bordo: le misure diventano quelle che si vedono.
cerca: border-box content-box dimensioni larghezza calcolo sizing totale
livello: base
vedi: css.box-sizing-globale
ex: pl:css/css-rif-box-model#1

```html prepara
<div class="scheda">Marco Conti</div>
```

```css
.scheda {
  box-sizing: border-box;
  width: 200px;
  padding: 20px;
  border: 5px solid #1f4a66;
  background: #2c628533;
}
```

## border-box per tutti gli elementi {#box-sizing-globale}
sintassi: *, *::before, *::after { box-sizing: border-box }
cosa: Il reset più usato: applica `border-box` a ogni elemento e pseudo-elemento della pagina.
cerca: reset globale box-sizing border-box universale tutti elementi inizio progetto
livello: base
vedi: css.box-sizing

```html prepara
<div class="a">A</div><div class="b">B</div>
```

```css
*, *::before, *::after {
  box-sizing: border-box;
}
.a, .b {
  width: 50%;
  padding: 16px;
  border: 2px solid #1f4a66;
}
```

## Aggiungere spazio interno (padding) {#box-padding}
sintassi: padding: valore
cosa: Aggiunge spazio tra il contenuto e il bordo; lo sfondo dell’elemento si estende anche sotto il padding.
cerca: padding spazio interno riempimento imbottitura distanza contenuto bordo
livello: base
vedi: css.box-padding-forma-breve
ex: pl:css/css-rif-box-model#4

```html prepara
<button class="pulsante">Salva</button>
```

```css
.pulsante {
  padding: 12px 24px;
  border: 0;
  color: white;
  background: #2c6285;
}
```

## Padding e margin: da uno a quattro valori {#box-padding-forma-breve}
sintassi: padding: alto destra basso sinistra
cosa: Con un valore vale per tutti i lati, con due per verticale e orizzontale, con quattro in senso orario dall’alto.
cerca: forma breve shorthand quattro valori lati top right bottom left senso orario
livello: base
vedi: css.box-padding, css.box-margin

```html prepara
<div class="riquadro">Giulia Amato</div>
```

```css
.riquadro {
  /* alto 4, destra 16, basso 8, sinistra 24 */
  padding: 4px 16px 8px 24px;
  /* verticale 12, orizzontale 0 */
  margin: 12px 0;
  background: #2c628533;
}
```

## Aggiungere spazio esterno (margin) {#box-margin}
sintassi: margin: valore
cosa: Crea spazio fuori dal bordo, tra l’elemento e i vicini; non ha sfondo.
cerca: margin margine spazio esterno distanza vicini separare elementi
livello: base
vedi: css.box-padding-forma-breve
ex: pl:css/css-rif-box-model#6

```html prepara
<p class="a">Primo</p><p class="b">Secondo</p>
```

```css
p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
.b {
  margin-top: 24px;
}
```

## Centrare con margin auto {#box-margin-auto}
sintassi: margin-inline: auto
cosa: I margini laterali automatici si dividono lo spazio libero e centrano un blocco con larghezza definita.
cerca: margin auto centrare blocco orizzontale larghezza max-width centrato
livello: base
vedi: css.centra-blocco
ex: pl:css/css-rif-box-model#7

```html prepara
<div class="colonna">Contenuto</div>
```

```css
.colonna {
  max-width: 320px;
  margin-inline: auto;
  padding: 12px;
  background: #2c628533;
}
```

## Margine negativo {#box-margin-negativo}
sintassi: margin-top: -valore
cosa: Un margine negativo tira l’elemento verso il vicino e può farli sovrapporre.
cerca: margin negativo sovrapporre tirare overlap spostare negative
livello: avanzato
vedi: css.box-margin

```html prepara
<div class="foto">Foto</div><div class="titolo">Titolo sulla foto</div>
```

```css
.foto {
  height: 80px;
  background: #1f4a66;
  color: white;
}
.titolo {
  margin-top: -30px;
  padding: 6px;
}
```

## Collasso dei margini verticali {#box-collasso-margini}
cosa: Il margine inferiore di un elemento e quello superiore del successivo non si sommano: vale il più grande.
cerca: margin collapse collasso margini verticali sommano spazio doppio
livello: medio
vedi: css.box-flow-root
ex: pl:css/css-rif-box-model#9

Qui tra i due paragrafi ci sono 20 pixel, non 40. Con flexbox e grid i margini non collassano.

```html prepara
<p>Primo</p><p>Secondo</p>
```

```css
p {
  margin: 20px 0;
  background: #2c628533;
}
```

## Disegnare un bordo {#box-border}
sintassi: border: spessore stile colore
cosa: Disegna il bordo con spessore, stile (`solid`, `dashed`, `dotted`) e colore.
cerca: border bordo linea contorno spessore solid dashed dotted cornice
livello: base
vedi: css.box-border-lato
ex: pl:css/css-rif-box-model#5

```html prepara
<div class="scheda">Luca Ferri</div>
```

```css
.scheda {
  padding: 12px;
  border: 2px dashed #2c6285;
}
```

## Bordo su un solo lato {#box-border-lato}
sintassi: border-bottom: spessore stile colore
cosa: Disegna il bordo solo sopra, sotto, a destra o a sinistra; per i lati logici esistono `border-inline` e `border-block`.
cerca: border-bottom border-left linea sotto separatore bordo singolo lato
livello: base
vedi: css.box-border

```html prepara
<h3 class="titolo">Amici</h3>
```

```css
.titolo {
  padding-bottom: 6px;
  border-bottom: 3px solid #e2a400;
}
```

## Arrotondare gli angoli {#box-border-radius}
sintassi: border-radius: raggio
cosa: Arrotonda gli angoli; con `50%` un quadrato diventa un cerchio e con un valore enorme un rettangolo diventa una pillola.
cerca: border-radius angoli arrotondati cerchio tondo pillola smussati rounded
livello: base
vedi: css.avatar-iniziali
ex: pl:css/css-rif-box-model#5

```html prepara
<div class="a">A</div><div class="b">Pillola</div>
```

```css
.a {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #2c6285;
}
.b {
  padding: 6px 16px;
  border-radius: 999px;
  background: #e2a400;
}
```

## Larghezza e altezza {#box-width-height}
sintassi: width: valore; height: valore
cosa: Fissa la dimensione del contenuto; con `auto` (il predefinito) la larghezza riempie il genitore e l’altezza segue il contenuto.
cerca: width height larghezza altezza dimensioni auto percentuale fissa
livello: base
vedi: css.box-max-width
ex: pl:css/css-rif-box-model#2

Una percentuale di `height` funziona solo se anche il genitore ha un’altezza definita.

```html prepara
<div class="colonna"><div class="meta">Metà</div></div>
```

```css
.colonna {
  width: 300px;
  background: #2c628533;
}
.meta {
  width: 50%;
  height: 60px;
  background: #2c6285;
}
```

## Larghezza massima {#box-max-width}
sintassi: max-width: valore
cosa: Limita la larghezza ma permette all’elemento di restringersi: è la base dei layout adattabili.
cerca: max-width massima limite responsive immagini fluide restringere
livello: base
vedi: css.box-width-height
ex: pl:css/css-rif-responsive-accessibile#7

Una larghezza fissa (`width: 600px`) sfora sugli schermi piccoli; `max-width: 600px` no.

```html prepara
<div class="testo">Un testo che su schermi larghi non supera i 24 caratteri di larghezza.</div>
```

```css
.testo {
  max-width: 24ch;
  background: #2c628533;
}
```

## Altezza minima {#box-min-height}
sintassi: min-height: valore
cosa: Fissa un’altezza di partenza ma lascia crescere l’elemento se il contenuto è più lungo.
cerca: min-height altezza minima riempire schermo cresce contenuto
livello: base
vedi: css.footer-in-fondo

Preferisci `min-height` a `height` per i contenitori di testo: con `height` il testo in più esce dal box.

```html prepara
<section class="vetrina">Poco testo</section>
```

```css
.vetrina {
  min-height: 120px;
  padding: 12px;
  background: #2c628533;
}
```

## Mantenere le proporzioni {#box-aspect-ratio}
sintassi: aspect-ratio: larghezza / altezza
cosa: Calcola l’altezza dalla larghezza (o il contrario) per mantenere un rapporto fisso.
cerca: aspect-ratio proporzioni rapporto quadrato 16/9 ratio immagine
concetto: web.proporzioni
livello: medio
vedi: css.riquadro-16-9
ex: pl:css/css-rif-box-model#3

```html prepara
<div class="quadro">1:1</div>
```

```css
.quadro {
  width: 120px;
  aspect-ratio: 1 / 1;
  background: #2c6285;
  color: white;
}
```

## Contenuto che esce dal box {#box-overflow}
sintassi: overflow: visible | hidden | scroll | auto
cosa: Decide che fare quando il contenuto è più grande del box: `hidden` lo taglia, `auto` aggiunge le barre di scorrimento solo se servono.
cerca: overflow scroll hidden auto barra scorrimento tagliare sfora
livello: base
vedi: css.box-overflow-x
ex: pl:css/css-rif-flusso-e-visibilita#5

```html prepara
<div class="elenco"><p>Anna</p><p>Marco</p><p>Giulia</p><p>Luca</p><p>Sara</p></div>
```

```css
.elenco {
  height: 70px;
  overflow: auto;
  border: 1px solid #8fa5b3;
}
```

## Scorrimento solo orizzontale {#box-overflow-x}
sintassi: overflow-x: auto
cosa: Rende scorrevole un contenuto largo, come una tabella, senza allargare la pagina.
cerca: overflow-x scroll orizzontale tabella larga mobile scorrimento
livello: medio
vedi: css.box-overflow
ex: pl:css/css-rif-responsive-accessibile#3

```html prepara
<div class="tabella"><table><tr><td>Anna Bianchi</td><td>anna@example.com</td><td>333 000 0101</td></tr></table></div>
```

```css
.tabella {
  width: 200px;
  overflow-x: auto;
}
.tabella table {
  white-space: nowrap;
}
```

## Taglio senza barre di scorrimento {#box-overflow-clip}
sintassi: overflow: clip
cosa: Taglia il contenuto come `hidden` ma senza creare un’area scorrevole: non si può scorrere nemmeno da codice.
cerca: overflow clip tagliare nascondere senza scroll hidden differenza
livello: avanzato
vedi: css.box-overflow

```html prepara
<div class="finestra"><p>Testo molto più alto della finestra, che viene tagliato.</p><p>Seconda riga</p></div>
```

```css
.finestra {
  width: 160px;
  height: 40px;
  overflow: clip;
  background: #2c628533;
}
```

## Elemento a blocco {#box-display-block}
sintassi: display: block
cosa: Occupa tutta la riga e va a capo prima e dopo; accetta larghezza, altezza e margini in tutte le direzioni.
cerca: display block blocco riga intera a capo div paragrafo
livello: base
vedi: css.box-display-inline
ex: pl:css/css-rif-flusso-e-visibilita#1

```html prepara
<a href="#a">Anna</a><a href="#b">Marco</a>
```

```css
a {
  display: block;
  padding: 6px;
  border-bottom: 1px solid #d5dde3;
}
```

## Elemento in linea {#box-display-inline}
sintassi: display: inline
cosa: Scorre dentro al testo come una parola: non accetta larghezza e altezza e i margini verticali non contano.
cerca: display inline in linea span testo scorre riga parola
livello: base
vedi: css.box-display-inline-block
ex: pl:css/css-rif-flusso-e-visibilita#2

```html prepara
<p>Il contatto <span class="evidenza">Anna Bianchi</span> è nel gruppo Amici.</p>
```

```css
.evidenza {
  padding: 2px 6px;
  background: #fff3cd;
}
```

## Blocco in linea {#box-display-inline-block}
sintassi: display: inline-block
cosa: Sta nella riga come una parola ma accetta larghezza, altezza e margini come un blocco.
cerca: inline-block blocco in linea pulsanti affiancati dimensioni riga
livello: base
vedi: css.box-display-block
ex: pl:css/css-rif-flusso-e-visibilita#3

```html prepara
<span class="chip">Famiglia</span><span class="chip">Amici</span><span class="chip">Lavoro</span>
```

```css
.chip {
  display: inline-block;
  width: 80px;
  margin: 0 4px;
  padding: 4px 0;
  text-align: center;
  background: #2c628533;
}
```

## Nascondere togliendo lo spazio {#box-display-none}
sintassi: display: none
cosa: Toglie l’elemento dalla pagina: non si vede, non occupa spazio e gli screen reader lo ignorano.
cerca: display none nascondere sparire rimuovere elemento nascosto hidden
concetto: web.nascondi
livello: base
vedi: css.box-visibility
ex: pl:css/css-rif-flusso-e-visibilita#4

```html prepara
<p>Visibile</p><p class="nascosto">Nascosto</p><p>Visibile</p>
```

```css
.nascosto {
  display: none;
}
```

## Nascondere mantenendo lo spazio {#box-visibility}
sintassi: visibility: hidden
cosa: Rende l’elemento invisibile ma lascia il buco al suo posto nel layout.
cerca: visibility hidden invisibile mantenere spazio buco nascondere layout
concetto: web.nascondi
livello: base
vedi: css.box-display-none

```html prepara
<p>Sopra</p><p class="invisibile">Invisibile</p><p>Sotto</p>
```

```css
.invisibile {
  visibility: hidden;
}
```

## Proprietà logiche: inline e block {#box-proprieta-logiche}
sintassi: margin-inline, padding-block, inline-size, block-size
cosa: Misure e spazi relativi alla direzione del testo invece che a destra e sinistra: si adattano alle lingue scritte da destra o in verticale.
cerca: logical properties inline block start end direzione rtl lingue inline-size
livello: medio
vedi: css.box-margin-auto
ex: pl:css/css-rif-unita-e-dimensioni#10

Nella scrittura orizzontale `inline` è l’asse orizzontale e `block` quello verticale.

```html prepara
<div class="scheda">Elena Costa</div>
```

```css
.scheda {
  inline-size: 200px;
  padding-inline: 20px;
  padding-block: 8px;
  margin-inline: auto;
  border-inline-start: 4px solid #e2a400;
}
```

## Disegnare un contorno che non sposta il layout {#box-outline}
sintassi: outline: spessore stile colore
cosa: Disegna una linea fuori dal bordo senza occupare spazio e senza spostare il layout; è ciò che si vede sul focus.
cerca: outline contorno focus anello offset linea esterna accessibilità
livello: medio
vedi: css.box-border
ex: pl:css/css-rif-box-model#8

Non togliere l’outline del focus senza metterne uno equivalente: chi usa la tastiera non vedrebbe più dove si trova.

```html prepara
<button class="pulsante">Salva</button>
```

```css
.pulsante {
  outline: 3px solid #e2a400;
  outline-offset: 3px;
}
```

## Contenere gli elementi flottanti {#box-flow-root}
sintassi: display: flow-root
cosa: Crea un contesto di formattazione nuovo: il box racchiude i figli flottanti e blocca il collasso dei margini.
cerca: flow-root clearfix float contenere flottanti collasso margini genitore
livello: avanzato
vedi: css.box-collasso-margini
ex: pl:css/css-rif-unita-e-dimensioni#16

```html prepara
<div class="scheda"><img class="foto" alt="" width="40" height="40" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 10 10%22%3E%3Crect width=%2210%22 height=%2210%22 fill=%22teal%22/%3E%3C/svg%3E">Testo accanto</div>
```

```css
.scheda {
  display: flow-root;
  border: 2px solid #2c6285;
}
.foto {
  float: left;
  margin-right: 8px;
}
```

## Togliere il box mantenendo i figli {#box-display-contents}
sintassi: display: contents
cosa: L’elemento non genera un box e i suoi figli si comportano come se fossero figli del suo genitore.
cerca: display contents wrapper trasparente figli genitore griglia flex
livello: avanzato
vedi: css.box-display-block

Non usarlo su elementi interattivi o semantici (pulsanti, liste, tabelle): in alcuni browser perdono il ruolo per l’accessibilità.

```html prepara
<div class="griglia"><div class="gruppo"><span>Anna</span><span>Marco</span></div><span>Sara</span></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}
.gruppo {
  display: contents;
}
```
