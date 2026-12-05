---
argomento: trasformazioni-effetti
titolo: Trasformazioni ed effetti
intro: transform, ombre, filtri, fusione dei colori e ritagli di forma.
---

## Spostare un elemento {#trasf-translate}
sintassi: transform: translate(x, y)
cosa: Sposta l’elemento senza cambiarne la posizione nel flusso: gli altri elementi non si muovono. Le percentuali sono riferite all’elemento stesso.
cerca: transform translate spostare traslare x y translateX translateY
livello: base
vedi: css.trasf-ordine, css.trasf-proprieta-singole
ex: pl:css/css-rif-effetti-e-movimento#3

```html prepara
<div class="quadrato"></div>
```

```css
.quadrato {
  width: 40px;
  height: 40px;
  background: #2c6285;
  transform: translate(30px, 10px);
}
```

## Ruotare un elemento {#trasf-rotate}
sintassi: transform: rotate(angolo)
cosa: Ruota l’elemento attorno al suo centro; l’angolo è in gradi (`deg`), in giri (`turn`) o in radianti.
cerca: transform rotate ruotare girare angolo gradi deg turn rotazione
livello: base
vedi: css.trasf-origin

```html prepara
<span class="etichetta">Nuovo</span>
```

```css
.etichetta {
  display: inline-block;
  padding: 4px 12px;
  background: #c0392b;
  color: white;
  transform: rotate(-8deg);
}
```

## Ingrandire e rimpicciolire {#trasf-scale}
sintassi: transform: scale(fattore)
cosa: Ingrandisce con un fattore maggiore di 1 e rimpicciolisce con uno minore; con due valori scala le due direzioni in modo diverso.
cerca: transform scale ingrandire zoom scalare rimpicciolire fattore hover
livello: base
vedi: css.trasf-origin

```html prepara
<div class="miniatura">Anna</div>
```

```css
.miniatura {
  display: inline-block;
  padding: 12px;
  background: #2c628533;
  transition: transform 0.2s;
}
.miniatura:hover {
  transform: scale(1.15);
}
```

## Inclinare un elemento {#trasf-skew}
sintassi: transform: skew(angoloX, angoloY)
cosa: Deforma l’elemento inclinandolo: con un solo angolo inclina in orizzontale.
cerca: transform skew inclinare deformare parallelogramma angolo skewX
livello: medio
vedi: css.trasf-rotate

Per inclinare solo lo sfondo e non il testo, applica la trasformazione a uno pseudo-elemento.

```html prepara
<span class="nastro">Offerta</span>
```

```css
.nastro {
  display: inline-block;
  padding: 6px 24px;
  background: #2c6285;
  color: white;
  transform: skew(-15deg);
}
```

## Più trasformazioni insieme {#trasf-ordine}
sintassi: transform: translate(…) rotate(…) scale(…)
cosa: L’ordine conta: ogni funzione agisce sugli assi già modificati dalle precedenti, quindi cambiare l’ordine cambia il risultato.
cerca: transform ordine combinare più trasformazioni translate rotate scale sequenza
livello: medio
vedi: css.trasf-proprieta-singole

```html prepara
<div class="a"></div>
```

```css
.a {
  width: 40px;
  height: 40px;
  background: #2c6285;
  /* con rotate prima, lo spostamento segue l’angolo */
  transform: rotate(45deg) translate(40px, 0);
}
```

## Punto di rotazione e di scala {#trasf-origin}
sintassi: transform-origin: x y
cosa: Sposta il punto attorno a cui avvengono rotazione e scala: il centro è il valore predefinito, ma puoi usare `top left` o percentuali.
cerca: transform-origin origine perno punto rotazione angolo top left center
livello: base
vedi: css.trasf-rotate
ex: pl:css/css-rif-effetti-e-movimento#6

```html prepara
<div class="porta">Porta</div>
```

```css
.porta {
  width: 60px;
  padding: 12px;
  background: #2c628533;
  transform-origin: left center;
  transition: transform 0.4s;
}
.porta:hover {
  transform: rotate(-20deg);
}
```

## translate, rotate e scale come proprietà {#trasf-proprieta-singole}
sintassi: translate: x y; rotate: angolo; scale: fattore
cosa: Le tre trasformazioni hanno proprietà separate: le puoi cambiare e animare una alla volta senza riscrivere tutto `transform`.
cerca: translate rotate scale proprietà individuali separate transform singole animare
livello: medio
vedi: css.trasf-ordine

```html prepara
<div class="icona"></div>
```

```css
.icona {
  width: 30px;
  height: 30px;
  background: #2c6285;
  translate: 10px 0;
  rotate: 15deg;
  scale: 1.2;
}
```

## Rotazione in tre dimensioni {#trasf-3d}
sintassi: transform: perspective(distanza) rotateY(angolo)
cosa: `perspective` dà profondità alla scena: senza di essa `rotateX` e `rotateY` appaiono solo come uno schiacciamento.
cerca: perspective rotateY rotateX 3d profondità flip carta girare prospettiva
livello: avanzato
vedi: css.trasf-rotate

```html prepara
<div class="carta">Davide</div>
```

```css
.carta {
  display: inline-block;
  padding: 24px;
  background: #2c6285;
  color: white;
  transform: perspective(300px) rotateY(35deg);
}
```

## Ombra di un riquadro {#eff-box-shadow}
sintassi: box-shadow: x y sfumatura espansione colore
cosa: Disegna un’ombra attorno al riquadro: spostamento orizzontale e verticale, sfumatura, espansione e colore.
cerca: box-shadow ombra riquadro sfumatura blur elevazione scheda card
concetto: web.ombra
livello: base
vedi: css.eff-box-shadow-multipla, css.eff-box-shadow-inset
ex: pl:css/css-rif-effetti-e-movimento#1

L’ombra non occupa spazio e non influisce sul layout.

```html prepara
<div class="scheda">Elena Costa</div>
```

```css
.scheda {
  padding: 16px;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}
```

## Ombre sovrapposte più naturali {#eff-box-shadow-multipla}
sintassi: box-shadow: ombra1, ombra2
cosa: Più ombre separate da virgole, da una vicina e netta a una lontana e morbida, danno un’elevazione più realistica di una sola.
cerca: box-shadow multiple livelli elevazione ombra morbida strati realistica
livello: medio
vedi: css.eff-box-shadow

```html prepara
<div class="pannello">Sara Bruni</div>
```

```css
.pannello {
  padding: 16px;
  background: white;
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.15),
    0 4px 8px rgba(0, 0, 0, 0.1),
    0 12px 24px rgba(0, 0, 0, 0.08);
}
```

## Ombra interna {#eff-box-shadow-inset}
sintassi: box-shadow: inset x y sfumatura colore
cosa: Con `inset` l’ombra sta dentro il riquadro: dà l’effetto di un campo incassato; con sfumatura 0 ed espansione crea un bordo interno.
cerca: inset box-shadow interna incassato campo bordo interno anello focus
livello: medio
vedi: css.eff-box-shadow

```html prepara
<input class="campo" value="Paolo Galli">
```

```css
.campo {
  padding: 8px;
  border: 1px solid #cbd2d9;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.12);
}
.campo:focus {
  box-shadow: inset 0 0 0 2px #2c6285;
}
```

## Sfocare o scurire con i filtri {#eff-filter}
sintassi: filter: blur(4px) grayscale(1) brightness(0.8)
cosa: Applica effetti grafici all’elemento intero: sfocatura, scala di grigi, luminosità, contrasto, saturazione, rotazione di tinta.
cerca: filter blur grayscale brightness contrast saturate sfocatura bianco nero effetto
livello: base
vedi: css.eff-drop-shadow, css.eff-backdrop-filter
ex: pl:css/css-rif-effetti-e-movimento#2

```html prepara
<div class="foto"></div>
```

```css
.foto {
  width: 100px;
  height: 60px;
  background: linear-gradient(90deg, #c0392b, #2c6285);
  filter: grayscale(1) blur(1px);
  transition: filter 0.3s;
}
.foto:hover {
  filter: none;
}
```

## Ombra che segue la forma {#eff-drop-shadow}
sintassi: filter: drop-shadow(x y sfumatura colore)
cosa: A differenza di `box-shadow`, segue i pixel visibili: rispetta trasparenze e forme irregolari, come un’icona o un fumetto.
cerca: drop-shadow filter ombra forma png trasparente svg icona contorno
livello: medio
vedi: css.eff-box-shadow, css.eff-filter

```html prepara
<div class="fumetto">Ciao</div>
```

```css
.fumetto {
  position: relative;
  display: inline-block;
  padding: 8px 16px;
  border-radius: 12px;
  background: #ffe08a;
  filter: drop-shadow(0 2px 3px #00000066);
}
.fumetto::after {
  content: '';
  position: absolute;
  inset: 100% auto auto 16px;
  border: 8px solid transparent;
  border-top-color: #ffe08a;
}
```

## Sfocare lo sfondo dietro l’elemento {#eff-backdrop-filter}
sintassi: backdrop-filter: blur(8px)
cosa: Filtra ciò che sta dietro l’elemento, non l’elemento stesso: l’effetto «vetro smerigliato». Serve uno sfondo semitrasparente.
cerca: backdrop-filter blur vetro glassmorphism sfondo sfocato trasparente
livello: medio
vedi: css.eff-filter

```html prepara
<div class="sfondo"><p class="vetro">Gruppi</p></div>
```

```css
.sfondo {
  padding: 24px;
  background: linear-gradient(135deg, #c0392b, #2c6285);
}
.vetro {
  margin: 0;
  padding: 16px;
  color: white;
  background: rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(8px);
}
```

## Fondere l’elemento con lo sfondo {#eff-mix-blend}
sintassi: mix-blend-mode: multiply | screen | overlay | difference
cosa: Combina i colori dell’elemento con quelli che ha dietro, come i metodi di fusione dei programmi di grafica.
cerca: mix-blend-mode multiply screen overlay difference fusione livelli colore
livello: medio
vedi: css.eff-background-blend

```html prepara
<div class="fondo"><div class="macchia"></div></div>
```

```css
.fondo {
  padding: 20px;
  background: #ffe08a;
}
.macchia {
  width: 80px;
  height: 40px;
  background: #2c6285;
  mix-blend-mode: multiply;
}
```

## Fondere gli sfondi tra loro {#eff-background-blend}
sintassi: background-blend-mode: multiply
cosa: Combina tra loro i livelli di sfondo dello stesso elemento, per esempio un gradiente su un colore pieno.
cerca: background-blend-mode sfondo fusione gradiente immagine colore multiply tinta
livello: avanzato
vedi: css.eff-mix-blend

```html prepara
<div class="banner">Famiglia</div>
```

```css
.banner {
  padding: 24px;
  color: white;
  background:
    linear-gradient(135deg, #ffffff, #000000),
    #2c6285;
  background-blend-mode: overlay;
}
```

## Ritagliare con un poligono {#eff-clip-path-poligono}
sintassi: clip-path: polygon(x1 y1, x2 y2, …)
cosa: Mostra solo la parte dell’elemento dentro il poligono: triangoli, frecce, tagli diagonali.
cerca: clip-path polygon ritaglio forma triangolo diagonale taglio angolo
livello: medio
vedi: css.eff-clip-path-cerchio

```html prepara
<div class="freccia">Avanti</div>
```

```css
.freccia {
  display: inline-block;
  padding: 12px 36px 12px 16px;
  background: #2c6285;
  color: white;
  clip-path: polygon(0 0, 85% 0, 100% 50%, 85% 100%, 0 100%);
}
```

## Ritagliare in un cerchio {#eff-clip-path-cerchio}
sintassi: clip-path: circle(raggio at x y)
cosa: Mostra solo un cerchio o un’ellisse (`ellipse()`) dell’elemento; il raggio può essere animato per effetti di rivelazione.
cerca: clip-path circle ellipse inset ritaglio tondo rivelazione animata
livello: medio
vedi: css.eff-clip-path-poligono

```html prepara
<div class="occhio"></div>
```

```css
.occhio {
  width: 100px;
  height: 100px;
  background: linear-gradient(135deg, #2c6285, #ffe08a);
  clip-path: circle(30% at 50% 50%);
  transition: clip-path 0.4s;
}
.occhio:hover {
  clip-path: circle(70% at 50% 50%);
}
```

## Dissolvenza con una maschera {#eff-mask-gradiente}
sintassi: mask-image: linear-gradient(black, transparent)
cosa: La maschera decide quali parti sono visibili: dove è opaca l’elemento si vede, dove è trasparente sparisce; con un gradiente ottieni sfumature ai bordi.
cerca: mask mask-image maschera sfumatura bordo dissolvenza gradiente trasparenza
livello: medio
vedi: css.eff-clip-path-cerchio

```html prepara
<div class="testo">Riga 1<br>Riga 2<br>Riga 3<br>Riga 4</div>
```

```css
.testo {
  height: 70px;
  overflow: hidden;
  mask-image: linear-gradient(black 50%, transparent);
}
```

## Preparare il browser a un effetto {#eff-will-change}
sintassi: will-change: transform
cosa: Avvisa il browser che una proprietà sta per cambiare, così prepara il livello grafico in anticipo; da usare con parsimonia.
cerca: will-change prestazioni performance gpu livello compositing ottimizzare
livello: avanzato
vedi: css.trasf-translate

Un uso eccessivo consuma memoria: applicalo solo agli elementi che si animano davvero e toglilo dopo.

```html prepara
<div class="pannello">Menu</div>
```

```css
.pannello {
  padding: 16px;
  background: #2c628533;
  will-change: transform;
  transition: transform 0.3s;
}
.pannello:hover {
  transform: translateX(8px);
}
```
