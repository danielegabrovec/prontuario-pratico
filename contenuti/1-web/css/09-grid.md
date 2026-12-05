---
argomento: grid
titolo: Grid
intro: Layout a righe e colonne: tracce, fr, repeat, minmax, aree con nome, posizionamento e allineamento.
---

## Creare una griglia {#grid-contenitore}
sintassi: display: grid
cosa: I figli diretti vengono disposti in righe e colonne; senza altre regole sono impilati in una sola colonna.
cerca: grid display griglia layout righe colonne contenitore css grid
livello: base
vedi: css.grid-colonne
ex: pl:css/css-rif-grid#1

```html prepara
<div class="griglia"><p>Anna</p><p>Marco</p><p>Giulia</p></div>
```

```css
.griglia {
  display: grid;
  gap: 8px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## Definire le colonne {#grid-colonne}
sintassi: grid-template-columns: larghezza larghezza …
cosa: Elenca le larghezze delle colonne, una per ogni traccia; i figli riempiono le celle riga dopo riga.
cerca: grid-template-columns colonne larghezze tracce definire griglia due colonne
livello: base
vedi: css.grid-fr, css.grid-righe
ex: pl:css/css-rif-grid#2

```html prepara
<div class="griglia"><p>1</p><p>2</p><p>3</p><p>4</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: 120px 200px;
  gap: 8px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## L’unità fr {#grid-fr}
sintassi: grid-template-columns: 1fr 2fr
cosa: `fr` è una frazione dello spazio libero: `1fr 2fr` crea due colonne, la seconda larga il doppio della prima.
cerca: fr frazione spazio libero colonne proporzionali flessibili griglia
livello: base
vedi: css.grid-repeat
ex: pl:css/css-rif-grid#2

```html prepara
<div class="griglia"><p>1fr</p><p>2fr</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 8px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## Ripetere le colonne {#grid-repeat}
sintassi: repeat(numero, larghezza)
cosa: Evita di scrivere più volte la stessa misura: `repeat(3, 1fr)` vale `1fr 1fr 1fr`.
cerca: repeat ripetere colonne tre colonne uguali scorciatoia griglia numero
concetto: web.colonne-uguali
livello: base
vedi: css.grid-fr, css.colonne-uguali
ex: pl:css/css-rif-grid#3

```html prepara
<div class="griglia"><p>1</p><p>2</p><p>3</p><p>4</p><p>5</p><p>6</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## Definire le righe {#grid-righe}
sintassi: grid-template-rows: altezza altezza …
cosa: Fissa l’altezza delle righe esplicite; le righe in più usano `grid-auto-rows`.
cerca: grid-template-rows righe altezze tracce definire altezza riga
livello: base
vedi: css.grid-auto-rows
ex: pl:css/css-rif-grid#10

```html prepara
<div class="griglia"><p>1</p><p>2</p><p>3</p><p>4</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 40px 80px;
  gap: 8px;
}
.griglia p {
  margin: 0;
  background: #2c628533;
}
```

## Colonne fisse, flessibili e automatiche {#grid-colonne-miste}
sintassi: grid-template-columns: 200px 1fr auto
cosa: Si possono mischiare misure: fissa, `fr` per il resto dello spazio e `auto` per la larghezza del contenuto.
cerca: colonne miste fisse flessibili auto fr px layout sidebar contenuto
livello: base
vedi: css.grid-fr

```html prepara
<div class="riga"><span>Foto</span><span>Anna Bianchi, nome e cognome</span><button>Scrivi</button></div>
```

```css
.riga {
  display: grid;
  grid-template-columns: 60px 1fr auto;
  align-items: center;
  gap: 8px;
}
.riga span {
  padding: 8px;
  background: #2c628533;
}
```

## Spazio tra le celle {#grid-gap}
sintassi: gap: valore
cosa: Imposta lo spazio tra righe e colonne; non aggiunge margini ai bordi esterni.
cerca: gap spazio celle distanza griglia gutter spaziatura righe colonne
livello: base
vedi: css.grid-row-column-gap
ex: pl:css/css-rif-grid#1

```html prepara
<div class="griglia"><p>1</p><p>2</p><p>3</p><p>4</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## Spazi diversi per righe e colonne {#grid-row-column-gap}
sintassi: gap: spazio-righe spazio-colonne
cosa: Con due valori il primo è lo spazio tra le righe e il secondo tra le colonne; esistono anche `row-gap` e `column-gap`.
cerca: row-gap column-gap gap diverso righe colonne spaziatura separata
livello: medio
vedi: css.grid-gap

```html prepara
<div class="griglia"><p>1</p><p>2</p><p>3</p><p>4</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px 24px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## Dimensione tra un minimo e un massimo {#grid-minmax}
sintassi: minmax(minimo, massimo)
cosa: Una traccia larga almeno il minimo e al massimo il massimo, per esempio `minmax(100px, 1fr)`.
cerca: minmax minimo massimo traccia larghezza flessibile limite colonna
livello: medio
vedi: css.grid-auto-fit
ex: pl:css/css-rif-responsive-accessibile#1

```html prepara
<div class="griglia"><p>Menu</p><p>Contenuto</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: minmax(100px, 200px) 1fr;
  gap: 8px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## Colonne che si adattano: auto-fit {#grid-auto-fit}
sintassi: repeat(auto-fit, minmax(150px, 1fr))
cosa: Crea tante colonne quante ne stanno, ognuna larga almeno 150 pixel, e allarga le schede per riempire la riga.
cerca: auto-fit minmax responsive colonne automatiche schede adattive repeat griglia fluida
concetto: web.griglia-adattiva
livello: medio
vedi: css.grid-fit-vs-fill, css.griglia-schede
ex: pl:css/css-rif-grid#16

Se il contenitore è più stretto di 150 pixel la colonna sfora: per evitarlo scrivi `minmax(min(150px, 100%), 1fr)`.

```html prepara
<div class="griglia"><p>Anna</p><p>Marco</p><p>Giulia</p><p>Luca</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 8px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## Colonne che si adattano: auto-fill {#grid-auto-fill}
sintassi: repeat(auto-fill, minmax(150px, 1fr))
cosa: Come `auto-fit`, ma conserva anche le colonne vuote: con poche schede restano della stessa larghezza.
cerca: auto-fill minmax colonne vuote mantenere larghezza griglia responsive repeat
livello: medio
vedi: css.grid-fit-vs-fill
ex: pl:css/css-rif-grid#17

```html prepara
<div class="griglia"><p>Anna</p><p>Marco</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 8px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## Differenza tra auto-fit e auto-fill {#grid-fit-vs-fill}
cosa: Con pochi elementi `auto-fit` li allarga fino a riempire la riga, mentre `auto-fill` lascia le colonne vuote e li mantiene stretti.
cerca: auto-fit auto-fill differenza confronto colonne vuote collassano scegliere
livello: avanzato
vedi: css.grid-auto-fit, css.grid-auto-fill

Con molti elementi, che riempiono già la riga, i due valori danno lo stesso risultato.

```html prepara
<div class="fit"><p>Anna</p><p>Marco</p></div><div class="fill"><p>Anna</p><p>Marco</p></div>
```

```css
.fit, .fill {
  display: grid;
  gap: 8px;
  margin-bottom: 8px;
}
.fit { grid-template-columns: repeat(auto-fit, minmax(80px, 1fr)); }
.fill { grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); }
p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## Colonne che non sforano: minmax(0, 1fr) {#grid-minmax-zero}
sintassi: minmax(0, 1fr)
cosa: `1fr` da solo non scende sotto la larghezza del contenuto; con `minmax(0, 1fr)` la colonna può restringersi e il testo lungo si tronca o va a capo.
cerca: minmax 0 1fr colonna sfora overflow testo lungo restringere min-width griglia
livello: avanzato
vedi: css.flex-min-width-0, css.barra-laterale
ex: pl:css/css-rif-grid#18

```html prepara
<div class="app"><nav>Menu</nav><main>giulia.amato.con.indirizzo.molto.lungo@example.com</main></div>
```

```css
.app {
  display: grid;
  grid-template-columns: 80px minmax(0, 1fr);
  width: 220px;
  gap: 8px;
}
main {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

## Altezza delle righe aggiunte {#grid-auto-rows}
sintassi: grid-auto-rows: altezza
cosa: Dà l’altezza alle righe create automaticamente quando i figli sono più delle celle definite.
cerca: grid-auto-rows righe implicite automatiche altezza minmax auto contenuto
livello: medio
vedi: css.grid-righe
ex: pl:css/css-rif-grid#11

```html prepara
<div class="griglia"><p>1</p><p>2</p><p>3</p><p>4</p><p>5</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-auto-rows: minmax(40px, auto);
  gap: 8px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## Larghezza delle colonne aggiunte {#grid-auto-columns}
sintassi: grid-auto-columns: larghezza
cosa: Dà la larghezza alle colonne create automaticamente; con `grid-auto-flow: column` serve per le righe a scorrimento orizzontale.
cerca: grid-auto-columns colonne implicite automatiche scorrimento orizzontale carosello
livello: avanzato
vedi: css.grid-auto-flow
ex: pl:css/css-rif-grid#12

```html prepara
<div class="carosello"><p>Anna</p><p>Marco</p><p>Giulia</p><p>Luca</p></div>
```

```css
.carosello {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 120px;
  gap: 8px;
  width: 260px;
  overflow-x: auto;
}
.carosello p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
```

## Ordine di riempimento delle celle {#grid-auto-flow}
sintassi: grid-auto-flow: row | column | dense
cosa: `row` riempie per righe, `column` per colonne, `dense` aggiunge il recupero dei buchi lasciati dagli elementi più grandi.
cerca: grid-auto-flow dense buchi riempimento celle column row ordine collocamento
livello: avanzato
vedi: css.grid-column-span
ex: pl:css/css-rif-grid#13

Con `dense` l’ordine visivo può differire da quello dell’HTML.

```html prepara
<div class="griglia"><p class="largo">1 (largo)</p><p class="largo">2 (largo)</p><p>3</p><p>4</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-flow: dense;
  gap: 8px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
.largo { grid-column: span 2; }
```

## Definire le aree con nome {#grid-aree}
sintassi: grid-template-areas: "testata testata" "menu contenuto"
cosa: Disegna il layout con nomi di aree, una stringa per riga: si vede la struttura direttamente nel codice.
cerca: grid-template-areas aree nome layout testata menu footer disegnare pagina
livello: medio
vedi: css.grid-area, css.grid-layout-pagina
ex: pl:css/css-rif-grid#6

Ogni nome deve formare un rettangolo; un punto (`.`) indica una cella vuota.

```html prepara
<div class="pagina"><header>Testata</header><nav>Menu</nav><main>Contenuto</main></div>
```

```css
.pagina {
  display: grid;
  grid-template-columns: 100px 1fr;
  grid-template-areas:
    "testata testata"
    "menu contenuto";
  gap: 8px;
}
header { grid-area: testata; }
nav { grid-area: menu; }
main { grid-area: contenuto; }
.pagina > * { padding: 8px; background: #2c628533; }
```

## Assegnare un figlio a un’area {#grid-area}
sintassi: grid-area: nome-area
cosa: Colloca il figlio nell’area dal nome indicato; l’ordine nell’HTML non conta.
cerca: grid-area nome area posizionare figlio assegnare cella ordine layout
livello: medio
vedi: css.grid-aree
ex: pl:css/css-rif-grid#15

```html prepara
<div class="scheda"><span class="nome">Anna Bianchi</span><span class="avatar">AB</span></div>
```

```css
.scheda {
  display: grid;
  grid-template-columns: 40px 1fr;
  grid-template-areas: "avatar nome";
  align-items: center;
  gap: 8px;
}
.nome { grid-area: nome; }
.avatar { grid-area: avatar; }
```

## Layout di pagina con testata e piè di pagina {#grid-layout-pagina}
sintassi: grid-template-rows: auto 1fr auto
cosa: Testata e piè di pagina alti quanto il contenuto, centro che occupa tutto lo spazio restante.
cerca: layout pagina holy grail testata footer menu contenuto altezza intera
livello: medio
vedi: css.grid-aree, css.footer-in-fondo

```html prepara
<div class="pagina"><header>Testata</header><main>Contenuto</main><footer>Piè</footer></div>
```

```css
.pagina {
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 160px;
}
.pagina > * {
  padding: 8px;
  background: #2c628533;
  outline: 1px solid white;
}
```

## Estendere un figlio su più colonne {#grid-column-span}
sintassi: grid-column: span numero
cosa: Il figlio occupa più colonne; `span 2` significa «due colonne a partire da dove si trova».
cerca: grid-column span colonne estendere occupare più celle unire larghezza
livello: base
vedi: css.grid-column-linee
ex: pl:css/css-rif-grid#5

```html prepara
<div class="griglia"><p class="largo">Largo</p><p>1</p><p>2</p><p>3</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.griglia p {
  margin: 0;
  padding: 8px;
  background: #2c628533;
}
.largo { grid-column: span 2; }
```

## Posizionare tra due linee {#grid-column-linee}
sintassi: grid-column: linea-inizio / linea-fine
cosa: Le linee della griglia si contano da 1; `1 / -1` va dalla prima all’ultima, cioè tutta la larghezza.
cerca: grid-column linee inizio fine posizionare 1 / -1 tutta larghezza colonne
livello: medio
vedi: css.grid-column-span, css.grid-row-span
ex: pl:css/css-rif-grid#14

```html prepara
<div class="griglia"><h3>Titolo</h3><p>1</p><p>2</p><p>3</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.griglia h3 {
  grid-column: 1 / -1;
  margin: 0;
}
.griglia p { margin: 0; padding: 8px; background: #2c628533; }
```

## Estendere un figlio su più righe {#grid-row-span}
sintassi: grid-row: span numero
cosa: Il figlio occupa più righe, come `rowspan` nelle tabelle; funziona anche con `grid-row: 1 / 3`.
cerca: grid-row span righe estendere altezza celle unire rowspan verticale
livello: medio
vedi: css.grid-column-span
ex: pl:css/css-rif-grid#5

```html prepara
<div class="griglia"><p class="alto">Alto</p><p>1</p><p>2</p></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.griglia p { margin: 0; padding: 8px; background: #2c628533; }
.alto { grid-row: span 2; }
```

## Linee con nome {#grid-linee-nome}
sintassi: grid-template-columns: [nome] misura [altro-nome] …
cosa: Dà un nome alle linee tra le colonne e poi le si usa al posto dei numeri: più leggibile e più facile da modificare.
cerca: linee nome named lines grid-column posizionare nominare linea inizio fine
livello: avanzato
vedi: css.grid-column-linee

```html prepara
<div class="pagina"><main>Contenuto</main></div>
```

```css
.pagina {
  display: grid;
  grid-template-columns:
    [pieno-inizio] 1fr
    [testo-inizio] minmax(0, 40ch) [testo-fine]
    1fr [pieno-fine];
}
main {
  grid-column: testo-inizio / testo-fine;
  background: #2c628533;
}
```

## Allineare ogni cella in orizzontale {#grid-justify-items}
sintassi: justify-items: start | center | end | stretch
cosa: Allinea i figli nella loro cella lungo l’asse orizzontale; il predefinito `stretch` li allarga.
cerca: justify-items allineare orizzontale cella figli start center end griglia
livello: medio
vedi: css.grid-place-items

```html prepara
<div class="griglia"><span>Anna</span><span>Marco</span></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: 1fr 1fr;
  justify-items: center;
  background: #2c628522;
}
.griglia span {
  padding: 8px 16px;
  background: #2c628566;
}
```

## Allineare ogni cella in verticale {#grid-align-items}
sintassi: align-items: start | center | end | stretch
cosa: Allinea i figli nella cella lungo l’asse verticale: utile quando le celle sono più alte del contenuto.
cerca: align-items allineare verticale cella figli centrare altezza griglia
livello: medio
vedi: css.grid-place-items, css.flex-align-items

```html prepara
<div class="griglia"><span>Anna</span><span>Marco</span></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-auto-rows: 80px;
  align-items: end;
  background: #2c628522;
}
.griglia span {
  padding: 8px 16px;
  background: #2c628566;
}
```

## Centrare i figli nelle celle {#grid-place-items}
sintassi: place-items: allinea-verticale allinea-orizzontale
cosa: Abbreviazione di `align-items` e `justify-items`: `place-items: center` centra ogni figlio nella propria cella.
cerca: place-items centrare cella figli center abbreviazione allineamento griglia
livello: base
vedi: css.centra-grid
ex: pl:css/css-rif-grid#20

```html prepara
<div class="griglia"><span>Anna</span><span>Marco</span><span>Giulia</span><span>Luca</span></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-auto-rows: 60px;
  place-items: center;
  background: #2c628522;
}
.griglia span {
  padding: 4px 12px;
  background: #2c628566;
}
```

## Allineare un solo figlio {#grid-place-self}
sintassi: place-self: allinea-verticale allinea-orizzontale
cosa: Fa eccezione per un solo figlio: `justify-self` e `align-self` ne cambiano l’allineamento nella cella.
cerca: place-self justify-self align-self singolo figlio eccezione cella allineare
livello: medio
vedi: css.grid-place-items, css.flex-align-self

```html prepara
<div class="griglia"><span>Anna</span><span class="angolo">Marco</span></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-auto-rows: 70px;
  background: #2c628522;
}
.griglia span {
  padding: 4px 12px;
  background: #2c628566;
}
.angolo { place-self: end center; }
```

## Allineare tutta la griglia nel contenitore {#grid-place-content}
sintassi: place-content: allinea-verticale allinea-orizzontale
cosa: Quando le tracce sono più piccole del contenitore, sposta l’intera griglia: al centro, in fondo o distribuita.
cerca: place-content justify-content align-content griglia centro contenitore tracce distribuire
livello: avanzato
vedi: css.grid-place-items
ex: pl:css/css-rif-grid#21

```html prepara
<div class="griglia"><span>1</span><span>2</span><span>3</span><span>4</span></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: repeat(2, 60px);
  grid-auto-rows: 40px;
  place-content: center;
  gap: 8px;
  height: 140px;
  background: #2c628522;
}
.griglia span { background: #2c628566; }
```

## Griglia a dodici colonne {#grid-dodici-colonne}
sintassi: grid-template-columns: repeat(12, 1fr)
cosa: Lo schema classico dei framework: dodici colonne uguali e i figli che ne occupano quante servono con `span`.
cerca: dodici colonne 12 colonne bootstrap framework griglia span layout
livello: medio
vedi: css.grid-column-span

```html prepara
<div class="griglia"><div class="a">8 colonne</div><div class="b">4 colonne</div></div>
```

```css
.griglia {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 8px;
}
.a { grid-column: span 8; }
.b { grid-column: span 4; }
.griglia > * { padding: 8px; background: #2c628533; }
```

## Allineare le tracce dei figli: subgrid {#grid-subgrid}
sintassi: grid-template-rows: subgrid
cosa: Un figlio che è a sua volta una griglia riusa le righe o le colonne del genitore: i contenuti di schede diverse si allineano.
cerca: subgrid griglia annidata allineare schede righe condivise tracce nested grid
livello: avanzato
vedi: css.grid-righe
ex: pl:css/css-rif-grid#19

```html prepara
<div class="elenco"><article><h3>Anna</h3><p>Famiglia</p></article><article><h3>Marco Conti lavoro</h3><p>Lavoro</p></article></div>
```

```css
.elenco {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  grid-template-rows: auto auto;
  gap: 8px;
}
article {
  display: grid;
  grid-row: span 2;
  grid-template-rows: subgrid;
  background: #2c628533;
}
```

## Sovrapporre elementi nella stessa cella {#grid-sovrapporre}
sintassi: grid-area: 1 / 1
cosa: Mettere più figli nella stessa cella li sovrappone: comodo per un testo sopra un’immagine senza `position`.
cerca: sovrapporre overlay stack stessa cella testo immagine layer
livello: avanzato
vedi: css.grid-area

```html prepara
<div class="copertina"><div class="sfondo"></div><h3>Rubrica</h3></div>
```

```css
.copertina {
  display: grid;
}
.copertina > * {
  grid-area: 1 / 1;
}
.sfondo {
  height: 80px;
  background: #2c6285;
}
h3 {
  align-self: end;
  margin: 8px;
  color: white;
}
```
