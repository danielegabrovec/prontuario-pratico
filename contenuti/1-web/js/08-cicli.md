---
argomento: cicli
titolo: Cicli
intro: Ripetere istruzioni con for, while e for…of, uscire dal ciclo e scorrere array e oggetti.
---

## Ripetere un numero di volte con for {#for-classico}
sintassi: for (let i = 0; i < n; i++) { … }
cosa: Il ciclo classico ha tre parti: inizio, condizione di prosecuzione e passo. Il corpo si ripete finché la condizione è vera.
cerca: for ciclo contatore ripetere n volte indice iterazione
concetto: ciclo.per
livello: base
vedi: js.for-of, js.for-indietro-salti
ex: rp:js/8#6

```js
for (let i = 1; i <= 3; i++) {
  console.log(`giro ${i}`)
}
```

```uscita
giro 1
giro 2
giro 3
```

## Scorrere gli elementi di un array con for…of {#for-of}
sintassi: for (const elemento of elenco) { … }
cosa: Prende uno alla volta i valori di un array, di un testo, di una `Map` o di un `Set`, senza gestire indici.
cerca: for of iterare scorrere array elementi valori ciclo foreach
concetto: ciclo.per-ogni
livello: base
vedi: js.for-in, js.for-each
ex: rp:js/8#5

```js
const nomi = ['Anna', 'Marco', 'Giulia']
for (const nome of nomi) {
  console.log(nome)
}
```

```uscita
Anna
Marco
Giulia
```

## Scorrere un array con l’indice {#for-of-entries}
sintassi: for (const [indice, elemento] of elenco.entries()) { … }
cosa: `entries()` restituisce coppie indice-valore: hai posizione ed elemento insieme, con `for…of` e destrutturazione.
cerca: indice posizione entries enumerate for of contatore array
concetto: ciclo.per-indice
livello: base
ex: rp:js/8#8

```js
const nomi = ['Anna', 'Marco']
for (const [indice, nome] of nomi.entries()) {
  console.log(indice, nome)
}
```

```uscita
0 Anna
1 Marco
```

## Scorrere le chiavi di un oggetto con for…in {#for-in}
sintassi: for (const chiave in oggetto) { … }
cosa: Assegna a ogni giro il nome di una proprietà, comprese quelle ereditate. Non usarlo con gli array: le posizioni arrivano come testi.
cerca: for in chiavi proprietà oggetto enumerare iterare oggetto
livello: base
vedi: js.ciclo-oggetto
ex: pl:javascript/js-cap4-5-condizioni-cicli#9

Per gli oggetti di solito è meglio `Object.entries` con `for…of`.

```js
const contatto = { nome: 'Anna', citta: 'Roma' }
for (const chiave in contatto) {
  console.log(chiave, contatto[chiave])
}
```

```uscita
nome Anna
citta Roma
```

## Ripetere finché una condizione è vera {#while}
sintassi: while (condizione) { … }
cosa: Controlla la condizione prima di ogni giro: se è subito falsa il corpo non viene mai eseguito. Dentro il ciclo qualcosa deve cambiarla, o non finisce mai.
cerca: while finché ciclo condizione ripeti attesa loop
concetto: ciclo.finche
livello: base
vedi: js.do-while
ex: rp:js/8#7

```js
let n = 3
while (n > 0) {
  console.log(n)
  n--
}
console.log('via')
```

```uscita
3
2
1
via
```

## Ripetere almeno una volta con do…while {#do-while}
sintassi: do { … } while (condizione)
cosa: Esegue il corpo e solo dopo controlla la condizione: il ciclo gira sempre almeno una volta.
cerca: do while ripeti almeno una volta ciclo post condizione
concetto: ciclo.fai-finche
livello: base
vedi: js.while
ex: pl:javascript/js-cap4-5-condizioni-cicli#5

```js
let tentativo = 0
do {
  tentativo++
  console.log('tentativo', tentativo)
} while (tentativo < 2)
```

```uscita
tentativo 1
tentativo 2
```

## Uscire da un ciclo con break {#break-ciclo}
sintassi: break
cosa: Interrompe subito il ciclo e prosegue con il codice dopo di esso. Utile quando hai già trovato quello che cercavi.
cerca: break interrompere uscire fermare ciclo trovato
concetto: ciclo.interrompi
livello: base
vedi: js.etichetta-ciclo

```js
for (const n of [3, 8, 12, 5]) {
  if (n > 10) {
    console.log('trovato', n)
    break
  }
}
```

```uscita
trovato 12
```

## Saltare al giro successivo con continue {#continue-ciclo}
sintassi: continue
cosa: Salta le istruzioni rimanenti del giro e passa al successivo, senza uscire dal ciclo.
cerca: continue saltare iterazione successiva ignorare elemento
concetto: ciclo.continua
livello: base

```js
for (let i = 1; i <= 5; i++) {
  if (i % 2 === 0) continue
  console.log(i)
}
```

```uscita
1
3
5
```

## Uscire da due cicli insieme con un’etichetta {#etichetta-ciclo}
sintassi: nome: for (…) { … break nome }
cosa: Un’etichetta davanti al ciclo esterno permette a `break` o `continue` di agire su di esso dall’interno di un ciclo annidato.
cerca: label etichetta break continue cicli annidati uscire dal ciclo esterno
livello: avanzato
vedi: js.cicli-annidati
ex: pl:javascript/js-cap4-5-condizioni-cicli#10

```js
fuori: for (let riga = 1; riga <= 3; riga++) {
  for (let colonna = 1; colonna <= 3; colonna++) {
    if (riga * colonna === 4) break fuori
    console.log(riga, colonna)
  }
}
```

```uscita
1 1
1 2
1 3
2 1
```

## Annidare un ciclo dentro un altro {#cicli-annidati}
sintassi: for (…) { for (…) { … } }
cosa: Il ciclo interno si ripete per intero a ogni giro di quello esterno: serve per tabelle, griglie e coppie di valori.
cerca: cicli annidati nested tabellina matrice griglia righe colonne
livello: base
vedi: js.etichetta-ciclo
ex: pl:javascript/js-cap4-5-condizioni-cicli#7

```js
for (let riga = 1; riga <= 3; riga++) {
  let testo = ''
  for (let colonna = 1; colonna <= 3; colonna++) {
    testo += String(riga * colonna).padStart(3)
  }
  console.log(testo)
}
```

```uscita
  1  2  3
  2  4  6
  3  6  9
```

## Usare forEach e quando evitarlo {#for-each}
sintassi: elenco.forEach((elemento, indice) => { … })
cosa: Chiama la funzione per ogni elemento e non restituisce niente. Non si ferma con `break` e non aspetta le funzioni asincrone: in questi casi usa `for…of`.
cerca: forEach callback iterare array break await senza ritorno ciclo funzione
livello: base
vedi: js.for-of
ex: pl:javascript/js-cap8-builtin#3

Per trasformare un array usa `map`, per filtrarlo `filter`: `forEach` serve solo per gli effetti collaterali.

```js
const prezzi = [10, 20, 30]
let totale = 0
prezzi.forEach((prezzo, i) => {
  totale += prezzo
  console.log(i, totale)
})
```

```uscita
0 10
1 30
2 60
```

## Scorrere chiavi e valori di un oggetto {#ciclo-oggetto}
sintassi: for (const [chiave, valore] of Object.entries(oggetto)) { … }
cosa: `Object.entries` dà un array di coppie `[chiave, valore]`, che puoi scorrere e destrutturare nel `for…of`.
cerca: oggetto chiavi valori entries iterare proprietà scorrere coppie
concetto: mappa.scorri
livello: base
vedi: js.for-in, js.map-scorri

```js
const prezzi = { pane: 2, latte: 1.5 }
for (const [prodotto, euro] of Object.entries(prezzi)) {
  console.log(`${prodotto}: ${euro}`)
}
```

```uscita
pane: 2
latte: 1.5
```

## Scorrere due array insieme {#ciclo-coppie}
sintassi: for (const [i, a] of elenco.entries()) { … b[i] }
cosa: JavaScript non ha `zip`: si scorre un array con l’indice e si legge l’altro nella stessa posizione.
cerca: zip due liste coppie parallelo array insieme indice
concetto: ciclo.coppie
livello: medio

```js
const nomi = ['Anna', 'Marco', 'Giulia']
const citta = ['Roma', 'Milano', 'Torino']
for (const [i, nome] of nomi.entries()) {
  console.log(nome, citta[i])
}
console.log(nomi.map((nome, i) => `${nome}-${citta[i]}`))
```

```uscita
Anna Roma
Marco Milano
Giulia Torino
[ 'Anna-Roma', 'Marco-Milano', 'Giulia-Torino' ]
```

## Fermare un ciclo infinito con break {#while-true}
sintassi: while (true) { … if (fine) break }
cosa: Quando non sai in anticipo quanti giri servono, scrivi un ciclo senza fine e interrompilo dall’interno al verificarsi della condizione.
cerca: ciclo infinito while true loop senza fine uscita break
livello: medio
vedi: js.break-ciclo

```js
let n = 1
while (true) {
  n *= 2
  if (n > 50) break
}
console.log(n)
```

```uscita
64
```

## Contare all’indietro o a salti {#for-indietro-salti}
sintassi: for (let i = 10; i > 0; i -= 3)
cosa: Cambia il passo del `for`: con `i--` o `i -= 3` scendi, con `i += 2` salti di due.
cerca: indietro decremento salti passo contare scendere inverso step
livello: base
vedi: js.for-classico

```js
for (let i = 10; i > 0; i -= 3) {
  console.log(i)
}
```

```uscita
10
7
4
1
```

## Usare la variabile del ciclo dentro una funzione {#ciclo-closure}
sintassi: for (let i …) · for (var i …)
cosa: Con `let` ogni giro ha una variabile propria; con `var` ne esiste una sola, e le funzioni create nel ciclo vedono il valore finale.
cerca: closure var let setTimeout funzioni nel ciclo trappola classica
livello: medio
vedi: js.var-vecchio, js.closure

```js
const vecchi = []
for (var i = 0; i < 3; i++) vecchi.push(() => i)
const nuovi = []
for (let j = 0; j < 3; j++) nuovi.push(() => j)
console.log(vecchi.map((f) => f()), nuovi.map((f) => f()))
```

```uscita
[ 3, 3, 3 ] [ 0, 1, 2 ]
```

## Togliere elementi mentre si scorre un array {#modifica-durante-ciclo}
sintassi: for (let i = n - 1; i >= 0; i--) { elenco.splice(i, 1) }
cosa: Rimuovere elementi in avanti fa saltare quelli successivi. Scorri dalla fine, oppure crea un nuovo array con `filter`.
cerca: rimuovere durante ciclo splice indici saltati modificare array mentre iteri
livello: medio
vedi: js.array-filter

```js
const numeri = [1, 2, 3, 4, 5, 6]
for (let i = numeri.length - 1; i >= 0; i--) {
  if (numeri[i] % 2 === 0) numeri.splice(i, 1)
}
console.log(numeri)
```

```uscita
[ 1, 3, 5 ]
```
