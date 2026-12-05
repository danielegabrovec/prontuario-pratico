---
argomento: alternative-lookaround
titolo: Alternative e lookaround
intro: Scegliere tra più modelli e controllare ciò che sta prima o dopo senza consumarlo.
---

## Scegliere tra più modelli con | {#alternativa}
sintassi: modello1|modello2
cosa: La barra verticale corrisponde al modello a sinistra oppure a quello a destra.
cerca: or oppure pipe alternare scelta uno tra più parole
livello: base
vedi: regex.alternativa-gruppo

```js
const testo = 'un gatto e un cane'

console.log(testo.match(/gatto|cane/g))
```

```uscita
[ 'gatto', 'cane' ]
```

## Limitare un’alternativa con un gruppo {#alternativa-gruppo}
sintassi: ^(?:a|b)$
cosa: L’alternativa copre tutto il modello a sinistra e a destra della barra: per limitarla serve un gruppo, di solito non catturante.
cerca: or ancore gruppo precedenza barra verticale errore comune alternativa ancorata
livello: base
vedi: regex.non-cattura

Senza il gruppo `^lunedì|martedì$` significa «inizia con lunedì» oppure «finisce con martedì».

```js
console.log(/^lunedì|martedì$/.test('lunedì sera'))
console.log(/^(?:lunedì|martedì)$/.test('lunedì sera'))
```

```uscita
true
false
```

## L’ordine delle alternative conta {#ordine-alternative}
sintassi: abc|ab
cosa: Le alternative si provano da sinistra a destra e vince la prima che funziona, non la più lunga: metti per prima la più specifica.
cerca: ordine priorità alternative prima corrispondenza più lunga prefisso
livello: medio

```js
console.log('abc'.match(/ab|abc/)[0])
console.log('abc'.match(/abc|ab/)[0])
```

```uscita
ab
abc
```

## Lookahead positivo {#lookahead}
sintassi: modello(?=seguito)
cosa: Corrisponde solo se subito dopo c’è il testo indicato, che però non entra nella corrispondenza e non viene consumato.
cerca: lookahead guardare avanti seguito da condizione senza consumare zero width
livello: medio
vedi: regex.lookahead-negativo, regex.password-lookahead

```js
const testo = '100 euro, 50 dollari'

console.log(testo.match(/\d+(?= euro)/g))
```

```uscita
[ '100' ]
```

## Lookahead negativo {#lookahead-negativo}
sintassi: modello(?!seguito)
cosa: Corrisponde solo se subito dopo non c’è il testo indicato; all’inizio del modello esclude un’intera parola.
cerca: negative lookahead non seguito da escludere parola vietata inizio
livello: medio
vedi: regex.lookahead

```js
const nomeLibero = /^(?!admin)\w+$/

console.log(nomeLibero.test('anna'))
console.log(nomeLibero.test('administrator'))
```

```uscita
true
false
```

## Lookbehind positivo {#lookbehind}
sintassi: (?<=prima)modello
cosa: Corrisponde solo se subito prima c’è il testo indicato, che non entra nella corrispondenza: per prendere un valore dopo il suo simbolo.
cerca: lookbehind guardare indietro preceduto da dopo simbolo valuta prezzo
livello: medio
vedi: regex.lookbehind-negativo, regex.lookaround-supporto

```js
const testo = 'costo: $15, peso: 15kg'

console.log(testo.match(/(?<=\$)\d+/g))
```

```uscita
[ '15' ]
```

## Lookbehind negativo {#lookbehind-negativo}
sintassi: (?<!prima)modello
cosa: Corrisponde solo se subito prima non c’è il testo indicato: per escludere un valore preceduto da un certo simbolo.
cerca: negative lookbehind non preceduto da escludere simbolo prima
livello: medio
vedi: regex.lookbehind

```js
const testo = '€15 e 20'

console.log(testo.match(/(?<!€)\b\d+\b/g))
```

```uscita
[ '20' ]
```

## Lookaround: dove non funzionano {#lookaround-supporto}
sintassi: (?<=a|bc)  (?=…)  (?!…)
cosa: JavaScript e .NET ammettono un lookbehind di lunghezza variabile; Python vuole una lunghezza fissa, Java un limite massimo; Go e Rust non hanno il lookaround.
cerca: lookbehind lunghezza variabile fissa supporto re2 go rust compatibilità differenze
livello: avanzato
vedi: regex.go-regexp, regex.rust-regex

Se devi portare una regex tra linguaggi, cerca prima i lookaround: sono la causa più frequente di incompatibilità.

```js
const testo = 'EUR 15, € 20, 30'

console.log(testo.match(/(?<=EUR |€ )\d+/g))
```

```uscita
[ '15', '20' ]
```
