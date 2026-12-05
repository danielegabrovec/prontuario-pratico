---
argomento: ancore
titolo: Ancore e confini
intro: Posizioni nel testo: inizio, fine, confine di parola.
---

## Inizio e fine del testo con ^ e $ {#inizio-fine}
sintassi: ^modello  modello$
cosa: `^` corrisponde all’inizio del testo e `$` alla fine: non consumano caratteri, indicano solo la posizione.
cerca: anchor ancora inizio fine stringa comincia finisce con startswith endswith
livello: base
vedi: regex.multiriga-m

```js
const testo = 'Anna Bianchi'

console.log(/^Anna/.test(testo))
console.log(/Bianchi$/.test(testo))
console.log(/^Bianchi/.test(testo))
```

```uscita
true
true
false
```

## Validare tutto il testo, non una parte {#intera-stringa}
sintassi: /^…$/
cosa: Senza ancore la regex trova il modello in qualunque punto; con `^` e `$` il testo intero deve corrispondere.
cerca: validare intero esatto fullmatch solo cifre input controllo parziale
livello: base
vedi: regex.cap

Dimenticare le ancore è l’errore più comune nelle validazioni: `abc123def` passerebbe come «numero».

```js
console.log(/\d+/.test('abc123def'))
console.log(/^\d+$/.test('abc123def'))
console.log(/^\d+$/.test('123'))
```

```uscita
true
false
true
```

## Confine di parola con \b {#confine-parola}
sintassi: \bparola\b
cosa: `\b` è la posizione tra un carattere di parola e uno che non lo è: serve a cercare una parola intera e non un pezzo di un’altra.
cerca: word boundary parola intera confine whole word cercare esatta
livello: base
vedi: regex.parola

In JavaScript le lettere accentate non contano come caratteri di parola: `\bperché\b` non funziona come ti aspetti.

```js
const testo = 'il gatto e il gattopardo'

console.log(testo.match(/\bgatto\b/g))
console.log(testo.match(/gatto/g))
```

```uscita
[ 'gatto' ]
[ 'gatto', 'gatto' ]
```

## Non confine di parola con \B {#non-confine}
sintassi: \B
cosa: `\B` corrisponde dove `\b` non corrisponde: in mezzo a una parola, oppure tra due caratteri che non sono di parola.
cerca: non word boundary dentro parola metà parola infisso interno
livello: medio
vedi: regex.confine-parola, regex.migliaia

```js
const testo = 'cane pellicane'

console.log(testo.replace(/\bcane/g, 'X'))
console.log(testo.replace(/\Bcane/g, 'X'))
```

```uscita
X pellicane
cane pelliX
```

## Ancore per riga con il flag m {#multiriga-m}
sintassi: /^…$/m
cosa: Con il flag `m`, `^` e `$` valgono anche all’inizio e alla fine di ogni riga, non solo del testo intero.
cerca: multiline multiriga righe ogni riga a capo flag m newline
livello: medio
vedi: regex.ancore-multiriga

```js
const testo = 'uno\ndue\ntre'

console.log(testo.match(/^\w+$/g))
console.log(testo.match(/^\w+$/gm))
```

```uscita
null
[ 'uno', 'due', 'tre' ]
```

## Inizio e fine assoluti con \A e \Z {#inizio-fine-assoluti}
sintassi: \A  \Z   (Python) · \A  \z   (.NET, Java, Go, Rust)
cosa: In Python `\A` e `\Z` indicano l’inizio e la fine del testo intero anche con il flag `re.MULTILINE`, che cambia `^` e `$`.
cerca: python assoluti inizio stringa fine stringa multiline backslash a z
livello: avanzato
vedi: regex.multiriga-m
prova: esegui

JavaScript non ha `\A` e `\Z`: senza il flag `m`, `^` e `$` sono già assoluti. In .NET, Java, Go e Rust la fine assoluta si scrive `\z`; Go e Rust non hanno `\Z`.

```python
import re

testo = 'uno\ndue'

print(re.findall(r'^\w+$', testo, re.MULTILINE))
print(re.findall(r'\A\w+', testo, re.MULTILINE))
print(re.findall(r'\w+\Z', testo, re.MULTILINE))
```

```uscita
['uno', 'due']
['uno']
['due']
```
