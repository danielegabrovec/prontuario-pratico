---
argomento: quantificatori
titolo: Quantificatori
intro: Quante volte può ripetersi l’elemento che precede.
---

## Elemento facoltativo con ? {#facoltativo}
sintassi: elemento?
cosa: Il punto interrogativo rende facoltativo l’elemento precedente: zero o una volta.
cerca: opzionale zero o una volta optional può esserci
livello: base

```js
const protocollo = /^https?$/

console.log(protocollo.test('http'))
console.log(protocollo.test('https'))
console.log(protocollo.test('httpss'))
```

```uscita
true
true
false
```

## Zero o più ripetizioni con * {#zero-o-piu}
sintassi: elemento*
cosa: L’asterisco ripete l’elemento precedente quante volte vuoi, anche nessuna.
cerca: asterisco star zero o più ripetere kleene
livello: base

```js
const testo = 'a1, a, a22'

console.log(testo.match(/a\d*/g))
```

```uscita
[ 'a1', 'a', 'a22' ]
```

## Una o più ripetizioni con + {#uno-o-piu}
sintassi: elemento+
cosa: Il più ripete l’elemento precedente almeno una volta.
cerca: plus una o più ripetere almeno uno sequenza
livello: base

```js
const testo = 'a1, a, a22'

console.log(testo.match(/a\d+/g))
```

```uscita
[ 'a1', 'a22' ]
```

## Ripetizione esatta con {n} {#esatto}
sintassi: elemento{n}
cosa: Le graffe con un numero chiedono esattamente quella quantità di ripetizioni.
cerca: esattamente numero volte graffe quantità fissa cinque cifre
livello: base

`\b` ai lati evita di prendere cinque cifre in mezzo a un numero più lungo.

```js
const testo = 'cap 34121, 3412, 341210'

console.log(testo.match(/\b\d{5}\b/g))
```

```uscita
[ '34121' ]
```

## Ripetizione tra un minimo e un massimo {#intervallo}
sintassi: elemento{min,max}  elemento{min,}
cosa: `{2,4}` ammette da due a quattro ripetizioni; `{2,}` almeno due, senza limite superiore.
cerca: minimo massimo range ripetizioni almeno al massimo lunghezza graffe
livello: base

```js
const anno = /^\d{2,4}$/

for (const testo of ['1', '12', '2027', '12345']) {
  console.log(testo, anno.test(testo))
}
```

```uscita
1 false
12 true
2027 true
12345 false
```

## Quantificatori avidi {#avido}
sintassi: .+  .*
cosa: Di norma `+`, `*` e `{n,m}` prendono più testo possibile: arrivano all’ultima corrispondenza possibile, non alla prima.
cerca: greedy avido massimo testo tra virgolette troppo lungo
livello: medio
vedi: regex.pigro

```js
const frase = 'Ha detto "ciao" e poi "arrivederci"'

console.log(frase.match(/".+"/)[0])
```

```uscita
"ciao" e poi "arrivederci"
```

## Quantificatori pigri con *? e +? {#pigro}
sintassi: .+?  .*?  .{n,m}?
cosa: Un punto interrogativo dopo il quantificatore lo rende pigro: prende meno testo possibile e si ferma alla prima chiusura.
cerca: lazy pigro minimo non greedy fermarsi prima virgolette tag
livello: medio
vedi: regex.avido, regex.pigro-o-negato

```js
const frase = 'Ha detto "ciao" e poi "arrivederci"'

console.log(frase.match(/".+?"/g))
```

```uscita
[ '"ciao"', '"arrivederci"' ]
```

## Pigro o classe negata? {#pigro-o-negato}
sintassi: "[^"]*"  al posto di  ".*?"
cosa: Per cercare «da un simbolo al successivo» la classe negata è più veloce e supera gli a capo, che il punto pigro non attraversa.
cerca: negata pigro alternativa delimitatori virgolette più veloce multilinea
livello: avanzato
vedi: regex.pigro, regex.punto-a-capo

```js
const testo = 'a "uno\ndue" b'

console.log(testo.match(/".+?"/g))
console.log(testo.match(/"[^"]*"/g))
```

```uscita
null
[ '"uno\ndue"' ]
```
