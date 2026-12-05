---
argomento: cascata
titolo: Cascata, specificità ed ereditarietà
intro: Perché una regola vince su un’altra: ordine, specificità, !important, ereditarietà e livelli.
---

## Vince l’ultima regola {#cascata-ordine}
cosa: A parità di specificità, tra due regole in conflitto vince quella scritta più in basso.
cerca: cascade ordine ultima regola sovrascrivere conflitto order sequenza
livello: base
vedi: css.cascata-specificita
ex: pl:css/css-rif-sintassi-e-cascata#6

Vale anche tra fogli di stile diversi: conta l’ordine con cui sono collegati nella pagina.

```html prepara
<p class="nota">Che colore ho?</p>
```

```css
.nota {
  color: crimson;
}
.nota {
  color: teal;
}
```

## Specificità: id, classe, tipo {#cascata-specificita}
cosa: Un selettore con id batte uno con classe, che batte uno con solo il tag, anche se scritto prima.
cerca: specificity peso priorità id classe tag vince quale regola
livello: base
vedi: css.cascata-calcolo, css.cascata-ordine
ex: pl:css/css-rif-sintassi-e-cascata#7

```html prepara
<p class="nota" id="unico">Che colore ho?</p>
```

```css
#unico {
  color: crimson;
}
.nota {
  color: teal;
}
p {
  color: gray;
}
```

## Calcolare la specificità {#cascata-calcolo}
sintassi: (id, classi/attributi/pseudo-classi, tag)
cosa: Si contano gli id, poi le classi, gli attributi e le pseudo-classi, poi i tag: si confronta colonna per colonna.
cerca: punteggio specificity calcolo contare 0,1,0 conflitto selettori
livello: medio
vedi: css.cascata-specificita

Dieci classi non battono mai un id: le colonne non si sommano tra loro.

```html prepara
<nav id="menu"><ul><li class="attivo">Home</li></ul></nav>
```

```css
/* 0,0,1 */
li { color: gray; }
/* 0,1,1 */
li.attivo { color: teal; }
/* 1,0,1 */
#menu li { color: crimson; }
```

## Stile in linea {#cascata-inline}
sintassi: <p style="proprietà: valore">
cosa: Le dichiarazioni nell’attributo `style` battono qualsiasi selettore dei fogli di stile.
cerca: inline style attributo style specificità massima html sovrascrivere
livello: base
vedi: css.cascata-important
ex: pl:css/css-rif-sintassi-e-cascata#8

Per cambiarle dal foglio di stile serve `!important`, per questo conviene evitare lo stile in linea.

```html prepara
<p id="unico" style="color: teal">Che colore ho?</p>
```

```css
#unico {
  color: crimson;
}
```

## Forzare una regola con !important {#cascata-important}
sintassi: proprietà: valore !important
cosa: Una dichiarazione con `!important` vince su tutte le normali, anche sullo stile in linea.
cerca: important priorità forzare sovrascrivere inline vince sempre
livello: base
vedi: css.cascata-important-utility

Se due regole hanno `!important` si torna a specificità e ordine. Abusarne rende il CSS difficile da correggere.

```html prepara
<p class="nota" style="color: teal">Che colore ho?</p>
```

```css
.nota {
  color: crimson !important;
}
```

## Quando !important ha senso {#cascata-important-utility}
sintassi: .classe { proprietà: valore !important }
cosa: Nelle classi di utilità che devono vincere sempre, come nascondere un elemento.
cerca: important utility classe nascosto hidden utilità helper
livello: medio
vedi: css.cascata-important

```html prepara
<p class="nascosto">Non si vede</p><p>Si vede</p>
```

```css
.nascosto {
  display: none !important;
}
```

## Ereditarietà {#cascata-ereditarieta}
cosa: Molte proprietà del testo (`color`, `font-*`, `line-height`) passano ai discendenti senza ripeterle.
cerca: inheritance ereditare ereditato figli testo font color discendenti
livello: base
vedi: css.cascata-inherit
ex: pl:css/css-rif-sintassi-e-cascata#9

Quelle del box (`margin`, `padding`, `border`, `background`) non vengono ereditate.

```html prepara
<div class="scheda"><p>Anna <strong>Bianchi</strong></p></div>
```

```css
.scheda {
  color: teal;
  font-family: Georgia, serif;
  border: 2px solid crimson;
}
```

## Ereditare dal genitore con inherit {#cascata-inherit}
sintassi: proprietà: inherit
cosa: Fa prendere alla proprietà il valore calcolato del genitore, anche se di norma non verrebbe ereditata.
cerca: inherit ereditare forzare genitore parent border link colore
livello: base
vedi: css.cascata-ereditarieta
ex: pl:css/css-rif-sintassi-e-cascata#14

```html prepara
<div class="scheda"><a href="#a">Link</a> <button>Pulsante</button></div>
```

```css
.scheda {
  color: crimson;
  font-family: Georgia, serif;
}
.scheda a, .scheda button {
  color: inherit;
  font-family: inherit;
}
```

## Tornare al valore iniziale {#cascata-initial}
sintassi: proprietà: initial
cosa: Riporta la proprietà al valore predefinito del CSS, ignorando genitore e stile del browser.
cerca: initial reset valore iniziale predefinito default css spec
livello: medio
vedi: css.cascata-unset

`initial` non è il valore del browser: `display: initial` su un `div` dà `inline`, non `block`.

```html prepara
<div class="scheda"><p class="neutro">Che colore ho?</p></div>
```

```css
.scheda {
  color: crimson;
}
.neutro {
  color: initial;
}
```

## Annullare con unset {#cascata-unset}
sintassi: proprietà: unset
cosa: Per le proprietà ereditate vale `inherit`, per le altre vale `initial`.
cerca: unset annullare reset ereditata non ereditata rimuovere stile
livello: medio
vedi: css.cascata-initial, css.cascata-revert

```html prepara
<div class="scheda"><p class="nota">Che colore ho?</p></div>
```

```css
.scheda {
  color: crimson;
}
p {
  color: teal;
}
.nota {
  color: unset;
}
```

## Tornare allo stile del browser {#cascata-revert}
sintassi: proprietà: revert
cosa: Scarta gli stili dell’autore e riprende il valore del browser, per esempio il margine dei paragrafi.
cerca: revert user agent stile browser predefinito ripristinare default
livello: medio
vedi: css.cascata-all
ex: pl:css/css-rif-sintassi-e-cascata#15

```html prepara
<p class="a">Con il margine di default</p>
```

```css
p {
  margin: 0;
}
.a {
  margin: revert;
}
```

## Azzerare tutto con all {#cascata-all}
sintassi: all: unset | revert | initial
cosa: Applica la stessa parola chiave a ogni proprietà, per isolare un componente dagli stili circostanti.
cerca: all reset tutto isolare componente azzerare proprietà
livello: avanzato
vedi: css.cascata-revert

`all: revert` ricrea l’aspetto nativo del browser. `all: unset` toglie anche quello, per esempio il disegno dei pulsanti.

```html prepara
<div class="app"><button class="vuoto">Salva</button></div>
```

```css
.app button {
  padding: 20px;
  background: crimson;
}
.app .vuoto {
  all: revert;
}
```

## Valore di riserva per i browser vecchi {#cascata-fallback}
cosa: Un valore non valido viene ignorato: scrivendo prima il valore sicuro e poi quello nuovo, vale l’ultimo che il browser capisce.
cerca: fallback riserva compatibilità browser vecchi valore ignorato doppia dichiarazione
livello: medio
vedi: css.cascata-ordine
ex: pl:css/css-rif-css-moderno-e-diagnostica#6

```html prepara
<div class="riquadro">Altezza dello schermo</div>
```

```css
.riquadro {
  min-height: 100vh;
  min-height: 100dvh;
  background: #2c628533;
}
```

## Alzare la specificità senza id {#cascata-raddoppia-classe}
sintassi: .classe.classe { … }
cosa: Ripetere la stessa classe raddoppia il peso del selettore senza inventare altri nomi.
cerca: specificità alzare raddoppiare classe trucco sovrascrivere librerie
livello: avanzato
vedi: css.cascata-specificita

È un rimedio d’emergenza: se serve spesso, meglio riordinare le regole o usare i livelli.

```html prepara
<p class="nota">Che colore ho?</p>
```

```css
p.nota {
  color: gray;
}
.nota.nota {
  color: teal;
}
```

## Livelli: decidere l’ordine {#layer-ordine}
sintassi: @layer base, componenti, utilita;
cosa: Dichiara i livelli in ordine: l’ultimo vince sui precedenti, indipendentemente dalla specificità.
cerca: layer livelli cascade layers ordine priorità organizzare css
livello: medio
vedi: css.layer-specificita
ex: pl:css/css-rif-sintassi-e-cascata#13

```html prepara
<p class="nota">Che colore ho?</p>
```

```css
@layer base, componenti;

@layer componenti {
  p { color: teal; }
}
@layer base {
  p.nota { color: crimson; }
}
```

## Livelli e specificità {#layer-specificita}
cosa: Dentro lo stesso livello conta la specificità; tra livelli diversi conta solo l’ordine del livello.
cerca: layer specificità precedenza id classe livello ordine vince
livello: avanzato
vedi: css.layer-ordine

Un selettore con id in un livello iniziale perde contro un semplice `p` in un livello successivo.

```html prepara
<p id="unico">Che colore ho?</p>
```

```css
@layer base, tema;

@layer base {
  #unico { color: crimson; }
}
@layer tema {
  p { color: teal; }
}
```

## Stili senza livello {#layer-senza-livello}
cosa: Le regole fuori da ogni `@layer` battono quelle dentro i livelli, qualunque sia la specificità.
cerca: layer senza livello unlayered priorità fuori livello vince
livello: avanzato
vedi: css.layer-ordine

Per questo si mettono nei livelli i reset e le librerie, e fuori il codice del progetto.

```html prepara
<p id="unico">Che colore ho?</p>
```

```css
@layer libreria {
  #unico { color: crimson; }
}
p {
  color: teal;
}
```

## Livelli annidati {#layer-annidati}
sintassi: @layer genitore.figlio { … }
cosa: Un livello può contenere sottolivelli, scritti con il punto o dentro il blocco del genitore.
cerca: layer annidati sottolivelli nested punto genitore figlio
livello: avanzato
vedi: css.layer-ordine

```html prepara
<p class="nota">Che colore ho?</p>
```

```css
@layer tema.base, tema.accenti;

@layer tema.accenti {
  .nota { color: teal; }
}
@layer tema.base {
  .nota { color: crimson; }
}
```
