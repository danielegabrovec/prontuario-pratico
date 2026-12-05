---
argomento: novita
titolo: Novità recenti del linguaggio
intro: Funzioni aggiunte da ES2022 in poi non trattate altrove, tutte disponibili in Node 24.
---

## Cercare dalla fine con findLast {#array-find-last}
sintassi: elenco.findLast(funzione) · elenco.findLastIndex(funzione)
cosa: Come `find` e `findIndex`, ma scorrono dall’ultimo elemento verso il primo. Restituiscono l’elemento (o la posizione) trovato più vicino alla fine.
cerca: findLast findLastIndex ultimo elemento dalla fine cercare indietro array ES2023
livello: medio
da: ES2023
vedi: js.array-find

```js
const voti = [6, 9, 4, 8, 3]
console.log(voti.findLast((voto) => voto > 5), voti.findLastIndex((voto) => voto > 5))
```

```uscita
8 3
```

## Leggere un elenco asincrono con Array.fromAsync {#array-from-async}
sintassi: await Array.fromAsync(iterabileAsincrono)
cosa: Come `Array.from`, ma accetta iterabili asincroni, per esempio un generatore `async`, e array di Promise. Restituisce una Promise con l’array dei valori.
cerca: fromAsync Array.from asincrono generatore async promise array raccogliere stream
livello: avanzato
da: Node 22
vedi: js.generatore-async, js.array-from

```js
async function* leggi() {
  yield 1
  yield 2
  yield 3
}
console.log(await Array.fromAsync(leggi()))
console.log(await Array.fromAsync([Promise.resolve('a'), 'b']))
```

```uscita
[ 1, 2, 3 ]
[ 'a', 'b' ]
```

## Unire errori sincroni e asincroni con Promise.try {#promise-try}
sintassi: Promise.try(funzione, argomento, …)
cosa: Esegue la funzione e restituisce sempre una Promise: se la funzione lancia o rifiuta, ottieni un rifiuto. Uniforma il trattamento di funzioni che possono essere sincrone o asincrone.
cerca: Promise.try sincrono asincrono errore lancia catch uniformare funzione promise
livello: avanzato
da: ES2025
vedi: js.promise-catch, js.errore-async

```js
const raddoppia = (n) => {
  if (n < 0) throw new Error('negativo')
  return n * 2
}
console.log(await Promise.try(raddoppia, 4))
await Promise.try(raddoppia, -1).catch((errore) => console.log('errore:', errore.message))
```

```uscita
8
errore: negativo
```

## Sottrarre e intersecare classi con il flag v {#regexp-flag-v}
sintassi: /[\p{L}--[aeiou]]/v · /[A--B]/v · /[A&&B]/v
cosa: Il flag `v` permette di sottrarre (`--`) e intersecare (`&&`) classi di caratteri, anche con le proprietà Unicode `\p{…}`. Per esempio: le lettere meno le vocali.
cerca: regex flag v unicodeSets sottrazione intersezione classe caratteri \p proprietà unicode
livello: avanzato
da: ES2024
vedi: js.regexp-escape

```js
const soloConsonanti = /^[\p{L}--[aeiou]]+$/v
console.log(soloConsonanti.test('brr'), soloConsonanti.test('aria'))
```

```uscita
true false
```

## Inserire un testo in una regex con RegExp.escape {#regexp-escape}
sintassi: new RegExp(RegExp.escape(testo))
cosa: Protegge i caratteri speciali (`.`, `(`, `+`, …) del testo, così la regex lo cerca letteralmente. Serve quando il testo viene dall’utente.
cerca: RegExp.escape escape caratteri speciali regex cercare testo letterale utente input iniezione
livello: medio
da: ES2025
vedi: js.regexp-flag-v

```js
const cercato = 'a.b (1+1)'
const regola = new RegExp(RegExp.escape(cercato))
console.log(regola.test('xa.b (1+1)y'), regola.test('xaXb (1+1)y'))
```

```uscita
true false
```

## Usare lo stesso nome per più gruppi regex {#regexp-gruppi-duplicati}
sintassi: /(?<nome>…)|(?<nome>…)/
cosa: Lo stesso nome di gruppo può comparire in rami diversi dell’alternativa `|`. Una sola proprietà in `groups` raccoglie il valore, qualunque ramo abbia trovato.
cerca: gruppi nominati duplicati named groups alternativa regex stesso nome groups data formati
livello: avanzato
da: ES2025
vedi: js.regexp-indici

```js
const data = /(?<anno>\d{4})-\d{2}|\d{2}-(?<anno>\d{4})/
console.log(data.exec('2026-03').groups.anno, data.exec('03-2026').groups.anno)
```

```uscita
2026 2026
```

## Conoscere la posizione dei gruppi con il flag d {#regexp-indici}
sintassi: /…/d · risultato.indices
cosa: Con il flag `d` il risultato di `exec` ha `indices`: le coppie `[inizio, fine]` della corrispondenza e di ogni gruppo. Serve per evidenziare o sostituire con precisione.
cerca: flag d hasIndices indices posizione gruppo match inizio fine evidenziare regex
livello: avanzato
da: ES2022
vedi: js.regexp-gruppi-duplicati

```js
const risultato = /(?<nome>[A-Z]\w+)/d.exec('ciao Anna!')
console.log(risultato.indices[0], risultato.indices.groups.nome)
```

```uscita
[ 5, 9 ] [ 5, 9 ]
```

## Verificare e correggere un testo Unicode {#testo-well-formed}
sintassi: testo.isWellFormed() · testo.toWellFormed()
cosa: Un testo non è ben formato se contiene mezze coppie surrogate (un carattere Unicode spezzato). `toWellFormed` le sostituisce con `U+FFFD`, utile prima di codificare in UTF-8.
cerca: isWellFormed toWellFormed unicode surrogate utf-16 carattere sostituzione encodeURIComponent
livello: avanzato
da: ES2024
vedi: js.encode-uri-component

```js
const rotto = 'ciao\uD800'
console.log(rotto.isWellFormed(), rotto.toWellFormed().endsWith('\uFFFD'))
```

```uscita
false true
```

## Riconoscere un errore con Error.isError {#error-is-error}
sintassi: Error.isError(valore)
cosa: Restituisce `true` per i veri oggetti `Error` anche se vengono da un altro contesto (iframe, worker), dove `instanceof Error` darebbe `false`. Un oggetto che imita un errore non passa.
cerca: Error.isError instanceof errore verifica oggetto realm iframe controllo tipo
livello: avanzato
da: Node 24
vedi: js.catch-per-tipo

```js
console.log(Error.isError(new TypeError('x')))
console.log(Error.isError({ name: 'Error', message: 'x' }))
```

```uscita
true
false
```

## Verificare sottoinsiemi e insiemi disgiunti {#set-sottoinsieme}
sintassi: a.isSubsetOf(b) · a.isSupersetOf(b) · a.isDisjointFrom(b)
cosa: Verificano se `a` è contenuto in `b`, se lo contiene, o se non hanno elementi in comune. Completano `union`, `intersection` e `difference`.
cerca: Set isSubsetOf isSupersetOf isDisjointFrom sottoinsieme sovrainsieme disgiunti insiemi confronto
livello: medio
da: ES2025
vedi: js.set-unione, js.set-intersezione

```js
const piccolo = new Set([1, 2])
const grande = new Set([1, 2, 3])
console.log(piccolo.isSubsetOf(grande), grande.isSupersetOf(piccolo))
console.log(piccolo.isDisjointFrom(new Set([9])))
```

```uscita
true true
true
```

## Combinare più segnali di annullamento {#abort-signal-any}
sintassi: AbortSignal.any([segnale1, segnale2])
cosa: Restituisce un segnale che si attiva appena si attiva uno qualsiasi di quelli dati. Così annulli per un tempo massimo e anche su richiesta dell’utente.
cerca: AbortSignal.any combinare segnali annullare timeout manuale abort controller fetch
livello: avanzato
da: Node 20
vedi: js.timeout-abort, js.abort-controller

```js
const manuale = new AbortController()
const segnale = AbortSignal.any([manuale.signal, AbortSignal.timeout(1000)])
console.log(segnale.aborted)
manuale.abort()
console.log(segnale.aborted)
```

```uscita
false
true
```

## Scrivere numeri grandi nel JSON con rawJSON {#json-raw-json}
sintassi: JSON.rawJSON(testoNumerico) · JSON.isRawJSON(valore)
cosa: Inserisce nel JSON un numero già scritto, senza passare dai `number` di JavaScript che perdono precisione oltre 2^53. Combinato con `BigInt` evita arrotondamenti.
cerca: JSON.rawJSON isRawJSON numero grande precisione bigint stringify arrotondamento id
livello: avanzato
da: Node 22
vedi: js.bigint-grandi

```js
const grande = JSON.rawJSON('12345678901234567890')
console.log(JSON.stringify({ id: grande }), JSON.isRawJSON(grande))
```

```uscita
{"id":12345678901234567890} true
```

## Formattare una durata con Intl.DurationFormat {#intl-duration-format}
sintassi: new Intl.DurationFormat(lingua, opzioni).format({ hours, minutes })
cosa: Scrive una durata («2 ore e 30 minuti») nella lingua scelta a partire da un oggetto con ore, minuti e secondi. Lo stile può essere `long`, `short`, `narrow` o `digital`.
cerca: Intl.DurationFormat durata ore minuti formattare tempo lingua italiano digital
livello: avanzato
vedi: js.numero-intl, js.intl-list-format

```js
const durata = new Intl.DurationFormat('it', { style: 'long' })
console.log(durata.format({ hours: 2, minutes: 30 }))
```

```uscita
2 ore e 30 minuti
```

## Tenere un riferimento debole con WeakRef {#weakref}
sintassi: new WeakRef(oggetto) · riferimento.deref()
cosa: Un `WeakRef` punta a un oggetto senza impedire che venga eliminato dalla memoria. `deref()` restituisce l’oggetto, o `undefined` se è già stato raccolto. Serve per cache.
cerca: WeakRef deref riferimento debole cache garbage collector memoria FinalizationRegistry
livello: avanzato
da: ES2021
vedi: js.weakmap

```js
const grande = { dati: [1, 2, 3] }
const riferimento = new WeakRef(grande)
console.log(riferimento.deref() === grande)
```

```uscita
true
```

## Rendere eseguibile uno script con la riga hashbang {#hashbang}
sintassi: #!/usr/bin/env node
cosa: Una prima riga che comincia con `#!` è accettata dal linguaggio come commento. Su Linux e macOS permette di lanciare il file direttamente (`./script.mjs`) dopo `chmod +x`.
cerca: hashbang shebang #! env node script eseguibile prima riga cli linux macos
livello: medio
da: ES2023
vedi: js.esegui-node, node.shebang

```js
#!/usr/bin/env node
console.log('script eseguibile')
```

```uscita
script eseguibile
```
