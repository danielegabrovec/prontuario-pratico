---
argomento: collegamenti
titolo: Collegamenti
intro: Link verso altre pagine, ancore interne, email, telefono e download.
---

## Collegare due pagine {#collegamento}
ex: rp:html/4#1
sintassi: <a href="indirizzo">testo</a>
cosa: L’elemento `a` con `href` crea un collegamento: un clic sul testo porta all’indirizzo indicato.
cerca: a href link anchor collegamento hyperlink url pagina clic
concetto: web.link
livello: base
vedi: html.testo-collegamento, html.link-esterno

```html
<p>Leggi la <a href="guida.html">guida alla rubrica</a>.</p>
```

## Collegare un sito esterno {#link-esterno}
sintassi: <a href="https://dominio/percorso">testo</a>
cosa: Per un altro sito scrivi l’indirizzo completo, con `https://`; senza protocollo il browser lo tratta come un percorso del tuo sito.
cerca: url assoluto sito esterno https link fuori dominio indirizzo completo protocollo
livello: base

```html
<p>Documentazione: <a href="https://developer.mozilla.org/">MDN Web Docs</a></p>
```

## Collegare un file della stessa cartella {#percorso-relativo}
sintassi: href="file.html" · href="cartella/file.html"
cosa: Un percorso relativo parte dalla posizione della pagina che contiene il link: puoi spostare l’intero sito senza riscrivere i link.
cerca: percorso relativo relative path stessa cartella sottocartella file locale link interno
livello: base
vedi: html.percorso-superiore, html.percorso-radice

```html
<ul>
  <li><a href="contatti.html">Stessa cartella</a></li>
  <li><a href="guide/avvio.html">In una sottocartella</a></li>
</ul>
```

## Salire alla cartella superiore {#percorso-superiore}
sintassi: href="../file.html"
cosa: `..` significa «la cartella sopra questa»; si possono concatenare: `../../index.html` sale di due livelli.
cerca: punto punto dot dot cartella superiore parent directory percorso relativo risalire
livello: base

```html
<p><a href="../index.html">Torna all’indice</a></p>
<p><a href="../../index.html">Torna alla home</a></p>
```

## Partire dalla radice del sito {#percorso-radice}
sintassi: href="/cartella/file.html"
cosa: Un percorso che inizia con `/` parte sempre dalla radice del sito, da qualunque pagina lo scrivi.
cerca: percorso assoluto root radice slash iniziale link sito path relativo alla radice
livello: medio

Da `file://` la radice è il disco, non la tua cartella: usa un server locale per provare.

```html
<p><a href="/prodotti/elenco.html">Tutti i prodotti</a></p>
```

## Aprire un collegamento in una nuova scheda {#nuova-scheda}
ex: rp:html/4#2
sintassi: <a href="…" target="_blank" rel="noopener">
cosa: `target="_blank"` apre il link in una nuova scheda; `rel="noopener"` impedisce alla pagina aperta di controllare la tua.
cerca: target blank nuova scheda tab finestra noopener noreferrer sicurezza apri esterno
livello: base
vedi: html.rel-seo

I browser moderni applicano `noopener` da soli, ma scriverlo rende chiara l’intenzione.

```html
<p><a href="https://example.com/" target="_blank" rel="noopener">Apri il sito</a></p>
```

## Aprire il link in una finestra con nome {#target-nome}
sintassi: target="_self|_parent|_top|nome"
cosa: `_self` (predefinito) usa la stessa scheda; un nome qualunque riusa sempre la stessa finestra, creandola se non esiste.
cerca: target self parent top nome finestra riutilizzare frame iframe destinazione
livello: avanzato

```html
<p><a href="guida.html" target="aiuto">Apri l’aiuto</a></p>
<p><a href="faq.html" target="aiuto">Domande frequenti</a></p>
```

## Dire ai motori di ricerca come trattare un link {#rel-seo}
sintassi: rel="nofollow|sponsored|ugc"
cosa: `rel` segnala ai motori di ricerca la natura del link: `nofollow` chiede di non seguirlo, `sponsored` marca la pubblicità, `ugc` i contenuti degli utenti.
cerca: rel nofollow sponsored ugc seo link a pagamento commenti motori ricerca attributo
livello: medio

```html
<p><a href="https://example.com/offerta" rel="sponsored nofollow">Offerta del partner</a></p>
```

## Saltare a una sezione della stessa pagina {#ancora-interna}
sintassi: <a href="#id">  ·  <h2 id="id">
cosa: Un link che inizia con `#` porta all’elemento della pagina con quell’`id`; l’`id` è la destinazione.
cerca: ancora anchor fragment hash id salto interno sezione indice link interno cancelletto
livello: base
vedi: html.ancora-altra-pagina, html.ricetta-indice-pagina

```html
<p><a href="#note">Vai alle note</a></p>
<p>Un lungo testo…</p>
<h2 id="note">Note</h2>
<p>Qui le note.</p>
```

## Collegare una sezione di un’altra pagina {#ancora-altra-pagina}
sintassi: href="pagina.html#id"
cosa: Dopo l’indirizzo della pagina aggiungi `#` e l’`id` dell’elemento: il browser apre la pagina e scorre fino lì.
cerca: ancora altra pagina fragment hash id link profondo sezione deep link pagina#sezione
livello: base

```html
<p><a href="guida.html#installazione">Come si installa</a></p>
```

## Tornare in cima alla pagina {#ritorno-in-cima}
sintassi: <a href="#">  ·  <a href="#top">
cosa: Un link con `href="#"` o `href="#top"` riporta in cima alla pagina, senza bisogno di un `id`.
cerca: torna su top inizio pagina back to top scroll cima link su
livello: base

```html
<p><a href="#top">Torna in cima</a></p>
```

## Aprire il programma di posta {#link-email}
ex: rp:html/4#3
sintassi: <a href="mailto:indirizzo">testo</a>
cosa: Un clic apre il programma di posta con un nuovo messaggio per quell’indirizzo.
cerca: mailto email posta indirizzo scrivere messaggio link contatto client posta
livello: base

Metti l’indirizzo anche nel testo del link: chi non ha un client di posta lo può copiare.

```html
<p>Scrivici a <a href="mailto:anna@example.com">anna@example.com</a>.</p>
```

## Precompilare oggetto e testo di una email {#mailto-dettagli}
sintassi: href="mailto:a@x.it?subject=…&body=…&cc=…"
cosa: Dopo il punto interrogativo aggiungi `subject`, `body`, `cc` e `bcc`; gli spazi diventano `%20`.
cerca: mailto subject oggetto body corpo cc bcc precompilato parametri messaggio
livello: medio

```html
<p><a href="mailto:marco@example.com?subject=Richiesta%20informazioni&amp;cc=anna@example.com">Chiedi informazioni</a></p>
```

## Avviare una telefonata {#link-telefono}
sintassi: <a href="tel:+39numero">testo</a>
cosa: Sul telefono un clic avvia la chiamata; usa il formato internazionale, senza spazi, per farlo funzionare ovunque.
cerca: tel telefono chiamata numero cellulare click to call prefisso internazionale
livello: base

```html
<p>Chiamaci: <a href="tel:+393330000101">333 000 0101</a></p>
```

## Far scaricare un file invece di aprirlo {#download}
ex: rp:html/4#4
sintassi: <a href="file" download>testo</a>
cosa: L’attributo `download` chiede al browser di salvare il file invece di mostrarlo; vale per file dello stesso sito.
cerca: download scaricare file salva pdf immagine attributo link allegato
livello: base
vedi: html.download-nome

```html
<p><a href="listino.pdf" download>Scarica il listino</a></p>
```

## Scegliere il nome del file scaricato {#download-nome}
sintassi: <a href="file" download="nome.ext">
cosa: Il valore di `download` diventa il nome proposto per il file salvato, diverso da quello sul server.
cerca: download nome file rinominare filename salvataggio proposto estensione
livello: medio

```html
<p><a href="export-2027.csv" download="rubrica.csv">Scarica la rubrica</a></p>
```

## Indicare tipo e peso di un file collegato {#link-file-peso}
sintassi: <a href="file.pdf">Testo (PDF, 1,2 MB)</a>
cosa: Scrivi nel testo il formato e la dimensione di un file scaricabile: chi legge sa che cosa aspettarsi prima di cliccare.
cerca: pdf peso dimensione formato documento scarica link file tipo allegato
livello: base

```html
<ul>
  <li><a href="listino.pdf">Listino prezzi (PDF, 1,2 MB)</a></li>
  <li><a href="modulo.docx">Modulo di iscrizione (Word, 40 KB)</a></li>
</ul>
```

## Scrivere il testo di un link {#testo-collegamento}
sintassi: <a href="…">testo che descrive la destinazione</a>
cosa: Il testo del link deve far capire dove porta anche fuori contesto: «clicca qui» non lo fa.
cerca: testo link clicca qui accessibilità descrittivo screen reader seo ancora anchor text
livello: base

Gli screen reader elencano i link di una pagina uno dopo l’altro, senza il testo intorno.

```html
<p>Non scrivere: <a href="guida.html">clicca qui</a>.</p>
<p>Scrivi: leggi la <a href="guida.html">guida all’installazione</a>.</p>
```

## Scegliere tra link e pulsante {#link-o-pulsante}
sintassi: <a href> per navigare, <button> per agire
cosa: Un link porta da qualche parte e un pulsante fa qualcosa nella pagina: scegliere l’elemento giusto dà tastiera e accessibilità gratis.
cerca: a button differenza link pulsante navigazione azione semantica quando usare
livello: base

```html
<p><a href="contatti.html">Vai ai contatti</a></p>
<p><button type="button">Segna come preferito</button></p>
```

## Usare un’immagine come collegamento {#link-immagine}
sintassi: <a href="…"><img src="…" alt="destinazione"></a>
cosa: L’`alt` dell’immagine diventa il testo del link: descrivi dove porta, non com’è fatta l’immagine.
cerca: immagine cliccabile logo link img dentro alt banner pulsante grafico destinazione
livello: base
vedi: html.testo-alternativo, html.testo-collegamento
prova: doc

```html
<a href="index.html">
  <img src="logo.png" alt="Studio Bianchi, vai alla home" width="120" height="40">
</a>
```

## Rendere cliccabile un intero blocco {#link-blocco}
sintassi: <a href="…"> contenuto a blocchi </a>
cosa: `a` può contenere titoli e paragrafi, ma non altri link né pulsanti: utile per card cliccabili.
cerca: link blocco card cliccabile a contenente div intero riquadro area cliccabile
livello: medio

```html
<a href="lago.html">
  <h3>Weekend sul lago</h3>
  <p>Due giorni tra sentieri e battelli.</p>
</a>
```

## Segnare un link senza destinazione {#link-senza-href}
sintassi: <a>testo</a>
cosa: Un `a` senza `href` è un segnaposto: non è cliccabile né raggiungibile con Tab; utile per la pagina corrente in un menu.
cerca: placeholder segnaposto a senza href link disattivato pagina corrente non cliccabile
livello: medio

Evita `href="#"` come segnaposto: sposta la pagina in cima.

```html
<nav aria-label="Principale">
  <a href="index.html">Home</a>
  <a>Contatti (sei qui)</a>
</nav>
```

## Scrivere spazi e simboli negli indirizzi {#caratteri-url}
sintassi: spazio → %20 · & → &amp;
cosa: Negli indirizzi gli spazi e i caratteri non ASCII si scrivono in percent-encoding; nel markup la `&` dei parametri va scritta `&amp;`.
cerca: url encoding percent spazio %20 query string parametri ampersand caratteri speciali accenti
livello: medio

```html
<p><a href="ricerca.html?nome=Anna%20Bianchi&amp;citta=Roma">Cerca Anna Bianchi</a></p>
```

## Indicare la lingua del documento collegato {#hreflang}
sintassi: <a href="…" hreflang="codice" lang="codice">
cosa: `hreflang` dice in che lingua è la pagina di destinazione; `lang` sul link serve a leggerne bene il testo.
cerca: hreflang lingua pagina destinazione traduzione versione inglese multilingua alternate
livello: avanzato

```html
<p><a href="en/about.html" hreflang="en" lang="en">About us</a></p>
```
