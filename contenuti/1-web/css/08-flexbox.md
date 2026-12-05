---
argomento: flexbox
titolo: Flexbox
intro: Disporre i figli in una riga o in una colonna: direzione, allineamento, spazi e dimensioni flessibili.
---

## Creare un contenitore flex {#flex-contenitore}
sintassi: display: flex
cosa: I figli diretti diventano elementi flex e si dispongono in una riga, uno accanto all’altro.
cerca: flex flexbox display contenitore riga affiancare layout elementi flex
livello: base
vedi: css.flex-direction
ex: pl:css/css-rif-flexbox#1

```html prepara
<div class="riga"><span>Anna</span><span>Marco</span><span>Giulia</span></div>
```

```css
.riga {
  display: flex;
}
.riga > * {
  padding: 8px 16px;
  background: #2c628533;
}
```

## Contenitore flex in linea {#flex-inline}
sintassi: display: inline-flex
cosa: Come `flex`, ma il contenitore stesso sta nel flusso del testo come una parola, senza occupare tutta la riga.
cerca: inline-flex flex in linea contenitore largo quanto contenuto pulsante icona
livello: medio
vedi: css.flex-contenitore

```html prepara
<a class="pulsante" href="#a"><span>★</span><span>Preferiti</span></a>
```

```css
.pulsante {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #2c628533;
}
```

## Direzione: riga o colonna {#flex-direction}
sintassi: flex-direction: row | column
cosa: Sceglie l’asse principale: `row` in orizzontale (predefinito), `column` in verticale.
cerca: flex-direction column row colonna verticale asse principale direzione
livello: base
vedi: css.flex-reverse
ex: pl:css/css-rif-flexbox#11

```html prepara
<div class="pila"><span>Anna</span><span>Marco</span><span>Giulia</span></div>
```

```css
.pila {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.pila > * {
  padding: 8px;
  background: #2c628533;
}
```

## Invertire l’ordine {#flex-reverse}
sintassi: flex-direction: row-reverse | column-reverse
cosa: Mostra i figli in ordine inverso senza cambiare l’HTML; con `row-reverse` anche `start` ed `end` si invertono.
cerca: row-reverse column-reverse inverso ordine rovesciare direzione contrario
livello: medio
vedi: css.flex-order

La tastiera e gli screen reader seguono l’ordine dell’HTML, non quello visivo: usalo con cautela.

```html prepara
<div class="riga"><span>1</span><span>2</span><span>3</span></div>
```

```css
.riga {
  display: flex;
  flex-direction: row-reverse;
}
.riga > * {
  padding: 8px 16px;
  background: #2c628533;
}
```

## Andare a capo {#flex-wrap}
sintassi: flex-wrap: wrap
cosa: Permette ai figli di passare alla riga successiva quando non c’è più spazio, invece di restringersi.
cerca: flex-wrap wrap a capo righe multiple nowrap schede adattabili
livello: base
vedi: css.flex-gap
ex: pl:css/css-rif-flexbox#12

```html prepara
<div class="riga"><span>Famiglia</span><span>Amici</span><span>Lavoro</span><span>Palestra</span></div>
```

```css
.riga {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  width: 200px;
}
.riga > * {
  padding: 6px 12px;
  background: #2c628533;
}
```

## Direzione e a capo insieme {#flex-flow}
sintassi: flex-flow: direzione a-capo
cosa: Abbreviazione di `flex-direction` e `flex-wrap`, scritte nell’ordine che preferisci.
cerca: flex-flow abbreviazione shorthand direction wrap column wrap
livello: medio
vedi: css.flex-direction, css.flex-wrap
ex: pl:css/css-rif-flexbox#13

```html prepara
<div class="colonne"><span>A</span><span>B</span><span>C</span><span>D</span></div>
```

```css
.colonne {
  display: flex;
  flex-flow: column wrap;
  height: 90px;
  gap: 4px;
}
.colonne > * {
  padding: 4px 12px;
  background: #2c628533;
}
```

## Allineare lungo l’asse principale {#flex-justify-content}
sintassi: justify-content: flex-start | center | flex-end
cosa: Distribuisce i figli lungo l’asse principale (in orizzontale in una riga): all’inizio, al centro o alla fine.
cerca: justify-content allineare orizzontale centro fine inizio asse principale
livello: base
vedi: css.flex-space-between, css.flex-align-items
ex: pl:css/css-rif-flexbox#14

```html prepara
<div class="riga"><span>Salva</span><span>Annulla</span></div>
```

```css
.riga {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.riga > * {
  padding: 6px 14px;
  background: #2c628533;
}
```

## Spazio tra i figli {#flex-space-between}
sintassi: justify-content: space-between | space-around | space-evenly
cosa: `space-between` spinge il primo e l’ultimo ai bordi, `space-around` e `space-evenly` distribuiscono lo spazio anche ai lati.
cerca: space-between space-around space-evenly distribuire spazio bordi tra elementi
livello: base
vedi: css.testata-spazio-tra
ex: pl:css/css-rif-flexbox#3

```html prepara
<div class="barra"><span>Logo</span><span>Menu</span><span>Accedi</span></div>
```

```css
.barra {
  display: flex;
  justify-content: space-between;
  background: #2c628533;
}
.barra > * {
  padding: 8px 12px;
}
```

## Allineare lungo l’asse incrociato {#flex-align-items}
sintassi: align-items: stretch | center | flex-start | flex-end
cosa: Allinea i figli sull’altro asse (in verticale in una riga): `center` li centra, `stretch` li allunga tutti alla stessa altezza.
cerca: align-items centrare verticale allineamento asse incrociato centro altezza
livello: base
vedi: css.flex-stretch, css.centra-flex
ex: pl:css/css-rif-flexbox#4

```html prepara
<div class="riga"><span>Corto</span><span class="alto">Alto<br>due righe</span></div>
```

```css
.riga {
  display: flex;
  align-items: center;
  gap: 8px;
}
.riga > * {
  padding: 8px 14px;
  background: #2c628533;
}
```

## Figli alti uguali {#flex-stretch}
sintassi: align-items: stretch
cosa: È il valore predefinito: tutti i figli si allungano fino all’altezza del più alto, utile per schede affiancate.
cerca: stretch altezza uguale schede stessa altezza colonne uguali allungare
livello: base
vedi: css.flex-align-items

```html prepara
<div class="riga"><div class="scheda">Anna<br>Bianchi<br>Famiglia</div><div class="scheda">Marco</div></div>
```

```css
.riga {
  display: flex;
  gap: 8px;
}
.scheda {
  padding: 8px 16px;
  border: 1px solid #2c6285;
}
```

## Allineare sulla linea di base del testo {#flex-baseline}
sintassi: align-items: baseline
cosa: Allinea i figli sulla base del loro testo, anche se hanno dimensioni di carattere diverse.
cerca: baseline linea base testo allineare dimensioni diverse prezzo titolo
livello: medio
vedi: css.flex-align-items

```html prepara
<div class="riga"><span class="grande">12</span><span class="piccolo">contatti</span></div>
```

```css
.riga {
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.grande { font-size: 2.5rem; }
.piccolo { font-size: 0.9rem; }
```

## Più righe: align-content {#flex-align-content}
sintassi: align-content: center | space-between | …
cosa: Distribuisce le righe quando il contenitore va a capo e ha più altezza del necessario; con una riga sola non ha effetto.
cerca: align-content righe multiple wrap spazio verticale distribuire flex-wrap
livello: avanzato
vedi: css.flex-wrap
ex: pl:css/css-rif-flexbox#16

```html prepara
<div class="riga"><span>A</span><span>B</span><span>C</span><span>D</span></div>
```

```css
.riga {
  display: flex;
  flex-wrap: wrap;
  align-content: space-between;
  width: 100px;
  height: 120px;
  background: #2c628522;
}
.riga > * {
  width: 40px;
  background: #2c628566;
}
```

## Spazio tra i figli con gap {#flex-gap}
sintassi: gap: valore
cosa: Mette uno spazio uniforme tra i figli, senza margini sul primo e sull’ultimo.
cerca: gap spazio tra elementi distanza figli spaziatura margini flex
livello: base
vedi: css.flex-row-column-gap
ex: pl:css/css-rif-flexbox#6

```html prepara
<div class="riga"><span>Anna</span><span>Marco</span><span>Giulia</span></div>
```

```css
.riga {
  display: flex;
  gap: 16px;
}
.riga > * {
  padding: 8px;
  background: #2c628533;
}
```

## Spazi diversi tra righe e colonne {#flex-row-column-gap}
sintassi: row-gap: valore; column-gap: valore
cosa: Con `gap: righe colonne` o con le due proprietà separate si danno spazi diversi in verticale e orizzontale.
cerca: row-gap column-gap gap diverso righe colonne spazio verticale orizzontale
livello: medio
vedi: css.flex-gap

```html prepara
<div class="riga"><span>A</span><span>B</span><span>C</span><span>D</span></div>
```

```css
.riga {
  display: flex;
  flex-wrap: wrap;
  width: 120px;
  gap: 20px 6px;
}
.riga > * {
  padding: 6px 12px;
  background: #2c628533;
}
```

## Far crescere un figlio {#flex-grow}
sintassi: flex-grow: numero
cosa: Divide lo spazio libero tra i figli in proporzione al numero: `1` prende una parte, `2` ne prende due.
cerca: flex-grow crescere spazio libero riempire proporzione allargare
livello: base
vedi: css.flex-abbreviazione-1
ex: pl:css/css-rif-flexbox#18

```html prepara
<div class="riga"><span class="uno">1</span><span class="due">2</span></div>
```

```css
.riga {
  display: flex;
  gap: 8px;
}
.riga > * {
  padding: 8px;
  background: #2c628533;
}
.uno { flex-grow: 1; }
.due { flex-grow: 2; }
```

## Far restringere un figlio {#flex-shrink}
sintassi: flex-shrink: numero
cosa: Decide quanto un figlio si restringe quando manca spazio; con `0` mantiene la sua misura.
cerca: flex-shrink restringere comprimere schiacciare non rimpicciolire mantenere
livello: medio
vedi: css.flex-basis
ex: pl:css/css-rif-flexbox#19

```html prepara
<div class="riga"><span class="fisso">Fisso</span><span>Elastico</span></div>
```

```css
.riga {
  display: flex;
  width: 160px;
}
.riga > * {
  width: 120px;
  background: #2c628533;
}
.fisso { flex-shrink: 0; }
```

## Misura di partenza {#flex-basis}
sintassi: flex-basis: valore
cosa: La dimensione di partenza del figlio sull’asse principale, prima di crescere o restringersi; prevale su `width` in una riga.
cerca: flex-basis dimensione base partenza larghezza flex width auto
livello: medio
vedi: css.flex-grow, css.flex-shrink
ex: pl:css/css-rif-flexbox#20

```html prepara
<div class="riga"><span class="barra">Menu</span><span>Contenuto</span></div>
```

```css
.riga {
  display: flex;
}
.barra {
  flex-basis: 100px;
  background: #2c628533;
}
```

## Occupare lo spazio rimasto {#flex-abbreviazione-1}
sintassi: flex: 1
cosa: Il figlio riempie lo spazio libero; con più figli `flex: 1` li rende tutti della stessa larghezza.
cerca: flex 1 riempire spazio rimanente colonne uguali shorthand grow shrink basis
livello: base
vedi: css.flex-colonne-uguali
ex: rp:css/6#4

`flex: 1` equivale a `flex: 1 1 0`: parte da una base di zero, quindi la larghezza dipende solo dalla quota di spazio.

```html prepara
<div class="riga"><span class="fisso">Etichetta</span><span class="resto">Il resto dello spazio</span></div>
```

```css
.riga {
  display: flex;
  gap: 8px;
}
.riga > * {
  padding: 8px;
  background: #2c628533;
}
.resto {
  flex: 1;
}
```

## Larghezza fissa o secondo il contenuto {#flex-auto-none}
sintassi: flex: none | flex: auto | flex: 0 0 200px
cosa: `flex: none` impedisce di crescere e di restringersi, `flex: auto` parte dalla misura del contenuto e può crescere.
cerca: flex none auto 0 0 colonna fissa sidebar non cresce shorthand
livello: medio
vedi: css.flex-abbreviazione-1
ex: pl:css/css-rif-flexbox#21

```html prepara
<div class="riga"><nav class="menu">Menu</nav><main>Contenuto</main></div>
```

```css
.riga {
  display: flex;
}
.menu {
  flex: 0 0 120px;
  background: #2c628533;
}
main {
  flex: 1;
}
```

## Colonne di uguale larghezza {#flex-colonne-uguali}
sintassi: flex: 1 1 0
cosa: Dando `flex: 1` a tutti i figli lo spazio si divide in parti uguali, anche con contenuti di lunghezza diversa.
cerca: colonne uguali stessa larghezza flex 1 divisione equa tre colonne
concetto: web.colonne-uguali
livello: base
vedi: css.flex-abbreviazione-1, css.colonne-uguali

```html prepara
<div class="riga"><div>Anna Bianchi, Famiglia</div><div>Marco</div><div>Giulia</div></div>
```

```css
.riga {
  display: flex;
  gap: 8px;
}
.riga > * {
  flex: 1;
  padding: 8px;
  background: #2c628533;
}
```

## Larghezza minima prima di andare a capo {#flex-base-minima}
sintassi: flex: 1 1 larghezza-minima
cosa: Con `wrap`, ogni figlio parte da una larghezza minima (qui 140 pixel) e cresce per riempire la riga: le righe si adattano da sole.
cerca: flex wrap base minima schede responsive colonne adattive media query
concetto: web.griglia-adattiva
livello: medio
vedi: css.griglia-schede

```html prepara
<div class="riga"><div>Famiglia</div><div>Amici</div><div>Lavoro</div></div>
```

```css
.riga {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.riga > * {
  flex: 1 1 140px;
  padding: 12px;
  background: #2c628533;
}
```

## Allineare un figlio da solo {#flex-align-self}
sintassi: align-self: auto | flex-start | center | flex-end | stretch
cosa: Fa eccezione alla regola `align-items` del contenitore per un solo figlio, sull’asse incrociato.
cerca: align-self singolo figlio eccezione allineamento individuale asse incrociato
livello: medio
vedi: css.flex-align-items
ex: pl:css/css-rif-flexbox#17

```html prepara
<div class="riga"><span>A</span><span class="basso">B</span><span>C</span></div>
```

```css
.riga {
  display: flex;
  height: 80px;
  gap: 8px;
}
.riga > * {
  padding: 8px;
  background: #2c628533;
}
.basso {
  align-self: flex-end;
}
```

## Cambiare l’ordine dei figli {#flex-order}
sintassi: order: numero
cosa: Sposta un figlio nell’ordine visivo senza toccare l’HTML: i figli sono ordinati dal numero più basso; il predefinito è `0`.
cerca: order ordine visivo riordinare figli spostare primo ultimo negativo
livello: medio
vedi: css.flex-reverse
ex: pl:css/css-rif-flexbox#22

Come per `row-reverse`, la tastiera segue l’ordine dell’HTML: non usarlo per riordinare contenuti importanti.

```html prepara
<div class="riga"><span>Primo</span><span class="ultimo">Secondo</span><span>Terzo</span></div>
```

```css
.riga {
  display: flex;
  gap: 8px;
}
.ultimo {
  order: 1;
}
```

## Spingere un figlio all’estremità {#flex-margin-auto}
sintassi: margin-left: auto
cosa: Un margine automatico assorbe tutto lo spazio libero e spinge il figlio dall’altra parte; il resto resta a sinistra.
cerca: margin auto spingere destra ultimo elemento allineare fine flex logout
livello: base
vedi: css.footer-in-fondo
ex: pl:css/css-rif-flexbox#23

```html prepara
<nav class="barra"><a href="#a">Home</a><a href="#b">Rubrica</a><a class="esci" href="#c">Esci</a></nav>
```

```css
.barra {
  display: flex;
  gap: 12px;
  padding: 8px;
  background: #2c628533;
}
.esci {
  margin-left: auto;
}
```

## Figli che non si restringono {#flex-min-width-0}
sintassi: min-width: 0
cosa: Un figlio flex non scende sotto la larghezza del suo contenuto; `min-width: 0` permette di restringerlo e di troncare il testo.
cerca: min-width 0 flex testo lungo ellipsis non si restringe overflow sfora
livello: avanzato
vedi: css.overflow-wrap, css.testo-puntini
ex: pl:css/css-rif-responsive-accessibile#2

Lo stesso vale per i figli di una griglia: si usa `minmax(0, 1fr)`.

```html prepara
<div class="riga"><span class="nome">giulia.amato.con.nome.lunghissimo@example.com</span><button>Scrivi</button></div>
```

```css
.riga {
  display: flex;
  width: 220px;
  gap: 8px;
}
.nome {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```
