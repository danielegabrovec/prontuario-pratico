---
argomento: attributi-globali
titolo: Attributi globali
intro: Gli attributi che si possono scrivere su qualunque elemento: id, class, style, hidden, data-*, contenteditable, inert e altri. Per lang e dir vedi il documento.
---

## Dare un identificatore unico a un elemento {#id}
ex: pl:html/html-rif-attributi-e-accessibilita#1
sintassi: id="nome-unico"
cosa: `id` identifica un solo elemento della pagina: serve per i link interni, per `label for`, per il CSS (`#nome`) e per `getElementById`.
cerca: id identificatore unico ancora getElementById selettore univoco duplicato
livello: base
vedi: html.ancora-interna, html.etichetta-for

Deve essere unico, senza spazi: due `id` uguali rompono link ed etichette.

```html
<p><a href="#contatti">Vai ai contatti</a></p>
<h2 id="contatti">Contatti</h2>
```

## Assegnare una o più classi {#class}
ex: pl:html/html-rif-attributi-e-accessibilita#2
sintassi: class="nome1 nome2"
cosa: `class` assegna uno o più nomi separati da spazi, riutilizzabili su molti elementi, per stilarli con `.nome` o trovarli con uno script.
cerca: class classe css selettore punto riutilizzabile più classi nome stile
livello: base
vedi: html.id, html.data-css

```html
<style>
  .scheda { border: 1px solid gray; padding: 0.5rem; }
  .evidenza { background: lightyellow; }
</style>
<p class="scheda evidenza">Anna Bianchi</p>
<p class="scheda">Marco Conti</p>
```

## Applicare uno stile a un solo elemento {#style}
sintassi: style="proprietà: valore"
cosa: `style` applica regole CSS a un solo elemento; ha priorità alta e non si riutilizza, quindi per ciò che si ripete è meglio un foglio di stile.
cerca: style inline in linea css stile elemento singolo proprietà colore priorità
livello: base
vedi: html.style-interno, html.class

Una Content Security Policy rigida blocca gli stili in linea.

```html
<p style="color: seagreen; font-weight: bold">Contatto salvato.</p>
```

## Aggiungere un suggerimento con title {#title}
ex: pl:html/html-rif-attributi-e-accessibilita#4
sintassi: title="testo del suggerimento"
cosa: `title` mostra un suggerimento al passaggio del mouse; non compare con la tastiera o il tocco, quindi non metterci informazioni essenziali.
cerca: title tooltip suggerimento mouse hover descrizione informazione extra
livello: base
vedi: html.titolo-pagina, html.aria-describedby

```html
<a href="contatti.html" title="Apre la rubrica completa">Contatti</a>
```

## Nascondere un elemento {#hidden}
ex: pl:html/html-rif-attributi-e-accessibilita#5
sintassi: hidden
cosa: `hidden` nasconde un elemento alla vista e agli screen reader, come `display: none`; per mostrarlo si toglie l’attributo con JavaScript.
cerca: hidden nascondere nascosto display none mostrare toggle attributo booleano
livello: base
vedi: html.hidden-css, html.nascosto-visivo

```html
<p hidden>Questo paragrafo non si vede.</p>
<p>Questo sì.</p>
```

## Capire perché hidden non funziona {#hidden-css}
sintassi: [hidden] { display: none !important }
cosa: Se il CSS imposta `display` sull’elemento, vince su `hidden`; una regola `[hidden]` con `!important` lo rende di nuovo affidabile.
cerca: hidden non funziona display flex grid css sovrascrive attributo nascosto
livello: medio
vedi: html.hidden

```html
<style>
  .riquadro { display: flex; }
  [hidden] { display: none !important; }
</style>
<div class="riquadro" hidden>Non compare.</div>
<p>Compare solo questo.</p>
```

## Nascondere ma lasciare che la ricerca lo trovi {#hidden-until-found}
sintassi: hidden="until-found"
cosa: Il contenuto resta nascosto, ma la ricerca nella pagina e i link con ancora lo trovano e lo mostrano: adatto a pannelli ripiegati.
cerca: hidden until-found ricerca pagina ctrl+f accordion pannello chiuso beforematch
livello: avanzato
vedi: html.hidden, html.details

```html
<p><a href="#dettagli">Mostra i dettagli</a></p>
<p id="dettagli" hidden="until-found">Il dettaglio compare con la ricerca.</p>
```

## Salvare dati personalizzati in un elemento {#data-attributi}
ex: pl:html/html-rif-attributi-e-accessibilita#3
sintassi: data-nome="valore"
cosa: Gli attributi `data-*` portano dati propri nell’HTML senza alcun effetto sulla pagina; li leggono CSS e JavaScript.
cerca: data attributo dati personalizzati custom data-id metadati dataset html
livello: base
vedi: dom.dataset-leggi, dom.dataset-scrivi, html.data-css

```html
<ul>
  <li data-id="102" data-gruppo="amici">Marco Conti</li>
  <li data-id="103" data-gruppo="lavoro">Giulia Amato</li>
</ul>
```

## Stilare in base a un attributo data {#data-css}
sintassi: [data-stato="valore"] { … }
cosa: Un selettore sugli attributi `data-*` cambia lo stile in base allo stato scritto nell’HTML, senza aggiungere classi.
cerca: selettore attributo data css stato variante stile condizionale attr
livello: medio
vedi: html.data-attributi, html.class

```html
<style>
  [data-stato="online"] { color: seagreen; }
  [data-stato="offline"] { color: gray; }
</style>
<p data-stato="online">Anna Bianchi è online.</p>
<p data-stato="offline">Luca Ferri è offline.</p>
```

## Rendere modificabile un testo nella pagina {#contenuto-modificabile}
ex: pl:html/html-rif-attributi-e-accessibilita#7
sintassi: contenteditable="true"
cosa: `contenteditable` permette di scrivere direttamente nell’elemento; il salvataggio non è automatico e il contenuto non viaggia in un form.
cerca: contenteditable modificabile editor testo editabile rich text innerText campo
livello: medio
vedi: html.contenteditable-testo, html.area-testo

Dagli un ruolo e un nome accessibile, e leggi il testo con `innerText` quando devi salvarlo.

```html
<div contenteditable="true" role="textbox" aria-multiline="true" aria-label="Nota">
  Modificami.
</div>
```

## Accettare solo testo semplice {#contenteditable-testo}
sintassi: contenteditable="plaintext-only"
cosa: Con `plaintext-only` l’area è modificabile ma ignora la formattazione: ciò che incolli diventa testo semplice, senza stili esterni.
cerca: plaintext-only contenteditable incolla testo semplice formattazione paste editor
livello: avanzato
vedi: html.contenuto-modificabile

```html
<div contenteditable="plaintext-only" role="textbox" aria-multiline="true"
     aria-label="Appunto">
  Incolla qui: resta solo testo.
</div>
```

## Rendere trascinabile un elemento {#draggable}
sintassi: draggable="true"
cosa: `draggable="true"` permette di trascinare l’elemento; con l’evento `dragstart` scegli quali dati portare, che il punto di rilascio leggerà.
cerca: draggable trascinare drag and drop dragstart dataTransfer rilascio spostare
livello: avanzato
vedi: dom.file-trascina

Il trascinamento non funziona con la tastiera e male con il tocco: offri sempre un’alternativa con pulsanti.

```html
<p id="carta" draggable="true">Trascina Anna Bianchi</p>
<script>
  document.getElementById('carta').addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('text/plain', 'Anna Bianchi')
  })
</script>
```

## Disattivare un intero blocco {#inert}
sintassi: inert
cosa: `inert` rende un blocco inattivo: niente clic, niente focus, niente lettura da screen reader; utile per l’area dietro una finestra aperta.
cerca: inert disattivare blocco non interattivo focus sfondo modale accessibilità sottoalbero
livello: medio
vedi: html.hidden, html.dialog-modale

Non cambia l’aspetto: se serve, aggiungi uno stile (per esempio un’opacità ridotta).

```html
<div inert>
  <label for="n">Nome</label>
  <input id="n" name="nome">
  <button type="button">Salva</button>
</div>
<p>Il blocco qui sopra è disattivato.</p>
```

## Impedire la traduzione automatica {#translate}
sintassi: translate="no"
cosa: `translate="no"` chiede ai traduttori automatici di lasciare il testo com’è: adatto a marchi, nomi di prodotto e codice.
cerca: translate no traduzione automatica google translate marchio nome prodotto notranslate
livello: medio
vedi: html.lingua-parte

```html
<p>Scarica <span translate="no">Rubrica Pro</span> dal sito.</p>
```

## Attivare o spegnere il correttore ortografico {#spellcheck}
sintassi: spellcheck="true|false"
cosa: `spellcheck` decide se il browser sottolinea gli errori mentre scrivi: spegnilo per codici e nomi propri, accendilo per i testi lunghi.
cerca: spellcheck correttore ortografico sottolineatura rossa campo codice textarea
livello: medio
vedi: html.area-testo

```html
<label for="cod">Codice cliente</label>
<input id="cod" name="codice" spellcheck="false">
<label for="nota">Nota</label>
<textarea id="nota" name="nota" spellcheck="true"></textarea>
```

## Controllare le maiuscole sulla tastiera mobile {#autocapitalize}
sintassi: autocapitalize="none|sentences|words|characters"
cosa: Sulle tastiere dei telefoni decide se mettere la maiuscola da sola: `words` per i nomi, `none` per email e login, `characters` per i codici.
cerca: autocapitalize maiuscola tastiera mobile ios android iniziale parole nome email
livello: medio
vedi: html.input-inputmode

```html
<label for="nome">Nome</label>
<input id="nome" name="nome" autocapitalize="words">
<label for="cod">Codice</label>
<input id="cod" name="codice" autocapitalize="characters">
```

## Dare il focus a un elemento all’apertura {#autofocus}
sintassi: autofocus
cosa: `autofocus` sposta il focus su un elemento quando la pagina si apre: vale per qualunque elemento che può riceverlo, non solo per i campi.
cerca: autofocus focus apertura pulsante elemento iniziale tastiera dialog primo
livello: medio
vedi: html.input-autofocus, html.dialog-autofocus

Ne vale uno per pagina; sposta anche la lettura dello screen reader, quindi usalo solo per l’azione principale.

```html
<button type="button" autofocus>Inizia</button>
```

## Scegliere il tasto Invio su un testo libero {#enterkeyhint-editabile}
sintassi: enterkeyhint="send|go|search|next|done|enter|previous"
cosa: `enterkeyhint` è un attributo globale: funziona anche su un elemento `contenteditable`, non solo sui campi di un modulo.
cerca: enterkeyhint contenteditable tasto invio tastiera mobile invia messaggio chat send
livello: avanzato
vedi: html.input-enterkeyhint, html.contenuto-modificabile

```html
<div contenteditable="plaintext-only" role="textbox" aria-multiline="true"
     aria-label="Messaggio" enterkeyhint="send">Scrivi qui</div>
```

## Assegnare una scorciatoia da tastiera {#accesskey}
sintassi: accesskey="lettera"
cosa: `accesskey` crea una scorciatoia premuta con Alt o Ctrl+Alt a seconda del browser; spesso entra in conflitto con altre scorciatoie.
cerca: accesskey scorciatoia tastiera shortcut alt tasto rapido focus link
livello: avanzato
vedi: html.tabindex-0

Se la usi, indicala nella pagina: il browser non mostra da solo quale lettera hai scelto.

```html
<a href="cerca.html" accesskey="s">Cerca</a>
```
