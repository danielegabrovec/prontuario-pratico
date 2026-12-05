---
argomento: posizionamento
titolo: Posizionamento e sovrapposizione
intro: position, inset, z-index e contesti di impilamento, float, aspect-ratio e object-fit.
---

## Posizione normale {#pos-static}
sintassi: position: static
cosa: È il valore predefinito: l’elemento segue il flusso e ignora `top`, `right`, `bottom`, `left` e `z-index`.
cerca: position static predefinito flusso normale inset ignorato reset
livello: base
vedi: css.pos-relative
ex: pl:css/css-rif-posizione-e-sovrapposizione#1

Serve soprattutto per annullare un `position` impostato altrove.

```html prepara
<div class="scatola">Resta dov’è</div>
```

```css
.scatola {
  position: static;
  top: 40px;
  left: 40px;
  padding: 12px;
  background: #2c628533;
}
```

## Spostare senza toccare i vicini {#pos-relative}
sintassi: position: relative; top: valore; left: valore
cosa: Sposta l’elemento rispetto alla sua posizione normale; lo spazio originale resta occupato e i vicini non si muovono.
cerca: position relative offset spostare top left riferimento antenato
livello: base
vedi: css.pos-absolute, css.pos-static
ex: pl:css/css-rif-posizione-e-sovrapposizione#2

Si usa spesso solo per fare da riferimento ai figli con `position: absolute`.

```html prepara
<p class="riga">Anna</p><p class="riga spostata">Marco</p><p class="riga">Giulia</p>
```

```css
.riga {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
.spostata {
  position: relative;
  top: 6px;
  left: 24px;
}
```

## Posizionare rispetto al genitore {#pos-absolute}
sintassi: position: absolute; top: valore; right: valore
cosa: Toglie l’elemento dal flusso e lo colloca rispetto all’antenato posizionato più vicino, di solito uno con `position: relative`.
cerca: position absolute angolo badge sovrapporre antenato posizionato fuori flusso
livello: base
vedi: css.pos-relative, css.pos-inset
ex: pl:css/css-rif-posizione-e-sovrapposizione#3

Senza un antenato posizionato il riferimento diventa la pagina intera.

```html prepara
<div class="scheda">Anna Bianchi<span class="nuovo">Nuovo</span></div>
```

```css
.scheda {
  position: relative;
  padding: 24px;
  background: #2c628533;
}
.nuovo {
  position: absolute;
  top: 6px;
  right: 6px;
  padding: 2px 8px;
  background: #c0392b;
  color: white;
}
```

## Coprire tutto il genitore {#pos-copri-genitore}
sintassi: position: absolute; inset: 0
cosa: Un figlio assoluto con `inset: 0` si estende fino ai quattro bordi del genitore posizionato: utile per veli e sovrapposizioni.
cerca: overlay velo copre cover pieno inset 0 oscurare sovrapposizione
livello: base
vedi: css.pos-inset

```html prepara
<div class="foto"><div class="velo"></div></div>
```

```css
.foto {
  position: relative;
  height: 100px;
  background: linear-gradient(135deg, #2c6285, #7fb3d5);
}
.velo {
  position: absolute;
  inset: 0;
  background: #00000066;
}
```

## Fissare alla finestra {#pos-fixed}
sintassi: position: fixed; bottom: valore; right: valore
cosa: L’elemento resta fermo nella finestra anche quando scorri la pagina; non occupa spazio nel flusso.
cerca: position fixed fisso barra pulsante flottante viewport scorrimento chat
livello: base
vedi: css.pos-sticky
ex: pl:css/css-rif-posizione-e-sovrapposizione#4

Un antenato con `transform`, `filter` o `perspective` diventa il riferimento al posto della finestra.

```html prepara
<button class="aiuto">Aiuto</button>
```

```css
.aiuto {
  position: fixed;
  bottom: 16px;
  right: 16px;
  padding: 10px 16px;
  border: 0;
  border-radius: 999px;
  background: #2c6285;
  color: white;
}
```

## Restare in alto durante lo scorrimento {#pos-sticky}
sintassi: position: sticky; top: valore
cosa: L’elemento scorre normalmente finché raggiunge la soglia indicata, poi si blocca lì dentro il suo contenitore.
cerca: sticky appiccicoso intestazione fissa scorrimento top soglia titolo di sezione
livello: base
vedi: css.pos-sticky-tabella, css.pos-fixed
ex: pl:css/css-rif-posizione-e-sovrapposizione#5

Non funziona senza una soglia (`top`, `bottom`…) o se un antenato ha `overflow: hidden`.

```html prepara
<div class="elenco"><h3>Amici</h3><p>Luca</p><p>Sara</p><p>Paolo</p><p>Elena</p></div>
```

```css
.elenco {
  height: 100px;
  overflow: auto;
}
.elenco h3 {
  position: sticky;
  top: 0;
  margin: 0;
  background: #e8f0f5;
}
```

## Intestazione di tabella che resta visibile {#pos-sticky-tabella}
sintassi: th { position: sticky; top: 0 }
cosa: Le celle `th` con `sticky` restano in alto mentre scorri le righe di una tabella lunga in un contenitore con altezza fissa.
cerca: sticky table thead intestazione tabella scorrevole colonna fissa
livello: medio
vedi: css.pos-sticky

```html prepara
<div class="tabella"><table><thead><tr><th>Nome</th></tr></thead><tbody><tr><td>Anna</td></tr><tr><td>Marco</td></tr><tr><td>Giulia</td></tr><tr><td>Luca</td></tr></tbody></table></div>
```

```css
.tabella {
  max-height: 80px;
  overflow: auto;
}
th {
  position: sticky;
  top: 0;
  background: #2c6285;
  color: white;
}
```

## Distanze dai bordi: inset {#pos-inset}
sintassi: inset: alto destra basso sinistra
cosa: Abbreviazione di `top`, `right`, `bottom` e `left`, con le stesse regole di `margin`: da uno a quattro valori.
cerca: inset top right bottom left abbreviazione shorthand bordi posizionato
livello: base
vedi: css.pos-inset-logico
ex: pl:css/css-rif-posizione-e-sovrapposizione#6

```html prepara
<div class="cornice"><div class="interno"></div></div>
```

```css
.cornice {
  position: relative;
  height: 80px;
  background: #2c628533;
}
.interno {
  position: absolute;
  inset: 10px 20px;
  background: #2c6285;
}
```

## Distanze logiche: inset-inline e inset-block {#pos-inset-logico}
sintassi: inset-inline-start: valore; inset-block-end: valore
cosa: Come `left` e `top`, ma seguono la direzione di scrittura: a destra per l’arabo, a sinistra per l’italiano.
cerca: inset-inline inset-block logical proprietà logiche rtl start end
livello: medio
vedi: css.pos-inset, css.box-proprieta-logiche

```html prepara
<div class="riquadro"><span class="tag">Lavoro</span></div>
```

```css
.riquadro {
  position: relative;
  height: 60px;
  background: #2c628533;
}
.tag {
  position: absolute;
  inset-inline-end: 8px;
  inset-block-start: 8px;
  background: #2c6285;
  color: white;
  padding: 2px 8px;
}
```

## Centrare un elemento posizionato {#pos-centra-assoluto}
sintassi: position: absolute; inset: 0; margin: auto
cosa: Con larghezza e altezza definite, `inset: 0` e `margin: auto` centrano un figlio assoluto in entrambe le direzioni.
cerca: centrare absolute margin auto inset 0 modale finestra dialogo centro
concetto: web.centra-elemento
livello: base
vedi: css.centra-grid, css.pos-copri-genitore

Se non conosci le dimensioni usa `top: 50%; left: 50%; transform: translate(-50%, -50%)`.

```html prepara
<div class="fondo"><div class="finestra">Centro</div></div>
```

```css
.fondo {
  position: relative;
  height: 120px;
  background: #2c628533;
}
.finestra {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 100px;
  height: 40px;
  background: white;
}
```

## Ordine di sovrapposizione {#pos-z-index}
sintassi: z-index: numero
cosa: Decide quale elemento sta sopra quando due si sovrappongono: il numero più alto vince, anche negativo; vale per elementi posizionati e figli flex o grid.
cerca: z-index sopra sotto livello sovrapposizione strati stacking order
concetto: web.sovrapposizione
livello: base
vedi: css.pos-stacking, css.pos-isolation
ex: pl:css/css-rif-posizione-e-sovrapposizione#7

```html prepara
<div class="coppia"><div class="a">A</div><div class="b">B</div></div>
```

```css
.coppia {
  position: relative;
  height: 80px;
}
.a, .b {
  position: absolute;
  width: 60px;
  height: 60px;
}
.a { left: 0; background: #2c6285; z-index: 2; }
.b { left: 30px; top: 20px; background: #c0392b; }
```

## Contesto di impilamento {#pos-stacking}
sintassi: position: relative; z-index: 0
cosa: Un elemento con `z-index` crea un contesto: i suoi figli si ordinano solo al suo interno e non superano gli elementi esterni a esso.
cerca: stacking context contesto impilamento z-index bloccato opacity transform
livello: medio
vedi: css.pos-isolation, css.pos-z-index

Anche `opacity` minore di 1, `transform` e `filter` creano un contesto di impilamento.

```html prepara
<div class="gruppo"><div class="alto">9999</div></div><div class="altro">Sopra</div>
```

```css
.gruppo {
  position: relative;
  z-index: 1;
  height: 50px;
  background: #2c628533;
}
.alto {
  position: relative;
  z-index: 9999;
}
.altro {
  position: relative;
  z-index: 2;
  margin-top: -30px;
}
```

## Isolare i livelli di un componente {#pos-isolation}
sintassi: isolation: isolate
cosa: Crea un contesto di impilamento senza bisogno di `position` né `z-index`, così i `z-index` interni non escono dal componente.
cerca: isolation isolate stacking context componente z-index confinato
livello: medio
vedi: css.pos-stacking

```html prepara
<div class="widget"><span class="sotto">Dietro</span></div>
```

```css
.widget {
  isolation: isolate;
  position: relative;
  padding: 12px;
  background: #2c628533;
}
.sotto {
  position: relative;
  z-index: -1;
  background: #ffe08a;
}
```

## Far scorrere il testo attorno a un blocco {#pos-float}
sintassi: float: left | right
cosa: Sposta l’elemento a sinistra o a destra e il testo successivo gli scorre attorno; oggi si usa per le immagini nel testo, non per i layout.
cerca: float left right galleggiare immagine testo attorno
livello: base
vedi: css.pos-clear, css.box-flow-root

```html prepara
<div class="articolo"><div class="foto"></div><p>Il testo scorre attorno al riquadro alla sua sinistra e va a capo sotto di esso.</p></div>
```

```css
.foto {
  float: left;
  width: 60px;
  height: 60px;
  margin: 0 12px 4px 0;
  background: #2c6285;
}
.articolo {
  width: 260px;
}
```

## Riprendere sotto un float {#pos-clear}
sintassi: clear: left | right | both
cosa: Obbliga l’elemento a stare sotto i float precedenti del lato indicato; `both` li evita tutti.
cerca: clear both float annullare piè di pagina dopo i float
livello: medio
vedi: css.pos-float

```html prepara
<div class="laterale">Lato</div><p class="sotto">Sotto i float</p>
```

```css
.laterale {
  float: right;
  width: 80px;
  height: 60px;
  background: #2c628533;
}
.sotto {
  clear: both;
  background: #ffe08a;
}
```

## Testo attorno a una forma {#pos-shape-outside}
sintassi: shape-outside: circle(50%)
cosa: Con un float, fa seguire al testo il contorno di una forma (cerchio, poligono) invece del rettangolo dell’elemento.
cerca: shape-outside circle polygon forma testo curva float ritaglio
livello: avanzato
vedi: css.pos-float

```html prepara
<div class="pagina"><div class="tondo"></div><p>Testo che aggira un cerchio invece di un rettangolo, seguendo la curva del bordo.</p></div>
```

```css
.pagina {
  width: 260px;
}
.tondo {
  float: left;
  width: 80px;
  height: 80px;
  margin-right: 12px;
  border-radius: 50%;
  background: #2c6285;
  shape-outside: circle(50%);
}
```

## Riservare lo spazio di un’immagine {#pos-aspect-auto}
sintassi: aspect-ratio: auto larghezza / altezza
cosa: Con `auto` il browser usa le proporzioni reali dell’immagine appena la conosce; prima del caricamento usa quelle indicate, senza salti di layout.
cerca: aspect-ratio auto layout shift CLS immagine caricamento riserva spazio
livello: avanzato
vedi: css.box-aspect-ratio

```html prepara
<img class="miniatura" alt="Segnaposto" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='90'%3E%3Crect width='160' height='90' fill='%232c6285'/%3E%3C/svg%3E">
```

```css
.miniatura {
  width: 200px;
  height: auto;
  aspect-ratio: auto 16 / 9;
}
```

## Riempire il riquadro con l’immagine {#pos-object-fit-cover}
sintassi: object-fit: cover
cosa: Ridimensiona l’immagine per coprire tutto il riquadro, mantenendo le proporzioni e tagliando quello che sporge.
cerca: object-fit cover ritaglio immagine riquadro riempire copertina miniatura
livello: base
vedi: css.pos-object-fit-contain, css.pos-object-position, css.immagine-riempie
ex: pl:css/css-rif-tabelle-liste-e-immagini#5

```html prepara
<img class="foto" alt="Segnaposto" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='100'%3E%3Crect width='300' height='100' fill='%232c6285'/%3E%3Ccircle cx='150' cy='50' r='40' fill='%23ffe08a'/%3E%3C/svg%3E">
```

```css
.foto {
  width: 120px;
  height: 120px;
  object-fit: cover;
}
```

## Mostrare l’immagine intera {#pos-object-fit-contain}
sintassi: object-fit: contain
cosa: Rimpicciolisce l’immagine finché sta tutta nel riquadro: nessun taglio, ma possono restare bande vuote ai lati.
cerca: object-fit contain scale-down intera bande logo adattare
livello: base
vedi: css.pos-object-fit-cover

Con `scale-down` l’immagine non viene mai ingrandita oltre la sua dimensione reale.

```html prepara
<img class="logo" alt="Segnaposto" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='100'%3E%3Crect width='300' height='100' fill='%232c6285'/%3E%3C/svg%3E">
```

```css
.logo {
  width: 120px;
  height: 120px;
  object-fit: contain;
  background: #e8f0f5;
}
```

## Scegliere la parte visibile dell’immagine {#pos-object-position}
sintassi: object-position: orizzontale verticale
cosa: Con `cover` o `none` decide quale parte dell’immagine resta visibile: `top`, `left`, `50% 20%`.
cerca: object-position cover focus punto ritaglio volto top center
livello: medio
vedi: css.pos-object-fit-cover

```html prepara
<img class="ritratto" alt="Segnaposto" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='300'%3E%3Crect width='100' height='300' fill='%232c6285'/%3E%3Ccircle cx='50' cy='40' r='30' fill='%23ffe08a'/%3E%3C/svg%3E">
```

```css
.ritratto {
  width: 100px;
  height: 100px;
  object-fit: cover;
  object-position: top;
}
```
