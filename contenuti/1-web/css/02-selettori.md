---
argomento: selettori
titolo: Selettori
intro: Come scegliere gli elementi a cui applicare le regole: tipo, classe, id, attributo, combinatori.
---

## Selettore di tipo {#sel-tipo}
sintassi: nomeElemento { … }
cosa: Colpisce tutti gli elementi di un certo tag HTML, come `p`, `h1` o `a`.
cerca: tag elemento type selector paragrafo titolo html
livello: base
vedi: css.sel-classe
ex: pl:css/css-rif-selettori#2

Ha una specificità bassa: qualunque classe o id lo sovrascrive.

```html prepara
<h2>Contatti</h2><p>Anna Bianchi</p><p>Marco Conti</p>
```

```css
p {
  color: #1f4a66;
  font-size: 1.1rem;
}
```

## Selettore di classe {#sel-classe}
sintassi: .nomeClasse { … }
cosa: Colpisce gli elementi che hanno quella classe nell’attributo `class`; si può riusare quante volte serve.
cerca: class classe punto dot selettore riutilizzabile attributo class
livello: base
vedi: css.sel-id, css.sel-classi-multiple
ex: pl:css/css-rif-selettori#3

```html prepara
<p>Normale</p><p class="nota">Con la classe</p>
```

```css
.nota {
  color: crimson;
  font-weight: bold;
}
```

## Selettore di id {#sel-id}
sintassi: #nomeId { … }
cosa: Colpisce l’unico elemento con quell’`id`; ha specificità alta, quindi in genere si preferisce la classe.
cerca: id identificatore cancelletto hash selettore univoco specificità
livello: base
vedi: css.sel-classe, css.sel-id-come-attributo
ex: pl:css/css-rif-selettori#4

```html prepara
<header id="testata">Rubrica</header><main>Contenuto</main>
```

```css
#testata {
  padding: 12px;
  color: white;
  background: #1f4a66;
}
```

## Selettore universale {#sel-universale}
sintassi: * { … }
cosa: Colpisce tutti gli elementi della pagina; ha specificità zero.
cerca: asterisco star tutti universal wildcard tutti gli elementi
livello: base
vedi: css.sel-universale-limitato
ex: pl:css/css-rif-selettori#1

```html prepara
<div><p>Uno</p><span>Due</span></div>
```

```css
* {
  outline: 1px dashed #8fa5b3;
}
```

## Universale limitato a un contenitore {#sel-universale-limitato}
sintassi: .contenitore * { … }
cosa: Colpisce tutti i discendenti di un contenitore, a qualsiasi livello, ma non il contenitore stesso.
cerca: asterisco tutti discendenti figli contenitore nipoti scope
livello: medio
vedi: css.sel-tutti-figli

```html prepara
<div class="scheda"><p>Anna <em>Bianchi</em></p></div>
```

```css
.scheda * {
  color: #8d5a06;
}
```

## Elemento con due classi {#sel-classi-multiple}
sintassi: .classeA.classeB { … }
cosa: Colpisce solo gli elementi che hanno entrambe le classi, scritte attaccate e senza spazio.
cerca: due classi multiple and congiunzione attaccate stesso elemento
livello: base
vedi: css.sel-discendente

Con lo spazio in mezzo (`.a .b`) il significato cambia: diventa un discendente.

```html prepara
<p class="avviso">Solo avviso</p><p class="avviso grave">Avviso grave</p>
```

```css
.avviso.grave {
  color: white;
  background: crimson;
}
```

## Tipo e classe insieme {#sel-tipo-classe}
sintassi: tag.classe { … }
cosa: Colpisce solo gli elementi di quel tag che hanno anche quella classe.
cerca: tag classe combinato specifico a.classe p.nota elemento e classe
livello: base

```html prepara
<p class="nota">Paragrafo</p><span class="nota">Testo in linea</span>
```

```css
p.nota {
  padding: 8px;
  background: #fff3cd;
}
```

## Raggruppare più selettori {#sel-raggruppa}
sintassi: selettore1, selettore2 { … }
cosa: La virgola applica le stesse dichiarazioni a più selettori, senza ripetere il blocco.
cerca: virgola gruppo comma lista selettori più elementi insieme
livello: base
ex: pl:css/css-rif-selettori#5

Se un selettore dell’elenco è scritto male, l’intera regola viene scartata dal browser.

```html prepara
<h1>Rubrica</h1><h2>Amici</h2><h3>Anna</h3>
```

```css
h1, h2, h3 {
  font-family: Georgia, serif;
  color: #1f4a66;
}
```

## Discendente (spazio) {#sel-discendente}
sintassi: antenato discendente { … }
cosa: Colpisce gli elementi dentro un altro, a qualsiasi profondità.
cerca: spazio descendant dentro annidato figlio nipote combinatore
livello: base
vedi: css.sel-figlio
ex: pl:css/css-rif-selettori#6

```html prepara
<nav><ul><li><a href="#a">Home</a></li></ul></nav><a href="#b">Fuori dal menu</a>
```

```css
nav a {
  color: crimson;
  text-decoration: none;
}
```

## Catena di discendenti {#sel-catena}
sintassi: a b c d { … }
cosa: Lega più livelli in fila: colpisce l’ultimo elemento solo se sta dentro tutti i precedenti.
cerca: catena annidamento percorso nav ul li a gerarchia lunga
livello: medio
vedi: css.sel-figlio

Selettori molto lunghi sono fragili: se cambia l’HTML smettono di funzionare. Meglio una classe.

```html prepara
<nav class="menu"><ul><li><a href="#a">Home</a></li><li><a href="#b">Contatti</a></li></ul></nav>
```

```css
.menu ul li a {
  padding: 4px 8px;
  color: #1f4a66;
}
```

## Figlio diretto {#sel-figlio}
sintassi: genitore > figlio { … }
cosa: Colpisce solo i figli immediati di un elemento, non i nipoti.
cerca: figlio diretto child greater maggiore combinatore livello
livello: base
vedi: css.sel-discendente
ex: pl:css/css-rif-selettori#7

```html prepara
<ul class="elenco"><li>Anna<ul><li>Interno</li></ul></li><li>Marco</li></ul>
```

```css
.elenco > li {
  font-weight: bold;
}
```

## Tutti i figli diretti {#sel-tutti-figli}
sintassi: .contenitore > * { … }
cosa: Colpisce ogni figlio immediato, qualunque sia il tag; comodo per dare spazi uniformi.
cerca: figli diretti tutti asterisco spaziatura children stack
livello: medio
vedi: css.sel-gufo

```html prepara
<div class="pila"><p>Uno</p><div>Due</div><span>Tre</span></div>
```

```css
.pila > * {
  margin: 0;
  padding: 6px;
  border-bottom: 1px solid #d5dde3;
}
```

## Fratello adiacente {#sel-fratello-adiacente}
sintassi: A + B { … }
cosa: Colpisce B solo se segue immediatamente A, entrambi figli dello stesso genitore.
cerca: fratello adiacente adjacent sibling più plus subito dopo
livello: base
vedi: css.sel-fratelli-successivi
ex: pl:css/css-rif-selettori#8

```html prepara
<h2>Amici</h2><p>Primo paragrafo</p><p>Secondo paragrafo</p>
```

```css
h2 + p {
  font-size: 1.2rem;
  color: #8d5a06;
}
```

## Tutti i fratelli successivi {#sel-fratelli-successivi}
sintassi: A ~ B { … }
cosa: Colpisce tutti gli elementi B che seguono A allo stesso livello, anche non subito dopo.
cerca: fratelli successivi general sibling tilde tutti dopo
livello: medio
vedi: css.sel-fratello-adiacente

```html prepara
<h2>Lavoro</h2><p>Uno</p><span>Due</span><p>Tre</p>
```

```css
h2 ~ p {
  color: crimson;
}
```

## Spazio tra elementi consecutivi {#sel-gufo}
sintassi: * + * { margin-top: valore }
cosa: Il selettore del «gufo» dà un margine a ogni elemento che ha un fratello prima, quindi non al primo.
cerca: owl gufo lobotomized spaziatura stack margin elementi consecutivi
livello: avanzato
vedi: css.sel-tutti-figli

Oggi il `gap` di flexbox e grid fa lo stesso senza selettori speciali.

```html prepara
<div class="pila"><p>Uno</p><p>Due</p><p>Tre</p></div>
```

```css
.pila > * + * {
  margin-top: 1rem;
}
.pila p {
  margin-bottom: 0;
}
```

## Attributo presente {#sel-attributo-presente}
sintassi: [attributo] { … }
cosa: Colpisce gli elementi che hanno quell’attributo, qualunque sia il valore.
cerca: attribute selector parentesi quadre presente esiste attributo
livello: base
vedi: css.sel-attributo-valore
ex: pl:css/css-rif-selettori#9

```html prepara
<input placeholder="Nome"><input placeholder="Email" required>
```

```css
input[required] {
  border: 2px solid crimson;
}
```

## Attributo con un valore preciso {#sel-attributo-valore}
sintassi: [attributo="valore"] { … }
cosa: Colpisce gli elementi il cui attributo vale esattamente quel testo.
cerca: attributo uguale valore esatto equals type text
livello: base
vedi: css.sel-input-tipo

```html prepara
<a href="#" target="_blank">Esterno</a> <a href="#">Interno</a>
```

```css
a[target="_blank"] {
  color: crimson;
}
```

## Attributo che inizia con {#sel-attributo-inizia}
sintassi: [attributo^="testo"] { … }
cosa: Colpisce gli elementi il cui attributo comincia con quel testo, per esempio i link `https`.
cerca: prefisso inizia starts with caret href https link esterni
livello: medio
vedi: css.sel-attributo-finisce

```html prepara
<a href="https://example.com">Sito</a> <a href="/contatti">Contatti</a>
```

```css
a[href^="https"] {
  color: #8d5a06;
}
```

## Attributo che finisce con {#sel-attributo-finisce}
sintassi: [attributo$="testo"] { … }
cosa: Colpisce gli elementi il cui attributo termina con quel testo, utile per le estensioni dei file.
cerca: suffisso finisce ends with dollaro pdf estensione file link
livello: medio
vedi: css.sel-attributo-inizia

```html prepara
<a href="elenco.pdf">Elenco PDF</a> <a href="elenco.html">Elenco web</a>
```

```css
a[href$=".pdf"] {
  font-weight: bold;
  color: crimson;
}
```

## Attributo che contiene {#sel-attributo-contiene}
sintassi: [attributo*="testo"] { … }
cosa: Colpisce gli elementi il cui attributo contiene quel testo in un punto qualsiasi.
cerca: contiene contains asterisco sottostringa substring href parte testo
livello: medio
vedi: css.sel-attributo-parola

```html prepara
<a href="/rubrica/anna">Anna</a> <a href="/impostazioni">Impostazioni</a>
```

```css
a[href*="rubrica"] {
  text-decoration: underline wavy;
}
```

## Attributo con una parola nell’elenco {#sel-attributo-parola}
sintassi: [attributo~="parola"] { … }
cosa: Colpisce gli elementi il cui attributo, diviso per spazi, contiene quella parola intera.
cerca: tilde parola lista spazi word class contiene parola intera
livello: avanzato
vedi: css.sel-attributo-contiene

Con `~=` la parola deve essere intera: `[class~="nota"]` non colpisce `class="notaio"`.

```html prepara
<p data-gruppi="famiglia amici">Anna</p><p data-gruppi="lavoro">Marco</p>
```

```css
[data-gruppi~="amici"] {
  background: #d9f2e6;
}
```

## Attributo di lingua con trattino {#sel-attributo-lingua}
sintassi: [attributo|="valore"] { … }
cosa: Colpisce gli attributi uguali a quel valore o che cominciano con quel valore seguito da un trattino.
cerca: lang prefisso trattino pipe en-US lingua attributo
livello: avanzato
vedi: css.sel-attributo-inizia

È pensato per i codici di lingua: `[lang|="it"]` trova sia `it` sia `it-CH`.

```html prepara
<p lang="it">Ciao</p><p lang="it-CH">Grüezi</p><p lang="en">Hello</p>
```

```css
[lang|="it"] {
  color: #1f4a66;
  font-style: italic;
}
```

## Attributo senza distinguere maiuscole {#sel-attributo-i}
sintassi: [attributo="valore" i] { … }
cosa: Aggiungendo la lettera `i` il confronto del valore ignora maiuscole e minuscole.
cerca: case insensitive maiuscole minuscole flag i attributo ignorare
livello: avanzato
vedi: css.sel-attributo-valore

```html prepara
<a href="elenco.PDF">Elenco</a> <a href="note.pdf">Note</a>
```

```css
a[href$=".pdf" i] {
  color: crimson;
}
```

## Attributi data-* {#sel-data-attributo}
sintassi: [data-nome="valore"] { … }
cosa: Usa gli attributi `data-` come interruttori di stile senza inventare altre classi.
cerca: data attribute dataset stato custom attributo js
livello: medio
vedi: css.sel-attributo-valore

```html prepara
<p data-stato="attivo">Anna</p><p data-stato="sospeso">Marco</p>
```

```css
[data-stato="attivo"] {
  color: #1d7a46;
}
[data-stato="sospeso"] {
  color: #8d5a06;
}
```

## Campi in base al tipo {#sel-input-tipo}
sintassi: input[type="tipo"] { … }
cosa: Stila in modo diverso i campi di testo, e-mail, numero e così via, partendo dall’attributo `type`.
cerca: input type email number text password campo form tipo
livello: base
vedi: css.sel-attributo-valore
ex: pl:css/css-selettori-unita#3

```html prepara
<input type="text" value="Anna"> <input type="number" value="3">
```

```css
input[type="number"] {
  width: 80px;
  text-align: right;
}
```

## Id con bassa specificità {#sel-id-come-attributo}
sintassi: [id="nome"] { … }
cosa: Scrivere l’id come attributo lo tratta come una classe: specificità più bassa, più facile da sovrascrivere.
cerca: id attributo specificità bassa trucco sovrascrivere classe
livello: avanzato
vedi: css.sel-id

```html prepara
<p id="avviso" class="nota">Testo</p>
```

```css
[id="avviso"] {
  color: crimson;
}
.nota {
  color: teal;
}
```

## Raggruppare con :is() {#sel-is}
sintassi: :is(selettore1, selettore2) figlio { … }
cosa: Elenca alternative in un punto solo e accorcia i selettori ripetitivi.
cerca: is matches raggruppa alternative accorcia ripetizione elenco
livello: medio
vedi: css.sel-where, css.sel-raggruppa
ex: pl:css/css-rif-selettori#20

La specificità di `:is()` è quella dell’argomento più specifico. Con un selettore sbagliato nell’elenco, gli altri continuano a funzionare.

```html prepara
<header><a href="#a">Home</a></header><footer><a href="#b">Note legali</a></footer>
```

```css
:is(header, footer) a {
  color: #8d5a06;
}
```

## Selettore a specificità zero {#sel-where}
sintassi: :where(selettore1, selettore2) { … }
cosa: Funziona come `:is()` ma la sua specificità è sempre zero, quindi è facile da sovrascrivere.
cerca: where specificità zero reset facile sovrascrivere base librerie
livello: medio
vedi: css.sel-is, css.cascata-specificita
ex: pl:css/css-rif-selettori#21

```html prepara
<article><a href="#a">Link</a></article><a class="speciale" href="#b">Speciale</a>
```

```css
:where(article, main) a {
  color: crimson;
}
.speciale {
  color: teal;
}
```

## Escludere con :not() {#sel-not}
sintassi: selettore:not(altro) { … }
cosa: Colpisce gli elementi che non corrispondono al selettore indicato.
cerca: not negazione escludere eccetto tranne except contrario
livello: base
vedi: css.sel-escludi-ultimo
ex: pl:css/css-rif-selettori#22

```html prepara
<p class="nota">Nota</p><p>Normale</p><p>Normale</p>
```

```css
p:not(.nota) {
  color: #5b6b75;
}
```

## Tutti tranne l’ultimo {#sel-escludi-ultimo}
sintassi: elemento:not(:last-child) { … }
cosa: Dà un bordo o uno spazio a ogni elemento escluso l’ultimo, utile per i separatori.
cerca: separatore ultimo escludere last-child not bordo tra elementi
livello: medio
vedi: css.sel-not

```html prepara
<ul class="elenco"><li>Famiglia</li><li>Amici</li><li>Lavoro</li></ul>
```

```css
.elenco li:not(:last-child) {
  border-bottom: 1px solid #d5dde3;
}
```

## Condizioni combinate {#sel-combinati}
sintassi: tag.classe[attributo]:stato { … }
cosa: Si possono attaccare tipo, classe, attributo e pseudo-classe in un unico selettore; si devono verificare tutte.
cerca: combinare composto multipli condizioni specifico and attaccati
livello: medio
vedi: css.sel-tipo-classe, css.sel-classi-multiple

```html prepara
<a class="link" href="https://example.com">Sito</a> <a class="link" href="/rubrica">Rubrica</a>
```

```css
a.link[href^="https"]:hover {
  color: crimson;
}
a.link[href^="https"] {
  color: teal;
}
```
