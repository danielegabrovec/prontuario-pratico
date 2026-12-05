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

## Un return nel finally vince su tutto {#finally-return}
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

## I tipi di errore integrati {#error-tipi}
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

## Errori nelle funzioni async {#errore-async}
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

## Perché lanciare sempre un Error {#throw-non-error}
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
