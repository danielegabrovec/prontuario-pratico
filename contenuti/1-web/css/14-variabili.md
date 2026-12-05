---
argomento: variabili
titolo: Variabili CSS
intro: Custom properties: dichiararle, usarle con var(), cambiarle per tema e tipizzarle con @property.
---

## Dichiarare una variabile {#var-dichiara}
sintassi: --nome: valore
cosa: Un nome che inizia con due trattini è una variabile (custom property): puoi metterci qualsiasi valore e riusarlo ovunque.
cerca: custom property variabile css doppio trattino root dichiarare token colore
concetto: web.variabile-css
livello: base
vedi: css.var-uso, css.var-ambito
ex: pl:css/css-rif-variabili-e-temi#1

Le variabili globali si mettono di solito su `:root`, cioè l’elemento `html`. Maiuscole e minuscole contano: `--Marca` e `--marca` sono due variabili diverse.

```html prepara
<p class="avviso">Rubrica</p>
```

```css
:root {
  --marca: #2c6285;
  --spazio: 12px;
}
.avviso {
  padding: var(--spazio);
  background: var(--marca);
  color: white;
}
```

## Usare una variabile con var() {#var-uso}
sintassi: proprietà: var(--nome)
cosa: `var()` sostituisce la variabile con il suo valore al momento del calcolo: cambi il valore in un punto e si aggiorna tutto.
cerca: var funzione usare variabile riuso valore sostituire custom property
concetto: web.variabile-css
livello: base
vedi: css.var-dichiara, css.var-fallback
ex: pl:css/css-rif-variabili-e-temi#2

```html prepara
<button class="primario">Salva</button><button class="secondario">Annulla</button>
```

```css
:root {
  --marca: #2c6285;
}
button {
  padding: 8px 16px;
  border: 2px solid var(--marca);
}
.primario {
  background: var(--marca);
  color: white;
}
```

## Valore di riserva {#var-fallback}
sintassi: var(--nome, valore-di-riserva)
cosa: Il secondo argomento di `var()` si usa quando la variabile non è definita: permette componenti con valori predefiniti.
cerca: var fallback riserva predefinito valore se manca non definita default
livello: base
vedi: css.var-fallback-annidato, css.var-parametro
ex: pl:css/css-rif-variabili-e-temi#6

```html prepara
<p class="nota">Riserva</p>
```

```css
.nota {
  color: var(--colore-nota, #52606d);
  padding: var(--spazio-nota, 8px);
  background: #2c628533;
}
```

## Riserve a catena {#var-fallback-annidato}
sintassi: var(--a, var(--b, valore))
cosa: Il valore di riserva può essere a sua volta un `var()`: prova la prima variabile, poi la seconda, poi il valore fisso.
cerca: var fallback annidato catena riserva multipla priorità variabili tema
livello: medio
vedi: css.var-fallback

La virgola dopo il primo argomento fa parte del valore di riserva: `var(--x, 1px, 2px)` ha come riserva `1px, 2px`.

```html prepara
<p class="titolo">Titolo</p>
```

```css
.titolo {
  color: var(--titolo-colore, var(--testo-colore, #1f2933));
}
```

## Cambiare una variabile in un punto {#var-ambito}
sintassi: .contenitore { --nome: nuovo-valore }
cosa: Una variabile vale per l’elemento che la dichiara e per i suoi discendenti: ridefinirla su un contenitore cambia solo quella zona.
cerca: ambito scope variabile locale override ridefinire contenitore sezione cascata
livello: base
vedi: css.var-eredita, css.var-tema-data

```html prepara
<p class="testo">Normale</p><section class="allarme"><p class="testo">Importante</p></section>
```

```css
:root {
  --accento: #2c6285;
}
.allarme {
  --accento: #c0392b;
}
.testo {
  color: var(--accento);
}
```

## Le variabili si ereditano {#var-eredita}
sintassi: --nome: valore
cosa: Le custom property sono ereditate per impostazione predefinita: i discendenti vedono quella del genitore, a meno che non la ridefiniscano.
cerca: ereditarietà variabili inherit discendenti genitore propagazione cascata
livello: medio
vedi: css.var-ambito, css.var-property

```html prepara
<div class="gruppo"><p><span class="evidenza">Famiglia</span></p></div>
```

```css
.gruppo {
  --sfondo: #ffe08a;
}
.evidenza {
  /* arriva da .gruppo, due livelli sopra */
  background: var(--sfondo);
}
```

## Scala di spazi e colori {#var-scala}
sintassi: --spazio-1: 4px; --spazio-2: 8px
cosa: Un piccolo elenco di variabili con nomi regolari (design token) rende il foglio di stile coerente e facile da cambiare.
cerca: design token scala spazi colori tema sistema progetto variabili base
livello: medio
vedi: css.unita-calc-variabili

```html prepara
<div class="scheda">Anna Bianchi</div>
```

```css
:root {
  --spazio-1: 4px;
  --spazio-2: 8px;
  --spazio-3: 16px;
  --colore-testo: #1f2933;
  --colore-bordo: #cbd2d9;
}
.scheda {
  padding: var(--spazio-3);
  border: 1px solid var(--colore-bordo);
  color: var(--colore-testo);
}
```

## Tema chiaro e scuro con un attributo {#var-tema-data}
sintassi: [data-tema="scuro"] { --sfondo: …; --testo: … }
cosa: Definisci i colori come variabili e ridefiniscili sotto un attributo `data-tema`: cambiare l’attributo cambia l’intera pagina.
cerca: tema scuro chiaro data-tema attributo variabili toggle dark mode interruttore
concetto: web.tema-scuro
livello: medio
vedi: css.var-tema-sistema, css.colore-light-dark
ex: pl:css/css-rif-variabili-e-temi#3

```html prepara
<div data-tema="scuro"><p class="pagina">Tema scuro</p></div>
```

```css
:root {
  --sfondo: #ffffff;
  --testo: #1f2933;
}
[data-tema='scuro'] {
  --sfondo: #1f2933;
  --testo: #e6edf2;
}
.pagina {
  padding: 12px;
  background: var(--sfondo);
  color: var(--testo);
}
```

## Tema che segue il sistema {#var-tema-sistema}
sintassi: @media (prefers-color-scheme: dark) { :root { --sfondo: … } }
cosa: Cambia solo i valori delle variabili dentro la media query: il resto del foglio di stile resta uguale, senza duplicare le regole.
cerca: tema scuro sistema prefers-color-scheme variabili automatico dark mode media
concetto: web.tema-scuro
livello: medio
vedi: css.resp-color-scheme, css.var-tema-data

```html prepara
<p class="pagina">Segue il sistema</p>
```

```css
:root {
  --sfondo: #ffffff;
  --testo: #1f2933;
}
@media (prefers-color-scheme: dark) {
  :root {
    --sfondo: #1f2933;
    --testo: #e6edf2;
  }
}
.pagina { background: var(--sfondo); color: var(--testo); }
```

## Variabile come parametro di un componente {#var-parametro}
sintassi: background: var(--sfondo, #2c6285)
cosa: Il componente legge variabili con un valore predefinito e chi lo usa le sovrascrive in linea o in una variante: un pulsante, tante versioni.
cerca: componente parametro variabile variante modificatore pulsante personalizzare tema locale
livello: medio
vedi: css.var-fallback, css.var-ambito

```html prepara
<button class="pulsante">Chiama</button><button class="pulsante" style="--sfondo: #c0392b">Elimina</button>
```

```css
.pulsante {
  padding: 8px 16px;
  border: 0;
  background: var(--sfondo, #2c6285);
  color: white;
}
```

## Variabili in valori composti {#var-valori-composti}
sintassi: box-shadow: 0 2px 6px var(--ombra)
cosa: Una variabile può contenere anche un valore intero e complesso (un’ombra, un gradiente, un elenco di caratteri) e riusarlo ovunque.
cerca: variabile valore composto ombra gradiente font-family stack riuso token intero
livello: medio
vedi: css.var-uso

```html prepara
<div class="scheda">Elena Costa</div>
```

```css
:root {
  --ombra: 0 2px 6px rgb(0 0 0 / 0.2);
  --carattere: system-ui, sans-serif;
}
.scheda {
  padding: 16px;
  font-family: var(--carattere);
  box-shadow: var(--ombra);
}
```

## Annullare una variabile {#var-initial}
sintassi: --nome: initial
cosa: Con `initial` la variabile torna «non definita» e `var()` usa il suo valore di riserva, anche se un antenato l’aveva impostata.
cerca: initial variabile annullare reset non definita valore guaranteed invalid riserva
livello: medio
vedi: css.var-fallback

```html prepara
<div class="zona"><p class="testo">Testo</p></div>
```

```css
.zona {
  --colore: #c0392b;
}
.testo {
  --colore: initial;
  color: var(--colore, #1f2933);
}
```

## Variabile con un tipo: @property {#var-property}
sintassi: @property --nome { syntax: '<tipo>'; inherits: false; initial-value: valore }
cosa: Dichiara che la variabile è, per esempio, un colore o una lunghezza, con un valore iniziale e il controllo sull’ereditarietà.
cerca: @property syntax inherits initial-value registrare variabile tipizzata houdini tipo
livello: avanzato
vedi: css.var-property-animata
ex: pl:css/css-rif-variabili-e-temi#7

```html prepara
<div class="scheda">Registrata</div>
```

```css
@property --marca {
  syntax: '<color>';
  inherits: true;
  initial-value: #2c6285;
}
.scheda {
  padding: 12px;
  background: var(--marca);
  color: white;
}
```

## Animare una variabile {#var-property-animata}
sintassi: transition: --nome 0.3s
cosa: Una variabile registrata con `@property` ha un tipo e quindi si può animare: un angolo di gradiente o un raggio cambiano in modo graduale.
cerca: animare variabile @property transition angolo gradiente conic animazione custom property
livello: avanzato
vedi: css.var-property

```html prepara
<div class="gradiente"></div>
```

```css
@property --angolo {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}
.gradiente {
  width: 100px;
  height: 60px;
  background: linear-gradient(var(--angolo), #2c6285, #ffe08a);
  transition: --angolo 0.6s;
}
.gradiente:hover { --angolo: 180deg; }
```
