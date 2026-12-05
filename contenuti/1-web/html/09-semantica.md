---
argomento: semantica
titolo: Elementi semantici della pagina
intro: header, nav, main, article, section, aside, footer e gli altri elementi che dicono che cos’è ogni parte; quando invece bastano div e span.
---

## Marcare la testata di pagina o di sezione {#header}
ex: pl:html/html-rif-struttura-semantica#1
sintassi: <header> … </header>
cosa: `header` contiene logo, titolo e navigazione introduttivi della pagina o di una sezione; non è l’`head` del documento.
cerca: testata intestazione banner logo landmark introduzione contenitore pagina
livello: base
vedi: html.autore-articolo, html.footer

Un `header` figlio diretto del `body` diventa il landmark «banner» per gli screen reader; dentro `article` o `section` è solo la testata di quella parte.

```html
<header>
  <h1>Rubrica Bianchi</h1>
  <p>I contatti di famiglia, amici e lavoro.</p>
</header>
```

## Raggruppare i link di navigazione {#nav}
ex: pl:html/html-rif-struttura-semantica#2
sintassi: <nav aria-label="nome"> <ul> … </ul> </nav>
cosa: `nav` racchiude i blocchi di navigazione principali: menu, indice, briciole di pane; gli screen reader permettono di saltarci.
cerca: menu navigazione link barra landmark navigation elenco breadcrumb
livello: base
vedi: html.nav-piu, html.ricetta-menu

Non serve un `nav` per ogni gruppo di link: i link del piè di pagina, per esempio, restano in un normale elenco.

```html
<nav aria-label="Principale">
  <ul>
    <li><a href="index.html">Home</a></li>
    <li><a href="contatti.html">Contatti</a></li>
  </ul>
</nav>
```

## Indicare il contenuto principale della pagina {#main}
ex: pl:html/html-rif-struttura-semantica#3
sintassi: <main> … </main>
cosa: `main` racchiude ciò che è specifico di questa pagina, senza testata, menu e piè di pagina ripetuti; se ne vede uno solo per pagina.
cerca: contenuto principale landmark salta contenuto skip corpo pagina unico
livello: base
vedi: html.salta-contenuto

Non metterlo dentro `header`, `nav`, `footer`, `article` o `aside`. Di solito porta l’`id` a cui punta il link «salta al contenuto».

```html
<main id="contenuto">
  <h1>Contatti</h1>
  <p>Cerca una persona o aggiungine una nuova.</p>
</main>
```

## Racchiudere un contenuto autonomo {#article}
ex: pl:html/html-rif-struttura-semantica#5
sintassi: <article> … </article>
cosa: `article` contiene un blocco che avrebbe senso anche da solo, fuori dalla pagina: un articolo, una scheda, un commento.
cerca: articolo post blog scheda commento notizia autonomo sindacazione feed
livello: base
vedi: html.article-o-section, html.elenco-articoli

Un `article` ha di norma un proprio titolo; può contenere altri `article`, per esempio i commenti.

```html
<article>
  <h2>Come importare i contatti</h2>
  <p>Apri la rubrica e scegli Importa.</p>
  <p><time datetime="2026-03-14">14 marzo 2026</time></p>
</article>
```

## Dividere il contenuto in sezioni {#section}
ex: pl:html/html-rif-struttura-semantica#4
sintassi: <section> <h2>titolo</h2> … </section>
cosa: `section` raggruppa contenuti dello stesso argomento e ha quasi sempre un titolo: «Chi siamo», «Prezzi», «Contatti».
cerca: sezione capitolo parte tematica raggruppare titolo outline blocco
livello: base
vedi: html.section-nome, html.div

Se il contenitore serve solo per lo stile e non ha un titolo, usa `div`.

```html
<section>
  <h2>Contatti recenti</h2>
  <p>Anna Bianchi, Marco Conti, Giulia Amato.</p>
</section>
```

## Aggiungere una barra laterale o un approfondimento {#aside}
ex: pl:html/html-rif-struttura-semantica#6
sintassi: <aside> … </aside>
cosa: `aside` contiene ciò che è collegato al contenuto ma se ne può staccare: barra laterale, box di approfondimento, articoli correlati.
cerca: sidebar barra laterale approfondimento correlati complementary box nota margine
livello: base

Non usarlo per contenuti essenziali: se togliendolo la pagina perde senso, non è un `aside`.

```html
<main>
  <article>
    <h1>La rubrica</h1>
    <p>Testo principale.</p>
  </article>
  <aside aria-labelledby="t-lato">
    <h2 id="t-lato">Lo sapevi?</h2>
    <p>Puoi esportare i contatti in CSV.</p>
  </aside>
</main>
```

## Chiudere la pagina con il piè di pagina {#footer}
ex: pl:html/html-rif-struttura-semantica#7
sintassi: <footer> … </footer>
cosa: `footer` contiene le informazioni di chiusura della pagina o della sezione: copyright, contatti, link legali, autore.
cerca: piè pagina fondo copyright contentinfo link legali privacy contatti chiusura
livello: base
vedi: html.autore-articolo, html.indirizzo

Dentro il `body` è il landmark «contentinfo»; dentro `article` o `section` vale solo per quella parte.

```html
<footer>
  <p>&copy; 2026 Studio Bianchi</p>
  <p><a href="mailto:anna@example.com">anna@example.com</a></p>
</footer>
```

## Distinguere più blocchi di navigazione {#nav-piu}
sintassi: <nav aria-label="nome unico">
cosa: Se in una pagina ci sono più `nav`, un `aria-label` diverso per ciascuno permette di riconoscerli nell’elenco dei landmark.
cerca: più nav aria-label etichetta menu secondario briciole landmark nomi distinti
livello: medio
vedi: html.nav, html.aria-label

Non scrivere «navigazione» nell’etichetta: lo screen reader la dice già.

```html
<nav aria-label="Principale">
  <a href="index.html">Home</a>
</nav>
<nav aria-label="Briciole di pane">
  <a href="index.html">Home</a> / Contatti
</nav>
```

## Scegliere tra article e section {#article-o-section}
sintassi: article = autonomo · section = parte di un tutto
cosa: Se il blocco avrebbe senso da solo, usa `article`; se è una parte di un contenuto più grande, usa `section`; i due si annidano a vicenda.
cerca: differenza article section quale usare outline struttura annidare capitoli
livello: medio
vedi: html.article, html.section

Test pratico: potresti pubblicare quel blocco da solo in un feed? Allora è un `article`.

```html
<article>
  <h2>Guida alla rubrica</h2>
  <section>
    <h3>Aggiungere</h3>
    <p>Premi Nuovo.</p>
  </section>
  <section>
    <h3>Eliminare</h3>
    <p>Apri la scheda e premi Elimina.</p>
  </section>
</article>
```

## Dare un nome a una sezione {#section-nome}
sintassi: <section aria-labelledby="id-titolo">
cosa: Una `section` con un nome accessibile diventa il landmark «region» e si raggiunge dall’elenco delle regioni; senza nome è un contenitore qualunque.
cerca: region landmark aria-labelledby sezione nome accessibile titolo collegato
livello: medio
vedi: html.section, html.aria-labelledby

Il nome è di solito il titolo stesso della sezione, collegato con il suo `id`.

```html
<section aria-labelledby="t-recenti">
  <h2 id="t-recenti">Contatti recenti</h2>
  <p>Anna Bianchi, Marco Conti, Giulia Amato.</p>
</section>
```

## Aggiungere autore e data a un articolo {#autore-articolo}
sintassi: <article><header>…</header> … <footer>…</footer></article>
cosa: Dentro un `article`, `header` e `footer` raccolgono titolo, autore e data in testa e le note di chiusura in fondo, senza diventare landmark.
cerca: header footer dentro article autore data pubblicazione byline metadati articolo
livello: medio
vedi: html.header, html.data-leggibile

```html
<article>
  <header>
    <h2>Importare i contatti</h2>
    <p>di Anna Bianchi, <time datetime="2026-03-14">14 marzo 2026</time></p>
  </header>
  <p>Apri la rubrica e scegli Importa.</p>
  <footer><p>Categoria: guide</p></footer>
</article>
```

## Unire titolo e sottotitolo {#hgroup}
sintassi: <hgroup><h1>titolo</h1><p>sottotitolo</p></hgroup>
cosa: `hgroup` tiene insieme un titolo e il suo sottotitolo o slogan, scritto come `p`, così nell’indice del documento conta un solo titolo.
cerca: sottotitolo slogan tagline titolo doppio heading gruppo sottotitoli
livello: avanzato
vedi: html.titoli-ordine

Dentro `hgroup` va un solo titolo `h1`–`h6`, più eventuali paragrafi.

```html
<hgroup>
  <h1>Rubrica</h1>
  <p>Tutti i tuoi contatti in un posto solo</p>
</hgroup>
```

## Marcare un’area di ricerca {#search}
sintassi: <search> … </search>
cosa: `search` racchiude i controlli di ricerca ed è il landmark «search»: sostituisce `role="search"` su un `form` o un `div`.
cerca: ricerca landmark search form cerca campo ricerca area filtri role
livello: avanzato
vedi: html.input-ricerca, html.ricetta-form-ricerca

Serve per ricerche di sito o di pagina; non per il modulo di un login o di un contatto.

```html
<search>
  <form action="cerca.html">
    <label for="q">Cerca un contatto</label>
    <input id="q" name="q" type="search">
    <button>Cerca</button>
  </form>
</search>
```

## Associare un valore a un testo {#data-valore}
sintassi: <data value="valore">testo</data>
cosa: `data` lega un testo leggibile a un valore adatto ai programmi, come un codice o un numero; per date e orari c’è `time`.
cerca: data value valore macchina codice identificatore leggibile programmi microdati
livello: avanzato
vedi: html.data-leggibile

Il testo è per chi legge, `value` per gli script e i motori che interpretano la pagina.

```html
<ul>
  <li><data value="101">Anna Bianchi</data></li>
  <li><data value="102">Marco Conti</data></li>
</ul>
```

## Usare div solo per raggruppare {#div}
ex: pl:html/html-rif-struttura-semantica#8
sintassi: <div class="nome"> … </div>
cosa: `div` è un blocco senza significato: serve a raggruppare elementi per lo stile o lo script quando nessun altro elemento è adatto.
cerca: div contenitore generico blocco layout raggruppare wrapper senza significato
livello: base
vedi: html.span, html.div-o-semantico

Prima di scrivere un `div`, chiediti se esiste un elemento che dice che cos’è: `nav`, `section`, `ul`, `button`.

```html
<div class="scheda">
  <h2>Elena Costa</h2>
  <p>elena@example.com</p>
</div>
```

## Usare span per un pezzo di testo {#span}
sintassi: <span class="nome">testo</span>
cosa: `span` è un contenitore in linea senza significato: serve per dare uno stile a una parola o per agganciarci uno script.
cerca: span in linea inline contenitore parola stile classe senza significato
livello: base
vedi: html.div, html.evidenziare

Se il testo ha un significato (enfasi, codice, data) usa l’elemento giusto, non `span`.

```html
<p>Il contatto <span class="evidenza">Sara Bruni</span> è nel gruppo Amici.</p>
```

## Sostituire i div con elementi semantici {#div-o-semantico}
sintassi: <div class="menu"> → <nav>
cosa: Un elemento che dice il suo ruolo rende la pagina comprensibile a screen reader e motori di ricerca, senza classi o attributi in più.
cerca: semantica div soup sostituire elementi nativi button nav heading refactoring
livello: medio
vedi: html.div, html.aria-prima-regola

```html
<!-- Prima: tre div con classe «menu», «titolo» e «bottone». -->
<nav aria-label="Principale">
  <a href="index.html">Home</a>
</nav>
<h2>Contatti</h2>
<button type="button">Salva</button>
```

## Elencare più articoli {#elenco-articoli}
sintassi: <section><h2>…</h2><article>…</article><article>…</article></section>
cosa: Una raccolta di notizie o schede è una `section` con un titolo; ogni elemento della raccolta è un `article` con il suo titolo.
cerca: elenco notizie blog archivio schede lista articoli raccolta card
livello: medio
vedi: html.article, html.ricetta-card

```html
<section aria-labelledby="t-novita">
  <h2 id="t-novita">Novità</h2>
  <article><h3>Nuova rubrica</h3><p>Più veloce.</p></article>
  <article><h3>Esporta in CSV</h3><p>Ora disponibile.</p></article>
</section>
```

## Elencare i comandi di una barra degli strumenti {#menu-comandi}
sintassi: <menu><li><button>comando</button></li></menu>
cosa: `menu` è una lista come `ul`, pensata per comandi di una barra degli strumenti; per i link di navigazione si usano `nav` e `ul`.
cerca: menu toolbar barra strumenti comandi lista pulsanti azioni
livello: avanzato
vedi: html.nav

Per gli screen reader `menu` è una lista normale, uguale a `ul`.

```html
<menu>
  <li><button type="button">Modifica</button></li>
  <li><button type="button">Duplica</button></li>
  <li><button type="button">Elimina</button></li>
</menu>
```
