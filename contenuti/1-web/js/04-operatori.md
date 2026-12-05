---
argomento: operatori
titolo: Operatori
intro: Calcoli, confronti, operatori logici, valori di riserva, spread e destrutturazione.
---

## Fare calcoli con gli operatori aritmetici {#aritmetici}
sintassi: a + b · a - b · a * b · a / b · a ** b
cosa: Le quattro operazioni più la potenza `**`. La divisione non è mai «intera»: `7 / 2` dà `3.5`, e per la parte intera serve `Math.trunc`.
cerca: somma sottrazione moltiplicazione divisione potenza matematica calcoli esponente
concetto: operatore.aritmetici
livello: base
ex: pl:javascript/js-cap2-operatori#1

```js
console.log(7 + 2, 7 - 2, 7 * 2, 7 / 2, 2 ** 10)
console.log(Math.trunc(7 / 2))
```

```uscita
9 5 14 3.5 1024
3
```

## Calcolare il resto di una divisione {#resto}
sintassi: a % b
cosa: Restituisce il resto della divisione. Con un dividendo negativo il resto è negativo: `-7 % 3` vale `-1`.
cerca: modulo resto divisione modulus percento pari dispari ciclico
concetto: operatore.resto
livello: base
vedi: js.numero-pari
ex: pl:javascript/js-cap2-operatori#2

```js
console.log(7 % 3, 10 % 2, -7 % 3)
```

```uscita
1 0 -1
```

## Aumentare o diminuire di uno {#incrementa}
sintassi: n++ · ++n · n-- · --n
cosa: Aggiunge o toglie uno. Scritto dopo, `n++` restituisce il valore di prima; scritto prima, `++n` quello di dopo.
cerca: incremento decremento contatore plus plus piu piu aumenta diminuisci
concetto: operatore.incrementa
livello: base
ex: pl:javascript/js-cap2-operatori#4

```js
let n = 5
console.log(n++, n)
console.log(++n, n)
n--
console.log(n)
```

```uscita
5 6
7 7
6
```

## Modificare una variabile con un’operazione {#assegnazione-composta}
sintassi: x += 5 · x -= 5 · x *= 2 · x /= 2 · x %= 3 · x **= 2
cosa: Applica l’operazione e riassegna il risultato alla stessa variabile: `x += 5` equivale a `x = x + 5`.
cerca: assegnazione composta piu uguale scorciatoia aggiorna accumula
livello: base
ex: pl:javascript/js-cap2-operatori#5

```js
let totale = 10
totale += 5
totale *= 2
totale -= 4
totale /= 2
totale %= 7
totale **= 2
console.log(totale)
```

```uscita
36
```

## Confrontare con === {#uguale-stretto}
sintassi: a === b · a !== b
cosa: Vero solo se i valori sono uguali e dello stesso tipo, senza conversioni. È il confronto da usare di default.
cerca: uguale uguaglianza stretta strict equality diverso tipo confronto
concetto: operatore.confronto
livello: base
vedi: js.uguale-lasco
ex: pl:javascript/js-cap2-operatori#6

```js
console.log(1 === 1, 1 === '1', 'a' !== 'b', null === undefined)
```

```uscita
true false true false
```

## Evitare il confronto lasco == {#uguale-lasco}
sintassi: a == b · a != b
cosa: Prima di confrontare converte i tipi, con risultati poco intuitivi. L’unico uso utile è `valore == null`, che vale per `null` e `undefined`.
cerca: uguaglianza lasca loose coercizione == diverso trappola confronto
livello: medio
vedi: js.uguale-stretto, js.controlla-nullo
ex: pl:javascript/js-cap2-operatori#7

```js
console.log(1 == '1', 0 == '', null == undefined)
console.log(null == 0, [] == false, NaN == NaN)
```

```uscita
true true true
false true false
```

## Confrontare numeri e testi con < e > {#confronto-ordine}
sintassi: a < b · a <= b · a > b · a >= b
cosa: Due numeri si confrontano per valore, due testi carattere per carattere secondo il codice Unicode: le maiuscole vengono prima delle minuscole e `é` dopo `f`.
cerca: maggiore minore confronto testi ordine alfabetico unicode stringhe numeri
livello: medio
vedi: js.locale-compare
ex: pl:javascript/js-cap2-operatori#8

Per ordinare testi nella lingua dell’utente usa `localeCompare`.

```js
console.log(10 < 9, '10' < '9', '10' < 9)
console.log('Z' < 'a', 'é' < 'f')
```

```uscita
false true false
true false
```

## Confrontare il contenuto di due oggetti {#confronta-oggetti}
sintassi: JSON.stringify(a) === JSON.stringify(b)
cosa: `===` su oggetti confronta i riferimenti, non il contenuto. Per un confronto semplice converti entrambi in testo JSON.
cerca: deep equal uguaglianza profonda oggetti array confronto contenuto isEqual
concetto: operatore.uguaglianza-profonda
livello: medio
vedi: js.coll-array-uguali, js.assert-deep-equal

Il trucco dipende dall’ordine delle chiavi e perde `undefined`, funzioni e date. Per casi seri usa `assert.deepStrictEqual` di Node o una libreria.

```js
const a = { nome: 'Anna', eta: 30 }
const b = { nome: 'Anna', eta: 30 }
console.log(a === b)
console.log(JSON.stringify(a) === JSON.stringify(b))
```

```uscita
false
true
```

## Confrontare con Object.is {#object-is}
sintassi: Object.is(a, b)
cosa: Come `===`, ma considera `NaN` uguale a se stesso e distingue `0` da `-0`.
cerca: NaN uguale zero negativo confronto stretto Object.is differenza
livello: avanzato

```js
console.log(NaN === NaN, Object.is(NaN, NaN))
console.log(0 === -0, Object.is(0, -0))
```

```uscita
false true
true false
```

## Combinare condizioni con &&, || e ! {#logici}
sintassi: a && b · a || b · !a
cosa: E, o, non. `&&` e `||` si fermano appena sanno il risultato e restituiscono uno dei due valori, non per forza un booleano.
cerca: and or not e o negazione cortocircuito logici booleani
concetto: operatore.logici
livello: base
vedi: js.cortocircuito
ex: pl:javascript/js-cap2-operatori#9

```js
console.log(true && false, true || false, !true)
console.log('Anna' && 'Marco', '' || 'predefinito', 0 && 'x')
```

```uscita
false true false
Marco predefinito 0
```

## Usare un valore di riserva con ?? {#valore-riserva}
sintassi: valore ?? riserva
cosa: Restituisce la riserva solo se il valore è `null` o `undefined`. A differenza di `||`, tiene `0`, `''` e `false`.
cerca: default predefinito nullish coalescing riserva fallback null undefined
concetto: variabile.valore-riserva
livello: base
da: ES2020
vedi: js.accesso-sicuro, js.assegnazione-logica
ex: pl:javascript/js-cap2-operatori#10

```js
const quantita = 0
console.log(quantita || 10, quantita ?? 10)
console.log(null ?? 'riserva', undefined ?? 'riserva')
```

```uscita
10 0
riserva riserva
```

## Leggere una proprietà che può mancare con ?. {#accesso-sicuro}
sintassi: oggetto?.proprietà · oggetto?.[chiave] · funzione?.()
cosa: Se la parte a sinistra è `null` o `undefined` si ferma e restituisce `undefined`, invece di lanciare un errore.
cerca: optional chaining opzionale proprietà annidata null undefined punto interrogativo sicuro
concetto: variabile.accesso-sicuro
livello: base
da: ES2020
vedi: js.valore-riserva
ex: pl:javascript/js-cap2-operatori#10

```js
const contatto = { nome: 'Anna', indirizzo: null }
console.log(contatto.indirizzo?.citta)
console.log(contatto.telefoni?.[0], contatto.saluta?.())
```

```uscita
undefined
undefined undefined
```

## Assegnare solo se serve con ??= {#assegnazione-logica}
sintassi: x ??= valore · x ||= valore · x &&= valore
cosa: Assegna solo quando la condizione lo permette: `??=` se `x` è nullo, `||=` se è falsy, `&&=` se è truthy.
cerca: assegnazione logica nullish default impostare solo se vuoto opzioni
livello: medio
da: ES2021
vedi: js.valore-riserva

```js
const opzioni = { tema: null, passo: 0, titolo: 'Rubrica' }
opzioni.tema ??= 'chiaro'
opzioni.passo ||= 10
opzioni.titolo &&= opzioni.titolo.toUpperCase()
console.log(opzioni)
```

```uscita
{ tema: 'chiaro', passo: 10, titolo: 'RUBRICA' }
```

## Scegliere un valore in una riga {#ternario}
sintassi: condizione ? valoreSeVera : valoreSeFalsa
cosa: L’operatore ternario è un `if` che restituisce un valore, adatto a scegliere tra due alternative semplici.
cerca: ternario condizionale if else operatore punto interrogativo due punti inline
concetto: operatore.ternario
livello: base
vedi: js.ternario-annidato
ex: rp:js/2#4

```js
const eta = 20
const categoria = eta >= 18 ? 'adulto' : 'minorenne'
console.log(categoria)
```

```uscita
adulto
```

## Spargere un array con lo spread {#spread-array}
sintassi: [...a, ...b] · funzione(...elenco)
cosa: I tre puntini «aprono» un array nei suoi elementi: per unire array, copiarne uno o passarlo come argomenti separati.
cerca: spread operator tre puntini unire copiare array argomenti concatenare
livello: base
vedi: js.spread-oggetto, js.rest-parametri
ex: pl:javascript/js-cap6-funzioni#3

```js
const a = [1, 2]
const b = [3, 4]
console.log([...a, ...b, 5])
console.log(Math.max(...b))
```

```uscita
[ 1, 2, 3, 4, 5 ]
4
```

## Copiare e unire oggetti con lo spread {#spread-oggetto}
sintassi: { ...oggetto, campo: valore }
cosa: Copia le proprietà in un nuovo oggetto. Quelle scritte dopo sovrascrivono le precedenti: è il modo di «cambiare un campo» senza modificare l’originale.
cerca: spread oggetto copia unire merge assign aggiornare immutabile clone superficiale
livello: base
vedi: js.copia-profonda
ex: rp:js/7#3

La copia è superficiale: gli oggetti annidati restano condivisi.

```js
const base = { nome: 'Anna', citta: 'Roma' }
const aggiornato = { ...base, citta: 'Milano', eta: 34 }
console.log(aggiornato)
```

```uscita
{ nome: 'Anna', citta: 'Milano', eta: 34 }
```

## Estrarre valori da un array {#destruttura-array}
sintassi: const [a, b = predefinito, , d] = array
cosa: Assegna gli elementi di un array a più variabili in una riga; una virgola vuota salta un elemento, `=` dà un valore se manca.
cerca: destrutturazione array destructuring assegnare più variabili estrarre posizione
concetto: variabile.destruttura
livello: base
ex: pl:javascript/js-moduli-collezioni#3

```js
const [primo, secondo, , quarto = 'x'] = ['a', 'b', 'c']
console.log(primo, secondo, quarto)
```

```uscita
a b x
```

## Estrarre campi da un oggetto {#destruttura-oggetto}
sintassi: const { campo, altro: nuovoNome, mancante = predefinito } = oggetto
cosa: Crea variabili con i valori dei campi. Con `:` le rinomini, con `=` dai un predefinito ai campi che mancano.
cerca: destrutturazione oggetto destructuring campi rinominare alias predefinito proprietà
concetto: variabile.destruttura
livello: base
vedi: js.destruttura-parametri
ex: rp:js/7#2

```js
const contatto = { nome: 'Anna', citta: 'Roma', eta: 34 }
const { nome, citta: luogo, telefono = 'n.d.' } = contatto
console.log(nome, luogo, telefono)
```

```uscita
Anna Roma n.d.
```

## Raccogliere il resto con rest {#destruttura-resto}
sintassi: const [primo, ...altri] = array · const { campo, ...resto } = oggetto
cosa: In una destrutturazione i tre puntini raccolgono tutto ciò che rimane in un nuovo array o oggetto. Devono venire per ultimi.
cerca: rest resto destrutturazione escludere campo omettere proprietà rimanenti
livello: medio
vedi: js.rest-parametri

```js
const [primo, ...altri] = [1, 2, 3, 4]
const { nome, ...resto } = { nome: 'Anna', eta: 34, citta: 'Roma' }
console.log(primo, altri, nome, resto)
```

```uscita
1 [ 2, 3, 4 ] Anna { eta: 34, citta: 'Roma' }
```

## Lavorare sui bit {#operatori-bit}
sintassi: a & b · a | b · a ^ b · a << n · a >> n
cosa: AND, OR, XOR e scorrimenti sui bit di un intero a 32 bit. Utili per i permessi combinati in un solo numero.
cerca: bitwise bit maschera flag permessi shift binario xor
concetto: operatore.bit
livello: avanzato

```js
const LETTURA = 1
const SCRITTURA = 2
const permessi = LETTURA | SCRITTURA
console.log(permessi, (permessi & SCRITTURA) !== 0, permessi ^ LETTURA)
console.log(1 << 3, 16 >> 2)
```

```uscita
3 true 2
8 4
```

## Capire la precedenza degli operatori {#precedenza}
sintassi: (a + b) * c
cosa: Prima `**`, poi `*` e `/`, poi `+` e `-`. Le parentesi cambiano l’ordine. Con numeri e testi mescolati si va da sinistra a destra.
cerca: precedenza priorità parentesi ordine operazioni associatività
livello: medio

```js
console.log(2 + 3 * 4, (2 + 3) * 4, 2 ** 3 ** 2)
console.log(1 + 2 + '3', '1' + 2 + 3)
```

```uscita
14 20 512
33 123
```

## Evitare il confronto a catena 1 < x < 3 {#confronto-catena}
sintassi: a < b && b < c
cosa: `1 < x < 3` non verifica un intervallo: confronta il risultato del primo confronto, un booleano, con `3`. Scrivi due confronti uniti da `&&`.
cerca: intervallo tra range doppio confronto catena trappola compreso
livello: medio

```js
console.log(1 < 2 < 3, 3 > 2 > 1)
console.log(3 > 2 && 2 > 1)
```

```uscita
true false
true
```
