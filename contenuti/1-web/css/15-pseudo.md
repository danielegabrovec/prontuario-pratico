---
argomento: pseudo
titolo: Pseudo-classi e pseudo-elementi
intro: Stili per gli stati (:hover, :focus, :checked, :invalid…), le posizioni (:nth-child…) e le parti di un elemento (::before, ::selection…).
---

## Elemento sotto il mouse {#ps-hover}
sintassi: selettore:hover
cosa: Applica lo stile mentre il puntatore è sopra l’elemento; sui dispositivi touch scatta al tocco e resta fino al tocco successivo.
cerca: hover mouse passaggio puntatore sopra pseudo-classe effetto link pulsante
concetto: web.stato-hover
livello: base
vedi: css.ps-active, css.resp-hover
ex: rp:css/2#4

```html prepara
<a class="voce" href="#a">Anna Bianchi</a>
```

```css
.voce {
  padding: 4px 8px;
  color: #2c6285;
}
.voce:hover {
  background: #2c628533;
}
```

## Elemento con il focus {#ps-focus}
sintassi: selettore:focus
cosa: Applica lo stile all’elemento che riceve l’input da tastiera: campo di testo, pulsante, link. Con il mouse scatta anche al click.
cerca: focus tastiera campo attivo input selezionato cursore pseudo-classe
livello: base
vedi: css.ps-focus-visible

```html prepara
<input class="campo" value="Marco Conti">
```

```css
.campo {
  padding: 6px 10px;
  border: 1px solid #cbd2d9;
}
.campo:focus {
  border-color: #2c6285;
  outline: 2px solid #2c628566;
}
```

## Focus solo da tastiera {#ps-focus-visible}
sintassi: selettore:focus-visible
cosa: Mostra l’anello del focus solo quando serve, cioè con la tastiera, e non al click con il mouse sui pulsanti.
cerca: focus-visible anello tastiera outline accessibilità focus ring pulsante
concetto: web.focus-visibile
livello: base
vedi: css.ps-focus, css.acc-focus
ex: rp:css/2#5

```html prepara
<button class="pulsante">Salva</button>
```

```css
.pulsante {
  padding: 8px 16px;
}
.pulsante:focus-visible {
  outline: 3px solid #2c6285;
  outline-offset: 2px;
}
```

## Contenitore con un figlio in focus {#ps-focus-within}
sintassi: contenitore:focus-within
cosa: Si applica al contenitore quando un suo discendente ha il focus: per evidenziare l’intero gruppo di un campo.
cerca: focus-within contenitore gruppo campo evidenziare label ricerca barra
livello: base
vedi: css.ps-focus

```html prepara
<div class="ricerca"><input placeholder="Cerca"><button>Vai</button></div>
```

```css
.ricerca {
  display: inline-flex;
  border: 1px solid #cbd2d9;
}
.ricerca:focus-within {
  border-color: #2c6285;
  box-shadow: 0 0 0 3px #2c628533;
}
```

## Elemento premuto {#ps-active}
sintassi: selettore:active
cosa: Applica lo stile nel momento in cui l’elemento viene premuto, tra la pressione e il rilascio del pulsante.
cerca: active premuto click pressione pulsante feedback stato attivo scale
livello: base
vedi: css.ps-hover

L’ordine consigliato per i link è `:link`, `:visited`, `:hover`, `:active`: la regola successiva vince a parità di specificità.

```html prepara
<button class="tasto">Chiama</button>
```

```css
.tasto {
  padding: 8px 16px;
  transition: transform 0.1s;
}
.tasto:active {
  transform: scale(0.96);
}
```

## Link visitati e non visitati {#ps-link-visited}
sintassi: a:link | a:visited
cosa: `:link` seleziona i link non ancora visitati, `:visited` quelli già aperti; per privacy `:visited` può cambiare solo i colori.
cerca: link visited visitato non visitato colore collegamento cronologia a
livello: medio
vedi: css.ps-hover

```html prepara
<a href="#a">Elenco contatti</a>
```

```css
a:link {
  color: #2c6285;
}
a:visited {
  color: #7d3c98;
}
```

## Righe alterne {#ps-nth-odd}
sintassi: :nth-child(odd | even)
cosa: `odd` seleziona le posizioni dispari (1, 3, 5…) e `even` quelle pari: perfetto per le righe a strisce.
cerca: nth-child odd even dispari pari righe alterne zebra strisce tabella
livello: base
vedi: css.tabella-zebra, css.ps-nth-formula
ex: rp:css/2#6

```html prepara
<ul class="elenco"><li>Anna</li><li>Marco</li><li>Giulia</li><li>Luca</li></ul>
```

```css
.elenco li {
  padding: 6px 12px;
}
.elenco li:nth-child(even) {
  background: #2c628533;
}
```

## Un elemento ogni tre {#ps-nth-formula}
sintassi: :nth-child(an + b)
cosa: Con la formula `an + b` (n parte da 0) scegli ogni terzo elemento, solo i primi tre o dal quarto in poi.
cerca: nth-child formula an+b ogni terzo primi tre dal quarto pattern posizione
livello: medio
vedi: css.ps-nth-odd, css.ps-first-last

Esempi: `3n` ogni terzo, `n + 4` dal quarto in poi, `-n + 3` solo i primi tre.

```html prepara
<ul class="elenco"><li>Anna</li><li>Marco</li><li>Giulia</li><li>Luca</li><li>Sara</li><li>Paolo</li></ul>
```

```css
.elenco li:nth-child(3n) {
  font-weight: bold;
}
.elenco li:nth-child(-n + 2) {
  color: #2c6285;
}
```

## Posizione tra elementi dello stesso tipo {#ps-nth-of-type}
sintassi: :nth-of-type(n)
cosa: Come `:nth-child`, ma conta solo gli elementi dello stesso tag e ignora i fratelli di altro tipo.
cerca: nth-of-type first-of-type last-of-type tipo stesso tag posizione immagini paragrafi
livello: medio
vedi: css.ps-nth-formula

```html prepara
<div class="testo"><h3>Titolo</h3><p>Primo</p><p>Secondo</p></div>
```

```css
.testo p:first-of-type {
  font-weight: bold;
}
.testo p:nth-of-type(2) {
  color: #2c6285;
}
```

## Primo e ultimo figlio {#ps-first-last}
sintassi: :first-child | :last-child | :only-child
cosa: Seleziona l’elemento che è il primo, l’ultimo o l’unico figlio del suo genitore, qualunque tag abbia.
cerca: first-child last-child only-child primo ultimo unico figlio bordo separatore
livello: base
vedi: css.ps-nth-formula, css.sel-escludi-ultimo

```html prepara
<ul class="menu"><li>Famiglia</li><li>Amici</li><li>Lavoro</li></ul>
```

```css
.menu {
  padding: 0;
  list-style: none;
}
.menu li {
  padding: 6px;
  border-bottom: 1px solid #cbd2d9;
}
.menu li:last-child {
  border-bottom: 0;
}
```

## Hover solo sui pulsanti non disabilitati {#ps-not-hover}
sintassi: :not(:disabled):hover
cosa: `:not()` esclude gli elementi che corrispondono al suo contenuto: qui il pulsante reagisce solo se non è disabilitato.
cerca: not disabled hover escludere pulsante attivo combinare pseudo-classi condizione
livello: medio
vedi: css.sel-not, css.ps-disabled
ex: rp:css/2#8

```html prepara
<button class="tasto">Invia</button><button class="tasto" disabled>Invia</button>
```

```css
.tasto {
  padding: 8px 16px;
}
.tasto:not(:disabled):hover {
  background: #2c628555;
}
```

## Elemento vuoto {#ps-empty}
sintassi: :empty
cosa: Seleziona gli elementi senza figli né testo: utile per nascondere un contenitore vuoto o mostrare un messaggio.
cerca: empty vuoto senza contenuto nascondere lista vuota messaggio nessun risultato
livello: medio
vedi: css.sel-not

Anche uno spazio o un a capo nell’HTML rende l’elemento non vuoto per `:empty`.

```html prepara
<div class="avviso"></div><div class="avviso">Messaggio</div>
```

```css
.avviso {
  padding: 8px;
  background: #ffe08a;
}
.avviso:empty {
  display: none;
}
```

## Casella o opzione selezionata {#ps-checked}
sintassi: :checked
cosa: Seleziona caselle di controllo, radio e opzioni di un menu quando sono selezionate; con `+` o `~` colori l’etichetta vicina.
cerca: checked checkbox radio selezionato spuntato etichetta interruttore stile
livello: base
vedi: css.ps-indeterminate

```html prepara
<input type="checkbox" id="a" checked><label for="a">Famiglia</label>
```

```css
input:checked + label {
  font-weight: bold;
  color: #2c6285;
}
input:not(:checked) + label {
  color: #7b8794;
}
```

## Casella in stato misto {#ps-indeterminate}
sintassi: :indeterminate
cosa: Seleziona una casella impostata dallo script come «mista» (né spuntata né vuota) e i radio di un gruppo senza scelta.
cerca: indeterminate stato misto casella tutti selezionare parziale radio gruppo
livello: avanzato
vedi: css.ps-checked

La proprietà `indeterminate` si imposta solo con JavaScript: non esiste un attributo HTML.

```html prepara
<input type="radio" name="g" id="r1"><label for="r1">Sì</label> <input type="radio" name="g" id="r2"><label for="r2">No</label>
```

```css
input:indeterminate + label {
  font-style: italic;
  color: #c0392b;
}
```

## Campo disabilitato {#ps-disabled}
sintassi: :disabled | :enabled
cosa: `:disabled` seleziona i campi con l’attributo `disabled`, `:enabled` gli altri: per attenuare e togliere il cursore dai controlli non usabili.
cerca: disabled enabled campo disabilitato pulsante inattivo grigio non usabile
livello: base
vedi: css.ps-not-hover

```html prepara
<input class="campo" value="Anna" disabled><input class="campo" value="Marco">
```

```css
.campo:disabled {
  opacity: 0.5;
  background: #e4e7eb;
  cursor: not-allowed;
}
```

## Campi obbligatori e facoltativi {#ps-required}
sintassi: :required | :optional
cosa: Seleziona i campi con l’attributo `required` o quelli senza: per segnare i campi obbligatori con un bordo o un asterisco.
cerca: required optional obbligatorio facoltativo campo modulo asterisco form
livello: medio
vedi: css.ps-invalid

```html prepara
<input class="campo" placeholder="Nome" required><input class="campo" placeholder="Telefono">
```

```css
.campo {
  border: 1px solid #cbd2d9;
}
.campo:required {
  border-left: 4px solid #2c6285;
}
```

## Valore valido o non valido {#ps-invalid}
sintassi: :valid | :invalid
cosa: Seleziona i campi che rispettano o violano le regole HTML (`required`, `type="email"`, `pattern`…), anche prima che l’utente scriva.
cerca: invalid valid validazione modulo email errore campo form regole pattern
livello: medio
vedi: css.ps-user-invalid

Un campo obbligatorio vuoto è `:invalid` fin dal caricamento: spesso `:user-invalid` è più adatto.

```html prepara
<input class="campo" type="email" value="anna@">
```

```css
.campo:invalid {
  border: 2px solid #c0392b;
}
.campo:valid {
  border: 2px solid #27ae60;
}
```

## Errore solo dopo l’interazione {#ps-user-invalid}
sintassi: :user-invalid | :user-valid
cosa: Come `:invalid` e `:valid`, ma scattano solo dopo che l’utente ha interagito con il campo: niente errori sul modulo appena aperto.
cerca: user-invalid user-valid errore dopo interazione validazione modulo campo appena aperto
livello: medio
vedi: css.ps-invalid

```html prepara
<input class="campo" type="email" required placeholder="Email">
```

```css
.campo:user-invalid {
  border: 2px solid #c0392b;
  background: #fdecea;
}
```

## Campo con il suggerimento visibile {#ps-placeholder-shown}
sintassi: :placeholder-shown
cosa: Si applica ai campi in cui il testo di suggerimento (`placeholder`) è visibile, cioè ancora vuoti: usato per le etichette flottanti.
cerca: placeholder-shown campo vuoto etichetta flottante floating label input suggerimento
livello: avanzato
vedi: css.ps-placeholder

```html prepara
<input class="campo" placeholder="Nome e cognome">
```

```css
.campo {
  padding: 6px;
  border: 1px solid #cbd2d9;
}
.campo:placeholder-shown {
  background: #f5f7fa;
}
```

## Sezione indicata dall’indirizzo {#ps-target}
sintassi: :target
cosa: Seleziona l’elemento il cui `id` coincide con il frammento dell’indirizzo (`#nome`): per evidenziare la sezione raggiunta da un link.
cerca: target ancora frammento hash id link interno sezione evidenziare indirizzo
livello: medio
vedi: css.ps-hover

```html prepara
<a href="#bio">Vai alla scheda</a><section id="bio">Giulia Amato</section>
```

```css
section:target {
  background: #ffe08a;
  outline: 2px solid #c0392b;
}
```

## Aggiungere contenuto con ::before e ::after {#ps-before-after}
sintassi: selettore::before { content: "testo" }
cosa: Crea un elemento decorativo prima o dopo il contenuto; senza la proprietà `content` non viene creato.
cerca: before after content pseudo-elemento decorazione icona simbolo aggiungere testo
livello: base
vedi: css.ps-content-attr
ex: rp:css/2#10

I testi in `content` non sono selezionabili e non vanno usati per informazioni importanti.

```html prepara
<a class="esterno" href="#a">Sito di Anna</a>
```

```css
.esterno::after {
  content: ' ↗';
  color: #2c6285;
}
.esterno::before {
  content: '';
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 6px;
  background: #2c6285;
}
```

## Mostrare il valore di un attributo {#ps-content-attr}
sintassi: content: attr(nome-attributo)
cosa: `attr()` copia il valore di un attributo HTML nel contenuto generato: l’indirizzo di un link, un’etichetta, un tooltip.
cerca: attr content attributo href title tooltip etichetta mostrare valore data-
livello: medio
vedi: css.ps-before-after, css.stampa-url-link

```html prepara
<span class="info" data-nota="Telefono ufficio">333 000 0101</span>
```

```css
.info::after {
  content: ' (' attr(data-nota) ')';
  color: #7b8794;
  font-size: 0.85em;
}
```

## Prima lettera in grande {#ps-first-letter}
sintassi: ::first-letter
cosa: Applica lo stile alla prima lettera del blocco: per il capolettera; `::first-line` fa lo stesso con la prima riga.
cerca: first-letter first-line capolettera drop cap iniziale prima riga paragrafo
livello: medio
vedi: css.ps-before-after

```html prepara
<p class="articolo">La rubrica raccoglie contatti e gruppi per tenerli in ordine.</p>
```

```css
.articolo::first-letter {
  float: left;
  margin-right: 6px;
  font-size: 2.6em;
  line-height: 1;
  color: #2c6285;
}
```

## Stile del suggerimento nei campi {#ps-placeholder}
sintassi: ::placeholder
cosa: Cambia il colore e lo stile del testo di suggerimento di un campo; non usarlo come sostituto dell’etichetta.
cerca: placeholder suggerimento segnaposto colore input testo grigio campo vuoto
livello: base
vedi: css.ps-placeholder-shown
ex: rp:css/2#11

```html prepara
<input class="campo" placeholder="Cerca un contatto">
```

```css
.campo::placeholder {
  color: #7b8794;
  font-style: italic;
}
```

## Colore del testo selezionato {#ps-selection}
sintassi: ::selection
cosa: Cambia lo sfondo e il colore del testo mentre l’utente lo seleziona con il mouse; sono ammesse poche proprietà, soprattutto i colori.
cerca: selection testo selezionato evidenziazione colore selezione mouse sfondo
livello: medio
vedi: css.ps-marker

```html prepara
<p class="brano">Seleziona questo testo con il mouse.</p>
```

```css
.brano::selection {
  background: #2c6285;
  color: white;
}
```

## Pallini e numeri degli elenchi {#ps-marker}
sintassi: li::marker
cosa: Stila il punto o il numero di un elenco, senza toccare il testo: colore, dimensione, `content`.
cerca: marker punto elenco numero list colore pallino ul ol segnalino
livello: medio
vedi: css.list-style-tipo

```html prepara
<ul class="lista"><li>Famiglia</li><li>Amici</li></ul>
```

```css
.lista li::marker {
  color: #c0392b;
  font-weight: bold;
}
```

## Sfondo dietro una finestra modale {#ps-backdrop}
sintassi: dialog::backdrop
cosa: Stila lo strato dietro una finestra aperta con `showModal()` o un elemento a tutto schermo: di solito un velo scuro.
cerca: backdrop dialog modale velo sfondo popover fullscreen overlay oscurare
livello: medio
vedi: css.mod-popover

```html prepara
<dialog class="finestra">Eliminare il contatto?</dialog>
```

```css
.finestra::backdrop {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(2px);
}
```

## Pulsante dei campi file {#ps-file-button}
sintassi: input::file-selector-button
cosa: Stila il pulsante «Scegli file» dei campi `type="file"`, che altrimenti non si può cambiare.
cerca: file-selector-button input file pulsante carica upload scegli file stile
livello: medio
vedi: css.ps-hover

```html prepara
<input type="file" class="carica">
```

```css
.carica::file-selector-button {
  padding: 6px 12px;
  margin-right: 8px;
  border: 0;
  background: #2c6285;
  color: white;
}
```
