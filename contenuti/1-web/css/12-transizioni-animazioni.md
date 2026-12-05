---
argomento: transizioni-animazioni
titolo: Transizioni e animazioni
intro: transition per i passaggi tra due stati, @keyframes e animation per i movimenti più lunghi.
---

## Passaggio morbido tra due stili {#anim-transition}
sintassi: transition: proprietà durata curva ritardo
cosa: Quando una proprietà cambia (per esempio al passaggio del mouse) il browser la anima in modo graduale invece di cambiarla di colpo.
cerca: transition transizione hover animare cambio passaggio fluido effetto colore
concetto: web.transizione
livello: base
vedi: css.anim-transition-property, css.anim-timing
ex: pl:css/css-rif-effetti-e-movimento#4

La transizione va scritta sullo stato di partenza, non su `:hover`, altrimenti non torna indietro con dolcezza.

```html prepara
<button class="pulsante">Salva</button>
```

```css
.pulsante {
  padding: 8px 16px;
  border: 0;
  background: #2c6285;
  color: white;
  transition: background-color 0.3s ease;
}
.pulsante:hover {
  background-color: #1d4560;
}
```

## Quale proprietà animare {#anim-transition-property}
sintassi: transition-property: proprietà, proprietà
cosa: Elenca le proprietà che si animano; tutte le altre cambiano all’istante. `all` le comprende tutte.
cerca: transition-property proprietà elenco animare opacity transform quali
concetto: web.transizione
livello: base
vedi: css.anim-transition-all, css.anim-transition-duration
ex: pl:css/css-rif-effetti-e-movimento#8

```html prepara
<div class="scheda">Anna</div>
```

```css
.scheda {
  padding: 16px;
  background: #2c628533;
  transition-property: background-color, transform;
  transition-duration: 0.2s;
}
.scheda:hover {
  background-color: #2c628566;
  transform: translateY(-3px);
}
```

## Durata della transizione {#anim-transition-duration}
sintassi: transition-duration: 0.3s | 300ms
cosa: Quanto dura il passaggio, in secondi (`s`) o millisecondi (`ms`). Senza durata la transizione non avviene.
cerca: transition-duration durata secondi millisecondi velocità lunghezza
livello: base
vedi: css.anim-transition

Per i gesti dell’interfaccia vanno bene 150–300 ms; oltre il mezzo secondo sembra lento.

```html prepara
<a class="link" href="#a">Marco Conti</a>
```

```css
.link {
  color: #2c6285;
  text-decoration-color: transparent;
  transition: text-decoration-color 200ms;
}
.link:hover {
  text-decoration-color: currentcolor;
}
```

## Curva di velocità {#anim-timing}
sintassi: transition-timing-function: ease | linear | ease-in | ease-out | ease-in-out
cosa: Decide come varia la velocità: `ease` parte e finisce piano, `linear` è costante, `ease-out` rallenta alla fine (adatto agli ingressi).
cerca: timing-function easing ease linear ease-in-out velocità curva accelerazione
livello: base
vedi: css.anim-cubic-bezier, css.anim-steps

```html prepara
<div class="barra"></div>
```

```css
.barra {
  width: 40px;
  height: 20px;
  background: #2c6285;
  transition: width 0.6s ease-out;
}
.barra:hover {
  width: 240px;
}
```

## Curva personalizzata {#anim-cubic-bezier}
sintassi: cubic-bezier(x1, y1, x2, y2)
cosa: Definisce una curva di velocità con due punti di controllo; con `y` oltre 1 si ottiene un piccolo rimbalzo finale.
cerca: cubic-bezier curva personalizzata rimbalzo easing elastico bezier
livello: avanzato
vedi: css.anim-timing, css.anim-linear-easing

```html prepara
<div class="pallino"></div>
```

```css
.pallino {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #c0392b;
  transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.pallino:hover {
  transform: translateX(200px);
}
```

## Curva con punti intermedi: linear() {#anim-linear-easing}
sintassi: transition-timing-function: linear(0, 0.5, 1)
cosa: Con `linear()` descrivi la curva punto per punto: è il modo per ottenere rimbalzi e molle reali senza JavaScript.
cerca: linear easing funzione curva molla spring rimbalzo punti bounce
livello: avanzato
vedi: css.anim-cubic-bezier

```html prepara
<div class="cubo"></div>
```

```css
.cubo {
  width: 30px;
  height: 30px;
  background: #2c6285;
  transition: translate 0.8s linear(0, 0.6, 1.1, 0.95, 1.02, 1);
}
.cubo:hover {
  translate: 200px 0;
}
```

## Animare a scatti: steps() {#anim-steps}
sintassi: animation-timing-function: steps(numero)
cosa: Divide il passaggio in un numero di scatti uguali, nelle animazioni come nelle transizioni: serve per sprite, macchina da scrivere e indicatori a tacche.
cerca: steps scatti sprite macchina da scrivere step-end tacche discreta
livello: medio
vedi: css.anim-timing

```html prepara
<p class="macchina">Rubrica contatti</p>
```

```css
.macchina {
  width: 0;
  overflow: hidden;
  white-space: nowrap;
  border-right: 2px solid;
  animation: scrivi 2s steps(16) forwards;
}
@keyframes scrivi {
  to { width: 16ch; }
}
```

## Ritardo prima della transizione {#anim-transition-delay}
sintassi: transition-delay: 0.2s
cosa: Aspetta il tempo indicato prima di avviare il passaggio; utile per non reagire a un passaggio involontario del mouse.
cerca: transition-delay ritardo attesa menu sottomenu hover intento
livello: medio
vedi: css.anim-transition
ex: pl:css/css-rif-effetti-e-movimento#9

```html prepara
<div class="menu"><div class="sotto">Sottomenu</div></div>
```

```css
.sotto {
  opacity: 0;
  transition: opacity 0.2s 0.3s;
}
.menu:hover .sotto {
  opacity: 1;
}
```

## Animare più proprietà {#anim-transition-multipla}
sintassi: transition: proprietà1 durata, proprietà2 durata
cosa: Separi con la virgola più transizioni, ognuna con durata e curva diverse.
cerca: transition multiple virgola più proprietà durate diverse opacity transform
livello: base
vedi: css.anim-transition

```html prepara
<div class="carta">Luca Ferri</div>
```

```css
.carta {
  padding: 16px;
  opacity: 0.7;
  transition: opacity 0.4s, transform 0.2s ease-out;
}
.carta:hover {
  opacity: 1;
  transform: scale(1.05);
}
```

## Perché evitare transition: all {#anim-transition-all}
sintassi: transition: all 0.3s
cosa: `all` anima ogni proprietà che cambia, anche quelle non volute (dimensioni, ombre) e costa di più: elenca solo quelle che servono.
cerca: transition all prestazioni performance evitare lag proprietà costose
livello: medio
vedi: css.anim-transition-property

```html prepara
<div class="riquadro">Sara</div>
```

```css
.riquadro {
  padding: 12px;
  background: #2c628533;
  /* meglio di "all 0.3s" */
  transition: background-color 0.3s, box-shadow 0.3s;
}
.riquadro:hover {
  background-color: #2c628566;
  box-shadow: 0 4px 10px #00000033;
}
```

## Transizioni con display e overlay {#anim-allow-discrete}
sintassi: transition: display 0.3s allow-discrete
cosa: `allow-discrete` rende animabili anche le proprietà senza valori intermedi, come `display`: l’elemento sparisce dopo la dissolvenza.
cerca: transition-behavior allow-discrete display none dissolvenza discrete scomparire
livello: avanzato
vedi: css.mod-starting-style

Nei browser che non la conoscono l’elemento scompare subito, senza dissolvenza: lo stato finale resta corretto.

```html prepara
<p class="avviso nascosto">Salvato</p>
```

```css
.avviso {
  opacity: 1;
  transition: opacity 0.4s, display 0.4s allow-discrete;
}
.nascosto {
  opacity: 0;
  display: none;
}
```

## Definire un’animazione con @keyframes {#anim-keyframes}
sintassi: @keyframes nome { from { … } to { … } }
cosa: Descrive i passi di un’animazione con un nome; viene poi collegata a un elemento con `animation-name`.
cerca: keyframes animazione from to nome passi fotogrammi definire
concetto: web.animazione-keyframes
livello: base
vedi: css.anim-animation, css.anim-keyframes-percentuali
ex: pl:css/css-rif-effetti-e-movimento#5

```html prepara
<div class="notifica">Nuovo messaggio</div>
```

```css
@keyframes appari {
  from { opacity: 0; translate: 0 -10px; }
  to { opacity: 1; translate: 0 0; }
}
.notifica {
  padding: 12px;
  background: #ffe08a;
  animation: appari 0.5s ease-out;
}
```

## Animazione in forma abbreviata {#anim-animation}
sintassi: animation: nome durata curva ritardo ripetizioni direzione riempimento
cosa: Imposta in una riga nome, durata, curva, ritardo, ripetizioni, direzione e riempimento; il primo tempo è la durata, il secondo il ritardo.
cerca: animation shorthand abbreviazione durata nome keyframes avvio
concetto: web.animazione-keyframes
livello: base
vedi: css.anim-keyframes, css.anim-iterazioni

```html prepara
<div class="segnale"></div>
```

```css
@keyframes pulsa {
  50% { scale: 1.3; }
}
.segnale {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #c0392b;
  animation: pulsa 1.2s ease-in-out 0.5s infinite;
}
```

## Passi intermedi con le percentuali {#anim-keyframes-percentuali}
sintassi: @keyframes nome { 0% { … } 50% { … } 100% { … } }
cosa: Le percentuali indicano il momento del ciclo; puoi mettere quanti passi vuoi e raggruppare con la virgola (`0%, 100%`).
cerca: keyframes percentuali passi intermedi 0% 100% tappe ciclo
concetto: web.animazione-keyframes
livello: base
vedi: css.anim-keyframes

```html prepara
<div class="semaforo"></div>
```

```css
@keyframes colori {
  0%, 100% { background: #27ae60; }
  40% { background: #f1c40f; }
  70% { background: #c0392b; }
}
.semaforo {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  animation: colori 3s infinite;
}
```

## Partire dal valore attuale {#anim-keyframes-parziali}
sintassi: @keyframes nome { to { … } }
cosa: Se manca `from` o `0%`, l’animazione parte dal valore che l’elemento ha in quel momento: ti serve un solo passo.
cerca: keyframes to senza from valore corrente parziale breve solo to
livello: medio
vedi: css.anim-keyframes

```html prepara
<div class="pannello">Gruppi</div>
```

```css
@keyframes allarga {
  to { width: 220px; }
}
.pannello {
  width: 100px;
  padding: 8px;
  background: #2c628533;
  animation: allarga 1s forwards;
}
```

## Ripetere un’animazione {#anim-iterazioni}
sintassi: animation-iteration-count: numero | infinite
cosa: Indica quante volte si ripete l’animazione; `infinite` la fa girare per sempre.
cerca: animation-iteration-count infinite ripetere loop ciclo volte senza fine
livello: base
vedi: css.anim-direzione
ex: pl:css/css-rif-effetti-e-movimento#11

```html prepara
<div class="rotella"></div>
```

```css
@keyframes gira {
  to { rotate: 360deg; }
}
.rotella {
  width: 30px;
  height: 30px;
  border: 4px solid #2c628533;
  border-top-color: #2c6285;
  border-radius: 50%;
  animation: gira 1s linear infinite;
}
```

## Andata e ritorno {#anim-direzione}
sintassi: animation-direction: normal | reverse | alternate
cosa: Con `alternate` l’animazione va avanti e poi indietro a ogni ripetizione, senza salti all’inizio.
cerca: animation-direction alternate reverse andata ritorno ping-pong oscillare
livello: base
vedi: css.anim-iterazioni
ex: pl:css/css-rif-effetti-e-movimento#12

```html prepara
<div class="oscilla"></div>
```

```css
@keyframes sposta {
  to { translate: 160px 0; }
}
.oscilla {
  width: 24px;
  height: 24px;
  background: #2c6285;
  animation: sposta 1s ease-in-out infinite alternate;
}
```

## Mantenere lo stato finale {#anim-fill-mode}
sintassi: animation-fill-mode: forwards | backwards | both
cosa: `forwards` lascia l’elemento nello stato dell’ultimo passo; `backwards` applica il primo passo già durante il ritardo; `both` fa entrambe le cose.
cerca: animation-fill-mode forwards backwards both stato finale resta fine animazione
livello: base
vedi: css.anim-animation
ex: pl:css/css-rif-effetti-e-movimento#13

```html prepara
<div class="entra">Benvenuta</div>
```

```css
@keyframes sali {
  from { opacity: 0; translate: 0 20px; }
}
.entra {
  animation: sali 0.6s 0.3s ease-out both;
}
```

## Animazioni a cascata con un ritardo variabile {#anim-ritardo-scaglionato}
sintassi: animation-delay: calc(var(--n) * 100ms)
cosa: Una variabile con l’indice di ogni elemento permette di ritardare ogni voce un po’ di più: entrano una dopo l’altra.
cerca: stagger cascata ritardo scaglionato animation-delay variabile elenco ingresso
livello: avanzato
vedi: css.anim-fill-mode, css.var-uso

```html prepara
<ul class="elenco"><li style="--n: 0">Anna</li><li style="--n: 1">Marco</li><li style="--n: 2">Giulia</li></ul>
```

```css
@keyframes entra {
  from { opacity: 0; translate: -20px 0; }
}
.elenco li {
  animation: entra 0.4s both;
  animation-delay: calc(var(--n) * 120ms);
}
```

## Mettere in pausa un’animazione {#anim-play-state}
sintassi: animation-play-state: paused | running
cosa: Ferma l’animazione dove si trova e la riprende da lì: comodo al passaggio del mouse o per un pulsante di pausa.
cerca: animation-play-state paused running pausa riprendi fermare hover
livello: base
vedi: css.anim-animation
ex: pl:css/css-rif-effetti-e-movimento#14

```html prepara
<p class="scritta">Notizie dal gruppo Amici</p>
```

```css
@keyframes scorri {
  from { translate: 100% 0; }
  to { translate: -100% 0; }
}
.scritta {
  animation: scorri 8s linear infinite;
}
.scritta:hover {
  animation-play-state: paused;
}
```

## Barra di avanzamento della lettura {#anim-timeline-scroll}
sintassi: animation-timeline: scroll()
cosa: Lega l’animazione allo scorrimento della pagina invece che al tempo: a metà pagina l’animazione è a metà.
cerca: animation-timeline scroll scroll-driven barra progresso lettura scorrimento
livello: avanzato
vedi: css.anim-timeline-view
da: Chrome 115

È una funzione recente: dove non è supportata la barra resta ferma, quindi non affidarle informazioni importanti.

```html prepara
<div class="progresso"></div><div style="height: 1500px">Testo lungo</div>
```

```css
@keyframes cresce {
  from { scale: 0 1; }
  to { scale: 1 1; }
}
.progresso {
  position: fixed;
  inset: 0 0 auto 0;
  height: 4px;
  background: #2c6285;
  transform-origin: left;
  animation: cresce linear;
  animation-timeline: scroll();
}
```

## Far apparire un elemento mentre scorre {#anim-timeline-view}
sintassi: animation-timeline: view()
cosa: L’animazione avanza mentre l’elemento attraversa la finestra; `animation-range` limita la parte di percorso in cui avviene.
cerca: view timeline animation-range comparsa scorrimento reveal ingresso viewport
livello: avanzato
vedi: css.anim-timeline-scroll

È una funzione recente: prevedi uno stile di ripiego in cui l’elemento è già visibile.

```html prepara
<div style="height: 400px"></div><p class="rivela">Giulia Amato</p><div style="height: 400px"></div>
```

```css
@keyframes appari {
  from { opacity: 0; translate: 0 40px; }
}
.rivela {
  animation: appari linear both;
  animation-timeline: view();
  animation-range: entry 0% cover 40%;
}
```
