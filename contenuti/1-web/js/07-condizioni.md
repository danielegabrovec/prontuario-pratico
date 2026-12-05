---
argomento: condizioni
titolo: Condizioni
intro: Scegliere cosa eseguire con if, switch, ternario e operatori logici.
---

## Eseguire codice solo se una condizione è vera {#if-semplice}
sintassi: if (condizione) { … }
cosa: Il blocco gira solo se la condizione è vera o truthy. Con una sola istruzione le graffe sono facoltative, ma conviene tenerle.
cerca: if se condizione blocco vero controllo decisione
concetto: condizione.se
livello: base
vedi: js.if-else, js.truthy-falsy
ex: pl:javascript/js-cap4-5-condizioni-cicli#1

```js
const saldo = 120
if (saldo > 100) {
  console.log('Saldo alto')
}
if (saldo < 0) console.log('Sotto zero')
console.log('fine')
```

```uscita
Saldo alto
fine
```

## Scegliere tra due strade con if … else {#if-else}
sintassi: if (condizione) { … } else { … }
cosa: Esegue il primo blocco se la condizione è vera, il secondo in caso contrario: una delle due strade parte sempre.
cerca: if else altrimenti due alternative ramo decisione
concetto: condizione.se-altrimenti
livello: base
vedi: js.ternario, js.else-if
ex: rp:js/8#1

```js
const ora = 15
if (ora < 12) {
  console.log('Buongiorno')
} else {
  console.log('Buon pomeriggio')
}
```

```uscita
Buon pomeriggio
```

## Scegliere tra più condizioni con else if {#else-if}
sintassi: if (a) { … } else if (b) { … } else { … }
cosa: Le condizioni vengono controllate dall’alto in basso: parte solo il primo blocco la cui condizione è vera.
cerca: else if catena più condizioni scaglioni fasce voto if multiplo
concetto: condizione.catena
livello: base
vedi: js.switch-condizione

```js
const voto = 27
if (voto >= 30) {
  console.log('Ottimo')
} else if (voto >= 24) {
  console.log('Buono')
} else if (voto >= 18) {
  console.log('Sufficiente')
} else {
  console.log('Insufficiente')
}
```

```uscita
Buono
```

## Scegliere in base a un valore con switch {#switch-condizione}
sintassi: switch (valore) { case x: … break; default: … }
cosa: Confronta il valore con ogni `case` usando `===` ed esegue da quello che coincide. Senza `break` il codice prosegue nel caso successivo.
cerca: switch case break default selezione valori multipli fall-through
concetto: condizione.switch
livello: base
vedi: js.switch-casi-insieme, js.mappa-al-posto-switch
ex: rp:js/8#3

```js
const colore = 'verde'
switch (colore) {
  case 'rosso':
    console.log('Fermati')
    break
  case 'verde':
    console.log('Vai')
    break
  default:
    console.log('Colore sconosciuto')
}
```

```uscita
Vai
```

## Raggruppare più casi di uno switch {#switch-casi-insieme}
sintassi: case 'a': case 'b': … break
cosa: Lasciando i `case` senza `break` più valori condividono lo stesso blocco: qui il «fall-through» è voluto.
cerca: switch più case insieme fall through raggruppare valori stesso blocco
livello: medio
vedi: js.switch-condizione

```js
const giorno = 'sab'
switch (giorno) {
  case 'sab':
  case 'dom':
    console.log('Weekend')
    break
  default:
    console.log('Giorno di lavoro')
}
```

```uscita
Weekend
```

## Scegliere con switch (true) {#switch-true}
sintassi: switch (true) { case condizione: … }
cosa: Con `true` come valore, ogni `case` può essere una condizione qualunque: è un `else if` più ordinato quando i casi sono molti.
cerca: switch true intervalli condizioni complesse pattern matching case espressioni
livello: medio
vedi: js.else-if

```js
const temperatura = 28
switch (true) {
  case temperatura < 10:
    console.log('freddo')
    break
  case temperatura < 25:
    console.log('mite')
    break
  default:
    console.log('caldo')
}
```

```uscita
caldo
```

## Usare un oggetto al posto di switch {#mappa-al-posto-switch}
sintassi: const valori = { a: 1, b: 2 }; valori[chiave] ?? predefinito
cosa: Quando ogni caso restituisce solo un valore, un oggetto è più corto di uno `switch` e si può costruire dai dati.
cerca: lookup tabella oggetto mappa dizionario alternativa switch chiave valore
livello: medio
vedi: js.switch-condizione
ex: rp:js/8#4

Con chiavi che arrivano dall’utente usa una `Map` o `Object.hasOwn`: nomi come `toString` esistono in ogni oggetto.

```js
const saluti = { it: 'Ciao', en: 'Hello', de: 'Hallo' }
const lingua = 'de'
console.log(saluti[lingua] ?? 'Hi')
console.log(saluti.fr ?? 'Hi')
```

```uscita
Hallo
Hi
```

## Uscire subito con un return anticipato {#return-anticipato}
sintassi: if (caso particolare) return valore
cosa: Gestisci i casi eccezionali all’inizio della funzione ed esci subito: il resto del codice resta senza `else` e senza rientri.
cerca: guard clause return anticipato early return uscita rapida controlli iniziali
concetto: condizione.uscita-anticipata
livello: base
vedi: js.if-else
ex: rp:js/8#2

```js
function saluta(nome) {
  if (!nome) return 'Ciao, sconosciuto'
  return `Ciao, ${nome}`
}
console.log(saluta('Anna'), '|', saluta(''))
```

```uscita
Ciao, Anna | Ciao, sconosciuto
```

## Concatenare più ternari {#ternario-annidato}
sintassi: a ? x : b ? y : z
cosa: Un ternario nell’ultimo ramo di un altro dà una catena leggibile se ogni riga è semplice. Oltre due livelli passa a `else if`.
cerca: ternario annidato catena condizionale multiplo livello operatore
livello: medio
vedi: js.ternario

```js
const punti = 75
const livello = punti >= 90 ? 'oro' : punti >= 60 ? 'argento' : 'bronzo'
console.log(livello)
```

```uscita
argento
```

## Eseguire o scegliere con il cortocircuito {#cortocircuito}
sintassi: condizione && azione · valore || riserva
cosa: `&&` esegue la parte destra solo se la sinistra è vera; `||` la esegue solo se la sinistra è falsa. In React `condizione && <Elemento />` fa lo stesso.
cerca: cortocircuito short circuit and or condizione inline eseguire se && ||
livello: medio
vedi: js.logici, js.valore-riserva

Per eseguire istruzioni con effetti, un `if` è più chiaro.

```js
const loggato = true
loggato && console.log('Benvenuta')
const nome = ''
console.log(nome || 'ospite')
```

```uscita
Benvenuta
ospite
```

## Scegliere il primo valore disponibile {#primo-disponibile}
sintassi: a ?? b ?? c
cosa: Concatenando `??` ottieni il primo valore che non è `null` né `undefined`, anche se è `0` o un testo vuoto.
cerca: primo disponibile fallback catena nullish soprannome predefinito alternativa
livello: base
vedi: js.valore-riserva

```js
const profilo = { soprannome: null, nome: 'Anna' }
const mostra = profilo.soprannome ?? profilo.nome ?? 'anonimo'
console.log(mostra)
```

```uscita
Anna
```

## Verificare se un valore è tra quelli ammessi {#valore-in-elenco}
sintassi: elenco.includes(valore)
cosa: Al posto di una lunga catena di `||` metti i valori ammessi in un array e chiedi se contiene quello da controllare.
cerca: uno tra valori ammessi in lista includes oppure or lunga whitelist
livello: base
vedi: js.array-includes

```js
const feriali = ['lun', 'mar', 'mer', 'gio', 'ven']
console.log(feriali.includes('mer'), feriali.includes('sab'))
```

```uscita
true false
```

## Verificare che un numero sia in un intervallo {#condizione-intervallo}
sintassi: n >= minimo && n <= massimo
cosa: Un intervallo si scrive con due confronti uniti da `&&`; per «fuori intervallo» usa `||` con i confronti opposti.
cerca: intervallo compreso tra fuori range limiti minimo massimo condizione
livello: base
vedi: js.confronto-catena

```js
const eta = 30
console.log(eta >= 18 && eta <= 65)
console.log(eta < 18 || eta > 65)
```

```uscita
true
false
```

## Controllare il tipo prima di usare un valore {#controllo-tipo}
sintassi: typeof v === 'number' · Array.isArray(v) · v === null
cosa: `typeof` distingue numeri, testi e funzioni; per gli array serve `Array.isArray`, per `null` un confronto diretto, perché `typeof null` dà `'object'`.
cerca: controllo tipo typeof isArray null validare input tipo dato
livello: medio
vedi: js.typeof-tipo

```js
const valori = [42, 'testo', [1, 2], { a: 1 }, null]
for (const v of valori) {
  if (typeof v === 'number') console.log('numero')
  else if (typeof v === 'string') console.log('testo')
  else if (Array.isArray(v)) console.log('array')
  else if (v === null) console.log('null')
  else console.log('oggetto')
}
```

```uscita
numero
testo
array
oggetto
null
```

## Usare un valore come condizione {#condizione-truthy}
sintassi: if (!elenco.length) · if (valore == null)
cosa: Un array vuoto non è falsy ma la sua lunghezza `0` sì. Attenzione: `!quantita` è vero anche per `0`, non solo quando il valore manca.
cerca: truthy falsy lunghezza zero elenco vuoto controllo esistenza trappola
livello: medio
vedi: js.truthy-falsy, js.controlla-nullo

```js
const elenco = []
const quantita = 0
if (!elenco.length) console.log('elenco vuoto')
if (!quantita) console.log('zero oppure mancante')
console.log(quantita == null)
```

```uscita
elenco vuoto
zero oppure mancante
false
```

## Scrivere il plurale giusto {#plurale-testo}
sintassi: n === 1 ? 'giorno' : 'giorni' · new Intl.PluralRules('it').select(n)
cosa: Per le due forme dell’italiano è sufficiente un ternario; `PluralRules` dà la categoria grammaticale (`one`, `other`…) per lingue con più forme.
cerca: plurale singolare giorni giorno pluralizzare PluralRules grammatica
livello: medio
vedi: js.intl-plurali

```js
const giorni = (n) => `${n} ${n === 1 ? 'giorno' : 'giorni'}`
console.log(giorni(1), giorni(3))
const regole = new Intl.PluralRules('it')
console.log(regole.select(1), regole.select(5))
```

```uscita
1 giorno 3 giorni
one other
```
