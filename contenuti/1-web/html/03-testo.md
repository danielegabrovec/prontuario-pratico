---
argomento: testo
titolo: Testo, elenchi e caratteri speciali
intro: Titoli, paragrafi, enfasi, citazioni, codice, elenchi, a capo ed entità.
---

## Scrivere titoli {#titoli}
ex: rp:html/2#1
sintassi: <h1> … <h6>
cosa: Sei livelli di titolo, da `h1` (il più importante) a `h6`; descrivono la struttura, non la grandezza del carattere.
cerca: heading h1 h2 h3 h4 h5 h6 titolo intestazione sottotitolo livelli
livello: base
vedi: html.titoli-ordine

```html
<h1>Guida alla rubrica</h1>
<h2>Aggiungere un contatto</h2>
<h3>I campi obbligatori</h3>
```

## Ordinare correttamente i livelli dei titoli {#titoli-ordine}
sintassi: h1 → h2 → h3, senza salti
cosa: Usa un solo `h1` per pagina e scendi un livello per volta: gli screen reader costruiscono l’indice dai titoli.
cerca: gerarchia titoli outline accessibilità seo un solo h1 salti livello struttura
livello: base

Scegli il livello per il significato; la dimensione si cambia con il CSS.

```html
<h1>Rubrica</h1>
<h2>Famiglia</h2>
<h3>Anna Bianchi</h3>
<h2>Amici</h2>
<h3>Giulia Amato</h3>
```

## Scrivere un paragrafo {#paragrafo}
ex: rp:html/2#2
sintassi: <p>testo</p>
cosa: Racchiude un blocco di testo; il browser lascia uno spazio sopra e sotto ogni paragrafo.
cerca: p paragraph paragrafo testo blocco capoverso
livello: base

Per separare due paragrafi usa due `p`, non due `br`.

```html
<p>Il primo paragrafo parla di contatti.</p>
<p>Il secondo parla di gruppi.</p>
```

## Andare a capo dentro un paragrafo {#a-capo}
sintassi: <br>
cosa: `br` spezza la riga senza chiudere il paragrafo; va bene per indirizzi e versi, non per distanziare i blocchi.
cerca: br line break newline a capo riga nuova interruzione
livello: base

```html
<p>Studio Bianchi<br>
Via Roma 1<br>
10100 Torino</p>
```

## Separare due temi con una linea {#linea-tematica}
sintassi: <hr>
cosa: Segna uno stacco tra argomenti diversi; il browser la disegna come linea orizzontale.
cerca: hr linea orizzontale separatore divisore thematic break riga
livello: base

```html
<p>Fine del capitolo uno.</p>
<hr>
<p>Inizio del capitolo due.</p>
```

## Spazi e a capo nel sorgente {#spazi-sorgente}
sintassi: spazi e righe multipli → uno spazio
cosa: Il browser riduce a un solo spazio ogni serie di spazi e di a capo: per spaziare davvero servono altri elementi o il CSS.
cerca: whitespace spazi multipli collassano a capo ignorati indentazione spazio bianco
livello: base
vedi: html.testo-preformattato, html.spazio-non-separabile

```html
<p>Tre     spazi
e un a capo
diventano spazi singoli.</p>
```

## Mostrare testo preformattato {#testo-preformattato}
sintassi: <pre>testo</pre>
cosa: `pre` conserva spazi e a capo e usa un carattere a larghezza fissa; adatto ad allineamenti e blocchi di codice.
cerca: pre preformattato monospace whitespace blocco codice ascii art spazi conservati
livello: base

Per un blocco di codice annida `code` dentro `pre`.

```html
<pre>
Nome      Città
Anna      Roma
Marco     Milano
</pre>
```

## Dare importanza o grassetto {#importanza}
ex: rp:html/2#3
sintassi: <strong>testo</strong> · <b>testo</b>
cosa: `strong` segna un testo importante o urgente; `b` mette in risalto senza dare importanza, per esempio le parole chiave.
cerca: strong b grassetto bold importante neretto risalto enfasi forte
livello: base

Entrambi sono in grassetto di default; scegli in base al significato.

```html
<p><strong>Attenzione:</strong> salva prima di uscire.</p>
<p>Il campo <b>email</b> è obbligatorio.</p>
```

## Dare enfasi o corsivo {#enfasi}
sintassi: <em>testo</em> · <i>testo</i>
cosa: `em` cambia il senso della frase con un’enfasi di voce; `i` serve per termini stranieri, nomi di navi o pensieri.
cerca: em i corsivo italic enfasi emphasis termine straniero sottolineare voce
livello: base

```html
<p>Non ho detto <em>domani</em>, ho detto <em>oggi</em>.</p>
<p>Il termine inglese <i lang="en">cookie</i> indica un file di testo.</p>
```

## Evidenziare una parola {#evidenziare}
ex: rp:html/2#4
sintassi: <mark>testo</mark>
cosa: Evidenzia un passaggio rilevante per chi legge, come l’occorrenza trovata da una ricerca; di default ha lo sfondo giallo.
cerca: mark evidenziatore highlight giallo ricerca risultato trovato pennarello
livello: base
vedi: html.search

`mark` segna ciò che è rilevante in quel momento per chi legge; non è per il grassetto decorativo.

```html
<p>Risultati per «Bianchi»:</p>
<ul>
  <li>Anna <mark>Bianchi</mark> – 333 000 0101</li>
  <li>Studio <mark>Bianchi</mark> e soci</li>
</ul>
```

## Scrivere note in piccolo {#testo-piccolo}
sintassi: <small>testo</small>
cosa: Per note a margine, avvertenze e diritti: testo di contorno, non per rimpicciolire a caso il carattere.
cerca: small piccolo note legali copyright disclaimer carattere ridotto
livello: base

```html
<p>Prezzo 20 euro.</p>
<p><small>IVA inclusa. Offerta fino al 31 dicembre.</small></p>
```

## Mostrare testo cancellato o inserito {#cancellato-inserito}
sintassi: <del>vecchio</del> <ins>nuovo</ins>
cosa: `del` segna ciò che è stato rimosso e `ins` ciò che è stato aggiunto: utile per correzioni e storici delle modifiche.
cerca: del ins barrato cancellato inserito revisione diff modifica sottolineato
livello: medio

Con `datetime` e `cite` puoi indicare quando e perché è stato modificato.

```html
<p>Il corso costa <del>90 euro</del> <ins>70 euro</ins>.</p>
```

## Barrare un’informazione superata {#testo-barrato}
sintassi: <s>testo</s>
cosa: `s` barra qualcosa che non è più corretto o rilevante, come un prezzo vecchio, senza dire che è una modifica.
cerca: s strike strikethrough barrato prezzo scontato non più valido
livello: base
vedi: html.cancellato-inserito

```html
<p><s>Spedizione 5 euro</s> Spedizione gratuita</p>
```

## Scrivere pedici e apici {#pedice-apice}
sintassi: <sub>testo</sub> · <sup>testo</sup>
cosa: `sub` abbassa il testo (formule chimiche), `sup` lo alza (potenze, note, ordinali).
cerca: sub sup pedice apice esponente potenza formula chimica H2O nota
livello: base

```html
<p>Acqua: H<sub>2</sub>O</p>
<p>Area: 25 m<sup>2</sup></p>
```

## Spiegare una sigla {#abbreviazione}
ex: rp:html/2#8
sintassi: <abbr title="spiegazione">sigla</abbr>
cosa: Segna un’abbreviazione; `title` ne mostra il significato al passaggio del mouse.
cerca: abbr abbreviazione sigla acronimo title tooltip spiegazione
livello: base

Su schermo tattile il tooltip non compare: spiega la sigla anche nel testo, almeno alla prima occorrenza.

```html
<p>Il formato <abbr title="HyperText Markup Language">HTML</abbr> descrive le pagine.</p>
```

## Definire un termine {#definizione}
sintassi: <dfn>termine</dfn>
cosa: Segna il punto in cui un termine viene definito; il testo che lo spiega sta nello stesso paragrafo.
cerca: dfn definizione termine glossario spiegare parola definire
livello: medio

```html
<p>Una <dfn>rubrica</dfn> è un elenco di persone con i loro recapiti.</p>
```

## Mostrare codice nel testo {#codice}
ex: rp:html/2#5
sintassi: <code>codice</code>
cosa: Scrive un frammento di codice in carattere a larghezza fissa; per più righe mettilo dentro `pre`.
cerca: code codice monospace frammento sorgente inline comando nome funzione
livello: base
vedi: html.testo-preformattato

```html
<p>Usa l’elemento <code>&lt;label&gt;</code> per ogni campo.</p>
<pre><code>const nome = 'Anna'
console.log(nome)</code></pre>
```

## Indicare i tasti da premere {#tasti}
sintassi: <kbd>tasto</kbd>
cosa: Segna l’input da tastiera dell’utente, per esempio una scorciatoia; annidando `kbd` si scrivono le combinazioni.
cerca: kbd tastiera tasto scorciatoia shortcut ctrl invio combinazione
livello: base

```html
<p>Per salvare premi <kbd><kbd>Ctrl</kbd> + <kbd>S</kbd></kbd>.</p>
```

## Mostrare l’output di un programma e le variabili {#output-variabili}
sintassi: <samp>output</samp> · <var>nome</var>
cosa: `samp` segna il testo restituito da un programma; `var` un nome di variabile in una formula o in una spiegazione.
cerca: samp var output programma risultato console variabile matematica
livello: medio

```html
<p>Il programma ha risposto: <samp>File salvato.</samp></p>
<p>L’area vale <var>b</var> × <var>h</var> / 2.</p>
```

## Scrivere una citazione lunga {#citazione-lunga}
ex: rp:html/2#6
sintassi: <blockquote cite="indirizzo">…</blockquote>
cosa: Racchiude un passo preso da un’altra fonte, in un blocco rientrato; `cite` indica l’indirizzo della fonte.
cerca: blockquote citazione quote blocco fonte rientro estratto
livello: base
vedi: html.titolo-opera

L’attributo `cite` non si vede: indica la fonte anche nel testo.

```html
<blockquote cite="https://example.com/rubrica">
  <p>Una buona rubrica si cura un contatto alla volta.</p>
</blockquote>
```

## Scrivere una citazione breve {#citazione-breve}
sintassi: <q>testo</q>
cosa: `q` mette una citazione dentro la frase; il browser aggiunge le virgolette giuste per la lingua.
cerca: q quote citazione inline virgolette breve frase
livello: base

Non scrivere tu le virgolette: le aggiunge il browser.

```html
<p>Come dice Marco: <q>la rubrica è pronta</q>.</p>
```

## Indicare il titolo di un’opera {#titolo-opera}
sintassi: <cite>titolo</cite>
cosa: Segna il titolo di un libro, di un film o di un articolo citato, non il nome della persona.
cerca: cite titolo opera libro film fonte riferimento bibliografico citazione autore
livello: medio

```html
<p>Ho riletto <cite>I promessi sposi</cite> in vacanza.</p>
```

## Scrivere una data leggibile dalle macchine {#data-leggibile}
ex: rp:html/2#7
sintassi: <time datetime="AAAA-MM-GG">testo</time>
cosa: Mostra la data come vuoi tu e la dà in formato standard ai programmi, ai motori di ricerca e agli assistenti.
cerca: time datetime data ora scadenza evento iso 8601 pubblicazione
livello: base

`datetime` accetta anche ore, durate e date complete: `2027-05-03T10:30`.

```html
<p>Evento il <time datetime="2027-05-03">3 maggio 2027</time> alle <time datetime="10:30">10:30</time>.</p>
```

## Creare un elenco puntato {#elenco-puntato}
ex: rp:html/3#1
sintassi: <ul><li>voce</li></ul>
cosa: Un elenco senza ordine: ogni `li` è una voce e il browser mette un punto davanti.
cerca: ul li lista puntata elenco bullet unordered punti
livello: base

Dentro `ul` ci sono solo elementi `li`.

```html
<ul>
  <li>Famiglia</li>
  <li>Amici</li>
  <li>Lavoro</li>
</ul>
```

## Creare un elenco numerato {#elenco-numerato}
ex: rp:html/3#2
sintassi: <ol start="n" reversed type="1|a|A|i|I">
cosa: Un elenco in cui l’ordine conta; `start` cambia il primo numero, `reversed` conta all’indietro, `type` cambia la numerazione.
cerca: ol numerato ordinato ordered list start reversed type classifica passi
livello: base
vedi: html.elenco-puntato, html.elenco-annidato

```html
<ol start="3">
  <li>Scegli un contatto.</li>
  <li>Premi Chiama.</li>
  <li>Parla con la persona.</li>
</ol>
```

## Annidare gli elenchi {#elenco-annidato}
sintassi: <li>voce <ul>…</ul></li>
cosa: Per una sottolista, metti il nuovo `ul` o `ol` dentro il `li` che lo introduce, non tra due `li`.
cerca: lista annidata sottolista nested elenco dentro elenco livelli indice
livello: medio

```html
<ul>
  <li>Famiglia
    <ul>
      <li>Anna Bianchi</li>
      <li>Paolo Galli</li>
    </ul>
  </li>
  <li>Lavoro</li>
</ul>
```

## Scrivere un elenco di termini e descrizioni {#elenco-descrizione}
ex: rp:html/3#3
sintassi: <dl><dt>termine</dt><dd>descrizione</dd></dl>
cosa: Coppie nome-valore, come un glossario o una scheda dati: `dt` è il termine, `dd` la sua descrizione.
cerca: dl dt dd glossario definition list coppie chiave valore scheda
livello: medio
vedi: html.ricetta-profilo

```html
<dl>
  <dt>Città</dt>
  <dd>Roma</dd>
  <dt>Gruppo</dt>
  <dd>Famiglia</dd>
</dl>
```

## Togliere i punti da un elenco {#elenco-senza-punti}
sintassi: ul { list-style: none; }
cosa: Un elenco resta un elenco anche senza punti: togli i simboli e il rientro con il CSS, non sostituendolo con `div`.
cerca: list-style none senza puntini rimuovere bullet menu elenco pulito padding
livello: base

```html
<style>
  ul { list-style: none; padding: 0; }
</style>
<ul>
  <li>Anna Bianchi</li>
  <li>Marco Conti</li>
</ul>
```

## Scrivere caratteri speciali con le entità {#entita-speciali}
ex: rp:html/2#9
sintassi: &nome; · &#numero;
cosa: Le entità scrivono i caratteri riservati (`&lt;` `&gt;` `&amp;`) e quelli difficili da digitare (`&copy;` `&euro;`).
cerca: entità entity ampersand lt gt amp copy euro simboli caratteri riservati escape
livello: base

In UTF-8 puoi scrivere direttamente `é` o `€`: le entità servono soprattutto per `<`, `>` e `&`.

```html
<p>Il tag &lt;p&gt; apre un paragrafo.</p>
<p>Tom &amp; Jerry &copy; 2027</p>
<p>Prezzo: 5 &euro; &#8212; spedizione inclusa</p>
```

## Impedire un a capo tra due parole {#spazio-non-separabile}
sintassi: &nbsp;
cosa: Lo spazio non separabile tiene unite due parole sulla stessa riga, per esempio numero e unità; non serve per spaziare.
cerca: nbsp spazio non separabile non breaking space unità misura numero a capo
livello: medio

Più `&nbsp;` di fila non creano una colonna: per distanziare usa il CSS.

```html
<p>Il file pesa 12&nbsp;MB e il tempo stimato è 3&nbsp;minuti.</p>
```

## Suggerire dove andare a capo in una parola lunga {#a-capo-suggerito}
sintassi: <wbr>
cosa: Indica al browser un punto in cui può spezzare una parola o un indirizzo molto lungo, se manca lo spazio.
cerca: wbr word break parola lunga url spezzare a capo overflow indirizzo
livello: avanzato

```html
<p>https://www.example.com/<wbr>rubrica/<wbr>contatti/<wbr>elenco-completo</p>
```

## Forzare la direzione di un pezzo di testo {#direzione-bdo}
sintassi: <bdo dir="rtl|ltr">testo</bdo>
cosa: `bdo` impone la direzione di scrittura a un frammento; `bdi` la fa decidere al browser per i testi di utenti.
cerca: bdo bdi bidirezionale direzione testo rtl ltr arabo ebraico nomi utente
livello: avanzato
vedi: html.direzione-testo

```html
<p>Ordine: <bdo dir="rtl">12345 ABC</bdo></p>
<p>Utente: <bdi>إيان</bdi> ha scritto 3 messaggi.</p>
```

## Aggiungere la pronuncia sopra un carattere {#ruby}
sintassi: <ruby>carattere<rt>lettura</rt></ruby>
cosa: `ruby` e `rt` mettono una lettura piccola sopra o accanto ai caratteri, tipica di giapponese e cinese.
cerca: ruby rt rp furigana pinyin pronuncia annotazione kanji giapponese
livello: avanzato

```html
<p><ruby>漢<rp>(</rp><rt>kan</rt><rp>)</rp>字<rp>(</rp><rt>ji</rt><rp>)</rp></ruby></p>
```

## Scrivere un indirizzo di contatto {#indirizzo}
sintassi: <address>contatti</address>
cosa: Contiene i recapiti della persona o dell’organizzazione responsabile della pagina o dell’articolo; non serve per indirizzi qualunque.
cerca: address indirizzo contatti autore recapiti piè pagina responsabile
livello: medio

```html
<address>
  Anna Bianchi<br>
  <a href="mailto:anna@example.com">anna@example.com</a>
</address>
```
