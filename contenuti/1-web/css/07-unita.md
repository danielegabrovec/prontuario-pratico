---
argomento: unita
titolo: Unità di misura e funzioni di calcolo
intro: px, rem, percentuali, unità della finestra e le funzioni calc(), min(), max() e clamp().
---

## Pixel {#unita-px}
sintassi: valore px
cosa: Un pixel CSS è un’unità fissa che non segue le preferenze di dimensione del testo; va bene per bordi sottili e ombre.
cerca: px pixel unità fissa assoluta bordo misura pixel css
livello: base
vedi: css.unita-rem
ex: pl:css/css-rif-unita-e-dimensioni#1

```html prepara
<div class="scheda">Anna Bianchi</div>
```

```css
.scheda {
  width: 200px;
  padding: 12px;
  border: 1px solid #2c6285;
}
```

## rem: relativo al testo della pagina {#unita-rem}
sintassi: valore rem
cosa: `1rem` è la dimensione del carattere dell’elemento radice (di norma 16 pixel): chi ingrandisce il testo ingrandisce anche le misure in `rem`.
cerca: rem root em dimensione testo scalabile accessibilità font-size html
livello: base
vedi: css.unita-em, css.unita-px
ex: pl:css/css-rif-unita-e-dimensioni#2

```html prepara
<h2 class="titolo">Contatti</h2>
```

```css
.titolo {
  font-size: 1.5rem;
  margin-bottom: 1rem;
}
```

## em: relativo all’elemento {#unita-em}
sintassi: valore em
cosa: `1em` è la dimensione del carattere dell’elemento stesso (per `font-size`, quella del genitore): spazi e angoli seguono il testo.
cerca: em relativo font-size elemento padding proporzionale scala pulsante
livello: base
vedi: css.unita-rem
ex: pl:css/css-rif-unita-e-dimensioni#3

Gli `em` per `font-size` si moltiplicano se annidati: `1.2em` dentro `1.2em` diventa `1.44em`. Per i testi è più prevedibile `rem`.

```html prepara
<button class="grande">Salva</button> <button class="piccolo">Salva</button>
```

```css
button {
  padding: 0.5em 1em;
  border-radius: 0.3em;
}
.grande { font-size: 1.4rem; }
.piccolo { font-size: 0.8rem; }
```

## Percentuale {#unita-percentuale}
sintassi: valore%
cosa: Una frazione del valore del genitore: per `width` la larghezza del genitore, per `font-size` il testo del genitore.
cerca: percentuale percent relativo genitore larghezza fluido adattabile
livello: base
vedi: css.box-width-height
ex: pl:css/css-rif-unita-e-dimensioni#4

La percentuale ha riferimenti diversi a seconda della proprietà: per `height` serve che il genitore abbia un’altezza definita.

```html prepara
<div class="contenitore"><div class="meta">50%</div></div>
```

```css
.contenitore {
  width: 300px;
  background: #2c628533;
}
.meta {
  width: 50%;
  background: #2c6285;
  color: white;
}
```

## Percentuali nel padding {#unita-percentuale-padding}
sintassi: padding-top: percentuale
cosa: Le percentuali di `padding` e `margin` si riferiscono sempre alla larghezza del genitore, anche per quelli verticali.
cerca: padding percentuale proporzioni trucco rapporto verticale larghezza genitore
livello: avanzato
vedi: css.box-aspect-ratio

Oggi per mantenere le proporzioni è meglio `aspect-ratio`.

```html prepara
<div class="contenitore"><div class="quadro"></div></div>
```

```css
.contenitore {
  width: 200px;
}
.quadro {
  padding-top: 100%;
  background: #2c6285;
}
```

## Unità della finestra: vw e vh {#unita-vw-vh}
sintassi: valore vw | valore vh
cosa: `1vw` è l’1% della larghezza della finestra e `1vh` l’1% dell’altezza.
cerca: vw vh viewport finestra larghezza altezza schermo hero full screen
livello: base
vedi: css.unita-dvh
ex: pl:css/css-rif-unita-e-dimensioni#5

`100vw` comprende la barra di scorrimento verticale: può creare uno scorrimento orizzontale indesiderato.

```html prepara
<section class="hero">Benvenuto</section>
```

```css
.hero {
  min-height: 50vh;
  padding: 2vw;
  background: #2c628533;
}
```

## Altezza vera sui telefoni: dvh, svh, lvh {#unita-dvh}
sintassi: 100dvh | 100svh | 100lvh
cosa: Sui telefoni la barra del browser appare e sparisce: `svh` è l’altezza con le barre visibili, `lvh` senza, `dvh` si aggiorna.
cerca: dvh svh lvh altezza dinamica mobile barra indirizzi viewport 100vh telefono
livello: medio
vedi: css.unita-vw-vh, css.footer-in-fondo
ex: pl:css/css-rif-unita-e-dimensioni#22

`100vh` sui telefoni può essere più alto dell’area visibile: per le pagine a tutta altezza usa `100dvh`.

```html prepara
<div class="pagina">A tutta altezza</div>
```

```css
.pagina {
  min-height: 100dvh;
  background: #2c628533;
}
```

## Unità relative al lato più corto o lungo {#unita-vmin-vmax}
sintassi: valore vmin | valore vmax
cosa: `1vmin` è l’1% del lato più corto della finestra, `1vmax` quello del lato più lungo: utile per elementi che stanno sempre nello schermo.
cerca: vmin vmax viewport lato corto quadrato finestra orientamento
livello: avanzato
vedi: css.unita-vw-vh

```html prepara
<div class="quadrato"></div>
```

```css
.quadrato {
  width: 40vmin;
  height: 40vmin;
  background: #2c6285;
}
```

## Larghezza di un carattere {#unita-ch}
sintassi: valore ch
cosa: `1ch` è la larghezza della cifra zero nel carattere in uso: ideale per limitare le righe di testo a 60–75 caratteri.
cerca: ch caratteri larghezza riga leggibilità misura testo lunghezza zero
livello: medio
vedi: css.box-max-width
ex: pl:css/css-rif-unita-e-dimensioni#6

```html prepara
<p class="testo">Un paragrafo lungo che non supera mai una certa larghezza, per restare leggibile anche sugli schermi molto larghi della scrivania.</p>
```

```css
.testo {
  max-width: 40ch;
}
```

## Altezza di una riga: lh {#unita-lh}
sintassi: valore lh
cosa: `1lh` è l’altezza di una riga di testo dell’elemento (il suo `line-height`): comoda per spazi verticali in ritmo con il testo.
cerca: lh line-height unità riga ritmo verticale spaziatura altezza riga rlh
livello: avanzato
vedi: css.line-height

```html prepara
<p>Primo paragrafo</p><p class="staccato">Secondo, staccato di una riga</p>
```

```css
p {
  margin: 0;
  line-height: 1.5;
}
.staccato {
  margin-top: 1lh;
}
```

## Calcoli con calc() {#unita-calc}
sintassi: calc(valore operatore valore)
cosa: Fa operazioni tra unità diverse: la più usata è sottrarre una misura fissa da una percentuale.
cerca: calc calcolo sottrarre sommare mix unità percentuale pixel operazioni
livello: base
vedi: css.unita-calc-variabili
ex: pl:css/css-rif-unita-e-dimensioni#7

Gli operatori `+` e `-` vogliono uno spazio da entrambi i lati: `calc(100%-2rem)` non funziona.

```html prepara
<div class="contenitore"><div class="colonna">Colonna</div></div>
```

```css
.contenitore {
  width: 400px;
  background: #2c628533;
}
.colonna {
  width: calc(100% - 2rem);
  background: #2c6285;
  color: white;
}
```

## calc() con le variabili {#unita-calc-variabili}
sintassi: calc(var(--base) * numero)
cosa: Si moltiplicano e dividono le misure per un numero, e si costruiscono scale di spazi da un solo valore di partenza.
cerca: calc var moltiplicare scala spaziatura variabili css multipli base unità
livello: medio
vedi: css.unita-calc, css.var-scala

```html prepara
<div class="a">Piccolo</div><div class="b">Grande</div>
```

```css
:root {
  --spazio: 0.5rem;
}
.a { padding: var(--spazio); }
.b { padding: calc(var(--spazio) * 3); }
div { background: #2c628533; margin-bottom: 4px; }
```

## Il più piccolo tra più valori {#unita-min}
sintassi: min(valore1, valore2)
cosa: Sceglie il valore più piccolo: `min(100%, 600px)` è una larghezza massima di 600 pixel che si restringe sugli schermi piccoli.
cerca: min funzione minimo limite massimo larghezza responsive contenitore
livello: medio
vedi: css.unita-max, css.unita-clamp
ex: pl:css/css-rif-unita-e-dimensioni#9

```html prepara
<div class="colonna">Contenuto</div>
```

```css
.colonna {
  width: min(100%, 600px);
  margin-inline: auto;
  background: #2c628533;
}
```

## Il più grande tra più valori {#unita-max}
sintassi: max(valore1, valore2)
cosa: Sceglie il valore più grande: serve per fissare un minimo, per esempio un testo che non scende sotto una certa dimensione.
cerca: max funzione massimo minimo almeno testo dimensione limite inferiore
livello: medio
vedi: css.unita-min
ex: pl:css/css-rif-unita-e-dimensioni#9

```html prepara
<p class="testo">Testo che segue la finestra ma non scende sotto 1rem</p>
```

```css
.testo {
  font-size: max(1rem, 2vw);
}
```

## Valore limitato tra un minimo e un massimo {#unita-clamp}
sintassi: clamp(minimo, preferito, massimo)
cosa: Usa il valore preferito finché sta tra minimo e massimo, altrimenti si ferma al limite più vicino.
cerca: clamp limitare minimo massimo preferito fluido responsive intervallo
livello: medio
vedi: css.unita-clamp-fluido
ex: pl:css/css-rif-unita-e-dimensioni#8

```html prepara
<div class="riquadro">Riquadro</div>
```

```css
.riquadro {
  width: clamp(200px, 50%, 500px);
  background: #2c628533;
}
```

## Titolo che si adatta alla finestra {#unita-clamp-fluido}
sintassi: font-size: clamp(minimo, base + vw, massimo)
cosa: Un testo fluido: cresce con la larghezza della finestra ma non scende sotto un minimo né sale sopra un massimo.
cerca: fluid typography clamp titolo fluido responsive testo vw senza media query
livello: medio
vedi: css.unita-clamp
ex: rp:css/3#4

Unire un valore in `rem` al `vw` (`1rem + 2vw`) mantiene il testo ingrandibile con lo zoom.

```html prepara
<h1 class="titolo">Rubrica</h1>
```

```css
.titolo {
  font-size: clamp(1.5rem, 1rem + 2vw, 3rem);
}
```

## Numeri senza unità {#unita-senza-unita}
cosa: Lo zero non vuole unità, e alcune proprietà (`line-height`, `flex`, `opacity`, `z-index`) accettano numeri puri.
cerca: unità senza zero numero puro line-height unitless opacity z-index
livello: base
vedi: css.line-height

Un `line-height` senza unità si ricalcola per ogni figlio; con `24px` o `150%` si eredita il valore già calcolato.

```html prepara
<p class="testo">Testo con interlinea relativa</p>
```

```css
.testo {
  margin: 0;
  line-height: 1.5;
  opacity: 0.8;
}
```

## Dimensioni basate sul contenuto {#unita-intrinseche}
sintassi: width: min-content | max-content | fit-content
cosa: `max-content` è la larghezza del testo su una riga, `min-content` quella della parola più lunga, `fit-content` sta in mezzo.
cerca: min-content max-content fit-content dimensioni intrinseche contenuto larghezza
livello: medio
vedi: css.box-width-height
ex: pl:css/css-rif-unita-e-dimensioni#19

```html prepara
<div class="etichetta">Anna Bianchi</div>
```

```css
.etichetta {
  width: fit-content;
  padding: 6px 12px;
  background: #2c628533;
}
```

## Unità relative al contenitore {#unita-container}
sintassi: valore cqw | valore cqi
cosa: `1cqw` è l’1% della larghezza di un contenitore dichiarato con `container-type`, non della finestra.
cerca: cqw cqi container query unità contenitore componente adattabile
livello: avanzato
vedi: css.unita-vw-vh
ex: pl:css/css-rif-unita-e-dimensioni#23

```html prepara
<div class="scheda"><p class="titolo">Anna Bianchi</p></div>
```

```css
.scheda {
  container-type: inline-size;
  width: 300px;
  background: #2c628533;
}
.titolo {
  margin: 0;
  font-size: 8cqw;
}
```

## Angoli e tempi {#unita-angoli-tempo}
sintassi: 90deg | 0.25turn | 200ms | 0.3s
cosa: Gli angoli si scrivono in `deg` o `turn` (un giro intero), le durate in `s` o `ms`.
cerca: deg turn rad angolo secondi ms durata unità rotazione tempo
livello: medio
vedi: css.unita-px

```html prepara
<div class="freccia">→</div>
```

```css
.freccia {
  display: inline-block;
  rotate: 0.25turn;
  transition: rotate 300ms;
}
.freccia:hover {
  rotate: 0deg;
}
```

## Unità assolute per la stampa {#unita-assolute}
sintassi: valore cm | mm | in | pt
cosa: Centimetri, millimetri, pollici e punti servono soprattutto per la stampa; sullo schermo sono convertiti in pixel.
cerca: cm mm in pt pc unità assolute stampa carta print misure fisiche
livello: avanzato
vedi: css.unita-px

```html prepara
<div class="biglietto">Anna Bianchi</div>
```

```css
.biglietto {
  width: 9cm;
  height: 5cm;
  padding: 0.5cm;
  font-size: 12pt;
  border: 1px solid #8fa5b3;
}
```

## Arrotondare un valore {#unita-round}
sintassi: round(strategia, valore, passo)
cosa: Arrotonda una misura al multiplo di un passo, per esempio per far combaciare le larghezze con una griglia.
cerca: round arrotondare funzione matematica passo multiplo mod rem griglia
livello: avanzato
vedi: css.unita-calc

```html prepara
<div class="blocco">Larghezza arrotondata</div>
```

```css
.blocco {
  width: round(down, 70%, 50px);
  background: #2c628533;
}
```
