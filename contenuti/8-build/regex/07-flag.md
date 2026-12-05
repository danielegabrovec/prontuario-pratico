---
argomento: flag
titolo: Flag
intro: Le opzioni che cambiano il comportamento di tutta l’espressione.
---

## Trovare tutte le corrispondenze con il flag g {#flag-g}
sintassi: /modello/g
cosa: Il flag `g` (global) fa continuare la ricerca dopo la prima corrispondenza: `match` le restituisce tutte e `replace` le sostituisce tutte.
cerca: global tutte corrispondenze ogni occorrenza flag g replace tutti lastindex
livello: base
vedi: regex.lastindex, regex.match

Senza `g` `replace` cambia solo la prima occorrenza.

```js
const testo = 'a1 b2 c3'

console.log(testo.replace(/\d/, '#'))
console.log(testo.replace(/\d/g, '#'))
console.log(testo.match(/\d/g).length)
```

```uscita
a# b2 c3
a# b# c#
3
```

## Ignorare maiuscole e minuscole con i {#flag-i}
sintassi: /modello/i
cosa: Il flag `i` (ignore case) fa corrispondere lettere maiuscole e minuscole senza distinzione, accentate comprese.
cerca: case insensitive ignorare maiuscole minuscole flag i senza distinzione
livello: base
vedi: regex.letterale

```js
console.log('Anna ANNA anna'.match(/anna/gi).length)
console.log(/é/i.test('É'))
```

```uscita
3
true
```

## Far prendere gli a capo al punto con s {#flag-s}
sintassi: /modello/s
cosa: Il flag `s` (dotAll) fa corrispondere il punto anche all’a capo; senza, il punto si ferma a fine riga.
cerca: dotall punto a capo newline multilinea flag s attraversare righe
livello: medio
vedi: regex.punto-a-capo

```js
console.log(/a.b/.test('a\nb'))
console.log(/a.b/s.test('a\nb'))
```

```uscita
false
true
```

## Lavorare con Unicode con il flag u {#flag-u}
sintassi: /modello/u
cosa: Il flag `u` tratta il testo come punti di codice e non come unità da 16 bit: serve per emoji e caratteri rari e abilita `\p{…}`.
cerca: unicode emoji surrogati punti di codice flag u caratteri speciali lunghezza
livello: medio
vedi: regex.unicode-p

Senza `u` un carattere fuori dal piano base conta come due: il punto ne prende solo metà.

```js
const faccina = '\u{1F600}'

console.log(faccina.length)
console.log(/^.$/.test(faccina))
console.log(/^.$/u.test(faccina))
```

```uscita
2
false
true
```

## Sottrarre e intersecare insiemi con il flag v {#flag-v}
sintassi: /[\p{L}--[a-z]]/v
cosa: Il flag `v` estende il flag `u` e permette dentro le classi la sottrazione `--`, l’intersezione `&&` e le proprietà di stringhe.
cerca: unicodesets set notation sottrazione intersezione classi flag v lettere tranne
livello: avanzato
da: ES2024
vedi: regex.unicode-p, js.regexp-flag-v

Non puoi usare `u` e `v` insieme.

```js
const testo = 'Àbc déf'

console.log(testo.match(/[\p{L}--[a-z]]/gv))
```

```uscita
[ 'À', 'é' ]
```

## Cercare a partire da un punto con il flag y {#flag-y}
sintassi: /modello/y  regex.lastIndex
cosa: Il flag `y` (sticky) richiede che la corrispondenza inizi esattamente a `lastIndex`: serve per leggere un testo pezzo per pezzo, come in un analizzatore.
cerca: sticky lastindex tokenizer lexer analizzatore posizione esatta flag y
livello: avanzato
vedi: regex.lastindex, regex.exec-ciclo

```js
const lessema = /\s*(\d+|[+*])/y
const testo = '12 + 3'
let m

while ((m = lessema.exec(testo)) !== null) {
  console.log(m[1])
}
```

```uscita
12
+
3
```

## Flag in linea in Python {#flag-in-linea}
sintassi: (?i)modello  (?i:modello)
cosa: In Python i flag si possono scrivere dentro il modello: `(?i)` all’inizio vale per tutto, `(?i:…)` solo per il gruppo.
cerca: python inline flag in linea ignorecase re.i gruppo scoped modificatori
livello: medio
vedi: regex.py-verbose, regex.flag-i

JavaScript ha solo la forma con il gruppo, `(?i:…)`, da ES2025; .NET e PCRE accettano entrambe.

```python
import re

print(re.findall(r'(?i)anna', 'Anna ANNA anna'))
print(re.findall(r'(?i:an)na', 'Anna ANNA anna'))
```

```uscita
['Anna', 'ANNA', 'anna']
['Anna', 'anna']
```
