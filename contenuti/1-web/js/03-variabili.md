---
argomento: variabili
titolo: Variabili, tipi e conversioni
intro: Dichiarare variabili e costanti, conoscere i tipi di valore e convertirli.
---

## Dichiarare una variabile con let {#let-variabile}
sintassi: let nome = valore
cosa: Crea una variabile che puoi riassegnare. Vale solo nel blocco `{ }` in cui la scrivi.
cerca: variabile dichiarare assegnare let riassegnare contatore
concetto: variabile.dichiara
livello: base
vedi: js.const-costante, js.var-vecchio
ex: pl:javascript/js-cap2-variabili-tipi#1

```js
let conto = 0
conto = conto + 1
conto += 1
console.log(conto)
```

```uscita
2
```

## Dichiarare una costante con const {#const-costante}
sintassi: const nome = valore
cosa: Crea un nome che non si può riassegnare. Parti sempre da `const` e passa a `let` solo se serve.
cerca: costante const immutabile riassegnazione TypeError
concetto: variabile.costante
livello: base
vedi: js.let-variabile, js.enum-freeze
ex: pl:javascript/js-cap2-variabili-tipi#2

`const` blocca il nome, non il contenuto: un array o un oggetto dichiarati `const` si possono modificare.

```js
const contatti = ['Anna']
contatti.push('Marco')
console.log(contatti)
try {
  contatti = []
} catch (errore) {
  console.log(errore.name)
}
```

```uscita
[ 'Anna', 'Marco' ]
TypeError
```

## Evitare var nel codice nuovo {#var-vecchio}
sintassi: var nome = valore
cosa: `var` ignora i blocchi: la variabile esiste in tutta la funzione, anche prima della dichiarazione, con valore `undefined`. Nel codice nuovo usa `let` e `const`.
cerca: var hoisting function scope sollevamento vecchio let const differenza
livello: medio
vedi: js.let-variabile
ex: pl:javascript/js-cap2-variabili-tipi#3

```js
if (true) {
  var a = 1
  let b = 2
}
console.log(a)
console.log(typeof b)
```

```uscita
1
undefined
```

## Conoscere il tipo di un valore {#typeof-tipo}
sintassi: typeof valore
cosa: Restituisce il nome del tipo come testo. Con `null` dà `'object'`, per un errore storico del linguaggio.
cerca: typeof tipo di dato type controllo tipo null object
concetto: variabile.tipo-di
livello: base
vedi: js.tipi-primitivi
ex: pl:javascript/js-cap2-variabili-tipi#12

Per distinguere un array da un oggetto usa `Array.isArray`.

```js
console.log(typeof 'ciao', typeof 42, typeof true, typeof undefined)
console.log(typeof null, typeof [], typeof {}, typeof (() => 1))
```

```uscita
string number boolean undefined
object object object function
```

## Conoscere i tipi primitivi {#tipi-primitivi}
sintassi: string · number · bigint · boolean · undefined · null · symbol
cosa: Sono sette tipi di valore semplici e immutabili. Tutto il resto, array e funzioni compresi, è un oggetto.
cerca: primitivi tipi string number boolean tipi base dati
livello: base
vedi: js.typeof-tipo, js.bigint-grandi, js.symbol-unico
ex: pl:javascript/js-cap2-variabili-tipi#4

```js
const valori = ['testo', 3.14, 10n, true, undefined, null, Symbol('id')]
for (const v of valori) console.log(typeof v)
```

```uscita
string
number
bigint
boolean
undefined
object
symbol
```

## Distinguere null e undefined {#null-undefined}
sintassi: let a · let b = null
cosa: `undefined` è il valore di una variabile non assegnata; `null` è un’assenza scelta di proposito dal programmatore.
cerca: nullo vuoto assenza valore non definito undefined null differenza
concetto: variabile.nullo
livello: base
vedi: js.controlla-nullo
ex: pl:javascript/js-cap2-variabili-tipi#10

```js
let nonAssegnata
const vuota = null
console.log(nonAssegnata, vuota)
console.log(nonAssegnata == vuota, nonAssegnata === vuota)
```

```uscita
undefined null
true false
```

## Controllare se un valore manca {#controlla-nullo}
sintassi: valore == null
cosa: `== null` è vero solo per `null` e `undefined`, e falso per `0`, `''` e `false`. È l’unico uso comune di `==`.
cerca: null undefined controllo mancante vuoto esiste is null
concetto: variabile.controlla-nullo
livello: base
vedi: js.valore-riserva

```js
const valori = [null, undefined, 0, '']
for (const v of valori) console.log(v == null)
```

```uscita
true
true
false
false
```

## Convertire un testo in numero {#testo-in-numero}
sintassi: Number(testo)
cosa: Converte un testo in numero. Se non è un numero valido restituisce `NaN`; un testo vuoto vale `0`.
cerca: parse stringa numero Number NaN convertire intero decimale
concetto: variabile.testo-in-numero
livello: base
vedi: js.parse-int
ex: pl:javascript/js-cap2-conversioni#1

`Number('12px')` dà `NaN`, mentre `parseInt('12px')` legge le cifre iniziali e dà `12`.

```js
console.log(Number('42'), Number('3.5'), Number(''), Number('12px'))
console.log(+'7', parseInt('12px'))
```

```uscita
42 3.5 0 NaN
7 12
```

## Convertire un numero in testo {#numero-in-testo}
sintassi: String(numero) · numero.toString(base)
cosa: Trasforma un numero in testo. `toString(16)` o `toString(2)` lo scrive in esadecimale o binario.
cerca: stringa toString esadecimale binario base convertire cifre
concetto: variabile.numero-in-testo
livello: base
ex: pl:javascript/js-cap2-conversioni#2

```js
const n = 255
console.log(String(n), n.toString(), `${n}`)
console.log(n.toString(16), n.toString(2))
```

```uscita
255 255 255
ff 11111111
```

## Convertire un valore in booleano {#in-booleano}
sintassi: Boolean(valore) · !!valore
cosa: Restituisce `true` o `false` secondo le regole dei valori truthy e falsy. Il doppio `!!` fa la stessa cosa in breve.
cerca: boolean true false bool conversione vero falso doppio not
concetto: variabile.converti-tipo
livello: base
vedi: js.truthy-falsy
ex: pl:javascript/js-cap2-conversioni#3

Il testo `'0'` e l’array vuoto `[]` sono veri: solo i valori falsy dell’elenco danno `false`.

```js
console.log(Boolean('ciao'), Boolean(''), !!0, !!'0', Boolean([]))
```

```uscita
true false false true true
```

## Capire le conversioni automatiche tra tipi {#coercizione}
sintassi: '5' + 1 · '5' - 1
cosa: Con `+`, se un lato è testo, vince la concatenazione; con `-`, `*` e `/` i testi diventano numeri. Se non vuoi sorprese, converti da solo.
cerca: coercizione implicita type coercion testo numero somma concatenazione sorpresa
livello: medio
vedi: js.testo-in-numero

```js
console.log('5' + 1, '5' - 1, '5' * '2')
console.log(1 + null, 1 + undefined)
```

```uscita
51 4 10
1 NaN
```

## Riconoscere i valori truthy e falsy {#truthy-falsy}
sintassi: false · 0 · -0 · 0n · '' · null · undefined · NaN
cosa: In una condizione questi otto valori contano come falso; tutto il resto, `'0'`, `[]` e `{}` compresi, conta come vero.
cerca: falsy truthy falso vero condizione if valori booleano
livello: base
vedi: js.in-booleano
ex: pl:javascript/js-cap2-conversioni#7

```js
const valori = [false, 0, -0, 0n, '', null, undefined, NaN, 'a', [], {}]
console.log(valori.filter(Boolean))
```

```uscita
[ 'a', [], {} ]
```

## Creare un identificatore unico con Symbol {#symbol-unico}
sintassi: Symbol(descrizione)
cosa: Ogni chiamata crea un valore diverso da tutti gli altri, anche con la stessa descrizione. Si usa come chiave di proprietà che non può scontrarsi con altre.
cerca: symbol simbolo chiave unica descrizione Symbol.for registro
livello: avanzato
vedi: js.meta-simbolo-registro, js.simbolo-chiave
ex: pl:javascript/js-cap2-variabili-tipi#9

`Symbol.for('nome')` invece restituisce sempre lo stesso simbolo per quel nome.

```js
const a = Symbol('id')
const b = Symbol('id')
console.log(a === b, a.description)
console.log(Symbol.for('x') === Symbol.for('x'))
```

```uscita
false id
true
```

## Calcolare con numeri molto grandi (BigInt) {#bigint-grandi}
sintassi: 123n · BigInt(valore)
cosa: Gli interi con la `n` finale non hanno limite di grandezza. `Number` perde precisione sopra `Number.MAX_SAFE_INTEGER`.
cerca: bigint intero grande precisione overflow MAX_SAFE_INTEGER suffisso n
livello: avanzato
ex: pl:javascript/js-cap2-variabili-tipi#7

Non puoi mescolare `BigInt` e `Number` in un calcolo: `1n + 1` dà un errore.

```js
const grande = 2n ** 64n
console.log(grande, typeof grande)
console.log(Number.MAX_SAFE_INTEGER + 2, BigInt(Number.MAX_SAFE_INTEGER) + 2n)
```

```uscita
18446744073709551616n bigint
9007199254740992 9007199254740993n
```

## Limitare una variabile a un blocco {#ambito-blocco}
sintassi: { let nome = valore }
cosa: `let` e `const` esistono solo dentro le graffe in cui sono scritte: un `if`, un ciclo, una funzione o un blocco libero.
cerca: scope ambito visibilità blocco graffe locale globale
livello: base
vedi: js.tdz-errore
ex: pl:javascript/js-cap6-funzioni#5

```js
{
  const segreto = 42
  console.log(segreto)
}
console.log(typeof segreto)
```

```uscita
42
undefined
```

## Usare una variabile prima di dichiararla {#tdz-errore}
sintassi: Cannot access 'nome' before initialization
cosa: Tra l’inizio del blocco e la riga con `let` o `const` la variabile esiste ma non è utilizzabile: leggerla lancia un `ReferenceError`.
cerca: tdz temporal dead zone hoisting before initialization ReferenceError ordine
livello: medio
ex: rp:errori/2#4

La soluzione è spostare la dichiarazione sopra il primo uso.

```js
try {
  console.log(prezzo)
  let prezzo = 10
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
Cannot access 'prezzo' before initialization
```

## Scambiare due variabili {#scambia-variabili}
sintassi: ;[a, b] = [b, a]
cosa: Scambia i valori di due variabili con la destrutturazione, senza una variabile d’appoggio.
cerca: swap invertire scambio valori destrutturazione temporanea
livello: medio
vedi: js.destruttura-array

Senza punto e virgola in fondo alla riga prima, l’istruzione comincerebbe con `[` e si unirebbe alla precedente: per questo il `;` iniziale.

```js
let a = 1
let b = 2
;[a, b] = [b, a]
console.log(a, b)
```

```uscita
2 1
```

## Scegliere i nomi delle variabili {#nomi-variabili}
sintassi: camelCase · MAX_VALORE · $elemento · _privato
cosa: I nomi possono contenere lettere (anche accentate), cifre, `_` e `$`, ma non cominciare con una cifra. Per convenzione: `camelCase` per le variabili, maiuscolo per le costanti fisse.
cerca: identificatori nomi convenzioni camelCase maiuscolo parole riservate naming
livello: base

```js
const nomeCompleto = 'Anna Bianchi'
const _privato = 1
const $elemento = 2
const città = 'Roma'
const MAX_TENTATIVI = 3
console.log(nomeCompleto, _privato, $elemento, città, MAX_TENTATIVI)
```

```uscita
Anna Bianchi 1 2 Roma 3
```

## Raggiungere l’oggetto globale {#global-this}
sintassi: globalThis
cosa: Un nome che indica l’oggetto globale in qualunque ambiente: nel browser è `window`, in Node è `global`.
cerca: global globale window self ambiente universale variabili globali
livello: avanzato

Le proprietà aggiunte a `globalThis` diventano variabili globali: tienile al minimo.

```js
globalThis.versione = 3
console.log(versione, typeof globalThis.setTimeout)
```

```uscita
3 function
```

## Scrivere numeri in altre basi {#numeri-letterali}
sintassi: 0xff · 0b1010 · 0o17 · 1_000 · 1e3
cosa: Prefissi `0x`, `0b` e `0o` per esadecimale, binario e ottale; il trattino basso separa le cifre; la `e` indica l’esponente.
cerca: esadecimale binario ottale separatore migliaia notazione scientifica letterali
livello: medio

```js
console.log(1_000_000, 0xff, 0b1010, 0o17, 1e3, 0.5)
```

```uscita
1000000 255 10 15 1000 0.5
```

## Definire un elenco di valori fissi {#enum-freeze}
sintassi: Object.freeze({ A: 'a', B: 'b' })
cosa: JavaScript non ha le enumerazioni: si usa un oggetto congelato, che non accetta più modifiche.
cerca: enum enumerazione costanti stati freeze oggetto congelato valori fissi
concetto: variabile.enumerazione
livello: medio
vedi: js.const-costante

In un file non rigoroso la modifica viene ignorata in silenzio; nei moduli ES lancia un `TypeError`.

```js
const Stato = Object.freeze({ ATTIVO: 'attivo', SOSPESO: 'sospeso' })
try {
  Stato.ATTIVO = 'altro'
} catch (errore) {
  console.log(errore.name)
}
console.log(Stato.ATTIVO, Object.values(Stato))
```

```uscita
TypeError
attivo [ 'attivo', 'sospeso' ]
```
