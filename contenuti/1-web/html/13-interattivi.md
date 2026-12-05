---
argomento: interattivi
titolo: Elementi interattivi
intro: details, dialog, popover e invoker command: blocchi che si aprono, finestre e riquadri che compaiono, più progress e meter collegati a JavaScript.
---

## Creare un blocco che si apre e si chiude {#details}
ex: pl:html/html-rif-media-e-componenti-nativi#5
sintassi: <details><summary>titolo</summary> … </details>
cosa: `details` crea un blocco che si apre e si chiude senza JavaScript; `summary` è il titolo su cui si clicca, sempre il primo figlio.
cerca: details summary accordion fisarmonica faq apri chiudi disclosure espandere comprimere
livello: base
vedi: html.details-open, html.details-gruppo, html.aria-expanded

Funziona con la tastiera (Invio e Spazio) e lo screen reader annuncia lo stato aperto o chiuso.

```html
<details>
  <summary>Come aggiungo un contatto?</summary>
  <p>Premi Nuovo e compila i campi.</p>
</details>
```

## Mostrare un details già aperto {#details-open}
sintassi: <details open>
cosa: L’attributo booleano `open` mostra il contenuto fin dall’apertura della pagina; l’utente può poi chiuderlo.
cerca: details open aperto iniziale attributo booleano stato predefinito espanso
livello: base
vedi: html.details

```html
<details open>
  <summary>Contatti recenti</summary>
  <ul>
    <li>Anna Bianchi</li>
    <li>Marco Conti</li>
  </ul>
</details>
```

## Tenere aperto un solo details alla volta {#details-gruppo}
ex: rp:html/3#4
sintassi: <details name="gruppo">
cosa: Più `details` con lo stesso `name` formano un gruppo esclusivo: aprendone uno, gli altri si chiudono, come in una fisarmonica.
cerca: details name accordion esclusivo gruppo un solo aperto fisarmonica faq
livello: medio
vedi: html.details

```html
<details name="domande" open>
  <summary>Come aggiungo un contatto?</summary>
  <p>Premi Nuovo.</p>
</details>
<details name="domande">
  <summary>Come lo elimino?</summary>
  <p>Apri la scheda e premi Elimina.</p>
</details>
```

## Reagire all’apertura di un details {#details-evento}
sintassi: elemento.addEventListener('toggle', funzione)
cosa: L’evento `toggle` scatta quando un `details` si apre o si chiude; la proprietà `open` dice in che stato si trova.
cerca: details toggle evento open javascript ascoltare apertura chiusura stato listener
livello: medio
vedi: html.details

```html
<details id="d">
  <summary>Dettagli</summary>
  <p>Altro testo.</p>
</details>
<p id="stato" role="status">Chiuso</p>
<script>
  document.getElementById('d').addEventListener('toggle', (e) => {
    document.getElementById('stato').textContent = e.target.open ? 'Aperto' : 'Chiuso'
  })
</script>
```

## Stilare details e summary {#details-stile}
sintassi: summary::marker · details[open] summary
cosa: `summary::marker` cambia il triangolo; il selettore `details[open]` stila l’elemento quando è aperto.
cerca: details summary marker css stile triangolo freccia open selettore cursore
livello: medio
vedi: html.details

```html
<style>
  summary { cursor: pointer; font-weight: bold; }
  summary::marker { color: seagreen; }
  details[open] summary { color: seagreen; }
</style>
<details>
  <summary>Gruppi</summary>
  <p>Famiglia, Amici, Lavoro.</p>
</details>
```

## Aprire una finestra modale {#dialog-modale}
ex: rp:html/7#1
sintassi: dialogo.showModal()
cosa: `showModal()` apre il `dialog` sopra la pagina: il resto diventa inerte, il focus resta dentro e Esc lo chiude.
cerca: dialog modale showModal finestra popup conferma overlay backdrop focus trap esc
livello: base
vedi: html.dialog-chiudi, html.dialog-esito, html.inert

Dai sempre un nome al `dialog`, con `aria-labelledby` o `aria-label`.

```html
<button type="button">Elimina contatto</button>
<dialog aria-labelledby="t-conferma">
  <h2 id="t-conferma">Eliminare il contatto?</h2>
  <form method="dialog">
    <button>Annulla</button>
  </form>
</dialog>
<script>
  const dialogo = document.querySelector('dialog')
  document.querySelector('button').addEventListener('click', () => dialogo.showModal())
</script>
```

## Aprire un dialog senza bloccare la pagina {#dialog-non-modale}
sintassi: dialogo.show()
cosa: `show()` apre il `dialog` come riquadro non modale: il resto della pagina resta attivo e non c’è lo sfondo scurito.
cerca: dialog show non modale riquadro nota pannello non bloccante apertura javascript
livello: medio
vedi: html.dialog-modale, html.popover

```html
<button type="button">Mostra nota</button>
<dialog aria-label="Nota">
  <p>Il resto della pagina resta attivo.</p>
  <form method="dialog"><button>Chiudi</button></form>
</dialog>
<script>
  const nota = document.querySelector('dialog')
  document.querySelector('button').addEventListener('click', () => nota.show())
</script>
```

## Leggere la scelta fatta in un dialog {#dialog-esito}
sintassi: <form method="dialog"> · dialogo.returnValue
cosa: Un `form` con `method="dialog"` chiude il dialog senza inviare nulla; il `value` del pulsante premuto finisce in `returnValue`.
cerca: dialog form method dialog returnValue close evento conferma scelta valore pulsante
livello: medio
vedi: html.dialog-modale

```html
<button type="button" id="apri">Elimina…</button>
<dialog id="conferma" aria-label="Conferma">
  <form method="dialog">
    <p>Eliminare il contatto?</p>
    <button value="no">Annulla</button> <button value="si">Elimina</button>
  </form>
</dialog>
<p id="esito" role="status"></p>
<script>
  const finestra = document.getElementById('conferma')
  document.getElementById('apri').onclick = () => finestra.showModal()
  finestra.onclose = () => {
    document.getElementById('esito').textContent = `Scelta: ${finestra.returnValue}`
  }
</script>
```

## Chiudere un dialog da codice {#dialog-chiudi}
sintassi: dialogo.close(valore)
cosa: `close()` chiude il `dialog` e può passare un valore a `returnValue`; scatta l’evento `close`.
cerca: dialog close chiudere metodo returnValue javascript pulsante chiudi evento close
livello: base
vedi: html.dialog-esito, html.dialog-modale

```html
<dialog id="d" open aria-label="Avviso">
  <p>Contatto salvato.</p>
  <button type="button">Chiudi</button>
</dialog>
<script>
  document.querySelector('dialog button').addEventListener('click', () => {
    document.getElementById('d').close()
  })
</script>
```

## Personalizzare lo sfondo di un dialog {#dialog-sfondo}
sintassi: dialog::backdrop { … }
cosa: Il pseudo-elemento `::backdrop` è lo strato dietro un dialog modale: ci puoi mettere un colore semitrasparente o una sfocatura.
cerca: dialog backdrop sfondo overlay oscurare css pseudo-elemento modale sfocatura
livello: medio
vedi: html.dialog-modale

```html
<style>
  dialog::backdrop { background: rgb(0 0 0 / 0.5); }
</style>
<button type="button">Apri</button>
<dialog aria-labelledby="t-avviso">
  <h2 id="t-avviso">Avviso</h2>
  <form method="dialog"><button>Chiudi</button></form>
</dialog>
<script>
  const d = document.querySelector('dialog')
  document.querySelector('button').addEventListener('click', () => d.showModal())
</script>
```

## Chiudere un dialog con un clic fuori {#dialog-clic-fuori}
sintassi: if (e.target === dialogo) dialogo.close()
cosa: Un clic sullo sfondo ha come bersaglio il `dialog` stesso: confrontando `e.target` con il dialog capisci che il clic è fuori.
cerca: dialog clic fuori backdrop chiudere click outside overlay target chiusura sfondo
livello: medio
vedi: html.dialog-modale, html.dialog-closedby

Se il dialog ha un `padding`, anche il clic nel margine interno conta come «fuori»: metti il contenuto in un `div` con il padding.

```html
<button type="button">Apri</button>
<dialog aria-label="Scheda">
  <div><p>Clicca fuori per chiudere.</p></div>
</dialog>
<script>
  const d = document.querySelector('dialog')
  document.querySelector('button').addEventListener('click', () => d.showModal())
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close()
  })
</script>
```

## Decidere come si chiude un dialog {#dialog-closedby}
sintassi: <dialog closedby="any|closerequest|none">
cosa: `closedby` decide come si chiude un dialog: `any` con Esc o clic fuori, `closerequest` solo con Esc, `none` solo da codice o pulsante.
cerca: dialog closedby any closerequest none chiusura clic fuori esc light dismiss
livello: avanzato
vedi: html.dialog-clic-fuori

Gli ultimi browser lo supportano, ma controlla la compatibilità; un modale ha già `closerequest` per impostazione predefinita.

```html
<button type="button">Apri</button>
<dialog closedby="any" aria-label="Nota">
  <p>Si chiude con Esc o con un clic fuori.</p>
</dialog>
<script>
  const d = document.querySelector('dialog')
  document.querySelector('button').addEventListener('click', () => d.showModal())
</script>
```

## Scegliere il campo che riceve il focus nel dialog {#dialog-autofocus}
sintassi: <input autofocus> dentro <dialog>
cosa: All’apertura il dialog sposta il focus sul primo elemento attivabile; `autofocus` su un altro elemento sceglie dove deve arrivare.
cerca: dialog autofocus focus iniziale campo apertura modale primo elemento tastiera
livello: medio
vedi: html.dialog-modale, html.autofocus

```html
<button type="button">Rinomina</button>
<dialog aria-labelledby="t-nome">
  <form method="dialog">
    <h2 id="t-nome">Rinomina contatto</h2>
    <label for="nome">Nome</label>
    <input id="nome" name="nome" autofocus>
    <button>Salva</button>
  </form>
</dialog>
<script>
  const d = document.querySelector('dialog')
  document.querySelector('button').addEventListener('click', () => d.showModal())
</script>
```

## Aprire un dialog senza JavaScript {#command-for}
sintassi: <button commandfor="id" command="show-modal">
cosa: Con `commandfor` e `command` un pulsante apre o chiude un dialog (`show-modal`, `close`) e un popover (`toggle-popover`) senza scrivere script.
cerca: command commandfor invoker commands pulsante dialog show-modal close senza javascript
livello: avanzato
vedi: html.dialog-modale, html.popover

Sono funzioni recenti: verifica la compatibilità dei browser che ti servono.

```html
<button type="button" commandfor="conferma" command="show-modal">Elimina…</button>
<dialog id="conferma" aria-labelledby="t-conferma">
  <h2 id="t-conferma">Eliminare il contatto?</h2>
  <button type="button" commandfor="conferma" command="close">Annulla</button>
</dialog>
```

## Aprire un riquadro con popover {#popover}
ex: pl:html/html-rif-sintassi-e-risorse#8
sintassi: <button popovertarget="id"> · <div id="id" popover>
cosa: `popover` trasforma un elemento in un riquadro sopra la pagina; `popovertarget` sul pulsante lo apre senza JavaScript e Esc o un clic fuori lo chiudono.
cerca: popover popovertarget riquadro menu a comparsa tooltip dropdown senza javascript light dismiss
livello: medio
vedi: html.popover-azione, html.dialog-non-modale

Un popover non è modale: il resto della pagina resta attivo.

```html
<button type="button" popovertarget="aiuto">Aiuto</button>
<div id="aiuto" popover>
  <p>Premi Nuovo per aggiungere un contatto.</p>
</div>
```

## Scegliere se il pulsante apre, chiude o alterna {#popover-azione}
sintassi: popovertargetaction="show|hide|toggle"
cosa: `popovertargetaction` dice che cosa fa il pulsante: `show` apre, `hide` chiude, `toggle` (predefinito) alterna.
cerca: popovertargetaction show hide toggle popover pulsante chiudi apri azione
livello: medio
vedi: html.popover

```html
<button type="button" popovertarget="info" popovertargetaction="show">Apri</button>
<div id="info" popover>
  <p>Informazioni sul contatto.</p>
  <button type="button" popovertarget="info" popovertargetaction="hide">Chiudi</button>
</div>
```

## Creare un popover che non si chiude da solo {#popover-manuale}
sintassi: popover="manual"
cosa: Con `popover="manual"` Esc e il clic fuori non chiudono il riquadro: lo chiudi tu con un pulsante o con JavaScript; adatto a notifiche.
cerca: popover manual notifica toast non chiude esc clic fuori auto avviso
livello: medio
vedi: html.popover, html.role-status

```html
<button type="button" popovertarget="avviso">Mostra avviso</button>
<div id="avviso" popover="manual" role="status">
  <p>Contatto salvato.</p>
  <button type="button" popovertarget="avviso" popovertargetaction="hide">Chiudi</button>
</div>
```

## Aprire un popover da JavaScript {#popover-js}
sintassi: elemento.showPopover() · hidePopover() · togglePopover()
cosa: I metodi `showPopover()`, `hidePopover()` e `togglePopover()` aprono e chiudono un popover da codice, per esempio dopo un evento o un salvataggio.
cerca: popover showPopover hidePopover togglePopover javascript metodo apri chiudi codice
livello: medio
vedi: html.popover

Per un pulsante che apre e chiude lo stesso popover usa `popovertarget`: `togglePopover()` da un clic esterno si richiude subito.

```html
<button type="button">Mostra promemoria</button>
<div id="nota" popover>Promemoria: chiama Giulia Amato.</div>
<script>
  document.querySelector('button').addEventListener('click', () => {
    document.getElementById('nota').showPopover()
  })
</script>
```

## Stilare un popover aperto {#popover-stile}
sintassi: [popover]:popover-open { … }
cosa: Il selettore `:popover-open` stila il riquadro solo mentre è visibile; senza di esso le regole `display` ne impedirebbero la chiusura.
cerca: popover-open css pseudo-classe stile popover aperto selettore display riquadro
livello: medio
vedi: html.popover

Non scrivere `display: flex` su `[popover]`: apparirebbe sempre; mettilo dentro `:popover-open`.

```html
<style>
  [popover] { border: 1px solid gray; padding: 1rem; }
  [popover]:popover-open { display: flex; background: lightyellow; }
</style>
<button type="button" popovertarget="msg">Apri</button>
<div id="msg" popover>Riquadro stilato.</div>
```

## Aggiornare una barra di avanzamento con JavaScript {#progress-js}
sintassi: progress.value = n
cosa: La proprietà `value` di `progress` si cambia da codice mentre il lavoro procede; senza `value` la barra è indeterminata.
cerca: progress value javascript avanzamento aggiornare barra caricamento upload timer setInterval
livello: medio
vedi: html.avanzamento

```html
<label for="invio">Invio in corso</label>
<progress id="invio" max="100" value="0">0%</progress>
<script>
  const barra = document.getElementById('invio')
  const timer = setInterval(() => {
    barra.value += 25
    if (barra.value >= 100) clearInterval(timer)
  }, 200)
</script>
```

## Colorare una misura con low, high e optimum {#meter-soglie}
sintassi: <meter min max low high optimum value>
cosa: Con `low`, `high` e `optimum` il browser colora `meter` di verde, giallo o rosso in base a quanto il valore è lontano da quello ottimale.
cerca: meter low high optimum soglie colore verde giallo rosso intervallo misura spazio
livello: medio
vedi: html.misura

Se `optimum` è basso, valori alti sono «peggiori»: il disco pieno diventa rosso.

```html
<label for="disco">Spazio usato</label>
<meter id="disco" min="0" max="100" low="50" high="80" optimum="20" value="90">90%</meter>
```
