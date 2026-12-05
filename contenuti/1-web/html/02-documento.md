---
argomento: documento
titolo: Struttura del documento
intro: Doctype, html, head, body, meta, title, link, script, lingua e codifica: tutto ciò che sta intorno al contenuto.
---

## Dichiarare il tipo di documento {#doctype}
ex: rp:html/1#1
sintassi: <!doctype html>
cosa: Va alla prima riga e dice al browser di usare la modalità standard; senza, il browser passa alla «quirks mode», pensata per le pagine molto vecchie.
cerca: doctype html5 quirks mode standard prima riga dichiarazione tipo documento
livello: base
vedi: html.elemento-html, html.pagina-minima

Maiuscole e minuscole non contano: `<!DOCTYPE html>` e `<!doctype html>` sono equivalenti.

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <title>Con doctype</title>
  </head>
  <body>
    <p>Pagina in modalità standard.</p>
  </body>
</html>
```

## Elemento radice e lingua della pagina {#elemento-html}
sintassi: <html lang="codice-lingua">
cosa: `html` contiene tutta la pagina; `lang` dice la lingua principale, usata da screen reader, traduttori e correttori.
cerca: lang attributo lingua radice root it en accessibilità traduzione sillabazione
livello: base
vedi: html.lingua-parte, html.direzione-testo

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <title>Lingua italiana</title>
  </head>
  <body>
    <p>Ciao a tutti.</p>
  </body>
</html>
```

## Indicare la lingua di una parte del testo {#lingua-parte}
sintassi: <span lang="codice-lingua">testo</span>
cosa: `lang` su un elemento cambia la lingua solo per quel pezzo, così la sintesi vocale pronuncia bene le parole straniere.
cerca: lang inline parola straniera inglese pronuncia screen reader citazione lingua diversa
livello: medio

```html
<p>Il nostro motto è <span lang="en">keep it simple</span>.</p>
```

## Impostare la direzione del testo {#direzione-testo}
sintassi: <html dir="ltr|rtl|auto">
cosa: `dir="rtl"` scrive da destra a sinistra, come per arabo ed ebraico; `auto` lo decide dal contenuto.
cerca: dir rtl ltr bidi right to left arabo ebraico direzione scrittura bdi
livello: avanzato
vedi: html.direzione-bdo

```html
<p dir="rtl" lang="ar">مرحبا بالعالم</p>
<p dir="ltr" lang="it">Ciao mondo</p>
```

## Pagina valida più corta possibile {#pagina-minima}
sintassi: <!doctype html><title>…</title><p>…
cosa: Un documento valido richiede solo doctype, un `title` e un po’ di contenuto: `html`, `head` e `body` si possono omettere.
cerca: minimal pagina minima tag facoltativi omessi implicit head body scheletro più corta
livello: medio
vedi: html.ricetta-pagina-base

Il browser costruisce comunque `html`, `head` e `body`; scriverli resta la scelta più leggibile.

```html
<!doctype html>
<title>Pagina minima</title>
<p>Ciao.</p>
```

## Contenuto della head {#head}
sintassi: <head> … </head>
cosa: La testa raccoglie ciò che non si vede nella pagina: codifica, titolo, viewport, stili e script.
cerca: head testa metadati metadata ordine meta title link style script base
livello: base
vedi: html.meta-charset, html.titolo-pagina, html.viewport, html.ordine-head

Metti `meta charset` per primo, entro i primi 1024 byte del file.

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Rubrica</title>
  <style>
    body { font-family: sans-serif; }
  </style>
</head>
```

## Contenuto visibile nel body {#body}
sintassi: <body> … </body>
cosa: Il `body` contiene tutto ciò che compare nella finestra: testo, immagini, moduli, tabelle.
cerca: body corpo pagina contenuto visibile sfondo margine
livello: base

Un documento ha un solo `body`.

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <title>Corpo</title>
  </head>
  <body>
    <h1>Titolo</h1>
    <p>Testo della pagina.</p>
  </body>
</html>
```

## Dichiarare la codifica dei caratteri {#meta-charset}
sintassi: <meta charset="utf-8">
cosa: Dice al browser come leggere i byte del file, così accenti, euro ed emoji non diventano caratteri strani.
cerca: charset utf-8 codifica encoding accenti caratteri strani mojibake
livello: base

Salva il file anche in UTF-8 dal tuo editor: la dichiarazione deve corrispondere al file.

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <title>Caffè e perché</title>
  </head>
  <body>
    <p>Prezzo: 3,50 € per caffè.</p>
  </body>
</html>
```

## Rendere la pagina adatta al telefono {#viewport}
sintassi: <meta name="viewport" content="width=device-width, initial-scale=1">
cosa: Fa usare al telefono la larghezza reale dello schermo; senza, mostra una pagina «da desktop» rimpicciolita.
cerca: viewport mobile responsive meta device-width initial-scale zoom telefono
livello: base

Non aggiungere `user-scalable=no`: impedisce lo zoom a chi ne ha bisogno.

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

## Dare un titolo alla scheda {#titolo-pagina}
sintassi: <title>testo</title>
cosa: Il titolo compare nella scheda del browser, nei preferiti e nei risultati di ricerca; deve descrivere la pagina.
cerca: title titolo scheda tab nome pagina preferiti bookmark
concetto: web.metadati
livello: base

Ogni pagina deve avere un `title` diverso e specifico.

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <title>Contatti – Studio Bianchi</title>
  </head>
  <body>
    <h1>Contatti</h1>
  </body>
</html>
```

## Collegare un foglio di stile esterno {#link-stylesheet}
sintassi: <link rel="stylesheet" href="percorso.css">
cosa: Carica un file CSS e lo applica alla pagina; va nella `head`.
cerca: css link rel stylesheet foglio di stile esterno file css collegare
livello: base
prova: doc

Più elementi `link` si applicano nell’ordine in cui li scrivi.

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <title>Con stile</title>
    <link rel="stylesheet" href="stile.css">
  </head>
  <body>
    <h1>Pagina con stile</h1>
  </body>
</html>
```

## Scrivere CSS dentro la pagina {#style-interno}
sintassi: <style> regole CSS </style>
cosa: L’elemento `style` contiene regole CSS valide solo per quel documento; comodo per prove e per pagine singole.
cerca: style css interno inline foglio di stile incorporato regole stile pagina
livello: base

```html
<style>
  p { color: teal; }
</style>
<p>Testo colorato.</p>
```

## Foglio di stile solo per la stampa {#stile-stampa}
sintassi: <link rel="stylesheet" href="stampa.css" media="print">
cosa: L’attributo `media` applica il CSS solo in certe condizioni, per esempio quando si stampa la pagina.
cerca: print stampa media query stampare pdf link media screen css condizionale
livello: medio
prova: doc

```html
<link rel="stylesheet" href="stile.css">
<link rel="stylesheet" href="stampa.css" media="print">
```

## Eseguire uno script scritto nella pagina {#script-interno}
sintassi: <script> codice </script>
cosa: Esegue JavaScript scritto direttamente nel file; il browser lo esegue appena lo incontra.
cerca: script javascript inline interno codice eseguire console js
livello: base
vedi: html.script-defer

Metti lo script dopo il markup che usa, oppure usa `defer` con un file esterno.

```html
<p id="saluto"></p>
<script>
  document.getElementById('saluto').textContent = 'Ciao dal JavaScript'
</script>
```

## Caricare uno script esterno con defer {#script-defer}
sintassi: <script src="percorso.js" defer></script>
cosa: `defer` scarica lo script in parallelo ma lo esegue solo a pagina letta, nell’ordine in cui compare.
cerca: defer script src file js esterno caricamento blocco rendering
livello: base
prova: doc

```html
<head>
  <meta charset="utf-8">
  <title>App</title>
  <script src="app.js" defer></script>
</head>
```

## Caricare uno script senza attendere con async {#script-async}
sintassi: <script src="percorso.js" async></script>
cosa: `async` esegue lo script appena scaricato, senza ordine garantito: va bene per script indipendenti, come le statistiche.
cerca: async script asincrono caricamento analytics non bloccante ordine esecuzione
livello: medio
vedi: html.script-defer
prova: doc

```html
<script src="statistiche.js" async></script>
```

## Usare i moduli JavaScript {#script-modulo}
sintassi: <script type="module"> … </script>
cosa: Uno script `type="module"` può usare `import`, è sempre in modalità rigorosa ed è differito come con `defer`.
cerca: module esm import export type module javascript modulo script
livello: medio

Da `file://` i moduli esterni sono bloccati dal browser: servi la cartella con un server locale.

```html
<p id="risultato"></p>
<script type="module">
  const somma = (a, b) => a + b
  document.getElementById('risultato').textContent = somma(2, 3)
</script>
```

## Mostrare un messaggio senza JavaScript {#noscript}
sintassi: <noscript> contenuto alternativo </noscript>
cosa: Il contenuto di `noscript` compare solo se JavaScript è disattivato o non disponibile.
cerca: noscript javascript disabilitato alternativa fallback senza script avviso
livello: medio

```html
<noscript>
  <p>Per usare questa pagina serve JavaScript.</p>
</noscript>
```

## Fissare l’indirizzo base dei collegamenti {#base-url}
sintassi: <base href="indirizzo">
cosa: Tutti i percorsi relativi della pagina partono dall’indirizzo di `base`; ne è ammesso uno solo, nella `head`.
cerca: base href url relativi percorso radice target collegamenti di partenza
livello: avanzato

Può cambiare in silenzio anche gli ancoraggi come `#sezione`: usalo con cautela.

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <base href="https://www.example.com/guida/">
    <title>Con base</title>
  </head>
  <body>
    <p><a href="introduzione.html">Introduzione</a></p>
  </body>
</html>
```

## Scrivere un commento {#commento-html}
sintassi: <!-- commento -->
cosa: Il testo tra `<!--` e `-->` non viene mostrato; serve per note e per disattivare un pezzo di markup.
cerca: commento comment nota disattivare codice nascosto trattini
livello: base

I commenti restano visibili a chi guarda il sorgente: niente password o segreti.

```html
<!-- Menu principale -->
<p>Visibile.</p>
<!-- <p>Questo paragrafo non compare.</p> -->
```

## Colorare la barra del browser {#meta-theme-color}
sintassi: <meta name="theme-color" content="#colore">
cosa: Suggerisce al browser mobile il colore della barra superiore, per accordarla al tema del sito.
cerca: theme-color colore barra browser mobile android chrome tema meta
livello: medio

```html
<meta name="theme-color" content="#2c6285">
```

## Dichiarare i temi chiaro e scuro {#meta-color-scheme}
sintassi: <meta name="color-scheme" content="light dark">
cosa: Dice al browser che la pagina gestisce entrambi i temi: sfondo, campi e barre di scorrimento seguono quello del sistema.
cerca: color-scheme dark mode modalità scura tema chiaro light prefers-color-scheme meta
livello: medio

```html
<meta name="color-scheme" content="light dark">
<p>Il fondo segue il tema del sistema.</p>
```

## Limitare le risorse con una policy di sicurezza {#meta-csp}
sintassi: <meta http-equiv="content-security-policy" content="direttive">
cosa: Una Content Security Policy in `meta` vieta di caricare risorse da origini non elencate; è meglio inviarla come intestazione HTTP.
cerca: csp content security policy http-equiv sicurezza xss script-src default-src
livello: avanzato

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="content-security-policy" content="default-src 'self'">
    <title>Con CSP</title>
  </head>
  <body>
    <p>Solo risorse dello stesso sito.</p>
  </body>
</html>
```

## Scrivere gli elementi senza tag di chiusura {#elementi-void}
sintassi: <br> <hr> <img> <input> <meta> <link>
cosa: Gli elementi «void» non hanno contenuto né tag di chiusura: `<br>` va bene, `<br></br>` no. Lo slash finale `<br />` è tollerato.
cerca: void elementi vuoti self-closing chiusura br hr img input meta link
livello: base

```html
<p>Prima riga<br>seconda riga</p>
<hr>
<p><input name="nome" aria-label="Nome"></p>
```

## Accendere o spegnere un attributo booleano {#attributi-booleani}
sintassi: <input required> oppure <input required="">
cosa: Un attributo booleano è acceso se compare e spento se manca: il suo valore non conta, quindi `disabled="false"` lascia il campo disattivato.
cerca: boolean attributo disabled checked required hidden presenza assenza true false
livello: base

Per spegnerlo, togli l’attributo.

```html
<input name="a" aria-label="Acceso" required>
<input name="b" aria-label="Acceso uguale" required="required">
<input name="c" aria-label="Spento">
```

## Scrivere gli attributi nel modo giusto {#sintassi-attributi}
sintassi: nome="valore"
cosa: Le virgolette sono facoltative solo per valori semplici; usale sempre, perché senza di esse uno spazio spezza il valore.
cerca: attributi virgolette apici maiuscole nome valore sintassi quote spazi
livello: base

Nomi di elementi e attributi non distinguono maiuscole e minuscole, ma si scrivono in minuscolo.

```html
<p class="nota urgente" title="Un valore con spazi">Con virgolette: corretto.</p>
<p class=nota title=semplice>Senza virgolette: funziona, ma è fragile.</p>
```

## Annidare gli elementi correttamente {#annidamento}
sintassi: <a><b>testo</b></a>
cosa: Gli elementi si chiudono nell’ordine inverso a quello di apertura; un `p` non può contenere un altro `p` né un `div`.
cerca: annidamento nesting chiusura ordine tag errore p dentro p div validazione
livello: base

Il browser «aggiusta» gli errori in modo diverso dal previsto: controlla con il validatore Nu.

```html
<p>Testo con <strong>grassetto e <em>corsivo</em></strong>.</p>
<div>
  <p>Un paragrafo dentro un div.</p>
</div>
```

## Ordinare gli elementi della head {#ordine-head}
sintassi: charset, viewport, title, link, style, script
cosa: Prima la codifica, poi viewport e titolo, poi gli stili e infine gli script: il browser legge in questo ordine.
cerca: head ordine ordinamento performance boilerplate meta link script sequenza consigliata
livello: medio
vedi: html.head

```html
<!doctype html>
<html lang="it">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Ordine della head</title>
    <style>
      body { margin: 2rem; }
    </style>
  </head>
  <body>
    <p>Pagina ordinata.</p>
  </body>
</html>
```
