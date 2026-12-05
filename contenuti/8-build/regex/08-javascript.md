---
argomento: javascript
titolo: Espressioni regolari in JavaScript
intro: Gli oggetti RegExp e i metodi di stringa che le usano.
---

## Creare un’espressione regolare {#regexp-crea}
sintassi: /modello/flag  new RegExp(testo, flag)
cosa: Il letterale `/…/` è fisso e fa parte del codice; il costruttore accetta un modello costruito a runtime ma vuole le barre rovesciate doppie.
cerca: RegExp costruttore letterale dinamica source flags creare modello stringa
concetto: regex.compila
livello: base
vedi: regex.escape-stringhe, regex.regexp-escape

Con il costruttore `\d` si scrive `'\\d'`, perché la stringa consuma una barra.

```js
const letterale = /\d+/g
const costruita = new RegExp('\\d+', 'g')
const dinamica = new RegExp(`^${'anna'}$`, 'i')

console.log(letterale.source, costruita.flags)
console.log(dinamica.test('ANNA'))
```

```uscita
\d+ g
true
```

## Controllare un testo con test() {#test}
sintassi: regola.test(testo)
cosa: `test` restituisce `true` se il modello si trova nel testo, altrimenti `false`: è la forma giusta per le condizioni.
cerca: test booleano verifica corrisponde controllare vero falso condizione filtro
concetto: regex.corrisponde
livello: base
vedi: regex.lastindex

```js
const rubrica = ['Anna Bianchi', 'Marco Conti']

console.log(/^anna/i.test('Anna Bianchi'))
console.log(rubrica.filter((nome) => /conti$/i.test(nome)))
```

```uscita
true
[ 'Marco Conti' ]
```

## Leggere la prima corrispondenza con exec() {#exec}
sintassi: regola.exec(testo)
cosa: `exec` restituisce un array con la corrispondenza, i gruppi e `index`, oppure `null` se non trova niente.
cerca: exec risultato array index posizione gruppi null prima corrispondenza input
concetto: regex.trova-primo
livello: base
vedi: regex.exec-ciclo, regex.match

```js
const m = /(\d+) euro/.exec('Totale: 25 euro')

console.log(m[0], m[1], m.index)
console.log(/(\d+) euro/.exec('niente'))
```

```uscita
25 euro 25 8
null
```

## Scorrere le corrispondenze con exec() in un ciclo {#exec-ciclo}
sintassi: while ((m = regola.exec(testo)) !== null)
cosa: Con il flag `g` ogni `exec` riparte da `lastIndex`: un ciclo `while` visita le corrispondenze una alla volta, con i loro gruppi.
cerca: ciclo while exec lastindex iterare corrispondenze una per volta gruppi
livello: medio
vedi: regex.matchall, regex.lastindex

Senza `g` il ciclo non finisce mai: `exec` trova sempre la stessa corrispondenza.

```js
const regola = /(\w+)=(\d+)/g
const testo = 'a=1 b=22 c=333'
let m

while ((m = regola.exec(testo)) !== null) {
  console.log(m[1], m[2], regola.lastIndex)
}
```

```uscita
a 1 3
b 22 8
c 333 14
```

## Estrarre le corrispondenze con match() {#match}
sintassi: testo.match(regola)
cosa: Con `g` restituisce l’array di tutte le corrispondenze; senza `g` restituisce come `exec` la prima, con i gruppi. Se non trova niente restituisce `null`.
cerca: match estrarre array tutte le corrispondenze null gruppi stringa
concetto: regex.trova-tutti
livello: base
vedi: regex.matchall, regex.estrai-numeri

Con `g` i gruppi non compaiono nel risultato: per averli usa `matchAll`.

```js
const testo = 'Dal 12 al 18 maggio'

console.log(testo.match(/\d+/g))
console.log(testo.match(/(\d+) al (\d+)/).slice(1))
console.log(testo.match(/\d{4}/))
```

```uscita
[ '12', '18' ]
[ '12', '18' ]
null
```

## Scorrere tutte le corrispondenze con matchAll() {#matchall}
sintassi: for (const m of testo.matchAll(regola))
cosa: `matchAll` restituisce un iteratore con una corrispondenza completa per volta, gruppi e `index` compresi; la regola deve avere il flag `g`.
cerca: matchall iteratore tutte corrispondenze gruppi index for of es2020
concetto: regex.trova-tutti
livello: medio
da: ES2020
vedi: regex.match, regex.exec-ciclo

Senza il flag `g` `matchAll` lancia un `TypeError`.

```js
const testo = 'anna@example.com, marco@example.com'

for (const m of testo.matchAll(/(?<utente>\w+)@example\.com/g)) {
  console.log(m.groups.utente, m.index)
}
```

```uscita
anna 0
marco 18
```

## Sostituire con replace() {#replace}
sintassi: testo.replace(modello, sostituzione)
cosa: Con una stringa come modello `replace` cambia solo la prima occorrenza; con una regex con il flag `g` le cambia tutte.
cerca: replace sostituire cambiare testo prima occorrenza tutte g stringa regex
concetto: regex.sostituisci
livello: base
vedi: regex.replaceall, regex.sostituzione-numero

```js
const testo = 'rosso, rosso, rosso'

console.log(testo.replace('rosso', 'blu'))
console.log(testo.replace(/rosso/g, 'blu'))
```

```uscita
blu, rosso, rosso
blu, blu, blu
```

## Sostituire con una funzione {#replace-funzione}
sintassi: testo.replace(regola, (corrisp, gruppo1, …) => nuovo)
cosa: Se il secondo argomento è una funzione, `replace` la chiama per ogni corrispondenza con il testo trovato e i gruppi, e usa il valore restituito.
cerca: replace callback funzione calcolare trasformare per ogni corrispondenza gruppi argomenti
livello: medio
vedi: regex.replace

```js
console.log('Prezzi: 10 e 25'.replace(/\d+/g, (n) => String(Number(n) * 2)))
console.log('2027-05-12'.replace(/(\d+)-(\d+)-(\d+)/, (_, anno, mese, giorno) => `${giorno}.${mese}.${anno}`))
```

```uscita
Prezzi: 20 e 50
12.05.2027
```

## Sostituire tutto con replaceAll() {#replaceall}
sintassi: testo.replaceAll(modello, sostituzione)
cosa: `replaceAll` sostituisce ogni occorrenza di una stringa o di una regex; con una regex il flag `g` è obbligatorio.
cerca: replaceall sostituire tutte occorrenze es2021 g obbligatorio typeerror stringa
livello: medio
da: ES2021
vedi: regex.replace

```js
console.log('a-b-c'.replaceAll('-', '+'))
console.log('a-b-c'.replaceAll(/-/g, '+'))

try {
  'a-b-c'.replaceAll(/-/, '+')
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
a+b+c
a+b+c
TypeError
```

## Dividere un testo con split() {#split}
sintassi: testo.split(regola)
cosa: `split` taglia il testo dove la regex corrisponde; se la regex ha un gruppo di cattura, i separatori trovati restano nell’array.
cerca: split dividere separatori più separatori tagliare array gruppo cattura
concetto: regex.dividi
livello: base
vedi: regex.parole

```js
console.log('uno, due;tre  quattro'.split(/[,;\s]+/))
console.log('a1b22c'.split(/(\d+)/))
```

```uscita
[ 'uno', 'due', 'tre', 'quattro' ]
[ 'a', '1', 'b', '22', 'c' ]
```

## La trappola di lastIndex con il flag g {#lastindex}
sintassi: regola.lastIndex
cosa: Una regex con `g` o `y` ricorda dove si è fermata in `lastIndex`: chiamare `test` più volte sulla stessa regex dà risultati alterni.
cerca: lastindex g test alterna risultati stato regex riusata bug sticky
livello: medio
vedi: regex.flag-g, regex.test

Per un controllo una tantum usa una regex senza `g`, oppure azzera `lastIndex = 0` prima di riusarla.

```js
const regola = /a/g

console.log(regola.test('aa'), regola.lastIndex)
console.log(regola.test('aa'), regola.lastIndex)
console.log(regola.test('aa'), regola.lastIndex)
```

```uscita
true 1
true 2
false 0
```

## Proteggere un testo da usare nel modello {#regexp-escape}
sintassi: RegExp.escape(testo)
cosa: `RegExp.escape` aggiunge le barre rovesciate ai simboli speciali, così il testo dell’utente si cerca alla lettera dentro `new RegExp`.
cerca: escape metacaratteri input utente ricerca letterale sanitizzare regexp.escape es2025
concetto: regex.escape
livello: avanzato
da: ES2025
vedi: regex.escape, regex.regexp-crea, js.regexp-escape

Una lettera o cifra iniziale esce come `\x61`: è normale. Dove `RegExp.escape` non esiste, usa `testo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')`.

```js
const cerca = 'a.b*c'
const regola = new RegExp(RegExp.escape(cerca))

console.log(RegExp.escape(cerca))
console.log(regola.test('a.b*c'), regola.test('axbbc'))
```

```uscita
\x61\.b\*c
true false
```
