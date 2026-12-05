---
argomento: moderno
titolo: CSS moderno
intro: Nesting, :has(), @scope, view transitions, @starting-style, scroll-snap, proprietà logiche e altre funzioni recenti.
---

## Regole annidate {#mod-nesting}
sintassi: .scheda { … .titolo { … } }
cosa: Puoi scrivere una regola dentro un’altra: il selettore interno vale solo dentro quello esterno, senza ripeterlo ogni volta.
cerca: nesting annidamento regole annidate figli selettore interno sass nativo
livello: base
vedi: css.mod-nesting-stato
ex: pl:css/css-rif-css-moderno-e-diagnostica#2

Il nesting nativo è supportato dai browser moderni: se devi supportare browser più vecchi, verifica il supporto.

```html prepara
<div class="scheda"><h3 class="titolo">Anna Bianchi</h3><p>333 000 0101</p></div>
```

```css
.scheda {
  padding: 12px;
  background: #2c628533;
  .titolo {
    margin: 0;
    color: #2c6285;
  }
  p {
    margin: 4px 0 0;
  }
}
```

## Annidare stati e contesti con & {#mod-nesting-stato}
sintassi: &:hover { … } .contesto & { … }
cosa: `&` rappresenta il selettore esterno: `&:hover` aggiunge uno stato, `.scuro &` lo mette dopo un antenato, `& + &` collega due fratelli.
cerca: nesting & ampersand hover stato antenato annidare pseudo-classe combinatore
livello: medio
vedi: css.mod-nesting, css.mod-nesting-media

```html prepara
<a class="link" href="#a">Marco Conti</a>
```

```css
.link {
  color: #2c6285;
  &:hover {
    text-decoration: underline;
  }
  &:focus-visible {
    outline: 2px solid currentcolor;
  }
  .scuro & {
    color: #7fb3d5;
  }
}
```

## Media query dentro la regola {#mod-nesting-media}
sintassi: .elemento { … @media (…) { … } }
cosa: Una media query annidata cambia solo le proprietà indicate e le tiene accanto allo stile base, invece di ripetere il selettore più avanti.
cerca: nesting media query annidata responsive breakpoint dentro regola container
livello: medio
vedi: css.mod-nesting-stato, css.resp-min-width

```html prepara
<div class="griglia"><span>A</span><span>B</span><span>C</span></div>
```

```css
.griglia {
  display: grid;
  gap: 8px;
  @media (min-width: 30rem) {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

## Stile del genitore in base ai figli {#mod-has}
sintassi: genitore:has(figlio)
cosa: `:has()` seleziona un elemento solo se contiene qualcosa che corrisponde al selettore indicato: il famoso «selettore genitore».
cerca: has selettore genitore parent selector contiene figlio condizione css
livello: medio
vedi: css.mod-has-modulo
ex: rp:css/2#9

```html prepara
<div class="scheda"><img alt="Segnaposto" width="40" height="40" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Crect width='40' height='40' fill='%232c6285'/%3E%3C/svg%3E"><p>Giulia</p></div><div class="scheda"><p>Senza foto</p></div>
```

```css
.scheda {
  padding: 8px;
}
.scheda:has(img) {
  display: flex;
  gap: 8px;
  background: #2c628533;
}
```

## Stili del modulo in base ai campi {#mod-has-modulo}
sintassi: label:has(input:checked) | form:has(:invalid)
cosa: Con `:has()` reagisci allo stato dei campi: evidenzia l’etichetta intera di una casella spuntata o il modulo che contiene errori.
cerca: has checked invalid modulo etichetta evidenziare form campo errore stato
livello: medio
vedi: css.mod-has, css.ps-checked

```html prepara
<label class="opzione"><input type="checkbox" checked> Famiglia</label>
```

```css
.opzione {
  display: inline-block;
  padding: 6px 12px;
  border: 1px solid #cbd2d9;
}
.opzione:has(input:checked) {
  border-color: #2c6285;
  background: #2c628522;
}
```

## Tornare allo stile del livello precedente {#mod-revert-layer}
sintassi: proprietà: revert-layer
cosa: Annulla il valore dichiarato in questo livello di `@layer` e usa quello del livello sotto, senza buttare via tutti gli stili del browser.
cerca: revert-layer layer livello annullare ripristinare cascata precedente
livello: avanzato
vedi: css.layer-ordine, css.cascata-revert

```html prepara
<a class="neutro" href="#a">Link</a>
```

```css
@layer base, tema;
@layer base {
  a { color: #2c6285; }
}
@layer tema {
  a.neutro { color: revert-layer; }
}
```

## Limitare gli stili a una zona {#mod-scope}
sintassi: @scope (.radice) { selettore { … } }
cosa: Le regole dentro `@scope` valgono solo per i discendenti della radice indicata, senza alzare la specificità.
cerca: @scope scope ambito radice limitare stile componente isolamento regole
livello: avanzato
vedi: css.mod-scope-limite

È una funzione recente: verifica che sia supportata dai browser che ti interessano.

```html prepara
<div class="scheda"><p>Dentro</p></div><p>Fuori</p>
```

```css
@scope (.scheda) {
  :scope {
    padding: 8px;
    background: #2c628533;
  }
  p {
    color: #2c6285;
  }
}
```

## Zona con un limite inferiore {#mod-scope-limite}
sintassi: @scope (.radice) to (.limite) { … }
cosa: Con `to` lo scope si ferma al limite: gli elementi dentro il limite (per esempio un componente incorporato) restano esclusi.
cerca: @scope to limite donut scope ambito esclusione componente annidato
livello: avanzato
vedi: css.mod-scope

```html prepara
<div class="articolo"><p>Dentro</p><div class="citazione"><p>Escluso</p></div></div>
```

```css
@scope (.articolo) to (.citazione) {
  p {
    color: #2c6285;
    font-weight: bold;
  }
}
```

## Dire al browser che temi supporti {#mod-color-scheme}
sintassi: color-scheme: light dark
cosa: Dichiara i temi della pagina: barre di scorrimento, campi e colori predefiniti dei controlli si adattano al tema chiaro o scuro.
cerca: color-scheme light dark controlli nativi barre scorrimento tema scuro meta
livello: medio
vedi: css.colore-light-dark, css.var-tema-sistema
ex: pl:css/css-rif-moduli-e-controlli#5

Con `light dark` il browser segue il tema del sistema; con un solo valore lo forza.

```html prepara
<input class="campo" value="Luca Ferri"><button>Invia</button>
```

```css
:root {
  color-scheme: light dark;
}
```

## Cambio pagina con dissolvenza {#mod-view-transition-nav}
sintassi: @view-transition { navigation: auto }
cosa: Con una regola sola il browser anima il passaggio tra due pagine dello stesso sito con una dissolvenza, senza JavaScript.
cerca: view transition navigation auto cambio pagina dissolvenza multi-page mpa animazione
livello: avanzato
vedi: css.mod-view-transition-nome

È una funzione recente: i browser che non la conoscono ignorano la regola senza errori e cambiano pagina senza animazione.

```html prepara
<a href="#altra">Altra pagina</a>
```

```css
@view-transition {
  navigation: auto;
}
::view-transition-old(root) {
  animation-duration: 0.3s;
}
::view-transition-new(root) {
  animation-duration: 0.3s;
}
```

## Collegare un elemento tra due stati {#mod-view-transition-nome}
sintassi: view-transition-name: nome
cosa: Dà un nome a un elemento: in una transizione il browser lo anima dalla vecchia alla nuova posizione, come una miniatura che diventa grande.
cerca: view-transition-name startViewTransition ::view-transition-group elemento condiviso morph
livello: avanzato
vedi: css.mod-view-transition-nav

Il nome deve essere unico nella pagina durante la transizione. Per le pagine singole la transizione si avvia con `document.startViewTransition()`.

```html prepara
<img class="foto" alt="Segnaposto" width="60" height="60" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Crect width='60' height='60' fill='%232c6285'/%3E%3C/svg%3E">
```

```css
.foto {
  view-transition-name: foto-contatto;
}
::view-transition-group(foto-contatto) {
  animation-duration: 0.5s;
}
```

## Partenza di un elemento che appare {#mod-starting-style}
sintassi: @starting-style { selettore { … } }
cosa: Indica lo stile da cui far partire una transizione quando l’elemento compare per la prima volta o passa da `display: none`.
cerca: starting-style ingresso entrata transizione comparsa dialog popover display none animare
livello: avanzato
vedi: css.anim-allow-discrete, css.mod-popover

Funziona nei browser recenti; se non è supportato l’elemento compare senza animazione.

```html prepara
<p class="avviso">Contatto salvato</p>
```

```css
.avviso {
  opacity: 1;
  transition: opacity 0.5s;
}
@starting-style {
  .avviso {
    opacity: 0;
  }
}
```

## Menu e finestre senza JavaScript {#mod-popover}
sintassi: [popover]:popover-open { … }
cosa: L’attributo `popover` rende un elemento un pannello apribile da un pulsante con `popovertarget`; `:popover-open` ne stila lo stato aperto.
cerca: popover popovertarget popover-open menu tooltip pannello apribile top layer
livello: avanzato
vedi: css.mod-starting-style, css.ps-backdrop

```html prepara
<button popovertarget="info">Info</button><div id="info" popover class="pannello">Gruppo Amici</div>
```

```css
.pannello {
  padding: 12px;
  border: 1px solid #cbd2d9;
}
.pannello:popover-open {
  background: #ffe08a;
}
```

## Campo che cresce con il testo {#mod-field-sizing}
sintassi: field-sizing: content
cosa: Fa adattare alla quantità di testo la dimensione di un `textarea` o di un campo: nessun script per l’altezza automatica.
cerca: field-sizing content textarea altezza automatica auto grow campo cresce testo
livello: avanzato
vedi: css.box-min-height

È una funzione recente: dove non è supportata il campo resta della dimensione impostata dall’HTML.

```html prepara
<textarea class="nota" rows="1">Appunti sul contatto</textarea>
```

```css
.nota {
  field-sizing: content;
  min-height: 2lh;
  max-height: 6lh;
}
```

## Scorrimento che si ferma sugli elementi {#mod-scroll-snap}
sintassi: scroll-snap-type: x mandatory; scroll-snap-align: start
cosa: Il contenitore scorre e si ferma in punti precisi: ogni figlio si allinea al bordo, per carousel e gallerie.
cerca: scroll-snap carousel galleria scorrimento orizzontale allineamento mandatory proximity
livello: medio
vedi: css.mod-scroll-padding
ex: rp:css/10#6

```html prepara
<div class="carosello"><div>Anna</div><div>Marco</div><div>Giulia</div></div>
```

```css
.carosello {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
}
.carosello > div {
  flex: 0 0 80%;
  scroll-snap-align: start;
  padding: 24px;
}
```

## Spazio per le barre fisse nello scorrimento {#mod-scroll-padding}
sintassi: scroll-padding-top: valore; scroll-margin-top: valore
cosa: Sposta il punto di arrivo dello scorrimento: così un titolo raggiunto da un link non finisce sotto una barra fissa in alto.
cerca: scroll-padding scroll-margin barra fissa header ancora link interno offset scorrimento
livello: medio
vedi: css.mod-scroll-snap, css.pos-sticky
ex: pl:css/css-rif-responsive-e-media-query#14

```html prepara
<h2 class="sezione" id="gruppi">Gruppi</h2>
```

```css
html {
  scroll-padding-top: 4rem;
}
.sezione {
  scroll-margin-top: 1rem;
}
```

## Scorrimento morbido {#mod-scroll-behavior}
sintassi: scroll-behavior: smooth
cosa: I salti a un’ancora (`#sezione`) scorrono con animazione invece di saltare di colpo.
cerca: scroll-behavior smooth scorrimento morbido animato ancora link interno
livello: base
vedi: css.mod-scroll-padding, css.acc-movimento-ridotto
ex: rp:css/10#5

Rispetta chi riduce il movimento: attivalo dentro `@media (prefers-reduced-motion: no-preference)`.

```html prepara
<a href="#fine">Vai in fondo</a><p id="fine">Fine</p>
```

```css
@media (prefers-reduced-motion: no-preference) {
  html {
    scroll-behavior: smooth;
  }
}
```

## Non far scorrere la pagina sotto {#mod-overscroll}
sintassi: overscroll-behavior: contain
cosa: Quando finisci di scorrere un pannello, lo scorrimento non passa alla pagina sotto: serve per menu laterali e finestre.
cerca: overscroll-behavior contain scroll chaining pannello modale pull to refresh rimbalzo
livello: medio
vedi: css.box-overflow

```html prepara
<div class="elenco"><p>Anna</p><p>Marco</p><p>Giulia</p><p>Luca</p><p>Sara</p></div>
```

```css
.elenco {
  height: 60px;
  overflow: auto;
  overscroll-behavior: contain;
}
```

## Barre di scorrimento sottili e colorate {#mod-scrollbar}
sintassi: scrollbar-width: thin; scrollbar-color: pollice binario
cosa: Rende più sottile la barra di scorrimento e ne imposta i due colori (cursore e fondo) senza pseudo-elementi proprietari.
cerca: scrollbar-width scrollbar-color barra scorrimento personalizzare sottile colore thin
livello: medio
vedi: css.mod-overscroll

```html prepara
<div class="pannello"><p>Anna</p><p>Marco</p><p>Giulia</p><p>Luca</p></div>
```

```css
.pannello {
  height: 60px;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: #2c6285 #e8f0f5;
}
```

## Margini e spazi in logica di scrittura {#mod-logical-spazi}
sintassi: margin-inline: valore; padding-block: valore
cosa: `inline` è la direzione del testo, `block` quella in cui si impilano i blocchi: funzionano in ogni lingua e orientamento.
cerca: logical properties margin-inline padding-block inline-size block-size rtl lingua
livello: medio
vedi: css.box-proprieta-logiche, css.mod-logical-bordi

```html prepara
<div class="colonna">Elena Costa</div>
```

```css
.colonna {
  inline-size: 200px;
  margin-inline: auto;
  padding-block: 12px;
  padding-inline: 16px;
  background: #2c628533;
}
```

## Bordi e angoli logici {#mod-logical-bordi}
sintassi: border-inline-start: …; border-start-start-radius: …
cosa: Il bordo `inline-start` sta a sinistra in italiano e a destra in arabo; `text-align: start` e i raggi logici seguono la stessa regola.
cerca: border-inline-start border-start-start-radius text-align start end logico rtl bordo
livello: medio
vedi: css.mod-logical-spazi

```html prepara
<blockquote class="citazione">Tieni in ordine la rubrica.</blockquote>
```

```css
.citazione {
  margin: 0;
  padding: 8px 16px;
  border-inline-start: 4px solid #2c6285;
  border-start-end-radius: 8px;
  text-align: start;
}
```

## Animare verso height: auto {#mod-interpolate-size}
sintassi: interpolate-size: allow-keywords
cosa: Permette alle transizioni di passare da una misura a una parola chiave come `auto`, `min-content` o `fit-content`.
cerca: interpolate-size height auto transizione animare altezza fisarmonica accordion calc-size
livello: avanzato
vedi: css.anim-transition

È una funzione recente: dove non è supportata l’altezza cambia di colpo, senza animazione.

```html prepara
<div class="dettagli">Telefono<br>Email<br>Indirizzo</div>
```

```css
:root {
  interpolate-size: allow-keywords;
}
.dettagli {
  height: 1.5rem;
  overflow: hidden;
  transition: height 0.3s;
}
.dettagli:hover { height: auto; }
```

## Ancorare un elemento a un altro {#mod-anchor}
sintassi: anchor-name: --nome; position-anchor: --nome
cosa: Posiziona un elemento rispetto a un altro, ovunque sia nel DOM: utile per tooltip e menu che seguono il loro pulsante.
cerca: anchor positioning anchor-name position-anchor anchor() tooltip menu ancorato
livello: avanzato
vedi: css.pos-absolute, css.mod-popover

È una funzione recente: verifica che sia supportata dai browser che ti interessano.

```html prepara
<button class="bottone">Menu</button><div class="suggerimento">Suggerimento</div>
```

```css
.bottone {
  anchor-name: --bottone;
}
.suggerimento {
  position: absolute;
  position-anchor: --bottone;
  top: anchor(bottom);
  left: anchor(left);
  padding: 4px 8px;
  background: #ffe08a;
}
```

## Applicare regole solo se il browser le conosce {#mod-supports}
sintassi: @supports (proprietà: valore) { … }
cosa: Applica le regole interne solo se il browser capisce la proprietà e il valore indicati; `not` e `or` combinano le condizioni.
cerca: @supports feature query supporto browser fallback progressive enhancement condizione
livello: medio
vedi: css.mod-supports-selettore, css.cascata-fallback

```html prepara
<div class="gruppo"><span>A</span><span>B</span></div>
```

```css
.gruppo span {
  float: left;
  margin-right: 8px;
}
@supports (display: grid) {
  .gruppo { display: grid; grid-auto-flow: column; }
  .gruppo span { float: none; margin: 0; }
}
```

## Controllare un selettore con @supports {#mod-supports-selettore}
sintassi: @supports selector(:has(a))
cosa: `selector()` verifica se il browser capisce un selettore: per usare `:has()` o `:nth-child(of)` con un ripiego sicuro.
cerca: @supports selector has selettore supporto controllare ripiego fallback nuovo
livello: avanzato
vedi: css.mod-supports, css.mod-has

```html prepara
<ul class="elenco"><li class="attivo">Anna</li><li>Marco</li></ul>
```

```css
.elenco li {
  padding: 6px;
}
@supports selector(:has(a)) {
  .elenco:has(.attivo) { background: #2c628522; }
}
```

## Saltare il disegno di ciò che non si vede {#mod-content-visibility}
sintassi: content-visibility: auto
cosa: Il browser non calcola né disegna le sezioni fuori dallo schermo finché non servono: pagine lunghe molto più veloci.
cerca: content-visibility auto contain-intrinsic-size prestazioni pagina lunga rendering lazy
livello: medio
vedi: css.box-overflow

Indica una dimensione stimata con `contain-intrinsic-size`: senza, la barra di scorrimento salta quando le sezioni si disegnano.

```html prepara
<section class="blocco"><h2>Famiglia</h2><p>Elenco lungo di contatti…</p></section>
```

```css
.blocco {
  content-visibility: auto;
  contain-intrinsic-size: auto 400px;
}
```
