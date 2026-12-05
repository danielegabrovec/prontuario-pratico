---
argomento: tipi-base
titolo: Tipi di base
intro: Annotazioni, inferenza, primitivi, array, tuple e i tipi speciali any, unknown, never e void.
---

## Annotare il tipo di una variabile {#annotazione-variabile}
sintassi: let nome: tipo = valore
cosa: Dopo il nome scrivi due punti e il tipo: il compilatore rifiuta ogni valore di un altro tipo.
cerca: annotazione type annotation dichiarare variabile tipo esplicito due punti
concetto: variabile.dichiara
livello: base
prova: esegui
vedi: ts.inferenza, ts.tipi-primitivi

```ts
let eta: number = 30
const nome: string = 'Anna'
let attiva: boolean = true
eta = 31
console.log(nome, eta, attiva)
```

```uscita
Anna 31 true
```

## Lasciare dedurre il tipo {#inferenza}
sintassi: let nome = valore
cosa: Se inizializzi la variabile, TypeScript ricava il tipo dal valore: l’annotazione non serve.
cerca: inferenza type inference dedurre automatico tipo implicito inferito
concetto: variabile.tipo-inferito
livello: base
prova: esegui
vedi: ts.annotazione-variabile, ts.const-tipo-preciso

Annota solo quando il valore iniziale non è sufficiente, per esempio con `let x: string | null = null`.

```ts
let citta = 'Roma'
const numeri = [1, 2, 3]
const copia: string = citta
const somma: number = numeri.reduce((a, b) => a + b, 0)
console.log(copia, somma)
```

```uscita
Roma 6
```

## Capire perché const ha un tipo più preciso {#const-tipo-preciso}
sintassi: const x = 'a'
cosa: Una `const` primitiva ha il tipo del suo valore esatto; una `let` ha il tipo generale, perché può cambiare.
cerca: widening letterale const let string restringere tipo letterale inferenza
concetto: variabile.costante
livello: medio
atteso: errore
vedi: ts.tipo-letterale, ts.inferenza

Errore: il tipo `string` non è assegnabile al tipo `"a"`, perché `variabile` è stata dedotta come `string`.

```ts
const fisso = 'a'
let variabile = 'a'
const uno: 'a' = fisso
const due: 'a' = variabile
console.log(uno, due)
```

## Tipi string, number e boolean {#tipi-primitivi}
sintassi: string · number · boolean
cosa: I tre tipi primitivi più usati: testo, numeri (interi e decimali insieme) e vero o falso.
cerca: primitivi string number boolean testo numero booleano tipi base
livello: base
prova: esegui
vedi: ts.bigint-symbol

Scrivi sempre il nome minuscolo: `String` e `Number` indicano gli oggetti involucro e non servono quasi mai.

```ts
const testo: string = 'ciao'
const intero: number = 42
const decimale: number = 3.14
const maiuscolo: boolean = testo === testo.toUpperCase()
console.log(typeof testo, typeof intero, typeof decimale, typeof maiuscolo)
```

```uscita
string number number boolean
```

## Usare numeri grandi (bigint) e simboli {#bigint-symbol}
sintassi: bigint · symbol
cosa: `bigint` rappresenta interi oltre il limite di `number`; `symbol` crea un identificatore unico.
cerca: bigint symbol BigInt Symbol numero enorme identificatore unico primitivi
livello: avanzato
prova: esegui
vedi: ts.tipi-primitivi

I `bigint` non si mescolano con i `number` nelle operazioni: `1n + 1` è un errore.

```ts
const grande: bigint = 9007199254740993n
const chiave: symbol = Symbol('contatto')
console.log(grande + 1n, chiave.description)
```

```uscita
9007199254740994n contatto
```

## Tipizzare un array {#array-tipo}
sintassi: tipo[] oppure Array<tipo>
cosa: Un array contiene elementi tutti dello stesso tipo; le due scritture sono equivalenti.
cerca: array lista elenco tipo[] Array generico vettore elementi
concetto: lista.crea
livello: base
prova: esegui
vedi: ts.array-sola-lettura, ts.matrice

Si preferisce `tipo[]` per i tipi semplici e `Array<…>` quando il tipo interno è lungo.

```ts
const nomi: string[] = ['Anna', 'Marco']
const eta: Array<number> = [34, 41]
nomi.push('Giulia')
console.log(nomi.length, eta[0])
```

```uscita
3 34
```

## Rendere un array di sola lettura {#array-sola-lettura}
sintassi: readonly tipo[]
cosa: Un array `readonly` si legge ma non si modifica: `push`, `pop` e le assegnazioni agli indici danno errore.
cerca: readonly ReadonlyArray immutabile sola lettura non modificabile array costante
concetto: lista.sola-lettura
livello: base
atteso: errore
vedi: ts.array-tipo, ts.as-const

Errore: la proprietà `push` non esiste sul tipo `readonly string[]`. La protezione vale solo per il compilatore: a runtime l’array resta modificabile.

```ts
const giorni: readonly string[] = ['lun', 'mar', 'mer']
console.log(giorni.length)
giorni.push('gio')
```

## Tipizzare una matrice {#matrice}
sintassi: tipo[][]
cosa: Un array di array: ogni riga è un `number[]` e la matrice è un `number[][]`.
cerca: matrice griglia tabella array bidimensionale 2D righe colonne
livello: base
prova: esegui
vedi: ts.array-tipo, ts.tupla

```ts
const griglia: number[][] = [[1, 2], [3, 4]]
griglia[1][0] = 9
console.log(griglia, griglia[1][0])
```

```uscita
[ [ 1, 2 ], [ 9, 4 ] ] 9
```

## Raggruppare valori in una tupla {#tupla}
sintassi: [tipo1, tipo2, …]
cosa: Una tupla è un array di lunghezza fissa in cui ogni posizione ha il suo tipo.
cerca: tuple coppia array fisso posizione tipi diversi destrutturazione
concetto: variabile.tupla
livello: base
prova: esegui
vedi: ts.tupla-etichette, ts.ritorno-tupla

Scrivere `['Anna', 34]` senza annotazione dà un `(string | number)[]`: la tupla va dichiarata.

```ts
const contatto: [string, number] = ['Anna', 34]
const [nome, eta] = contatto
console.log(nome.toUpperCase(), eta + 1)
```

```uscita
ANNA 35
```

## Dare etichette e valori facoltativi a una tupla {#tupla-etichette}
sintassi: [nome: tipo, altro?: tipo]
cosa: Le etichette documentano ogni posizione; il punto interrogativo rende facoltativo l’ultimo elemento.
cerca: tuple etichettate labeled optional facoltativo elemento coppia documentare
livello: medio
prova: esegui
vedi: ts.tupla

```ts
type Voce = [nome: string, chiamate: number, preferito?: boolean]
const anna: Voce = ['Anna', 12]
const paolo: Voce = ['Paolo', 3, true]
console.log(anna.length, paolo[2])
```

```uscita
2 true
```

## Spegnere i controlli con any {#any}
sintassi: let x: any
cosa: Un valore `any` accetta tutto e permette qualsiasi operazione: il compilatore non controlla più niente.
cerca: any qualsiasi tipo disattivare controlli escape hatch pericoloso JSON.parse
livello: base
vedi: ts.unknown, ts.noimplicitany

Il codice compila ma lancia un errore a runtime, perché una stringa non ha `toFixed`. Preferisci `unknown`.

```ts
const valore: any = '42'
console.log(valore.toFixed(1))
```

## Accettare un valore da verificare con unknown {#unknown}
sintassi: let x: unknown
cosa: Accetta qualsiasi valore ma non si può usare finché non lo restringi con un controllo.
cerca: unknown sconosciuto sicuro any alternativa restringere typeof dati esterni TS18046
livello: base
prova: esegui
vedi: ts.any, ts.restringi-typeof

Usa `unknown` per i dati che arrivano da fuori: JSON, input dell’utente, risposte di rete.

```ts
const valore: unknown = JSON.parse('"ciao"')
if (typeof valore === 'string') {
  console.log(valore.toUpperCase())
}
```

```uscita
CIAO
```

## Vietare i parametri senza tipo (noImplicitAny) {#noimplicitany}
sintassi: "noImplicitAny": true
cosa: Con `strict` un parametro senza tipo e senza valore predefinito è un errore, invece di diventare `any` in silenzio.
cerca: noImplicitAny implicito parametro senza tipo strict errore TS7006
livello: base
atteso: errore
vedi: ts.any, ts.tsc-strict

Errore: il parametro `n` ha implicitamente un tipo `any`. Scrivi `n: number`.

```ts
function raddoppia(n) {
  return n * 2
}
console.log(raddoppia(4))
```

## Rappresentare l’impossibile con never {#never}
sintassi: function f(): never
cosa: `never` è il tipo di ciò che non arriva mai: una funzione che lancia sempre un errore o un ramo impossibile.
cerca: never impossibile throw non ritorna ramo irraggiungibile bottom
livello: medio
prova: esegui
vedi: ts.void, ts.esaustivita-never

Dopo una chiamata a una funzione `never`, il compilatore sa che il codice seguente non viene raggiunto con quel valore.

```ts
function fallisci(messaggio: string): never {
  throw new Error(messaggio)
}
function leggi(valore: string | null): string {
  if (valore === null) fallisci('manca il valore')
  return valore.trim()
}
console.log(leggi('  ciao '))
```

```uscita
ciao
```

## Dichiarare una funzione senza risultato con void {#void}
sintassi: function f(): void
cosa: Indica una funzione che non restituisce niente di utile: serve solo per i suoi effetti.
cerca: void ritorno nessun valore procedura effetti collaterali undefined
livello: base
prova: esegui
vedi: ts.never, ts.void-callback

```ts
function stampa(testo: string): void {
  console.log(testo)
}
const risultato = stampa('ciao')
console.log(risultato)
```

```uscita
ciao
undefined
```

## Gestire null e undefined con strictNullChecks {#null-undefined}
sintassi: tipo | null | undefined
cosa: Con `strict` i valori `null` e `undefined` non rientrano negli altri tipi: se possono mancare, lo scrivi nel tipo.
cerca: null undefined strictNullChecks assenza valore opzionale nullable ?. ??
concetto: variabile.nullo
livello: base
prova: esegui
vedi: ts.strictnullchecks, ts.restringi-uguaglianza

`?.` e `??` sono i due strumenti per lavorare con i valori che possono mancare.

```ts
function lunghezza(testo: string | null | undefined): number {
  return testo?.length ?? 0
}
console.log(lunghezza('Roma'), lunghezza(null), lunghezza(undefined))
```

```uscita
4 0 0
```

## Vietare null con strictNullChecks {#strictnullchecks}
sintassi: "strictNullChecks": true
cosa: Con questa opzione, inclusa in `strict`, assegnare `null` a un tipo che non lo prevede è un errore.
cerca: strictNullChecks null non assegnabile errore TS2322 possibly null
livello: base
atteso: errore
vedi: ts.null-undefined

Errore: il tipo `null` non è assegnabile al tipo `string`.

```ts
const citta: string = null
console.log(citta)
```

## Tipi letterali {#tipo-letterale}
sintassi: let x: 'valore' · let n: 3 · let b: true
cosa: Un valore preciso può essere usato come tipo: la variabile accetta solo quel valore.
cerca: literal type letterale valore esatto costante stringa numero true
livello: base
prova: esegui
vedi: ts.unione-letterali, ts.const-tipo-preciso

```ts
const lingua: 'it' = 'it'
const tre: 3 = 3
const vero: true = true
console.log(lingua, tre, vero)
```

```uscita
it 3 true
```

## Fissare i valori con as const {#as-const}
sintassi: valore as const
cosa: Trasforma un valore in letterale e di sola lettura: i testi diventano tipi precisi e gli array tuple `readonly`.
cerca: as const asserzione const letterale readonly immutabile costante oggetto array
livello: base
prova: esegui
vedi: ts.array-sola-lettura, ts.ricetta-enum-unione

Vale solo per i tipi: non congela l’oggetto a runtime, per quello serve `Object.freeze`.

```ts
const impostazioni = { tema: 'scuro', porta: 8080 } as const
const tema: 'scuro' = impostazioni.tema
console.log(tema, impostazioni.porta)
```

```uscita
scuro 8080
```

## Ricavare un tipo da un valore {#tipo-da-valore}
sintassi: type T = typeof valore
cosa: `typeof` in posizione di tipo restituisce il tipo di una variabile già scritta, senza ripeterlo a mano.
cerca: typeof tipo di variabile ricavare derivare tipo da oggetto esistente
livello: base
prova: esegui
vedi: ts.ricetta-chiavi-oggetto, ts.keyof

Non confonderlo con `typeof` di JavaScript, che restituisce un testo a runtime.

```ts
const contatto = { nome: 'Anna', eta: 34 }
type Contatto = typeof contatto
const altro: Contatto = { nome: 'Marco', eta: 41 }
console.log(altro.nome)
```

```uscita
Marco
```

## Accettare qualsiasi oggetto {#tipo-object}
sintassi: valore: object
cosa: Il tipo `object` accetta oggetti, array e funzioni, ma rifiuta numeri, testi, booleani, `null` e `undefined`.
cerca: object tipo oggetto generico non primitivo Object {} differenza
livello: avanzato
prova: esegui
vedi: ts.interface

Non usare `Object` con la maiuscola, né `{}`: accettano anche testi e numeri (`{}` esclude solo `null` e `undefined`).

```ts
function conta(valore: object): number {
  return Object.keys(valore).length
}
console.log(conta({ a: 1, b: 2 }), conta([1, 2, 3]))
```

```uscita
2 3
```
