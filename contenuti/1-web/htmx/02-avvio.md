---
argomento: avvio
titolo: Includere htmx e l’idea di base
intro: Come caricare htmx 2 in una pagina e che cosa deve rispondere il server: HTML già pronto, non JSON.
---

## Includere htmx da un file {#includi-file}
sintassi: <script src="htmx.min.js"></script>
cosa: Scarica `htmx.min.js` (dal sito o con `npm install htmx.org`), mettilo accanto alla pagina e includilo con un tag `script`: gli attributi `hx-*` funzionano subito.
cerca: script includere installare file locale min.js scaricare offline npm htmx.org
livello: base
vedi: htmx.includi-cdn, htmx.verifica-versione

Un file locale funziona anche senza rete e non cambia versione da solo. Nella cartella del pacchetto npm lo trovi in `node_modules/htmx.org/dist/htmx.min.js`.

```html
<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <title>Rubrica</title>
  <script src="htmx.min.js"></script>
</head>
<body>
  <h1>Rubrica</h1>
</body>
</html>
```

## Includere htmx da un CDN {#includi-cdn}
sintassi: <script src="https://unpkg.com/htmx.org@2.0.11"></script>
cosa: Carica htmx da una rete di distribuzione: una riga nel `head`, senza scaricare niente. Fissa sempre il numero di versione.
cerca: cdn unpkg jsdelivr script versione fissa integrity crossorigin rete online
livello: base
prova: fermo
vedi: htmx.includi-file

Senza `@2.0.11` il CDN serve l’ultima versione e la pagina può cambiare comportamento da sola. Per i siti veri aggiungi anche `integrity` e `crossorigin="anonymous"`.

```html
<head>
  <meta charset="utf-8">
  <title>Rubrica</title>
  <script src="https://unpkg.com/htmx.org@2.0.11"></script>
</head>
```

## Controllare che htmx sia caricato {#verifica-versione}
sintassi: htmx.version
cosa: Se la libreria è stata caricata, esiste l’oggetto globale `htmx` e `htmx.version` contiene il numero di versione.
cerca: versione console typeof undefined non funziona hx non parte errore caricamento
livello: base
vedi: htmx.includi-file

Se la console dice «htmx is not defined», il tag `script` non ha trovato il file: controlla il percorso nella scheda Rete degli strumenti sviluppatore.

```html
<script>
  console.log(typeof htmx)
  console.log(htmx.version.split('.')[0])
</script>
```

```uscita
object
2
```

## Rispondere con HTML, non con JSON {#ipermedia}
sintassi: hx-get="/contatti" hx-target="#elenco"
cosa: Con htmx il server manda il pezzo di HTML già scritto e la libreria lo inserisce nella pagina: niente `fetch`, niente `JSON.parse`, niente codice per disegnare le righe.
cerca: ipermedia hypermedia ajax spa json html frammento server rendering idea
concetto: web.richiesta-dati
livello: base
vedi: htmx.risposta-parziale, dom.fetch-get-json

Qui la logica di «come si presenta un contatto» resta sul server, in un solo posto. Il confronto in JavaScript è `dom.fetch-get-json`: lì devi anche costruire gli elementi.

```html prepara
file: /contatti
<li>Anna Bianchi</li>
<li>Marco Conti</li>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#elenco').children.length))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti" hx-target="#elenco">Mostra i contatti</button>
<ul id="elenco"></ul>
```

```uscita
2
```

## Una risposta HTML parziale {#risposta-parziale}
sintassi: risposta = frammento HTML (senza <html> e <body>)
cosa: Il server risponde solo con il frammento che cambia, per esempio un `<li>` o una riga di tabella: htmx lo inserisce dove dici tu, il resto della pagina non si muove.
cerca: frammento partial risposta html parziale template fragment senza html head body
livello: base
vedi: htmx.ipermedia, htmx.hx-target

Se il server risponde con una pagina intera, nel bersaglio finiscono anche `head` e `body` annidati. Prevedi sul server una rotta che dà la pagina e una che dà il frammento.

```html prepara
file: /contatti/1
<li><strong>Anna Bianchi</strong> · 333 000 0101</li>
```

```js prepara
document.body.addEventListener('htmx:afterSettle', () => console.log(document.querySelector('#scheda').innerHTML))
document.querySelector('button').click()
```

```html
<button hx-get="/contatti/1" hx-target="#scheda">Apri la scheda</button>
<ul id="scheda"></ul>
```

```uscita
<li><strong>Anna Bianchi</strong> · 333 000 0101</li>
```
