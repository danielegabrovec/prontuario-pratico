---
argomento: tipografia
titolo: Tipografia e testo
intro: Caratteri, dimensioni, interlinea, allineamento, decorazioni e gestione dei testi lunghi.
---

## Scegliere il carattere {#font-family}
sintassi: font-family: "Primo", "Secondo", famiglia-generica
cosa: Elenca i caratteri in ordine di preferenza: il browser usa il primo disponibile e chiude con una famiglia generica.
cerca: font family carattere tipo font serif sans-serif monospace elenco
livello: base
vedi: css.font-system-ui
ex: pl:css/css-rif-tipografia#1

I nomi con spazi vanno tra virgolette; le famiglie generiche (`serif`, `sans-serif`, `monospace`) no.

```html prepara
<p class="titolo">Rubrica dei contatti</p>
```

```css
.titolo {
  font-family: Georgia, "Times New Roman", serif;
  font-size: 1.5rem;
}
```

## Il carattere di sistema {#font-system-ui}
sintassi: font-family: system-ui, sans-serif
cosa: Usa il carattere dell’interfaccia del sistema operativo: veloce, leggibile e senza file da scaricare.
cerca: system-ui system font carattere sistema nativo sans-serif velocità
livello: base
vedi: css.font-family

```html prepara
<p class="testo">Anna Bianchi, Marco Conti</p>
```

```css
body {
  font-family: system-ui, sans-serif;
}
```

## Caricare un carattere con @font-face {#font-face}
sintassi: @font-face { font-family: "nome"; src: url("file.woff2") }
cosa: Dichiara un carattere personalizzato: il nome scelto si usa poi in `font-family`, il formato consigliato è `woff2`.
cerca: font-face woff2 caratteri personalizzati web font scaricare google fonts src
livello: medio
vedi: css.font-display
ex: pl:css/css-rif-tipografia#2

Le sorgenti si provano in ordine: `local()` cerca il carattere già installato, `url()` lo scarica dal sito.

```html prepara
<p class="titolo">Rubrica</p>
```

```css
@font-face {
  font-family: "Rubrica";
  src: local("Georgia"), url("rubrica.woff2") format("woff2");
  font-display: swap;
}
.titolo {
  font-family: "Rubrica", serif;
}
```

## Cosa mostrare mentre il carattere carica {#font-display}
sintassi: font-display: swap
cosa: Con `swap` il testo compare subito con un carattere di riserva e si cambia appena quello vero è pronto.
cerca: font-display swap fallback caricamento flash invisibile fout performance
livello: avanzato
vedi: css.font-face
ex: pl:css/css-rif-tipografia#12

Senza `swap` alcuni browser lasciano il testo invisibile per qualche istante.

```html prepara
<p class="titolo">Rubrica</p>
```

```css
@font-face {
  font-family: "Rubrica";
  src: local("Georgia");
  font-display: swap;
}
.titolo {
  font-family: "Rubrica", serif;
}
```

## Cambiare la dimensione del testo {#font-size}
sintassi: font-size: valore
cosa: Imposta la dimensione del carattere; `rem` e `em` seguono le preferenze di chi legge, `px` no.
cerca: font-size dimensione grandezza testo rem em px ingrandire
livello: base
vedi: css.unita-rem
ex: rp:css/3#3

```html prepara
<h2 class="grande">Contatti</h2><p class="normale">Anna Bianchi</p><small class="piccolo">Aggiornato oggi</small>
```

```css
.grande { font-size: 2rem; }
.normale { font-size: 1rem; }
.piccolo { font-size: 0.8rem; }
```

## Grassetto e pesi {#font-weight}
sintassi: font-weight: 400 | 700 | bold | normal
cosa: Da 100 a 900: 400 è normale e 700 è grassetto; i valori intermedi funzionano solo se il carattere ha quei pesi.
cerca: font-weight grassetto bold peso spessore 700 normal
livello: base
vedi: css.font-style
ex: pl:css/css-rif-tipografia#10

```html prepara
<p class="leggero">Leggero</p><p class="normale">Normale</p><p class="grasso">Grassetto</p>
```

```css
.leggero { font-weight: 300; }
.normale { font-weight: 400; }
.grasso { font-weight: 700; }
```

## Mettere o togliere il corsivo {#font-style}
sintassi: font-style: italic | normal
cosa: Attiva il corsivo; `normal` lo toglie, per esempio dentro un `em`.
cerca: font-style italic corsivo obliquo oblique em normal
livello: base
vedi: css.font-weight
ex: pl:css/css-rif-tipografia#11

```html prepara
<p>Il gruppo <em>Famiglia</em> è nuovo.</p>
```

```css
em {
  font-style: normal;
  font-weight: bold;
}
```

## font in forma abbreviata {#font-abbreviazione}
sintassi: font: stile peso dimensione/interlinea famiglia
cosa: Imposta tutto in una riga; servono almeno dimensione e famiglia, e le parti non scritte tornano al valore iniziale.
cerca: font shorthand abbreviazione dimensione interlinea famiglia una riga
livello: medio
vedi: css.font-size, css.line-height

Con `font: inherit` un pulsante o un campo riprende il carattere del resto della pagina.

```html prepara
<p class="citazione">Un testo in corsivo e grassetto.</p>
```

```css
.citazione {
  font: italic 700 1.2rem/1.5 Georgia, serif;
}
```

## Regolare l’interlinea {#line-height}
sintassi: line-height: numero
cosa: Imposta l’altezza di ogni riga; un numero senza unità (come `1.5`) si adatta alla dimensione del testo.
cerca: line-height interlinea altezza riga leggibilità spaziatura righe
livello: base
vedi: css.unita-senza-unita
ex: pl:css/css-rif-tipografia#4

Per il testo corrente vanno bene valori tra 1.4 e 1.6; per i titoli, tra 1.1 e 1.3.

```html prepara
<p class="testo">Una riga lunga abbastanza da andare a capo e mostrare come cambia lo spazio tra le righe del paragrafo.</p>
```

```css
.testo {
  width: 220px;
  line-height: 1.6;
}
```

## Spaziatura tra le lettere {#letter-spacing}
sintassi: letter-spacing: valore
cosa: Allarga o stringe lo spazio tra i caratteri; in `em` si adatta alla dimensione del testo.
cerca: letter-spacing spaziatura lettere tracking interlettera spazio caratteri
livello: base
vedi: css.word-spacing
ex: pl:css/css-rif-tipografia#5

```html prepara
<p class="etichetta">Gruppi</p>
```

```css
.etichetta {
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 0.8rem;
}
```

## Spaziatura tra le parole {#word-spacing}
sintassi: word-spacing: valore
cosa: Cambia lo spazio tra una parola e l’altra.
cerca: word-spacing spazio parole distanza tra parole spaziatura
livello: avanzato
vedi: css.letter-spacing

```html prepara
<p class="aria">Anna Bianchi di Milano</p>
```

```css
.aria {
  word-spacing: 0.4em;
}
```

## Allineare il testo {#text-align}
sintassi: text-align: left | right | center | justify
cosa: Allinea il contenuto in linea del blocco; con `start` ed `end` segue la direzione della lingua.
cerca: text-align allineamento centrare testo destra sinistra giustificato align
livello: base
vedi: css.centra-grid
ex: pl:css/css-rif-tipografia#6

`text-align` allinea il testo, non i blocchi: per centrare un `div` serve un altro metodo.

```html prepara
<p class="a">A sinistra</p><p class="b">Al centro</p><p class="c">A destra</p>
```

```css
.a { text-align: left; }
.b { text-align: center; }
.c { text-align: right; }
```

## Testo giustificato con sillabazione {#text-align-justify}
sintassi: text-align: justify; hyphens: auto
cosa: Allinea il testo a sinistra e a destra; la sillabazione evita buchi enormi tra le parole.
cerca: justify giustificato sillabazione hyphens colonna giornale spazi
livello: medio
vedi: css.hyphens

```html prepara
<p class="colonna" lang="it">Il giustificato distribuisce lo spazio tra le parole in modo che i bordi siano pari.</p>
```

```css
.colonna {
  width: 200px;
  text-align: justify;
  hyphens: auto;
}
```

## Rientro della prima riga {#text-indent}
sintassi: text-indent: valore
cosa: Sposta solo la prima riga del paragrafo, come nei libri stampati.
cerca: text-indent rientro prima riga paragrafo capoverso indentazione
livello: medio

```html prepara
<p class="libro">Primo paragrafo di una lunga storia, che occupa più di una riga nella pagina.</p>
```

```css
.libro {
  width: 240px;
  text-indent: 2em;
}
```

## Maiuscole e minuscole {#text-transform}
sintassi: text-transform: uppercase | lowercase | capitalize
cosa: Cambia l’aspetto delle lettere senza toccare il testo scritto nell’HTML.
cerca: text-transform maiuscolo minuscolo uppercase capitalize iniziali
livello: base
vedi: css.letter-spacing
ex: pl:css/css-rif-tipografia#8

```html prepara
<p class="a">anna bianchi</p><p class="b">Marco Conti</p>
```

```css
.a { text-transform: capitalize; }
.b { text-transform: uppercase; }
```

## Sottolineato e barrato {#text-decoration}
sintassi: text-decoration: underline | line-through | none
cosa: Aggiunge o toglie la linea sul testo; `none` serve per togliere la sottolineatura ai link.
cerca: text-decoration sottolineato barrato underline line-through link none
livello: base
vedi: css.text-decoration-dettagli
ex: pl:css/css-rif-tipografia#7

```html prepara
<a href="#a">Link</a> <s>Prezzo vecchio</s>
```

```css
a {
  text-decoration: none;
}
s {
  text-decoration: line-through;
  color: #8fa5b3;
}
```

## Sottolineatura personalizzata {#text-decoration-dettagli}
sintassi: text-decoration: linea stile colore spessore
cosa: Sceglie stile (`wavy`, `dotted`), colore e spessore della linea; `text-underline-offset` la allontana dal testo.
cerca: underline wavy ondulata dotted spessore offset colore sottolineatura
livello: medio
vedi: css.text-decoration
ex: pl:css/css-rif-tipografia#14

```html prepara
<p>Controlla <span class="errore">Anna Biancci</span> nella rubrica.</p>
```

```css
.errore {
  text-decoration: underline wavy crimson;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
}
```

## Puntini di sospensione {#text-overflow}
sintassi: text-overflow: ellipsis
cosa: Sostituisce con i puntini il testo che esce dal box; funziona solo con `overflow` diverso da `visible` e `white-space: nowrap`.
cerca: text-overflow ellipsis puntini troncato tagliato clip overflow
concetto: web.testo-troncato
livello: base
vedi: css.testo-puntini
ex: pl:css/css-rif-tipografia#19

```html prepara
<div class="nome">giulia.amato.lavoro@example.com</div>
```

```css
.nome {
  width: 160px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
```

## Testo su una sola riga {#white-space-nowrap}
sintassi: white-space: nowrap
cosa: Impedisce al testo di andare a capo, anche se esce dal contenitore.
cerca: white-space nowrap no wrap a capo una riga spezzare
livello: base
vedi: css.text-overflow
ex: pl:css/css-rif-tipografia#16

```html prepara
<p class="telefono">333 000 0101</p>
```

```css
.telefono {
  width: 60px;
  white-space: nowrap;
  background: #2c628533;
}
```

## Rispettare gli a capo del testo {#white-space-pre-wrap}
sintassi: white-space: pre-wrap | pre-line
cosa: Mantiene gli a capo (e con `pre-wrap` anche gli spazi) scritti nel testo, ma va a capo da solo se serve.
cerca: pre-wrap pre-line a capo spazi preformattato textarea indirizzo
livello: medio
vedi: css.white-space-nowrap

```html prepara
<p class="indirizzo">Anna Bianchi
Via Roma 1
20100 Milano</p>
```

```css
.indirizzo {
  white-space: pre-line;
}
```

## Spezzare parole e indirizzi lunghi {#overflow-wrap}
sintassi: overflow-wrap: anywhere | break-word
cosa: Permette di andare a capo dentro una parola molto lunga, come un URL o un’email, invece di sforare il box.
cerca: overflow-wrap word-wrap break-word anywhere url lungo sfora email
livello: medio
vedi: css.word-break, css.flex-min-width-0
ex: pl:css/css-rif-tipografia#17

```html prepara
<p class="lungo">marco.conti.lavoro.molto.lungo@example.com</p>
```

```css
.lungo {
  width: 140px;
  overflow-wrap: anywhere;
  background: #2c628533;
}
```

## Dove spezzare le parole {#word-break}
sintassi: word-break: normal | break-all | keep-all
cosa: `break-all` spezza ovunque, anche a metà parola; `keep-all` evita di spezzare il cinese, giapponese e coreano.
cerca: word-break break-all keep-all spezzare parole cjk rompere
livello: avanzato
vedi: css.overflow-wrap
ex: pl:css/css-rif-tipografia#18

Per il testo in italiano di solito è meglio `overflow-wrap: anywhere`.

```html prepara
<p class="stretto">Supercalifragilistichespiralidoso</p>
```

```css
.stretto {
  width: 100px;
  word-break: break-all;
  background: #2c628533;
}
```

## Sillabazione automatica {#hyphens}
sintassi: hyphens: auto
cosa: Spezza le parole lunghe con il trattino a fine riga; richiede l’attributo `lang` sull’elemento o sulla pagina.
cerca: hyphens sillabazione trattino a capo auto lang spezzare parola
livello: medio
vedi: css.text-align-justify
ex: pl:css/css-rif-tipografia#21

```html prepara
<p class="stretto" lang="it">Un’interpretazione sorprendentemente straordinaria.</p>
```

```css
.stretto {
  width: 110px;
  hyphens: auto;
}
```

## Titoli bilanciati {#text-wrap-balance}
sintassi: text-wrap: balance
cosa: Distribuisce le parole in modo che le righe di un titolo abbiano lunghezze simili, senza una parola sola nell’ultima riga.
cerca: text-wrap balance titolo bilanciare righe vedova orfana equilibrio
livello: medio
vedi: css.text-wrap-pretty
ex: pl:css/css-rif-tipografia#20

Funziona bene su testi brevi (titoli, didascalie), non su interi paragrafi.

```html prepara
<h2 class="titolo">Come organizzare la rubrica in gruppi</h2>
```

```css
.titolo {
  max-width: 24ch;
  text-wrap: balance;
}
```

## Evitare l’ultima parola da sola {#text-wrap-pretty}
sintassi: text-wrap: pretty
cosa: Nei paragrafi evita che l’ultima riga contenga una sola parola.
cerca: text-wrap pretty vedova orfana ultima riga paragrafo tipografia
livello: avanzato
vedi: css.text-wrap-balance
ex: pl:css/css-rif-tipografia#20

```html prepara
<p class="testo">Un paragrafo che va a capo più volte e che potrebbe lasciare una parola sola nell’ultima riga.</p>
```

```css
.testo {
  max-width: 28ch;
  text-wrap: pretty;
}
```

## Cifre della stessa larghezza {#font-numeri-tabulari}
sintassi: font-variant-numeric: tabular-nums
cosa: Ogni cifra occupa la stessa larghezza, così i numeri nelle colonne e nei contatori si incolonnano.
cerca: tabular-nums numeri cifre colonna allineati tabella contatore monospazio
livello: medio
vedi: css.text-align
ex: pl:css/css-rif-tipografia#13

```html prepara
<p class="numeri">1111<br>8888</p>
```

```css
.numeri {
  font-variant-numeric: tabular-nums;
  text-align: right;
  width: 80px;
}
```

## Maiuscoletto {#font-small-caps}
sintassi: font-variant-caps: small-caps
cosa: Mostra le minuscole come piccole maiuscole, ma solo se il carattere le contiene; altrimenti le simula.
cerca: small-caps maiuscoletto font-variant-caps maiuscole piccole titolo elegante
livello: avanzato
vedi: css.text-transform

```html prepara
<p class="titolo">Rubrica dei Contatti</p>
```

```css
.titolo {
  font-variant-caps: small-caps;
  letter-spacing: 0.05em;
}
```

## Ombra del testo {#text-shadow}
sintassi: text-shadow: spostamento-x spostamento-y sfocatura colore
cosa: Aggiunge un’ombra alle lettere; con più ombre separate da virgola si ottengono bagliori e contorni.
cerca: text-shadow ombra testo glow contorno alone lettere
livello: medio

```html prepara
<h2 class="titolo">Rubrica</h2>
```

```css
.titolo {
  color: white;
  background: #1f4a66;
  padding: 8px;
  text-shadow: 0 2px 4px #0008;
}
```

## Allineamento verticale in linea {#vertical-align}
sintassi: vertical-align: middle | baseline | top | bottom
cosa: Allinea in verticale elementi in linea e celle di tabella, per esempio un’icona rispetto al testo.
cerca: vertical-align middle baseline icona testo allineare verticale cella
livello: medio
vedi: css.flex-align-items

Non serve per centrare un blocco dentro un altro: per quello c’è flexbox o grid.

```html prepara
<p>Telefono <img class="icona" alt="" width="20" height="20" src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 10 10%22%3E%3Ccircle cx=%225%22 cy=%225%22 r=%225%22 fill=%22teal%22/%3E%3C/svg%3E"> 333 000 0101</p>
```

```css
.icona {
  vertical-align: middle;
}
```

## Elenco senza punti {#list-style-none}
sintassi: list-style: none; padding: 0
cosa: Toglie i pallini e il rientro predefinito di una lista, base per menu e liste di contatti.
cerca: list-style none elenco senza punti menu ul li rimuovere pallini
livello: base
vedi: css.list-style-tipo
ex: pl:css/css-rif-tabelle-liste-e-immagini#3

Nei menu molti lettori di schermo non annunciano più «lista» se togli `list-style`; se serve, aggiungi `role="list"` all’elenco.

```html prepara
<ul class="menu"><li>Famiglia</li><li>Amici</li><li>Lavoro</li></ul>
```

```css
.menu {
  list-style: none;
  margin: 0;
  padding: 0;
}
```

## Tipo di punto elenco {#list-style-tipo}
sintassi: list-style-type: disc | square | decimal | lower-roman
cosa: Cambia il simbolo della lista: cerchi, quadrati, numeri, lettere o numeri romani.
cerca: list-style-type punto elenco numeri romani decimal square lista ordinata
livello: base
vedi: css.list-style-none
ex: pl:css/css-rif-tabelle-liste-e-immagini#3

```html prepara
<ol class="romani"><li>Famiglia</li><li>Amici</li></ol><ul class="quadrati"><li>Lavoro</li></ul>
```

```css
.romani { list-style-type: upper-roman; }
.quadrati { list-style-type: square; }
```

## Testo su più colonne {#colonne-testo}
sintassi: column-count: numero; column-gap: valore
cosa: Divide un blocco di testo in colonne come un giornale, e il testo scorre dall’una all’altra.
cerca: column-count columns colonne giornale testo multicolonna column-gap
livello: avanzato

Per i layout della pagina usa grid: le colonne servono solo per far scorrere testo continuo.

```html prepara
<p class="giornale">Il testo si distribuisce in colonne come in un giornale. Quando la prima colonna è piena, il testo continua nella seconda, senza che tu debba spezzarlo a mano.</p>
```

```css
.giornale {
  column-count: 2;
  column-gap: 24px;
}
```

## Testo in verticale {#writing-mode}
sintassi: writing-mode: vertical-rl
cosa: Cambia la direzione della scrittura: con `vertical-rl` le righe diventano colonne lette dall’alto in basso.
cerca: writing-mode verticale testo ruotato direzione scrittura vertical rtl
livello: avanzato
vedi: css.box-proprieta-logiche
ex: pl:css/css-rif-tipografia#22

```html prepara
<p class="etichetta">Rubrica</p>
```

```css
.etichetta {
  writing-mode: vertical-rl;
  padding: 8px;
  background: #2c628533;
}
```
