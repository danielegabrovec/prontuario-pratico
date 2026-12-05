---
argomento: caratteri
titolo: Caratteri e classi
intro: Come scrivere un carattere o un insieme di caratteri nel modello.
---

## Cercare un testo letterale {#letterale}
sintassi: /testo/
cosa: Le lettere e le cifre senza simboli speciali corrispondono a se stesse; maiuscole e minuscole sono diverse, salvo il flag `i`.
cerca: testo semplice parola esatta cercare stringa fissa maiuscole minuscole
livello: base
vedi: regex.flag-i

```js
console.log(/anna/.test('Anna Bianchi'))
console.log(/Anna/.test('Anna Bianchi'))
console.log('Anna Bianchi'.search(/Bianchi/))
```

```uscita
false
true
5
```

## Qualsiasi carattere con il punto {#punto}
sintassi: .
cosa: Il punto corrisponde a un carattere qualsiasi, tranne l’a capo (con il flag `s` lo prende anche).
cerca: jolly wildcard dot qualunque carattere uno qualsiasi
livello: base
vedi: regex.punto-a-capo, regex.flag-s

Per cercare un punto vero devi scriverlo `\.`.

```js
const testo = 'casa cosa cusa cs'

console.log(testo.match(/c.sa/g))
```

```uscita
[ 'casa', 'cosa', 'cusa' ]
```

## Un carattere tra quelli elencati {#classe}
sintassi: [abc]
cosa: Le parentesi quadre corrispondono a un solo carattere scelto tra quelli elencati.
cerca: classe insieme caratteri elenco scelta una lettera set vocali
livello: base

```js
console.log('Anna Bianchi'.match(/[aeiou]/gi).length)
console.log('gatto gotto gutto'.match(/g[ao]tto/g))
```

```uscita
5
[ 'gatto', 'gotto' ]
```

## Un carattere diverso da quelli elencati {#classe-negata}
sintassi: [^abc]
cosa: Un accento circonflesso subito dopo la `[` nega l’insieme: corrisponde a qualunque carattere che non è tra quelli elencati.
cerca: negare escludere not classe negata tutto tranne togliere caratteri
livello: base

Il `^` nega solo se è il primo carattere dentro le parentesi; altrove è un carattere normale.

```js
const testo = 'Ciao, mondo!'

console.log(testo.replace(/[^a-z ]/gi, ''))
```

```uscita
Ciao mondo
```

## Intervalli di caratteri {#intervalli}
sintassi: [a-z] [A-Z] [0-9]
cosa: Un trattino tra due caratteri indica tutti quelli compresi nell’intervallo; per avere un trattino letterale mettilo all’inizio o alla fine.
cerca: range intervallo lettere minuscole maiuscole cifre username trattino
livello: base

```js
const username = /^[a-z0-9_-]{3,16}$/

console.log(username.test('anna_b-9'))
console.log(username.test('An'))
console.log(username.test('anna bianchi'))
```

```uscita
true
false
false
```

## Cifre con \d e \D {#cifre}
sintassi: \d  \D
cosa: `\d` corrisponde a una cifra da 0 a 9; `\D` a qualunque carattere che non è una cifra.
cerca: digit numero cifra numeri non cifra toglie lettere
livello: base

In JavaScript `\d` è solo 0-9; Python 3 e .NET accettano anche le cifre di altri alfabeti.

```js
const codice = 'A12-B345'

console.log(codice.match(/\d+/g))
console.log(codice.replace(/\D/g, ''))
```

```uscita
[ '12', '345' ]
12345
```

## Caratteri di parola con \w e \W {#parola}
sintassi: \w  \W
cosa: In JavaScript `\w` corrisponde a lettera latina senza accenti, cifra o trattino basso; `\W` a tutto il resto.
cerca: word carattere parola alfanumerico underscore accenti ascii identificatore
livello: base
vedi: regex.unicode-p

In JavaScript le lettere accentate non sono `\w`: usa `\p{L}` con il flag `u`. In Python 3 e in .NET, invece, `\w` le accetta.

```js
console.log('città_2027 nuova'.match(/\w+/g))
```

```uscita
[ 'citt', '_2027', 'nuova' ]
```

## Spazi con \s e \S {#spazi}
sintassi: \s  \S
cosa: `\s` corrisponde a spazio, tab, a capo e simili; `\S` a qualunque carattere che non è uno spazio.
cerca: whitespace spazio tab newline invisibili separare non spazio
livello: base
vedi: regex.spazi-doppi

```js
const testo = 'a \t b\nc'

console.log(testo.split(/\s+/))
console.log(testo.match(/\S+/g))
```

```uscita
[ 'a', 'b', 'c' ]
[ 'a', 'b', 'c' ]
```

## Cercare un metacarattere con la barra rovesciata {#escape}
sintassi: \. \* \+ \? \( \) \[ \] \{ \} \| \^ \$ \\ \/
cosa: Davanti a un simbolo speciale la barra rovesciata lo trasforma in carattere normale: `\.` è un punto vero, `\$` un dollaro.
cerca: escape metacaratteri simboli speciali letterale backslash punto dollaro parentesi
livello: base
vedi: regex.regexp-escape, regex.escape-stringhe

Dentro un letterale `/…/` anche la barra `/` va protetta con `\/`.

```js
const prezzo = 'Costa $5.00 (circa)'

console.log(/\$\d\.\d{2}/.test(prezzo))
console.log(prezzo.match(/\(.+\)/)[0])
console.log(/5.00/.test('5x00'), /5\.00/.test('5x00'))
```

```uscita
true
(circa)
true false
```

## Lettere di ogni lingua con \p{L} {#unicode-p}
sintassi: /\p{L}+/u  /\p{Lu}/u
cosa: Con il flag `u`, `\p{L}` corrisponde a qualunque lettera Unicode (accentate comprese), `\p{Lu}` alle maiuscole, `\p{N}` ai numeri.
cerca: unicode proprietà lettere accentate property escape alfabeto emoji maiuscole
livello: medio
vedi: regex.flag-u, regex.parola

```js
const testo = 'Perché è già così? Ok'

console.log(testo.match(/\p{L}+/gu))
console.log(testo.match(/\p{Lu}/gu))
```

```uscita
[ 'Perché', 'è', 'già', 'così', 'Ok' ]
[ 'P', 'O' ]
```
