---
argomento: errori
titolo: Errori ed eccezioni
intro: try/catch/finally, throw, la classe Error e le sue sottoclassi, cause e errori nel codice asincrono.
---

## Gestire un errore con try/catch {#try-catch}
sintassi: try { … } catch (errore) { … }
cosa: Se il codice nel `try` lancia un errore, l’esecuzione salta al `catch`, che riceve l’oggetto errore. Dopo il `catch` il programma continua.
cerca: eccezione catturare gestire errore try catch exception intercettare
concetto: errore.cattura
livello: base
vedi: js.finally-pulizia, js.error-proprieta
ex: rp:js/12#4

```js
try {
  const contatto = null
  console.log(contatto.nome)
} catch (errore) {
  console.log(errore.name, '-', errore.message)
}
console.log('il programma continua')
```

```uscita
TypeError - Cannot read properties of null (reading 'nome')
il programma continua
```

## Eseguire sempre una pulizia con finally {#finally-pulizia}
sintassi: try { … } finally { … }
cosa: Il blocco `finally` gira sempre: dopo il `try`, dopo il `catch`, anche se c’è un `return` o un errore non gestito. Serve per chiudere risorse.
cerca: finally pulizia chiudere risorsa sempre cleanup rilascio try
concetto: errore.finalmente
livello: base
vedi: js.try-catch, js.simbolo-dispose, js.finally-return

```js
function leggi() {
  try {
    return 'dati'
  } finally {
    console.log('pulizia')
  }
}
console.log(leggi())
```

```uscita
pulizia
dati
```

## Evitare il return dentro finally {#finally-return}
sintassi: finally { return valore }
cosa: Se il `finally` contiene un `return`, sostituisce il `return` del `try` e cancella anche gli errori lanciati. Evita il `return` dentro il `finally`.
cerca: finally return sovrascrive trappola errore ingoiato gotcha risultato
livello: avanzato
vedi: js.finally-pulizia

```js
function prova() {
  try {
    throw new Error('perso')
  } finally {
    return 'errore ignorato'
  }
}
console.log(prova())
```

```uscita
errore ignorato
```

## Lanciare un errore {#throw-errore}
sintassi: throw new Error('messaggio')
cosa: `throw` interrompe la funzione e risale lo stack finché qualcuno non fa `catch`. Lancia sempre un oggetto `Error` o una sua sottoclasse.
cerca: throw lanciare sollevare segnalare errore raise eccezione new Error
concetto: errore.lancia
livello: base
vedi: js.error-tipi, js.throw-non-error
ex: rp:js/12#5

```js
function dividi(a, b) {
  if (b === 0) throw new RangeError('Divisione per zero')
  return a / b
}
try {
  dividi(1, 0)
} catch (errore) {
  console.log(errore.name, errore.message)
}
```

```uscita
RangeError Divisione per zero
```

## Leggere nome, messaggio e stack di un errore {#error-proprieta}
sintassi: errore.name · errore.message · errore.stack
cosa: `name` è il tipo, `message` il testo che hai passato, `stack` la traccia delle chiamate. `String(errore)` unisce nome e messaggio.
cerca: message name stack proprietà errore leggere messaggio Error oggetto
concetto: errore.messaggio
livello: base
vedi: js.error-stack

```js
const errore = new Error('Contatto non trovato')
console.log(errore.name, '|', errore.message)
console.log(String(errore), errore instanceof Error)
```

```uscita
Error | Contatto non trovato
Error: Contatto non trovato true
```

## Leggere lo stack delle chiamate {#error-stack}
sintassi: errore.stack
cosa: `stack` è un testo: la prima riga è `Nome: messaggio`, le righe seguenti sono le chiamate, dalla più recente, con file, riga e colonna. Per stamparlo subito usa `console.trace`.
cerca: stack trace traccia chiamate pila errore riga colonna debug at
concetto: errore.traccia
livello: medio
vedi: js.console-trace

```js
function interna() { return new Error('guasto') }
function esterna() { return interna() }
const righe = esterna().stack.split('\n')
console.log(righe[0])
console.log(righe[1].includes('interna'), righe[2].includes('esterna'))
```

```uscita
Error: guasto
true true
```

## Catturare senza usare la variabile {#catch-senza-variabile}
sintassi: try { … } catch { … }
cosa: Se non ti serve l’oggetto errore, puoi omettere le parentesi e il nome dopo `catch`. Comodo per i controlli del tipo «funziona o no».
cerca: catch senza parametro optional catch binding variabile omessa errore ignorato
livello: base
da: ES2019

```js
const eJsonValido = (testo) => {
  try {
    JSON.parse(testo)
    return true
  } catch {
    return false
  }
}
console.log(eJsonValido('{"a":1}'), eJsonValido('{a:1}'))
```

```uscita
true false
```

## Riconoscere i tipi di errore integrati {#error-tipi}
sintassi: TypeError · RangeError · SyntaxError · ReferenceError · URIError
cosa: Ogni sottoclasse di `Error` indica una causa: tipo sbagliato, valore fuori intervallo, sintassi non valida, nome inesistente, indirizzo malformato.
cerca: TypeError RangeError SyntaxError ReferenceError URIError EvalError tipi errore elenco
livello: medio
vedi: js.catch-per-tipo

```js
const prove = [
  () => null.x,
  () => new Array(-1),
  () => JSON.parse('{'),
  () => nomeInesistente,
  () => decodeURIComponent('%'),
]
for (const prova of prove) {
  try { prova() } catch (errore) { console.log(errore.name) }
}
```

```uscita
TypeError
RangeError
SyntaxError
ReferenceError
URIError
```

## Gestire errori di tipo diverso {#catch-per-tipo}
sintassi: if (errore instanceof Tipo) { … } else { throw errore }
cosa: JavaScript ha un solo `catch`: dentro si distinguono i casi con `instanceof`. Gli errori che non sai gestire vanno rilanciati.
cerca: catch multiplo instanceof tipo errore distinguere gestire diversi else rilanciare
concetto: errore.tipo-specifico
livello: medio
vedi: js.errore-classe, js.errore-rilancia

```js
function tentativo(azione) {
  try {
    azione()
  } catch (errore) {
    if (errore instanceof SyntaxError) console.log('testo non valido')
    else if (errore instanceof RangeError) console.log('fuori intervallo')
    else throw errore
  }
}
tentativo(() => JSON.parse('{'))
tentativo(() => new Array(-1))
```

```uscita
testo non valido
fuori intervallo
```

## Definire un errore proprio {#errore-classe}
sintassi: class MioErrore extends Error { constructor(…) { super(messaggio) } }
cosa: Una sottoclasse di `Error` dà un nome al problema e porta dati utili. Imposta `name` per ritrovarla nei log e nello stack.
cerca: errore personalizzato custom extends Error sottoclasse name classe errore applicazione
concetto: errore.personalizzato
livello: medio
vedi: js.catch-per-tipo, js.error-cause

```js
class ContattoNonTrovato extends Error {
  constructor(id) {
    super(`Contatto ${id} non trovato`)
    this.name = 'ContattoNonTrovato'
    this.id = id
  }
}
try {
  throw new ContattoNonTrovato(7)
} catch (errore) {
  console.log(errore.name, errore.message, errore.id, errore instanceof Error)
}
```

```uscita
ContattoNonTrovato Contatto 7 non trovato 7 true
```

## Aggiungere la causa di un errore {#error-cause}
sintassi: new Error('messaggio', { cause: errore })
cosa: L’opzione `cause` collega al nuovo errore quello che l’ha provocato, senza perdere l’originale. Si legge con `errore.cause`.
cerca: cause causa errore annidato wrapping concatenare originale contesto
concetto: errore.causa
livello: medio
da: ES2022
vedi: js.errore-classe, js.errore-rilancia

```js
try {
  try {
    JSON.parse('{')
  } catch (causa) {
    throw new Error('Configurazione illeggibile', { cause: causa })
  }
} catch (errore) {
  console.log(errore.message, '<-', errore.cause.name)
}
```

```uscita
Configurazione illeggibile <- SyntaxError
```

## Rilanciare un errore {#errore-rilancia}
sintassi: catch (errore) { …; throw errore }
cosa: Dentro il `catch` puoi registrare l’errore e rilanciarlo con `throw errore`, così chi sta più in alto decide che cosa fare. Lo stack originale resta intatto.
cerca: rethrow rilanciare propagare errore catch log throw chiamante
concetto: errore.propaga
livello: medio
vedi: js.catch-per-tipo, js.error-cause

```js
function carica() {
  try {
    throw new TypeError('dati mancanti')
  } catch (errore) {
    console.log('registro:', errore.message)
    throw errore
  }
}
try {
  carica()
} catch (errore) {
  console.log('gestito più su:', errore.name)
}
```

```uscita
registro: dati mancanti
gestito più su: TypeError
```

## Gestire gli errori nelle funzioni async {#errore-async}
sintassi: try { await funzioneAsync() } catch (errore) { … }
cosa: Una funzione `async` trasforma un `throw` in una Promise rifiutata. Con `await` dentro un `try` il rifiuto torna a essere un errore normale; senza `await` il `catch` non lo vede.
cerca: async await errore catch promise rifiutata rejection try asincrono
livello: base
vedi: js.async-await, js.promise-catch

```js
async function carica() {
  throw new Error('rete assente')
}
try {
  await carica()
} catch (errore) {
  console.log('catturato:', errore.message)
}
```

```uscita
catturato: rete assente
```

## Raccogliere più errori con AggregateError {#aggregate-error}
sintassi: new AggregateError([errore1, errore2], 'messaggio')
cosa: Un solo oggetto che contiene molti errori nell’array `errors`. `Promise.any` lo lancia quando tutte le promesse falliscono.
cerca: AggregateError errors più errori raccolta Promise.any tutti falliti
concetto: errore.aggrega
livello: avanzato
da: ES2021
vedi: js.promise-any

```js
const errore = new AggregateError(
  [new Error('a'), new TypeError('b')],
  'Più errori',
)
console.log(errore.message, errore.errors.length, errore.errors[1].name)
```

```uscita
Più errori 2 TypeError
```

## Restituire un risultato o un errore {#errore-risultato}
sintassi: return { ok: true, valore } · return { ok: false, errore }
cosa: Per errori attesi (input dell’utente) a volte è più chiaro restituire un oggetto risultato invece di lanciare. Il chiamante controlla `ok` e non serve il `try`.
cerca: risultato result ok errore valore alternativa eccezioni validazione input
concetto: errore.risultato
livello: medio
vedi: js.throw-errore

```js
const leggiNumero = (testo) => {
  const n = Number(testo)
  return Number.isNaN(n)
    ? { ok: false, errore: `«${testo}» non è un numero` }
    : { ok: true, valore: n }
}
console.log(leggiNumero('42'))
console.log(leggiNumero('abc'))
```

```uscita
{ ok: true, valore: 42 }
{ ok: false, errore: '«abc» non è un numero' }
```

## Lanciare sempre un oggetto Error {#throw-non-error}
sintassi: throw new Error(…) invece di throw 'testo'
cosa: Si può lanciare qualunque valore, ma testi e numeri non hanno `stack` né `message`: il debug diventa difficile. Lancia sempre un oggetto `Error`.
cerca: throw stringa numero valore non Error stack mancante cattiva pratica
livello: medio
vedi: js.throw-errore

```js
try {
  throw 'solo testo'
} catch (errore) {
  console.log(typeof errore, errore.stack)
}
```

```uscita
string undefined
```

## Intercettare gli errori non gestiti {#errori-non-gestiti}
sintassi: process.on('unhandledRejection', fn) · process.on('uncaughtException', fn)
cosa: In Node questi eventi scattano per promesse rifiutate e per errori che nessun `catch` ha preso. Usali per registrare il problema e uscire, non per far finta di niente.
cerca: unhandledRejection uncaughtException process.on errori globali node ultima difesa log
concetto: debug.errori-non-gestiti
livello: avanzato
vedi: js.promise-catch, js.errore-async, node.errori-non-gestiti

```js
process.on('unhandledRejection', (motivo) => {
  console.log('rifiuto non gestito:', motivo.message)
})
Promise.reject(new Error('dimenticata'))
```

```uscita
rifiuto non gestito: dimenticata
```

## Leggere il codice di un errore di sistema {#errore-codice}
sintassi: errore.code · errore.syscall
cosa: Gli errori di Node portano una proprietà `code` stabile (`ENOENT`, `EACCES`, `EADDRINUSE`): è il modo giusto per distinguerli, non il testo del messaggio.
cerca: error code ENOENT EACCES EADDRINUSE errore sistema Node syscall file non trovato
concetto: errore.codice-sistema
livello: medio
vedi: js.catch-per-tipo, js.errore-rilancia

```js
import { readFile } from 'node:fs/promises'
try {
  await readFile('non-esiste.txt', 'utf8')
} catch (errore) {
  console.log(errore.code, errore.syscall, errore.name)
}
```

```uscita
ENOENT open Error
```

## Definire una famiglia di errori propri {#errore-gerarchia}
sintassi: class ErroreApp extends Error { … } · class NonTrovato extends ErroreApp {}
cosa: Una classe base che imposta `name` con `new.target.name` permette di creare sottoclassi in una riga. Nel `catch` un solo `instanceof ErroreApp` riconosce tutti gli errori dell’applicazione.
cerca: errori propri gerarchia classe base sottoclasse new.target name instanceof errore applicazione custom
concetto: errore.gerarchia
livello: medio
vedi: js.errore-classe, js.classe-new-target

```js
class ErroreApp extends Error {
  constructor(messaggio, opzioni) {
    super(messaggio, opzioni)
    this.name = new.target.name
  }
}
class NonTrovato extends ErroreApp {}
class NonAutorizzato extends ErroreApp {}
for (const Classe of [NonTrovato, NonAutorizzato]) {
  try { throw new Classe('no') } catch (errore) {
    console.log(errore.name, errore instanceof ErroreApp, errore instanceof NonTrovato)
  }
}
```

```uscita
NonTrovato true true
NonAutorizzato true false
```

## Scrivere un errore in JSON {#errore-in-json}
sintassi: JSON.stringify(errore, Object.getOwnPropertyNames(errore))
cosa: `message`, `stack` e `cause` non sono enumerabili: `JSON.stringify(new Error('x'))` dà `{}`. Elencali con `getOwnPropertyNames` oppure aggiungi un metodo `toJSON` alla classe.
cerca: errore JSON stringify Error vuoto {} serializzare message stack log getOwnPropertyNames toJSON
livello: medio
vedi: js.json-tojson, js.error-proprieta

```js
const errore = new Error('non trovato', { cause: 'id 5' })
console.log(JSON.stringify(errore))
const nomi = Object.getOwnPropertyNames(errore).filter((nome) => nome !== 'stack')
console.log(JSON.stringify(errore, nomi))
```

```uscita
{}
{"message":"non trovato","cause":"id 5"}
```

## Risalire la catena delle cause {#errore-catena-cause}
sintassi: for (let e = errore; e; e = e.cause) { … }
cosa: Ogni errore può avere una `cause`, che a sua volta ne ha un’altra. Un ciclo la percorre dal più esterno al più interno, fino all’errore originale.
cerca: error cause catena risalire cause annidate errore originale radice log loop
livello: avanzato
da: ES2022
vedi: js.error-cause

```js
const origine = new Error('disco pieno')
const medio = new Error('salvataggio fallito', { cause: origine })
const alto = new Error('operazione fallita', { cause: medio })
for (let e = alto; e; e = e.cause) console.log(e.message)
```

```uscita
operazione fallita
salvataggio fallito
disco pieno
```

## Catturare gli errori di una callback asincrona {#errore-callback-asincrona}
sintassi: setTimeout(() => { throw … })
cosa: Il `try` protegge solo il codice che gira mentre è aperto. Un errore lanciato in un timer o in una callback arriva dopo: va gestito dentro la callback, o con `async/await`.
cerca: try catch callback asincrona setTimeout errore non catturato uncaughtException timer evento perso
livello: medio
vedi: js.errore-async, js.set-timeout

```js
process.on('uncaughtException', (errore) => console.log('catturato dopo:', errore.message))
try {
  setTimeout(() => { throw new Error('in ritardo') }, 0)
  console.log('try finito')
} catch {
  console.log('non arriva')
}
```

```uscita
try finito
catturato dopo: in ritardo
```

## Validare gli argomenti con TypeError e RangeError {#errore-validazione-argomenti}
sintassi: throw new TypeError('…') · throw new RangeError('…')
cosa: `TypeError` per un valore del tipo sbagliato e `RangeError` per un valore fuori intervallo: il nome dell’errore dice subito che cosa non va nella chiamata.
cerca: validare argomenti TypeError RangeError controllo parametri funzione errore tipo fuori intervallo guardia
livello: base
vedi: js.error-tipi, js.throw-errore

```js
function ripeti(testo, volte) {
  if (typeof testo !== 'string') throw new TypeError('testo deve essere una stringa')
  if (!Number.isInteger(volte) || volte < 0) throw new RangeError('volte deve essere un intero >= 0')
  return testo.repeat(volte)
}
for (const argomenti of [['ab', 2], [5, 2], ['ab', -1]]) {
  try { console.log(ripeti(...argomenti)) } catch (errore) { console.log(errore.name) }
}
```

```uscita
abab
TypeError
RangeError
```
