---
argomento: ricette
titolo: Ricette pronte
intro: Le pagine e i blocchi più richiesti, completi e da copiare: pagina base, moduli, tabella, card, menu.
---

## Pagina HTML base completa {#ricetta-pagina-base}
tipo: ricetta
cosa: Lo scheletro di ogni pagina: tipo di documento, lingua, codifica, viewport, titolo e contenuto.
cerca: boilerplate template scheletro starter index.html pagina vuota html5
livello: base

### 1. Dichiarare tipo e lingua
cosa: `<!doctype html>` attiva la modalità standard; `lang` dice la lingua a browser e screen reader.

```html
<!doctype html>
<html lang="it">
```

### 2. Compilare la testa
cosa: Codifica, viewport e titolo vanno nel `head` e non compaiono nella pagina.

```html
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>La mia pagina</title>
```

### 3. Scrivere il contenuto
cosa: Tutto ciò che si vede sta nel `body`; di solito il titolo principale `h1` è uno solo.

```html
<h1>Benvenuta, benvenuto</h1>
<p>Questa è la mia prima pagina.</p>
```

### Completo

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>La mia pagina</title>
  </head>
  <body>
    <h1>Benvenuta, benvenuto</h1>
    <p>Questa è la mia prima pagina.</p>
  </body>
</html>
```

## Pagina con stile e script in un solo file {#ricetta-pagina-un-file}
tipo: ricetta
cosa: Una pagina autonoma con CSS e JavaScript scritti dentro lo stesso file, comoda per prove ed esperimenti.
cerca: style script inline singolo file prototipo demo esempio rapido
livello: base

### 1. Mettere lo stile nella testa
cosa: L’elemento `style` contiene regole CSS valide per tutta la pagina.

```html
<style>
  body { font-family: sans-serif; margin: 2rem; }
</style>
```

### 2. Mettere lo script in fondo al corpo
cosa: Messo dopo il markup, lo script trova già gli elementi da modificare.

```html
<script>
  document.querySelector('#saluto').textContent = 'Ciao dal JavaScript'
</script>
```

### Completo

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Pagina in un file</title>
    <style>
      body { font-family: sans-serif; margin: 2rem; }
    </style>
  </head>
  <body>
    <h1 id="saluto">Ciao</h1>
    <script>
      document.querySelector('#saluto').textContent = 'Ciao dal JavaScript'
    </script>
  </body>
</html>
```

## Pagina con intestazione, menu e piè di pagina {#ricetta-pagina-struttura}
tipo: ricetta
cosa: Il layout classico di un sito costruito con gli elementi semantici di sezione.
cerca: layout header nav main footer scheletro sito struttura semantica
livello: base

### 1. Intestazione e menu
cosa: `header` raccoglie titolo e logo; `nav` contiene i collegamenti principali.

```html
<header>
  <h1>Studio Bianchi</h1>
  <nav aria-label="Principale">…</nav>
</header>
```

### 2. Contenuto principale
cosa: `main` compare una sola volta e contiene ciò che è specifico della pagina.

```html
<main>
  <h2>Chi siamo</h2>
  <p>…</p>
</main>
```

### 3. Piè di pagina
cosa: `footer` chiude la pagina con contatti, note legali e link secondari.

```html
<footer><p>© 2027 Studio Bianchi</p></footer>
```

### Completo

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Studio Bianchi</title>
  </head>
  <body>
    <header>
      <h1>Studio Bianchi</h1>
      <nav aria-label="Principale">
        <ul>
          <li><a href="#chi-siamo" aria-current="page">Chi siamo</a></li>
          <li><a href="#servizi">Servizi</a></li>
          <li><a href="#contatti">Contatti</a></li>
        </ul>
      </nav>
    </header>
    <main>
      <h2 id="chi-siamo">Chi siamo</h2>
      <p>Uno studio di tre persone a Roma.</p>
      <h2 id="servizi">Servizi</h2>
      <p>Consulenza, progetti e formazione.</p>
      <h2 id="contatti">Contatti</h2>
      <p>Scrivici a <a href="mailto:anna@example.com">anna@example.com</a>.</p>
    </main>
    <footer>
      <p>© 2027 Studio Bianchi</p>
    </footer>
  </body>
</html>
```

## Modulo di contatto {#ricetta-form-contatto}
tipo: ricetta
cosa: Nome, email, messaggio e pulsante di invio, con etichette collegate e validazione nativa.
cerca: contact form contattaci messaggio feedback textarea required email invio
livello: base

### 1. Il form e il primo campo
cosa: `action` dice dove inviare i dati, `method="post"` li manda nel corpo della richiesta.

```html
<form action="/contatti" method="post">
  <p>
    <label for="nome">Nome</label>
    <input id="nome" name="nome" autocomplete="name" required>
  </p>
</form>
```

### 2. Email e messaggio
cosa: `type="email"` controlla il formato; `textarea` accetta testo su più righe.

```html
<input id="email" name="email" type="email" autocomplete="email" required>
<textarea id="messaggio" name="messaggio" rows="5" required></textarea>
```

### Completo

```html
<form action="/contatti" method="post">
  <p>
    <label for="nome">Nome</label><br>
    <input id="nome" name="nome" autocomplete="name" required>
  </p>
  <p>
    <label for="email">Email</label><br>
    <input id="email" name="email" type="email" autocomplete="email" required>
  </p>
  <p>
    <label for="messaggio">Messaggio</label><br>
    <textarea id="messaggio" name="messaggio" rows="5" cols="40" required></textarea>
  </p>
  <p><button type="submit">Invia</button></p>
</form>
```

## Modulo di accesso {#ricetta-form-accesso}
tipo: ricetta
cosa: Email e password con gli attributi che permettono al browser di compilare e salvare le credenziali.
cerca: login sign in accedi autenticazione password username autocomplete
livello: base

### 1. Il campo dell’utente
cosa: `autocomplete="username"` aiuta i gestori di password a riconoscere il campo.

```html
<input id="utente" name="utente" type="email" autocomplete="username" required>
```

### 2. Il campo della password
cosa: `type="password"` nasconde i caratteri; `current-password` indica una password già esistente.

```html
<input id="password" name="password" type="password" autocomplete="current-password" required>
```

### Completo

```html
<form action="/accedi" method="post">
  <h2>Accedi</h2>
  <p>
    <label for="utente">Email</label><br>
    <input id="utente" name="utente" type="email" autocomplete="username" required>
  </p>
  <p>
    <label for="password">Password</label><br>
    <input id="password" name="password" type="password" autocomplete="current-password" required>
  </p>
  <p><button type="submit">Entra</button></p>
</form>
```

## Modulo di registrazione {#ricetta-form-registrazione}
tipo: ricetta
cosa: Nome, email, nuova password con lunghezza minima e consenso obbligatorio ai termini.
cerca: signup sign up iscrizione registrati account new-password minlength checkbox termini
livello: medio

### 1. Dati personali
cosa: Nome ed email usano i valori di `autocomplete` previsti, così il browser li propone.

```html
<input id="nome" name="nome" autocomplete="name" required>
<input id="email" name="email" type="email" autocomplete="email" required>
```

### 2. Nuova password
cosa: `new-password` evita che il browser inserisca una vecchia password; `minlength` fissa il minimo.

```html
<input id="password" name="password" type="password" minlength="8" autocomplete="new-password" required>
```

### 3. Consenso
cosa: Una checkbox `required` blocca l’invio finché non viene spuntata.

```html
<input id="termini" name="termini" type="checkbox" required>
```

### Completo

```html
<form action="/registrati" method="post">
  <h2>Crea un account</h2>
  <p>
    <label for="nome">Nome</label><br>
    <input id="nome" name="nome" autocomplete="name" required>
  </p>
  <p>
    <label for="email">Email</label><br>
    <input id="email" name="email" type="email" autocomplete="email" required>
  </p>
  <p>
    <label for="password">Password (almeno 8 caratteri)</label><br>
    <input id="password" name="password" type="password" minlength="8" autocomplete="new-password" required>
  </p>
  <p>
    <input id="termini" name="termini" type="checkbox" required>
    <label for="termini">Accetto i termini di servizio</label>
  </p>
  <p><button type="submit">Registrati</button></p>
</form>
```

## Barra di ricerca {#ricetta-form-ricerca}
tipo: ricetta
cosa: Un form con metodo GET: la parola cercata finisce nell’indirizzo, quindi la ricerca si può condividere.
cerca: search box cerca nel sito query string get q ricerca barra
livello: base

### 1. Il form di ricerca
cosa: `role="search"` segnala la funzione agli screen reader; `method="get"` mette `?q=…` nell’indirizzo.

```html
<form action="/cerca" method="get" role="search">
</form>
```

### 2. Il campo e il pulsante
cosa: `type="search"` può mostrare il tasto per cancellare; il nome `q` è quello che leggerà il server.

```html
<label for="q">Cerca nel sito</label>
<input id="q" name="q" type="search">
<button type="submit">Cerca</button>
```

### Completo

```html
<form action="/cerca" method="get" role="search">
  <label for="q">Cerca nel sito</label>
  <input id="q" name="q" type="search" placeholder="Per esempio: fatture">
  <button type="submit">Cerca</button>
</form>
```

## Iscrizione alla newsletter {#ricetta-newsletter}
tipo: ricetta
cosa: Un solo campo email e un consenso esplicito, il minimo per un’iscrizione corretta.
cerca: newsletter iscrizione mailing list email consenso privacy subscribe
livello: base

### 1. Il campo email
cosa: Con `autocomplete="email"` il browser propone l’indirizzo già salvato.

```html
<input id="email" name="email" type="email" autocomplete="email" required>
```

### 2. Il consenso
cosa: Il testo della checkbox spiega a che cosa si acconsente; `required` rende il consenso obbligatorio.

```html
<input id="consenso" name="consenso" type="checkbox" required>
<label for="consenso">Acconsento a ricevere la newsletter</label>
```

### Completo

```html
<form action="/newsletter" method="post">
  <h2>Resta aggiornato</h2>
  <p>
    <label for="email">La tua email</label><br>
    <input id="email" name="email" type="email" autocomplete="email" required>
  </p>
  <p>
    <input id="consenso" name="consenso" type="checkbox" required>
    <label for="consenso">Acconsento a ricevere la newsletter</label>
  </p>
  <p><button type="submit">Iscriviti</button></p>
</form>
```

## Modulo di prenotazione {#ricetta-prenotazione}
tipo: ricetta
cosa: Data, ora e numero di persone con limiti nativi, per prenotare un tavolo o un appuntamento.
cerca: booking prenotare appuntamento date time number min max step tavolo
livello: medio

### 1. Data e ora
cosa: `type="date"` e `type="time"` aprono i selettori nativi; `min` esclude le date precedenti a quella indicata.

```html
<input id="giorno" name="giorno" type="date" min="2027-01-01" required>
<input id="ora" name="ora" type="time" min="12:00" max="22:00" step="900" required>
```

### 2. Numero di persone
cosa: `type="number"` con `min` e `max` accetta solo valori nell’intervallo.

```html
<input id="persone" name="persone" type="number" min="1" max="10" value="2" required>
```

### Completo

```html
<form action="/prenota" method="post">
  <h2>Prenota un tavolo</h2>
  <p>
    <label for="giorno">Giorno</label><br>
    <input id="giorno" name="giorno" type="date" min="2027-01-01" required>
  </p>
  <p>
    <label for="ora">Ora (dalle 12 alle 22)</label><br>
    <input id="ora" name="ora" type="time" min="12:00" max="22:00" step="900" required>
  </p>
  <p>
    <label for="persone">Persone</label><br>
    <input id="persone" name="persone" type="number" min="1" max="10" value="2" required>
  </p>
  <p><button type="submit">Prenota</button></p>
</form>
```

## Sondaggio con scelta singola e multipla {#ricetta-sondaggio}
tipo: ricetta
cosa: Radio per una risposta sola, checkbox per più risposte, ogni gruppo con la propria legenda.
cerca: survey poll questionario radio checkbox fieldset legend risposte
livello: medio

### 1. Scelta singola
cosa: I radio con lo stesso `name` formano un gruppo: se ne sceglie uno solo.

```html
<fieldset>
  <legend>Come ci hai conosciuto?</legend>
  <label><input type="radio" name="canale" value="amici" required> Amici</label>
  <label><input type="radio" name="canale" value="web"> Web</label>
</fieldset>
```

### 2. Scelta multipla
cosa: Le checkbox con lo stesso `name` inviano tutti i valori spuntati.

```html
<label><input type="checkbox" name="interessi" value="corsi"> Corsi</label>
```

### Completo

```html
<form action="/sondaggio" method="post">
  <fieldset>
    <legend>Come ci hai conosciuto?</legend>
    <p><label><input type="radio" name="canale" value="amici" required> Amici</label></p>
    <p><label><input type="radio" name="canale" value="web"> Web</label></p>
    <p><label><input type="radio" name="canale" value="altro"> Altro</label></p>
  </fieldset>
  <fieldset>
    <legend>Che cosa ti interessa?</legend>
    <p><label><input type="checkbox" name="interessi" value="corsi"> Corsi</label></p>
    <p><label><input type="checkbox" name="interessi" value="eventi"> Eventi</label></p>
    <p><label><input type="checkbox" name="interessi" value="libri"> Libri</label></p>
  </fieldset>
  <p><button type="submit">Invia le risposte</button></p>
</form>
```

## Tabella di dati con didascalia {#ricetta-tabella-rubrica}
tipo: ricetta
cosa: Una rubrica in tabella con didascalia, intestazioni di colonna e di riga, e una riga di totale.
cerca: table data grid tabella dati caption thead tbody tfoot scope rubrica
livello: base

### 1. Didascalia e intestazioni
cosa: `caption` dà il titolo alla tabella; `th scope="col"` intitola le colonne.

```html
<caption>Rubrica</caption>
<thead>
  <tr><th scope="col">Nome</th><th scope="col">Città</th></tr>
</thead>
```

### 2. Righe di dati
cosa: In ogni riga il nome è un `th scope="row"` e gli altri valori sono celle `td`.

```html
<tbody>
  <tr><th scope="row">Anna Bianchi</th><td>Roma</td></tr>
</tbody>
```

### Completo

```html
<table>
  <caption>Rubrica: contatti e minuti di chiamata</caption>
  <thead>
    <tr>
      <th scope="col">Nome</th>
      <th scope="col">Città</th>
      <th scope="col">Minuti</th>
    </tr>
  </thead>
  <tbody>
    <tr><th scope="row">Anna Bianchi</th><td>Roma</td><td>19</td></tr>
    <tr><th scope="row">Marco Conti</th><td>Milano</td><td>22</td></tr>
    <tr><th scope="row">Giulia Amato</th><td>Torino</td><td>25</td></tr>
  </tbody>
  <tfoot>
    <tr><th scope="row" colspan="2">Totale</th><td>66</td></tr>
  </tfoot>
</table>
```

## Card con immagine, titolo e link {#ricetta-card}
tipo: ricetta
cosa: Un riquadro riutilizzabile: immagine, titolo, descrizione e collegamento, dentro un elemento `article`.
cerca: card scheda prodotto anteprima articolo riquadro box immagine titolo
livello: base
prova: doc

### 1. Il contenitore
cosa: Una card è un contenuto autonomo, quindi `article` è la scelta più adatta.

```html
<article>
  …
</article>
```

### 2. Immagine, testo e collegamento
cosa: L’immagine ha `alt`, `width` e `height` per evitare salti di layout; il link ha un testo comprensibile da solo.

```html
<img src="lago.jpg" alt="Il lago al tramonto" width="400" height="300">
<h3>Weekend sul lago</h3>
<p>Due giorni tra sentieri e battelli.</p>
<a href="lago.html">Leggi l’itinerario</a>
```

### Completo

```html
<article>
  <img src="lago.jpg" alt="Il lago al tramonto" width="400" height="300">
  <h3>Weekend sul lago</h3>
  <p>Due giorni tra sentieri e battelli.</p>
  <p><a href="lago.html">Leggi l’itinerario</a></p>
</article>
```

## Menu di navigazione con pagina corrente {#ricetta-menu}
tipo: ricetta
cosa: Un elenco di collegamenti dentro `nav`, con `aria-current` sulla voce della pagina in cui ti trovi.
cerca: navbar menu navigation nav links aria-current voce attiva sito
livello: base

### 1. Il contenitore del menu
cosa: `nav` con un nome (`aria-label`) permette agli screen reader di saltare al menu.

```html
<nav aria-label="Principale">
</nav>
```

### 2. L’elenco di collegamenti
cosa: Un `ul` di `a` è la struttura standard; `aria-current="page"` marca la pagina corrente.

```html
<ul>
  <li><a href="index.html" aria-current="page">Home</a></li>
  <li><a href="prodotti.html">Prodotti</a></li>
</ul>
```

### Completo

```html
<nav aria-label="Principale">
  <ul>
    <li><a href="index.html" aria-current="page">Home</a></li>
    <li><a href="prodotti.html">Prodotti</a></li>
    <li><a href="chi-siamo.html">Chi siamo</a></li>
    <li><a href="contatti.html">Contatti</a></li>
  </ul>
</nav>
```

## Briciole di pane (breadcrumb) {#ricetta-briciole}
tipo: ricetta
cosa: Il percorso gerarchico fino alla pagina corrente, come lista ordinata dentro un `nav`.
cerca: breadcrumb percorso briciole gerarchia navigazione ol aria-current
livello: medio

### 1. Un nav con nome
cosa: L’etichetta «Briciole di pane» distingue questo `nav` dal menu principale.

```html
<nav aria-label="Briciole di pane">
</nav>
```

### 2. La lista dei livelli
cosa: Una lista ordinata `ol`; l’ultimo livello non è un link e ha `aria-current="page"`.

```html
<ol>
  <li><a href="/">Home</a></li>
  <li aria-current="page">Cucine</li>
</ol>
```

### Completo

```html
<nav aria-label="Briciole di pane">
  <ol>
    <li><a href="/">Home</a></li>
    <li><a href="/prodotti">Prodotti</a></li>
    <li><a href="/prodotti/cucine">Cucine</a></li>
    <li aria-current="page">Cucina Roma</li>
  </ol>
</nav>
```

## Paginazione di un elenco {#ricetta-paginazione}
tipo: ricetta
cosa: Collegamenti per spostarsi tra le pagine di un elenco, con la pagina corrente segnalata.
cerca: pagination paginazione pagina successiva precedente numeri nav
livello: medio

### 1. Il nav della paginazione
cosa: Un `nav` con nome proprio, perché una pagina può avere più blocchi di navigazione.

```html
<nav aria-label="Paginazione">
</nav>
```

### 2. Precedente, numeri, successivo
cosa: La pagina corrente usa `aria-current="page"`; i testi dei link dicono dove portano.

```html
<a href="?p=1" rel="prev">Precedente</a>
<a href="?p=2" aria-current="page">2</a>
<a href="?p=3" rel="next">Successiva</a>
```

### Completo

```html
<nav aria-label="Paginazione">
  <ul>
    <li><a href="?p=1" rel="prev">Precedente</a></li>
    <li><a href="?p=1">1</a></li>
    <li><a href="?p=2" aria-current="page">2</a></li>
    <li><a href="?p=3">3</a></li>
    <li><a href="?p=3" rel="next">Successiva</a></li>
  </ul>
</nav>
```

## Pagina con indice e salti interni {#ricetta-indice-pagina}
tipo: ricetta
cosa: Un indice in cima che salta alle sezioni della stessa pagina tramite ancore.
cerca: indice sommario toc ancora anchor fragment salto interno id sezioni
livello: base

### 1. Dare un id alle sezioni
cosa: L’`id` di un titolo è la destinazione del salto; deve essere unico nella pagina.

```html
<h2 id="installazione">Installazione</h2>
```

### 2. Collegare l’indice
cosa: Un link con `href="#id"` porta direttamente all’elemento con quell’id.

```html
<a href="#installazione">Installazione</a>
```

### Completo

```html
<nav aria-label="Indice della pagina">
  <ol>
    <li><a href="#installazione">Installazione</a></li>
    <li><a href="#uso">Uso</a></li>
    <li><a href="#faq">Domande frequenti</a></li>
  </ol>
</nav>
<h2 id="installazione">Installazione</h2>
<p>Scarica il programma e avvialo.</p>
<h2 id="uso">Uso</h2>
<p>Apri un file e scegli il formato.</p>
<h2 id="faq">Domande frequenti</h2>
<p>Scrivici se hai dubbi.</p>
```

## Articolo con data, autore e citazione {#ricetta-articolo}
tipo: ricetta
cosa: La struttura di un post di blog: titolo, data leggibile dalle macchine, autore, testo e citazione.
cerca: blog post article time datetime blockquote cite autore data pubblicazione
livello: medio

### 1. Intestazione dell’articolo
cosa: `time` con `datetime` dà la data in formato standard, anche se il testo mostrato è in italiano.

```html
<header>
  <h1>Sei trucchi per la rubrica</h1>
  <p>Di Anna Bianchi, <time datetime="2027-03-14">14 marzo 2027</time></p>
</header>
```

### 2. Testo e citazione
cosa: `blockquote` racchiude una citazione lunga; `cite` nomina la fonte.

```html
<blockquote><p>Ordina i contatti per gruppo.</p></blockquote>
<p>— <cite>Manuale della rubrica</cite></p>
```

### Completo

```html
<article>
  <header>
    <h1>Sei trucchi per la rubrica</h1>
    <p>Di Anna Bianchi, <time datetime="2027-03-14">14 marzo 2027</time></p>
  </header>
  <p>Tenere in ordine i contatti fa risparmiare tempo ogni giorno.</p>
  <blockquote>
    <p>Ordina i contatti per gruppo: Famiglia, Amici, Lavoro.</p>
  </blockquote>
  <p>— <cite>Manuale della rubrica</cite></p>
  <footer><p>Tag: organizzazione, contatti</p></footer>
</article>
```

## Galleria di figure con didascalia {#ricetta-galleria}
tipo: ricetta
cosa: Più immagini, ognuna in un elemento `figure` con la propria didascalia.
cerca: gallery galleria foto figure figcaption immagini griglia album
livello: base
prova: doc

### 1. Una figura
cosa: `figure` lega l’immagine alla sua `figcaption`; il testo alternativo descrive ciò che si vede.

```html
<figure>
  <img src="mare.jpg" alt="Spiaggia al mattino" width="320" height="213">
  <figcaption>Spiaggia al mattino</figcaption>
</figure>
```

### Completo

```html
<section aria-labelledby="titolo-galleria">
  <h2 id="titolo-galleria">Vacanze 2027</h2>
  <figure>
    <img src="mare.jpg" alt="Spiaggia al mattino" width="320" height="213">
    <figcaption>Spiaggia al mattino</figcaption>
  </figure>
  <figure>
    <img src="monti.jpg" alt="Sentiero tra i larici" width="320" height="213">
    <figcaption>Sentiero tra i larici</figcaption>
  </figure>
  <figure>
    <img src="citta.jpg" alt="Piazza con il mercato" width="320" height="213">
    <figcaption>Il mercato in piazza</figcaption>
  </figure>
</section>
```

## Video con sottotitoli e controlli {#ricetta-video}
tipo: ricetta
cosa: Un video con i controlli del browser, più formati e sottotitoli in italiano.
cerca: video player sottotitoli track vtt controls source mp4 webm captions
livello: medio
vedi: html.video-sorgenti, html.sottotitoli

### 1. Il video con più sorgenti
cosa: Il browser usa la prima `source` che sa riprodurre; il testo dentro `video` è l’alternativa.

```html
<video controls preload="none" width="480">
  <source src="lezione.webm" type="video/webm">
  <source src="lezione.mp4" type="video/mp4">
</video>
```

### 2. I sottotitoli
cosa: `track` con `kind="subtitles"` collega un file WebVTT; il lettore lo carica quando scegli i sottotitoli.

```html
<track src="lezione-it.vtt" kind="subtitles" srclang="it" label="Italiano">
```

### Completo

```html
<video controls preload="none" width="480">
  <source src="lezione.webm" type="video/webm">
  <source src="lezione.mp4" type="video/mp4">
  <track src="lezione-it.vtt" kind="subtitles" srclang="it" label="Italiano">
  <p>Il tuo browser non riproduce i video: <a href="lezione.mp4">scarica il file</a>.</p>
</video>
```

## Immagine che si adatta allo schermo {#ricetta-immagine-responsive}
tipo: ricetta
cosa: Lo stesso scatto in più dimensioni e un ritaglio diverso per il telefono, con `srcset` e `picture`.
cerca: responsive image srcset sizes picture source media retina adattiva
livello: medio
vedi: html.srcset-larghezze, html.picture-ritaglio
prova: doc

### 1. Più larghezze con srcset
cosa: `srcset` elenca i file con la loro larghezza; `sizes` dice quanto spazio occupa l’immagine.

```html
<img src="foto-800.jpg"
     srcset="foto-400.jpg 400w, foto-800.jpg 800w, foto-1600.jpg 1600w"
     sizes="(min-width: 60em) 50vw, 100vw"
     alt="Il porto di Genova" width="800" height="533">
```

### 2. Ritaglio diverso con picture
cosa: `picture` sceglie una `source` in base alla media query; l’`img` finale è sempre obbligatorio.

```html
<picture>
  <source media="(max-width: 40em)" srcset="foto-verticale.jpg">
  <img src="foto-800.jpg" alt="Il porto di Genova" width="800" height="533">
</picture>
```

### Completo

```html
<picture>
  <source media="(max-width: 40em)" srcset="foto-verticale.jpg">
  <img src="foto-800.jpg"
       srcset="foto-400.jpg 400w, foto-800.jpg 800w, foto-1600.jpg 1600w"
       sizes="(min-width: 60em) 50vw, 100vw"
       alt="Il porto di Genova" width="800" height="533">
</picture>
```

## Scheda di un contatto con lista di descrizione {#ricetta-profilo}
tipo: ricetta
cosa: I dati di una persona come coppie nome-valore con `dl`, `dt` e `dd`.
cerca: profilo scheda contatto dl dt dd description list coppie dati anagrafica
livello: medio

### 1. La lista di descrizione
cosa: `dl` contiene coppie: `dt` è il termine, `dd` la descrizione.

```html
<dl>
  <dt>Nome</dt>
  <dd>Anna Bianchi</dd>
</dl>
```

### 2. Più valori per una voce
cosa: Un `dt` può avere più `dd`, per esempio due numeri di telefono.

```html
<dt>Telefono</dt>
<dd>333 000 0101</dd>
<dd>06 555 0101</dd>
```

### Completo

```html
<h2>Anna Bianchi</h2>
<dl>
  <dt>Gruppo</dt>
  <dd>Famiglia</dd>
  <dt>Città</dt>
  <dd>Roma</dd>
  <dt>Email</dt>
  <dd><a href="mailto:anna@example.com">anna@example.com</a></dd>
  <dt>Telefono</dt>
  <dd><a href="tel:+393330000101">333 000 0101</a></dd>
</dl>
```

## Pagina di errore 404 {#ricetta-pagina-404}
tipo: ricetta
cosa: Una pagina utile quando l’indirizzo non esiste: spiega che cosa è successo e offre una via d’uscita.
cerca: errore 404 not found pagina non trovata link rotto home ricerca
livello: base

### 1. Dire che cosa è successo
cosa: Un titolo chiaro e una frase breve, senza colpevolizzare chi legge.

```html
<h1>Pagina non trovata</h1>
<p>L’indirizzo che hai aperto non esiste più o è stato spostato.</p>
```

### 2. Offrire un’alternativa
cosa: Un link alla home e un campo di ricerca evitano che la visita finisca qui.

```html
<p><a href="/">Torna alla pagina iniziale</a></p>
```

### Completo

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Pagina non trovata</title>
  </head>
  <body>
    <main>
      <h1>Pagina non trovata</h1>
      <p>L’indirizzo che hai aperto non esiste più o è stato spostato.</p>
      <p><a href="/">Torna alla pagina iniziale</a></p>
      <form action="/cerca" method="get" role="search">
        <label for="q">Oppure cerca nel sito</label>
        <input id="q" name="q" type="search">
        <button type="submit">Cerca</button>
      </form>
    </main>
  </body>
</html>
```

## Piè di pagina con contatti {#ricetta-piede}
tipo: ricetta
cosa: Un `footer` con indirizzo, email, telefono e note legali, cliccabili da telefono.
cerca: footer piè di pagina address contatti copyright mailto tel privacy
livello: base

### 1. Indirizzo e contatti
cosa: `address` contiene i contatti di chi è responsabile della pagina; non serve per indirizzi qualsiasi.

```html
<address>
  Via Roma 1, Torino<br>
  <a href="tel:+390110000000">011 000 0000</a>
</address>
```

### 2. Note legali
cosa: Una riga con l’anno e il titolare, più i link alle informative.

```html
<p><small>© 2027 Studio Bianchi · <a href="privacy.html">Privacy</a></small></p>
```

### Completo

```html
<footer>
  <address>
    Studio Bianchi<br>
    Via Roma 1, Torino<br>
    <a href="tel:+390110000000">011 000 0000</a> ·
    <a href="mailto:anna@example.com">anna@example.com</a>
  </address>
  <p><small>© 2027 Studio Bianchi · <a href="privacy.html">Privacy</a></small></p>
</footer>
```
