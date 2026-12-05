---
argomento: avvio
titolo: Avvio e console
intro: Eseguire il codice, stampare risultati, scrivere commenti e conoscere le regole di base del linguaggio.
---

## Stampare un messaggio {#console-log}
sintassi: console.log(valore, valore, …)
cosa: Scrive nella console uno o più valori separati da uno spazio. Funziona identico nel browser e in Node.
cerca: stampa output print console debug scrivere log
concetto: avvio.ciao-mondo
livello: base
vedi: js.console-formato, js.console-table
ex: pl:javascript/js-cap1-output#3

```js
const nome = 'Anna'
console.log('Ciao', nome, 42, true)
console.log({ nome, eta: 34 })
```

```uscita
Ciao Anna 42 true
{ nome: 'Anna', eta: 34 }
```

## Stampare con i segnaposto {#console-formato}
sintassi: console.log('%s ha %d anni', nome, eta)
cosa: Inserisce i valori al posto di `%s` (testo), `%d` (numero), `%i` (intero), `%f` (decimale), `%o` e `%j` (oggetto e JSON).
cerca: printf formato format segnaposto placeholder percento
livello: medio
vedi: js.console-log

Per un testo con valori dentro, di solito è più chiaro un template literal.

```js
console.log('%s ha %d anni', 'Marco', 41)
console.log('%i e %f', 3.9, '2.5')
console.log('Dati: %j', { citta: 'Roma' })
```

```uscita
Marco ha 41 anni
3 e 2.5
Dati: {"citta":"Roma"}
```

## Mostrare un elenco come tabella {#console-table}
sintassi: console.table(dati)
cosa: Disegna un array di oggetti, o un array di array, come una tabella con una riga per elemento.
cerca: tabella array oggetti colonne righe stampare elenco
livello: base
vedi: js.console-log
ex: pl:javascript/js-cap1-output#4

```js
const contatti = [
  { nome: 'Anna', citta: 'Roma' },
  { nome: 'Marco', citta: 'Milano' },
]
console.table(contatti)
```

```uscita
┌─────────┬─────────┬──────────┐
│ (index) │ nome    │ citta    │
├─────────┼─────────┼──────────┤
│ 0       │ 'Anna'  │ 'Roma'   │
│ 1       │ 'Marco' │ 'Milano' │
└─────────┴─────────┴──────────┘
```

## Stampare un errore o un avviso {#console-error}
sintassi: console.error(messaggio) · console.warn(messaggio)
cosa: Scrive sul canale degli errori, `stderr` in Node, evidenziato in rosso o giallo nel browser. Non finisce nell’output normale.
cerca: stderr errore avviso warning rosso giallo canale
concetto: avvio.stampa-errore
livello: base
ex: pl:javascript/js-cap1-output#5

Se redirigi l’output di un programma su file, i messaggi di `console.error` restano a schermo.

```js
console.error('Valore non valido')
console.warn('Attenzione')
console.log('fatto')
```

```uscita
fatto
```

## Misurare un tempo con la console {#console-time}
sintassi: console.time(etichetta) … console.timeEnd(etichetta)
cosa: Avvia un cronometro con un nome e lo ferma stampando i millisecondi trascorsi.
cerca: cronometro durata tempo misurare timeEnd benchmark
concetto: debug.misura-pezzo
livello: base
uscita: varia
vedi: js.misura-tempo
ex: pl:javascript/js-cap1-output#6

```js
console.time('somma')
let totale = 0
for (let i = 0; i < 1e6; i++) totale += i
console.timeEnd('somma')
console.log(totale)
```

## Raggruppare e contare i messaggi {#console-group}
sintassi: console.group(titolo) · console.count(etichetta)
cosa: `group` rientra i messaggi seguenti fino a `groupEnd`; `count` stampa quante volte è stato chiamato con quell’etichetta.
cerca: indentare gruppo contatore count groupEnd rientro
livello: medio

```js
console.group('Contatti')
console.log('Anna')
console.log('Marco')
console.groupEnd()
console.count('chiamate')
console.count('chiamate')
```

```uscita
Contatti
  Anna
  Marco
chiamate: 1
chiamate: 2
```

## Ispezionare un oggetto annidato {#console-dir}
sintassi: console.dir(oggetto, { depth: null })
cosa: Mostra un oggetto fino alla profondità indicata. `console.log` si ferma al terzo livello e scrive `[Object]`.
cerca: depth profondità annidato oggetto util inspect [Object] troncato
livello: medio
concetto: debug.ispeziona
vedi: js.util-inspect, node.console-dir

```js
const dati = { a: { b: { c: { d: 1 } } } }
console.log(dati)
console.dir(dati, { depth: null })
```

```uscita
{ a: { b: { c: [Object] } } }
{
  a: { b: { c: { d: 1 } } }
}
```

## Scrivere un commento {#commenti}
sintassi: // riga · /* blocco */
cosa: Il testo dopo `//` fino a fine riga, o tra `/*` e `*/` su più righe, viene ignorato dal programma.
cerca: commentare annotazione nota disattivare codice
concetto: avvio.commento
livello: base
ex: pl:javascript/js-cap1-output#10

I commenti a blocco non si annidano: un `*/` dentro il commento lo chiude.

```js
// questa riga non fa niente
const eta = 34 // commento a fine riga
/* un blocco
   su più righe */
console.log(eta)
```

```uscita
34
```

## Documentare una funzione con JSDoc {#jsdoc}
sintassi: /** @param {tipo} nome descrizione @returns {tipo} */
cosa: Un commento che comincia con `/**` descrive parametri e valore restituito. Gli editor lo mostrano al passaggio del mouse.
cerca: documentazione commento doc param returns tipi annotazione
concetto: avvio.doc-commento
livello: medio

```js
/**
 * Somma due numeri.
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function somma(a, b) {
  return a + b
}
console.log(somma(2, 3))
```

```uscita
5
```

## Eseguire un file con Node {#esegui-node}
sintassi: node file.js
cosa: Lancia il programma dal terminale. Con l’estensione `.mjs`, o `"type": "module"` in `package.json`, il file è un modulo ES.
cerca: terminale lanciare avviare run script node.js comando
concetto: avvio.eseguire
livello: base
prova: sintassi
vedi: js.repl-node, js.argomenti-script

Nel browser lo stesso codice si carica con `<script type="module" src="app.js">`.

```bash
node app.js
node --watch app.js
```

## Provare il codice al volo {#repl-node}
sintassi: node
cosa: Senza argomenti Node apre una console interattiva: scrivi un’espressione, premi Invio e vedi subito il risultato. Si esce con `.exit`.
cerca: repl interattivo console prova shell terminale prompt
concetto: avvio.interattivo
livello: base
prova: sintassi
vedi: js.esegui-node

Nel browser trovi la stessa cosa nella scheda Console degli strumenti per sviluppatori (tasto F12).

```bash
node
```

## Leggere gli argomenti con process.argv {#argomenti-script}
sintassi: process.argv.slice(2)
cosa: Restituisce l’elenco degli argomenti scritti dopo il nome del file. I primi due elementi di `process.argv` sono Node e il file.
cerca: argv parametri riga di comando command line process cli
concetto: avvio.argomenti
livello: medio
vedi: js.esegui-node

Lanciando `node app.js Anna 30` l’elenco sarebbe `['Anna', '30']`: sono sempre testi.

```js
const argomenti = process.argv.slice(2)
console.log(argomenti.length, argomenti)
```

```uscita
0 []
```

## Attivare la modalità rigorosa {#use-strict}
sintassi: 'use strict'
cosa: Trasforma errori silenziosi, come l’assegnazione a una variabile mai dichiarata, in eccezioni. I moduli ES e le classi sono già rigorosi.
cerca: strict mode modalità rigorosa errore variabile non dichiarata ReferenceError
livello: medio
ex: pl:javascript/js-cap12-intermedio#4

Metti `'use strict'` come prima istruzione di un file non modulo, o di una funzione. In un modulo non serve.

```js
'use strict'
try {
  prezzo = 10
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
ReferenceError
```

## Capire il punto e virgola automatico {#punto-virgola-auto}
sintassi: return⏎valore
cosa: JavaScript inserisce da solo il punto e virgola a fine riga in certi casi. Il più insidioso: un `return` seguito da un a capo restituisce `undefined`.
cerca: asi semicolon punto e virgola a capo return undefined trappola oggetto graffa
livello: medio

Per restituire un oggetto apri la graffa sulla stessa riga del `return`. Senza punto e virgola, una riga che comincia con `(` o `[` si unisce alla precedente: in quel caso anteponi `;`.

```js
function somma(a, b) {
  return
    a + b
}
console.log(somma(1, 2))
```

```uscita
undefined
```

## Aprire la console del browser {#avvio-console-browser}
sintassi: F12 · Ctrl+Maiusc+J · Cmd+Opt+J
cosa: Gli strumenti per sviluppatori mostrano nella scheda Console i messaggi di `console.log` e gli errori, e permettono di scrivere JavaScript da eseguire nella pagina.
cerca: console browser F12 strumenti sviluppatore DevTools aprire console Chrome Firefox log errori
concetto: avvio.interattivo
livello: base
vedi: js.console-log, js.repl-node

```html
<script>
  console.log('messaggio normale')
  console.info('informazione')
  console.debug('dettaglio')
</script>
```

```uscita
messaggio normale
informazione
dettaglio
```

## Mettere lo script al posto giusto nella pagina {#avvio-script-posizione}
sintassi: <script> in fondo al body · <script defer> · <script type="module">
cosa: Uno script classico gira appena il browser lo incontra: gli elementi scritti dopo non esistono ancora. Mettilo in fondo al `body` o usa `defer` o `type="module"`, che aspettano la pagina.
cerca: script posizione body head DOM non pronto null querySelector defer fine pagina
livello: base
vedi: js.avvio-ordine-script, js.modulo-browser

```html
<script>console.log('in testa:', document.querySelector('#titolo'))</script>
<h1 id="titolo">Rubrica</h1>
<script>console.log('in fondo:', document.querySelector('#titolo').textContent)</script>
```

```uscita
in testa: null
in fondo: Rubrica
```

## Scegliere tra script classico, defer e modulo {#avvio-ordine-script}
sintassi: <script defer src="…"> · <script type="module">
cosa: Gli script classici partono subito e bloccano la pagina. Quelli con `defer` e i moduli partono dopo la lettura del documento, nell’ordine in cui compaiono, e prima di `DOMContentLoaded`.
cerca: defer async module ordine esecuzione script DOMContentLoaded classico differito caricamento pagina
livello: medio
vedi: js.avvio-script-posizione, js.modulo-browser

```js prepara
// file: differito.js
console.log('defer')
```

```html
<script defer src="differito.js"></script>
<script>console.log('classico')</script>
<script type="module">console.log('modulo')</script>
<script>document.addEventListener('DOMContentLoaded', () => console.log('DOMContentLoaded'))</script>
```

```uscita
classico
defer
modulo
DOMContentLoaded
```

## Importare un file JavaScript da una pagina {#avvio-modulo-import}
sintassi: import { nome } from './file.js'
cosa: Dentro un `<script type="module">` puoi importare altri file con un percorso relativo che include l’estensione. Il file va servito da un server, non aperto con `file://`.
cerca: import modulo pagina script type module percorso relativo estensione file browser
livello: base
vedi: js.modulo-browser, js.import-estensione

```js prepara
// file: utilita.js
export const doppio = (n) => n * 2
```

```html
<script type="module">
  import { doppio } from './utilita.js'
  console.log(doppio(21))
</script>
```

```uscita
42
```

## Importare per nome con una import map {#avvio-importmap}
sintassi: <script type="importmap">{ "imports": { "nome": "./file.js" } }</script>
cosa: Una import map associa un nome a un indirizzo, così nel browser scrivi `import … from 'nome'` come in Node, senza percorsi lunghi. Va messa prima degli script che la usano.
cerca: importmap import map nome modulo browser bare specifier CDN senza bundler
livello: avanzato
vedi: js.avvio-modulo-import, js.import-dinamico

```js prepara
// file: saluto.js
export const saluta = (nome) => `Ciao ${nome}`
```

```html
<script type="importmap">
  { "imports": { "saluto": "./saluto.js" } }
</script>
<script type="module">
  import { saluta } from 'saluto'
  console.log(saluta('Anna'))
</script>
```

```uscita
Ciao Anna
```

## Capire se il codice gira in Node o nel browser {#avvio-ambiente}
sintassi: typeof process !== 'undefined' && process.versions?.node
cosa: `process` esiste in Node ma non nel browser, `window` e `document` il contrario. Il controllo con `typeof` non lancia errori e permette di scrivere codice valido in entrambi.
cerca: node browser ambiente rilevare isNode process window typeof codice universale isomorfo
livello: medio
vedi: js.typeof-non-dichiarata, js.global-this

```js
const inNode = typeof process !== 'undefined' && Boolean(process.versions?.node)
console.log(inNode ? `Node ${process.versions.node.split('.')[0]}` : 'browser')
```

```uscita
Node 24
```
