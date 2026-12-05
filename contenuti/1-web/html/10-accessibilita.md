---
argomento: accessibilita
titolo: Accessibilità
intro: Testi alternativi, nomi accessibili, ARIA e quando evitarla, annunci, focus da tastiera, link «salta al contenuto» e contrasto.
---

## Descrivere un grafico {#alt-grafico}
sintassi: alt="il messaggio del grafico" + dati in tabella
cosa: L’`alt` di un grafico riassume in una frase ciò che mostra; i valori completi vanno in una tabella o nel testo vicino.
cerca: alt grafico chart dati tabella descrizione lunga infografica figure
livello: medio
vedi: html.testo-alternativo, html.tabella-caption

```html
<figure>
  <img src="chiamate.png" alt="Le chiamate salgono da 12 a 25 tra maggio e giugno"
       width="400" height="240">
  <figcaption>I dati completi sono nella tabella qui sotto.</figcaption>
</figure>
<table>
  <caption>Chiamate al mese</caption>
  <tr><th scope="col">Mese</th><th scope="col">Chiamate</th></tr>
  <tr><td>Maggio</td><td>12</td></tr>
  <tr><td>Giugno</td><td>25</td></tr>
</table>
```

## Scrivere l’alt di un’immagine con del testo {#alt-testo-immagine}
sintassi: alt="testo contenuto nell’immagine"
cosa: Se l’immagine contiene del testo, l’`alt` lo riporta parola per parola; meglio ancora scrivere il testo in HTML e stilarlo con il CSS.
cerca: alt testo nell’immagine banner promozione screenshot ripetere testo immagine
livello: base
vedi: html.testo-alternativo

```html
<img src="offerta.png" alt="Sconto del 20% fino al 30 giugno" width="300" height="100">
```

## Dare un nome a un elemento senza testo {#aria-label}
sintassi: aria-label="nome"
cosa: `aria-label` fornisce il nome accessibile a un elemento che non ha testo visibile, come un campo di ricerca senza etichetta a vista.
cerca: aria-label nome accessibile etichetta invisibile campo ricerca screen reader attributo
livello: base
vedi: html.aria-labelledby, html.pulsante-icona, html.etichetta-for, html.input-senza-etichetta

Se esiste già un testo visibile usa `label` o `aria-labelledby`: nome e testo devono coincidere.

```html
<input type="search" name="q" aria-label="Cerca nella rubrica">
```

## Prendere il nome da un altro elemento {#aria-labelledby}
sintassi: aria-labelledby="id1 id2"
cosa: `aria-labelledby` usa il testo di uno o più elementi della pagina come nome accessibile: ideale quando il titolo è già visibile.
cerca: aria-labelledby nome titolo riferimento id etichetta gruppo lista regione
livello: medio
vedi: html.aria-label, html.section-nome

Ha la precedenza su `aria-label` e sul contenuto dell’elemento; più `id` si separano con uno spazio.

```html
<h2 id="t-gruppi">Gruppi</h2>
<ul aria-labelledby="t-gruppi">
  <li>Famiglia</li>
  <li>Amici</li>
  <li>Lavoro</li>
</ul>
```

## Collegare un testo di aiuto a un campo {#aria-describedby}
sintassi: aria-describedby="id-testo"
cosa: `aria-describedby` fa leggere un testo in più dopo il nome del campo: istruzioni sul formato, limiti, spiegazioni.
cerca: aria-describedby descrizione aiuto istruzioni campo form hint formato screen reader
livello: medio
vedi: html.errore-accessibile, html.etichetta-for

Non sostituisce la `label`: il nome resta quello dell’etichetta.

```html
<label for="tel">Telefono</label>
<input id="tel" name="tel" type="tel" aria-describedby="aiuto-tel">
<p id="aiuto-tel">Scrivi il numero senza spazi, per esempio 3330000101.</p>
```

## Preferire l’elemento nativo a ARIA {#aria-prima-regola}
sintassi: <button> invece di <div role="button">
cosa: Un elemento nativo ha già ruolo, focus da tastiera e comportamento; con ARIA devi riscrivere tutto con JavaScript e si sbaglia facilmente.
cerca: prima regola aria nativo role button div checkbox link non usare aria
livello: base
vedi: html.role-ridondante, html.pulsante, html.link-o-pulsante

```html
<!-- Da evitare: un div con role="button", tabindex e gestione di Invio e Spazio -->
<button type="button">Salva</button>
<a href="contatti.html">Contatti</a>
<input type="checkbox" id="ok">
<label for="ok">Accetto</label>
```

## Evitare i ruoli ridondanti {#role-ridondante}
sintassi: <nav> e non <nav role="navigation">
cosa: Ripetere il ruolo che un elemento ha già non serve; un ruolo sbagliato peggiora la pagina, per cui è meglio nessun ARIA che ARIA errata.
cerca: role ridondante navigation list ruolo implicito inutile errore comune linter
livello: medio
vedi: html.aria-prima-regola

```html
<!-- Inutile: nav role="navigation", ul role="list", button role="button" -->
<nav aria-label="Principale">
  <ul>
    <li><a href="index.html">Home</a></li>
    <li><a href="contatti.html">Contatti</a></li>
  </ul>
</nav>
```

## Nascondere una decorazione agli screen reader {#aria-hidden}
sintassi: aria-hidden="true"
cosa: `aria-hidden="true"` toglie un elemento dall’albero di accessibilità senza nasconderlo alla vista: adatto a icone e fregi decorativi.
cerca: aria-hidden decorativo icona nascondere screen reader svg albero accessibilità
livello: medio
vedi: html.pulsante-icona, html.immagine-decorativa

Non metterlo su elementi che ricevono il focus: resterebbero raggiungibili ma muti.

```html
<button type="button">
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="6" fill="currentColor"/>
  </svg>
  Registra
</button>
```

## Nascondere un testo solo alla vista {#nascosto-visivo}
sintassi: .solo-lettori { position: absolute; clip-path: inset(50%); … }
cosa: Una classe «visually hidden» toglie il testo dalla vista ma lo lascia agli screen reader; `display: none` e `hidden` lo nascondono a tutti.
cerca: visually hidden sr-only testo nascosto screen reader css clip solo lettori
livello: medio
vedi: html.hidden, html.pulsante-icona

```html
<style>
  .solo-lettori {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  }
</style>
<button type="button">
  <span aria-hidden="true">★</span>
  <span class="solo-lettori">Aggiungi ai preferiti</span>
</button>
```

## Annunciare un aggiornamento senza spostare focus {#aria-live}
sintassi: aria-live="polite|assertive"
cosa: Una regione `aria-live="polite"` fa leggere il nuovo testo allo screen reader appena finisce di parlare, senza spostare il focus.
cerca: aria-live regione annuncio dinamico polite assertive aggiornamento screen reader notifica
livello: medio
vedi: html.role-status, html.role-alert

La regione deve esistere nella pagina prima che il testo cambi, altrimenti l’annuncio può andare perso.

```html
<p id="stato" aria-live="polite"></p>
<button type="button">Salva</button>
<script>
  document.querySelector('button').addEventListener('click', () => {
    document.getElementById('stato').textContent = 'Contatto salvato.'
  })
</script>
```

## Dare un messaggio di stato con role status {#role-status}
sintassi: <p role="status">messaggio</p>
cosa: `role="status"` è una regione `aria-live="polite"` con `aria-atomic="true"`: adatta a esiti come «Salvato» o «3 risultati trovati».
cerca: role status messaggio stato risultati ricerca esito salvataggio live region
livello: medio
vedi: html.aria-live, html.role-alert

```html
<label for="q">Cerca</label>
<input id="q" type="search">
<p role="status" id="esito">Scrivi per cercare.</p>
<script>
  document.getElementById('q').addEventListener('input', (e) => {
    document.getElementById('esito').textContent = `Hai scritto: ${e.target.value}`
  })
</script>
```

## Segnalare un errore urgente con role alert {#role-alert}
sintassi: <p role="alert">messaggio</p>
cosa: `role="alert"` interrompe subito la lettura dello screen reader: riservalo agli errori che bloccano l’utente.
cerca: role alert errore urgente assertive messaggio interrompe avviso server fallito
livello: medio
vedi: html.role-status, html.aria-live

Usato troppo spesso rende la pagina insopportabile da ascoltare: per gli esiti normali scegli `status`.

```html
<p role="alert" id="errore"></p>
<button type="button">Invia</button>
<script>
  document.querySelector('button').addEventListener('click', () => {
    document.getElementById('errore').textContent = 'Il server non risponde.'
  })
</script>
```

## Segnalare un pannello aperto o chiuso {#aria-expanded}
ex: pl:html/html-rif-grafica-e-accessibilita#7
sintassi: <button aria-expanded="false" aria-controls="id-pannello">
cosa: `aria-expanded` dice se il pannello controllato è aperto; `aria-controls` ne indica l’`id`. Lo stato va aggiornato con JavaScript.
cerca: aria-expanded aria-controls menu a comparsa accordion disclosure aperto chiuso pannello
livello: medio
vedi: html.details, html.popover

Se ti serve solo un blocco che si apre e si chiude, `details` lo fa già senza JavaScript.

```html
<button type="button" aria-expanded="false" aria-controls="pannello">Menu</button>
<ul id="pannello" hidden>
  <li><a href="index.html">Home</a></li>
</ul>
<script>
  const bottone = document.querySelector('button')
  const pannello = document.getElementById('pannello')
  bottone.addEventListener('click', () => {
    const aperto = bottone.getAttribute('aria-expanded') === 'true'
    bottone.setAttribute('aria-expanded', String(!aperto))
    pannello.hidden = aperto
  })
</script>
```

## Segnalare un pulsante acceso o spento {#aria-pressed}
ex: rp:html/8#5
sintassi: <button aria-pressed="true|false">
cosa: `aria-pressed` trasforma un pulsante in un interruttore: lo screen reader dice «premuto» o «non premuto».
cerca: aria-pressed toggle interruttore pulsante preferito stato premuto acceso spento
livello: medio
vedi: html.aria-expanded

Il nome del pulsante non deve cambiare con lo stato: lo stato lo comunica già l’attributo.

```html
<button type="button" aria-pressed="false">Preferito</button>
<script>
  const bottone = document.querySelector('button')
  bottone.addEventListener('click', () => {
    const acceso = bottone.getAttribute('aria-pressed') === 'true'
    bottone.setAttribute('aria-pressed', String(!acceso))
  })
</script>
```

## Indicare la pagina corrente nel menu {#aria-current}
ex: rp:html/8#4
sintassi: <a href="…" aria-current="page">
cosa: `aria-current="page"` segna il link che porta alla pagina in cui ti trovi; lo screen reader lo annuncia come «pagina corrente».
cerca: aria-current page pagina corrente menu attivo link evidenziato navigazione step
livello: base
vedi: html.nav

Si può usare anche per stilare il link con il selettore `[aria-current="page"]`. Altri valori: `step`, `date`, `true`.

```html
<nav aria-label="Principale">
  <a href="index.html">Home</a>
  <a href="contatti.html" aria-current="page">Contatti</a>
  <a href="gruppi.html">Gruppi</a>
</nav>
```

## Disattivare un pulsante lasciandolo raggiungibile {#aria-disabled}
sintassi: <button aria-disabled="true">
cosa: `aria-disabled="true"` dice che il controllo non è attivo ma lo tiene nel percorso della tastiera, così si può leggere perché non lo è.
cerca: aria-disabled disabled pulsante disattivato focus tastiera differenza spiegazione
livello: avanzato
vedi: html.disabilitato-sola-lettura

Il browser non blocca il clic: devi bloccarlo tu in JavaScript. Con `disabled` il pulsante esce invece dall’ordine del focus.

```html
<button type="button" aria-disabled="true" aria-describedby="perche">Elimina</button>
<p id="perche">Seleziona almeno un contatto per eliminarlo.</p>
```

## Rendere raggiungibile con Tab un elemento {#tabindex-0}
sintassi: tabindex="0"
cosa: `tabindex="0"` inserisce l’elemento nell’ordine naturale del focus: serve per aree scorrevoli e componenti personalizzati.
cerca: tabindex 0 focus tastiera area scorrevole scrollable raggiungibile tab ordine naturale
livello: medio
vedi: html.tabindex-meno-uno, html.tabindex-positivo

Non aggiungerlo a elementi che non fanno nulla: il focus su un testo qualunque confonde.

```html
<div role="region" aria-label="Note lunghe" tabindex="0"
     style="height: 3em; overflow: auto; border: 1px solid">
  <p>Riga uno.</p>
  <p>Riga due.</p>
  <p>Riga tre.</p>
  <p>Riga quattro.</p>
</div>
```

## Dare il focus a un elemento da codice {#tabindex-meno-uno}
sintassi: tabindex="-1"
cosa: `tabindex="-1"` toglie l’elemento dal percorso di Tab ma permette di dargli il focus con `focus()` o con un link interno.
cerca: tabindex -1 focus programmatico focus() titolo messaggio spostare focus sezione
livello: medio
vedi: html.tabindex-0, html.salta-contenuto

```html
<button type="button">Mostra messaggio</button>
<h2 id="esito" tabindex="-1" hidden>Contatto salvato</h2>
<script>
  document.querySelector('button').addEventListener('click', () => {
    const titolo = document.getElementById('esito')
    titolo.hidden = false
    titolo.focus()
  })
</script>
```

## Evitare il tabindex positivo {#tabindex-positivo}
sintassi: tabindex="1" (da non usare)
cosa: Un `tabindex` maggiore di 0 forza un ordine di Tab diverso da quello della pagina e rende il focus imprevedibile.
cerca: tabindex positivo ordine tab errore anti-pattern focus salta accessibilità
livello: medio
vedi: html.tabindex-0, html.ordine-focus

Per cambiare l’ordine del focus riordina il codice HTML.

```html
<!-- Da evitare: tabindex="2" sul nome e tabindex="1" sul cognome -->
<input aria-label="Nome" name="nome">
<input aria-label="Cognome" name="cognome">
<button>Invia</button>
```

## Tenere l’ordine del focus uguale a quello visivo {#ordine-focus}
sintassi: ordine del codice = ordine sullo schermo
cosa: Con Tab il focus segue l’ordine del codice, non quello dello schermo: se lo inverti con il CSS (`order`, `row-reverse`), il focus salta.
cerca: ordine focus tab dom css order flex reverse grid riordinare visivo tastiera
livello: avanzato
vedi: html.tabindex-positivo

```html
<!-- Il CSS inverte l’aspetto, non l’ordine di Tab: «Uno» resta il primo. -->
<style>
  nav { display: flex; flex-direction: row-reverse; justify-content: flex-end; }
</style>
<nav aria-label="Passaggi">
  <a href="#uno">Uno</a>
  <a href="#due">Due</a>
</nav>
```

## Mostrare il focus a chi usa la tastiera {#focus-visibile}
sintassi: :focus-visible { outline: … }
cosa: `:focus-visible` mostra l’indicatore di focus quando si naviga da tastiera; non togliere mai `outline` senza metterne uno al suo posto.
cerca: focus-visible outline indicatore focus tastiera css contorno stile focus anello
livello: medio
vedi: html.tabindex-0

```html
<style>
  a:focus-visible, button:focus-visible {
    outline: 3px solid darkorange;
    outline-offset: 2px;
  }
</style>
<p><a href="contatti.html">Contatti</a> <button type="button">Salva</button></p>
```

## Offrire il link «salta al contenuto» {#salta-contenuto}
ex: rp:html/8#6
sintassi: <a href="#contenuto">Salta al contenuto</a>
cosa: Un link all’inizio della pagina porta direttamente al `main`, così chi usa la tastiera non attraversa ogni volta tutto il menu.
cerca: skip link salta contenuto tastiera navigazione ripetuta main primo link bypass
livello: medio
vedi: html.main, html.ancora-interna

Lo si può nascondere finché non riceve il focus; `tabindex="-1"` sul `main` garantisce che il focus si sposti davvero.

```html
<a href="#contenuto">Salta al contenuto</a>
<nav aria-label="Principale">
  <a href="index.html">Home</a>
  <a href="contatti.html">Contatti</a>
</nav>
<main id="contenuto" tabindex="-1">
  <h1>Contatti</h1>
</main>
```

## Dare un nome a un pulsante con la sola icona {#pulsante-icona}
ex: rp:html/8#1
sintassi: <button aria-label="azione"><svg aria-hidden="true">
cosa: Un pulsante con solo un disegno non ha nome: `aria-label` glielo dà e `aria-hidden` sull’icona evita che sia letta due volte.
cerca: icona pulsante aria-label svg senza testo nome accessibile chiudi elimina
livello: base
vedi: html.aria-label, html.aria-hidden

```html
<button type="button" aria-label="Elimina contatto">
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2"/>
  </svg>
</button>
```

## Distinguere link che dicono la stessa cosa {#link-nome-preciso}
sintassi: <a href="…" aria-label="Leggi di più: titolo">
cosa: Più link «Leggi di più» elencati da uno screen reader sono indistinguibili: un nome accessibile più preciso che inizia con il testo visibile risolve.
cerca: link leggi di più continua uguali ripetuti nome accessibile aria-label card articolo
livello: medio
vedi: html.testo-collegamento, html.aria-label

```html
<article>
  <h2>Nuova rubrica</h2>
  <p>Ora più veloce e con i gruppi.</p>
  <a href="novita-rubrica.html" aria-label="Leggi di più: Nuova rubrica">Leggi di più</a>
</article>
```

## Controllare il contrasto del testo {#contrasto}
sintassi: contrasto minimo 4,5 a 1 (3 a 1 per testo grande)
cosa: WCAG chiede almeno 4,5 a 1 di contrasto tra testo e sfondo, 3 a 1 per testo grande e componenti dell’interfaccia; si misura con gli strumenti del browser.
cerca: contrasto colori wcag aa leggibilità testo sfondo grigio ratio devtools
livello: medio
vedi: html.focus-visibile

Il colore non deve essere l’unico modo per dare un’informazione: aggiungi testo, forma o icona.

```html
<p style="color: #595959; background: #fff">Grigio scuro su bianco: contrasto 7 a 1.</p>
<p style="color: #767676; background: #fff">Grigio medio: 4,5 a 1, il minimo.</p>
```
