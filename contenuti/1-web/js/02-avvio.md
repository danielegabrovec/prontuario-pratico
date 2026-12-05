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

## Leggere gli argomenti del programma {#argomenti-script}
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

## Il punto e virgola automatico {#punto-virgola-auto}
sintassi: return⏎valore
cosa: JavaScript inserisce da solo il punto e virgola a fine riga in certi casi. Il più insidioso: un `return` seguito da un a capo restituisce `undefined`.
cerca: asi semicolon punto e virgola a capo return undefined trappola
livello: medio

Senza punto e virgola, una riga che comincia con `(` o `[` si unisce alla precedente: in quel caso anteponi `;`.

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
