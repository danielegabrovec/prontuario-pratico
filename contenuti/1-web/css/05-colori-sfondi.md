---
argomento: colori-sfondi
titolo: Colori, sfondi e gradienti
intro: I formati di colore, la trasparenza, le proprietà background e i gradienti.
---

## Colore del testo {#colore-testo}
sintassi: color: colore
cosa: Imposta il colore del testo; viene ereditato dai discendenti ed è anche il valore di `currentColor`.
cerca: color colore testo scrittura font foreground
livello: base
vedi: css.colore-currentcolor
ex: rp:css/4#1

```html prepara
<p class="avviso">Attenzione: numero non valido</p>
```

```css
.avviso {
  color: #b3261e;
}
```

## Colori con nome {#colore-nomi}
sintassi: color: red | teal | rebeccapurple | …
cosa: Il CSS conosce circa 150 nomi di colore in inglese; comodi per prove veloci, poco precisi per un progetto.
cerca: named colors nomi colore crimson teal tomato keyword inglese
livello: base
vedi: css.colore-hex

```html prepara
<span class="a">Teal</span> <span class="b">Crimson</span> <span class="c">Gold</span>
```

```css
.a { background: teal; color: white; }
.b { background: crimson; color: white; }
.c { background: gold; }
```

## Colore esadecimale {#colore-hex}
sintassi: #rrggbb
cosa: Tre coppie di cifre esadecimali per rosso, verde e blu; `#fff` è la forma abbreviata di `#ffffff`.
cerca: hex esadecimale hash cancelletto rgb colore web codice
livello: base
vedi: css.colore-hex-alfa, css.colore-rgb
ex: pl:css/css-rif-colori-e-sfondi#1

```html prepara
<p class="titolo">Rubrica</p>
```

```css
.titolo {
  color: #fff;
  background: #2c6285;
  padding: 8px;
}
```

## Esadecimale con trasparenza {#colore-hex-alfa}
sintassi: #rrggbbaa
cosa: Aggiungendo una quarta coppia di cifre si imposta l’opacità del colore: `80` è circa metà, `ff` è pieno.
cerca: hex alfa trasparenza 8 cifre rgba opacità #rrggbbaa semitrasparente
livello: medio
vedi: css.colore-rgb-alfa

```html prepara
<div class="velo">Velo scuro</div>
```

```css
.velo {
  padding: 16px;
  color: white;
  background: #1f4a66cc;
}
```

## rgb() {#colore-rgb}
sintassi: rgb(rosso verde blu)
cosa: Rosso, verde e blu da 0 a 255, separati da spazi; si può scrivere anche in percentuale.
cerca: rgb rosso verde blu componenti decimali 255 colore
livello: base
vedi: css.colore-rgb-alfa
ex: pl:css/css-rif-colori-e-sfondi#2

```html prepara
<p class="nota">Nota</p>
```

```css
.nota {
  color: rgb(255 255 255);
  background: rgb(44 98 133);
  padding: 8px;
}
```

## rgb() con trasparenza {#colore-rgb-alfa}
sintassi: rgb(rosso verde blu / alfa)
cosa: Dopo la barra si indica l’opacità da 0 a 1 oppure da 0% a 100%.
cerca: rgba alfa trasparenza alpha slash semitrasparente opacità colore
livello: base
vedi: css.colore-opacity-vs-alfa
ex: pl:css/css-rif-colori-e-sfondi#2

La forma con virgole `rgba(0, 0, 0, 0.5)` funziona ancora, ma questa è quella moderna.

```html prepara
<div class="velo">Velo</div>
```

```css
.velo {
  padding: 16px;
  color: white;
  background: rgb(0 0 0 / 50%);
}
```

## hsl() {#colore-hsl}
sintassi: hsl(tinta saturazione luminosità)
cosa: Descrive il colore con tinta (0–360 gradi sul cerchio), saturazione e luminosità in percentuale: facile da ritoccare a mano.
cerca: hsl tinta saturazione luminosità hue lightness chiaro scuro variante
livello: base
vedi: css.colore-oklch
ex: pl:css/css-rif-colori-e-sfondi#3

Per fare una variante più chiara o scura si cambia solo la luminosità.

```html prepara
<span class="a">Base</span> <span class="b">Chiaro</span> <span class="c">Scuro</span>
```

```css
span {
  padding: 6px 12px;
  color: white;
}
.a { background: hsl(205 50% 35%); }
.b { background: hsl(205 50% 50%); }
.c { background: hsl(205 50% 22%); }
```

## oklch() {#colore-oklch}
sintassi: oklch(luminosità croma tinta)
cosa: Un formato percettivo: a parità di luminosità i colori sembrano ugualmente chiari, ideale per palette coerenti.
cerca: oklch lab percettivo palette uniforme colori moderni oklab chroma
livello: avanzato
vedi: css.colore-hsl
ex: pl:css/css-rif-colori-e-sfondi#10

```html prepara
<span class="a">Blu</span> <span class="b">Verde</span> <span class="c">Rosso</span>
```

```css
span {
  padding: 6px 12px;
  color: white;
}
.a { background: oklch(45% 0.12 240); }
.b { background: oklch(45% 0.12 150); }
.c { background: oklch(45% 0.12 25); }
```

## Colore del testo anche nei bordi {#colore-currentcolor}
sintassi: border-color: currentColor
cosa: La parola chiave `currentColor` vale il colore del testo dell’elemento; bordi e icone SVG lo seguono.
cerca: currentcolor colore corrente testo bordo icona svg segue
livello: medio
vedi: css.colore-testo
ex: pl:css/css-rif-colori-e-sfondi#8

Di norma il bordo senza colore usa già `currentColor`.

```html prepara
<button class="etichetta">Nuovo</button>
```

```css
.etichetta {
  color: #2c6285;
  background: transparent;
  border: 2px solid currentColor;
  padding: 6px 14px;
}
```

## Colore trasparente {#colore-transparent}
sintassi: background: transparent
cosa: La parola chiave `transparent` è un colore del tutto invisibile; serve per togliere sfondo e bordo o come punto d’arrivo di un gradiente.
cerca: transparent trasparente invisibile togliere sfondo senza colore
livello: base
vedi: css.colore-rgb-alfa
ex: rp:css/4#5

```html prepara
<button class="fantasma">Annulla</button>
```

```css
.fantasma {
  color: #2c6285;
  background: transparent;
  border: 2px solid transparent;
  padding: 6px 14px;
}
```

## Opacità di un elemento {#colore-opacity}
sintassi: opacity: da 0 a 1
cosa: Rende trasparente l’intero elemento, contenuto compreso; `0` è invisibile ma occupa ancora lo spazio.
cerca: opacity opacità trasparenza dissolvenza fade semitrasparente elemento
livello: base
vedi: css.colore-opacity-vs-alfa
ex: rp:css/4#8

```html prepara
<button class="spento">Salva</button>
```

```css
.spento {
  padding: 8px 16px;
  opacity: 0.5;
}
```

## opacity o colore trasparente {#colore-opacity-vs-alfa}
cosa: `opacity` fa sbiadire anche il testo e i figli; un colore con alfa rende trasparente solo lo sfondo.
cerca: opacity rgba differenza testo sbiadito sfondo trasparente figli
livello: medio
vedi: css.colore-opacity, css.colore-rgb-alfa
ex: pl:css/css-rif-colori-e-sfondi#4

Non esiste modo di ripristinare l’opacità di un figlio dentro un genitore con `opacity` ridotta.

```html prepara
<div class="a"><p>Testo sbiadito</p></div><div class="b"><p>Testo pieno</p></div>
```

```css
.a {
  opacity: 0.5;
  background: #1f4a66;
}
.b {
  background: rgb(31 74 102 / 50%);
}
p {
  margin: 0;
  padding: 10px;
}
```

## Mescolare due colori {#colore-mix}
sintassi: color-mix(in srgb, colore1 percentuale, colore2)
cosa: Calcola un colore intermedio tra due, con la proporzione che indichi; utile per generare varianti da una variabile.
cerca: color-mix mescolare miscelare schiarire scurire variante colori intermedio
livello: medio
vedi: css.colore-relativo
ex: pl:css/css-rif-colori-e-sfondi#9

```html prepara
<span class="base">Base</span> <span class="chiaro">Chiaro</span> <span class="scuro">Scuro</span>
```

```css
:root {
  --marca: #2c6285;
}
span { padding: 6px 12px; color: black; }
.base { background: var(--marca); color: white; }
.chiaro { background: color-mix(in srgb, var(--marca) 40%, white); }
.scuro { background: color-mix(in srgb, var(--marca) 70%, black); color: white; }
```

## Ricavare un colore da un altro {#colore-relativo}
sintassi: hsl(from colore h s l / alfa)
cosa: La sintassi dei colori relativi parte da un colore e ne cambia i canali, per esempio la luminosità o la trasparenza.
cerca: relative color from relativo canali derivare modificare luminosità alfa
livello: avanzato
vedi: css.colore-mix

```html prepara
<span class="base">Base</span> <span class="chiaro">Più chiaro</span> <span class="velato">Velato</span>
```

```css
:root {
  --marca: #2c6285;
}
span { padding: 6px 12px; color: black; }
.base { background: var(--marca); color: white; }
.chiaro { background: hsl(from var(--marca) h s calc(l + 25)); }
.velato { background: hsl(from var(--marca) h s l / 40%); }
```

## Colore diverso per tema chiaro e scuro {#colore-light-dark}
sintassi: color: light-dark(colore-chiaro, colore-scuro)
cosa: Sceglie il primo colore con il tema chiaro e il secondo con il tema scuro; richiede `color-scheme: light dark`.
cerca: light-dark tema scuro dark mode color-scheme prefers-color-scheme automatico
livello: avanzato
concetto: web.tema-scuro
vedi: css.resp-color-scheme, css.var-tema-sistema

```html prepara
<p class="testo">Rubrica</p>
```

```css
:root {
  color-scheme: light dark;
}
.testo {
  color: light-dark(#1f2933, #e6edf2);
  background: light-dark(#ffffff, #1f2933);
  padding: 12px;
}
```

## Colore dei controlli nativi {#colore-accent-color}
sintassi: accent-color: colore
cosa: Colora casella di controllo, radio, intervallo e barra di avanzamento senza ridisegnarli da zero.
cerca: accent-color checkbox radio range progress controlli nativi colore modulo
livello: medio
vedi: css.colore-light-dark
ex: rp:css/4#9

```html prepara
<label><input type="checkbox" checked> Famiglia</label> <input type="range" value="60">
```

```css
input {
  accent-color: #2c6285;
}
```

## Colore di sfondo {#sfondo-colore}
sintassi: background-color: colore
cosa: Colora lo sfondo dell’elemento sotto contenuto, padding e bordo.
cerca: background-color sfondo colore riempimento fondo elemento
livello: base
vedi: css.sfondo-abbreviazione
ex: rp:css/4#1

```html prepara
<p class="evidenza">Anna Bianchi</p>
```

```css
.evidenza {
  padding: 8px;
  background-color: #fff3cd;
}
```

## Immagine di sfondo {#sfondo-immagine}
sintassi: background-image: url("file")
cosa: Mette un’immagine dietro il contenuto; per impostazione si ripete a mosaico partendo dall’angolo in alto a sinistra.
cerca: background-image url immagine sfondo texture pattern mosaico
livello: base
vedi: css.sfondo-repeat, css.sfondo-size
ex: pl:css/css-rif-colori-e-sfondi#5

Qui l’immagine è un piccolo SVG incluso come `data:` per non dipendere da un file. Con un’immagine vera si scrive il percorso, ad esempio `url("sfondo.jpg")`.

```html prepara
<div class="riquadro">Sfondo a pallini</div>
```

```css
.riquadro {
  height: 80px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Ccircle cx='10' cy='10' r='4' fill='%232c6285'/%3E%3C/svg%3E");
}
```

## Ripetizione dello sfondo {#sfondo-repeat}
sintassi: background-repeat: repeat | no-repeat | repeat-x | repeat-y
cosa: Stabilisce se l’immagine si ripete a mosaico o compare una volta sola.
cerca: background-repeat ripetere mosaico no-repeat tile ripetizione
livello: base
vedi: css.sfondo-immagine

```html prepara
<div class="riquadro">Un solo pallino</div>
```

```css
.riquadro {
  height: 80px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Ccircle cx='10' cy='10' r='8' fill='%232c6285'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
}
```

## Dimensione dello sfondo {#sfondo-size}
sintassi: background-size: cover | contain | larghezza altezza
cosa: Con `cover` l’immagine riempie tutto il box ritagliandosi, con `contain` ci sta intera lasciando spazi vuoti.
cerca: background-size cover contain ridimensionare adattare immagine sfondo scala
livello: base
vedi: css.sfondo-position
ex: pl:css/css-rif-colori-e-sfondi#11

```html prepara
<div class="copertina">Titolo</div>
```

```css
.copertina {
  height: 100px;
  color: white;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'%3E%3Crect width='10' height='10' fill='%232c6285'/%3E%3Ccircle cx='5' cy='5' r='3' fill='%23e2a400'/%3E%3C/svg%3E");
  background-size: cover;
}
```

## Posizione dello sfondo {#sfondo-position}
sintassi: background-position: orizzontale verticale
cosa: Sposta l’immagine nel box, con parole (`center`, `right top`), misure o percentuali.
cerca: background-position posizione allineare centrare immagine sfondo angolo
livello: base
vedi: css.sfondo-size
ex: pl:css/css-rif-colori-e-sfondi#11

```html prepara
<div class="riquadro">Punto in basso a destra</div>
```

```css
.riquadro {
  height: 100px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Ccircle cx='10' cy='10' r='8' fill='%23e2a400'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px bottom 8px;
}
```

## background in forma abbreviata {#sfondo-abbreviazione}
sintassi: background: colore immagine posizione / dimensione ripetizione
cosa: Una sola proprietà per colore, immagine, posizione, dimensione e ripetizione; le parti non scritte tornano al valore iniziale.
cerca: background shorthand abbreviazione tutto in una riga sfondo scorciatoia
livello: medio
vedi: css.sfondo-colore

Attenzione: scrivere `background: red` azzera anche un’immagine impostata prima nella stessa regola.

```html prepara
<div class="riquadro">Rubrica</div>
```

```css
.riquadro {
  height: 100px;
  background:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Ccircle cx='10' cy='10' r='6' fill='%23e2a400'/%3E%3C/svg%3E")
    no-repeat center / 40px #1f4a66;
}
```

## Sfondo fisso allo scorrimento {#sfondo-fisso}
sintassi: background-attachment: fixed
cosa: L’immagine resta ferma rispetto alla finestra mentre la pagina scorre: effetto parallasse semplice.
cerca: parallasse fixed background-attachment scorrimento sfondo fermo scroll
livello: avanzato
vedi: css.sfondo-immagine
ex: pl:css/css-rif-colori-e-sfondi#6

Sui telefoni molti browser lo ignorano: non basarci il layout.

```html prepara
<div class="scena">Scorri la pagina</div>
```

```css
.scena {
  height: 120px;
  color: white;
  background-image: linear-gradient(135deg, #1f4a66, #e2a400);
  background-attachment: fixed;
}
```

## Sfondo dentro il testo {#sfondo-clip-testo}
sintassi: background-clip: text; color: transparent
cosa: Ritaglia lo sfondo sulla forma delle lettere: con il testo trasparente si vede il gradiente dentro i caratteri.
cerca: background-clip text gradiente testo titolo effetto lettere colorate
livello: avanzato
vedi: css.gradiente-lineare
ex: pl:css/css-rif-colori-e-sfondi#12

```html prepara
<h2 class="titolo">Rubrica</h2>
```

```css
.titolo {
  font-size: 3rem;
  color: transparent;
  background: linear-gradient(90deg, #2c6285, #e2a400);
  background-clip: text;
}
```

## Più sfondi sovrapposti {#sfondo-multiplo}
sintassi: background: livello1, livello2, colore
cosa: Separando i livelli con virgole si impilano più immagini o gradienti; il primo sta sopra.
cerca: sfondi multipli sovrapposti layer gradiente overlay immagine scurire
livello: avanzato
vedi: css.gradiente-lineare

Il colore pieno si scrive solo nell’ultimo livello.

```html prepara
<div class="copertina">Titolo leggibile</div>
```

```css
.copertina {
  height: 100px;
  padding: 16px;
  color: white;
  background:
    linear-gradient(#0008, #0008),
    linear-gradient(135deg, #2c6285, #e2a400);
}
```

## Gradiente lineare {#gradiente-lineare}
sintassi: linear-gradient(direzione, colore1, colore2)
cosa: Passa gradualmente da un colore all’altro lungo una direzione, espressa in gradi o con `to right`.
cerca: linear-gradient sfumatura gradiente lineare direzione to right angolo
livello: base
vedi: css.gradiente-fermate
ex: pl:css/css-rif-colori-e-sfondi#7

```html prepara
<div class="banda">Sfumatura</div>
```

```css
.banda {
  height: 80px;
  color: white;
  background: linear-gradient(to right, #1f4a66, #e2a400);
}
```

## Fermate e bordi netti nei gradienti {#gradiente-fermate}
sintassi: linear-gradient(colore 30%, colore 60%)
cosa: Ogni colore può avere una posizione; due colori sulla stessa posizione danno uno stacco netto senza sfumatura.
cerca: color stop fermate gradiente netto strisce bandiera posizione colori
livello: medio
vedi: css.gradiente-lineare

```html prepara
<div class="bandiera"></div>
```

```css
.bandiera {
  height: 60px;
  background: linear-gradient(
    to right,
    #1d7a46 0 33.3%,
    white 33.3% 66.6%,
    #b3261e 66.6% 100%
  );
}
```

## Gradiente radiale {#gradiente-radiale}
sintassi: radial-gradient(forma at posizione, colore1, colore2)
cosa: I colori si propagano a cerchio o ellisse a partire da un punto, per luci e aloni.
cerca: radial-gradient radiale cerchio alone luce centro sfumatura circolare
livello: medio
vedi: css.gradiente-lineare
ex: pl:css/css-rif-colori-e-sfondi#7

```html prepara
<div class="alone"></div>
```

```css
.alone {
  height: 100px;
  background: radial-gradient(circle at 30% 40%, #e2a400, #1f4a66 70%);
}
```

## Gradiente conico {#gradiente-conico}
sintassi: conic-gradient(from angolo, colore1, colore2)
cosa: I colori ruotano attorno a un centro come le fette di una torta; con fermate nette fa i grafici a torta.
cerca: conic-gradient conico torta grafico ruota angolo fette
livello: avanzato
vedi: css.gradiente-fermate

```html prepara
<div class="torta"></div>
```

```css
.torta {
  width: 100px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: conic-gradient(#2c6285 0 40%, #e2a400 40% 70%, #8fa5b3 70% 100%);
}
```

## Gradienti ripetuti per strisce e righe {#gradiente-ripetuto}
sintassi: repeating-linear-gradient(angolo, colore1 0 10px, colore2 10px 20px)
cosa: Ripete il disegno del gradiente all’infinito: ottimo per strisce diagonali e righe senza immagini.
cerca: repeating-linear-gradient strisce righe diagonali pattern ripetuto
livello: avanzato
vedi: css.gradiente-fermate

```html prepara
<div class="strisce"></div>
```

```css
.strisce {
  height: 60px;
  background: repeating-linear-gradient(
    45deg,
    #2c6285 0 10px,
    #e2a400 10px 20px
  );
}
```
