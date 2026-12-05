---
argomento: asincronia
titolo: Asincronia tipizzata
intro: Promise, async e await con i tipi: risultati in parallelo, timeout, annullamento, generatori asincroni, callback e await using.
---

## Creare una Promise con il suo tipo {#promise-tipo}
sintassi: new Promise<T>((resolve, reject) => { … })
cosa: Il parametro di tipo dice che valore consegna `resolve`: senza di esso la Promise sarebbe `Promise<unknown>`.
cerca: Promise generico resolve reject new Promise tipo valore asincrono unknown costruttore
livello: base
prova: esegui
vedi: ts.promise-generica, ts.async-promise

```ts
function dopo(ms: number, valore: number): Promise<number> {
  return new Promise<number>((resolve) => setTimeout(() => resolve(valore), ms))
}
dopo(10, 42).then((n) => console.log(n.toFixed(1)))
```

```uscita
42.0
```

## Usare await a livello superiore {#top-level-await}
sintassi: const dati = await operazione()
cosa: Nei moduli puoi usare `await` fuori da una funzione: serve `module` impostato a `es2022`, `esnext`, `nodenext` o `preserve` e un `target` da ES2017 in su.
cerca: top-level await livello superiore modulo await fuori funzione module esnext TS1378
livello: base
prova: esegui
vedi: ts.module-preserve, ts.async-promise

Un file senza `import` né `export` non è un modulo: aggiungi `export {}` per usarlo.

```ts
const elenco = await Promise.resolve([1, 2, 3])
console.log(elenco.length)
```

```uscita
3
```

## Attendere più Promise in parallelo {#promise-all-tupla}
sintassi: const [a, b] = await Promise.all([pa, pb])
cosa: Con un array letterale `Promise.all` restituisce una tupla: ogni risultato conserva il proprio tipo, nello stesso ordine delle Promise.
cerca: Promise.all tupla parallelo risultati tipi diversi destrutturare await più promesse
concetto: asincrono.attendi-tutte
livello: base
prova: esegui
vedi: ts.tupla, ts.async-map

```ts
const nome = async () => 'Anna'
const eta = async () => 34
const [n, e] = await Promise.all([nome(), eta()])
console.log(n.toUpperCase(), e + 1)
```

```uscita
ANNA 35
```

## Raccogliere gli esiti con allSettled {#promise-allsettled}
sintassi: Promise.allSettled([…])
cosa: Restituisce un esito per ogni Promise senza lanciare: `status` distingue `fulfilled` da `rejected` e restringe il tipo.
cerca: allSettled PromiseSettledResult fulfilled rejected status reason value esiti errori parziali
concetto: asincrono.attendi-esiti
livello: base
prova: esegui
vedi: ts.promise-all-tupla, ts.restringi-uguaglianza

```ts
const esiti = await Promise.allSettled([Promise.resolve(1), Promise.reject(new Error('no'))])
for (const esito of esiti) {
  if (esito.status === 'fulfilled') console.log('ok', esito.value)
  else console.log('errore', (esito.reason as Error).message)
}
```

```uscita
ok 1
errore no
```

## Imporre un limite di tempo con Promise.race {#promise-race-timeout}
sintassi: Promise.race([operazione, scadenza])
cosa: La prima Promise che termina decide il risultato: una Promise di tipo `never` che rifiuta dopo un po’ funziona da timeout.
cerca: Promise.race timeout limite di tempo scadenza never reject attesa massima
concetto: asincrono.timeout
livello: medio
prova: esegui
vedi: ts.abortsignal-tipo, ts.never

`race` non annulla l’operazione perdente: per interromperla serve un `AbortSignal`.

```ts
const lenta = new Promise<string>((resolve) => setTimeout(() => resolve('dati'), 200))
const scadenza = new Promise<never>((_, reject) => setTimeout(() => reject(new Error('scaduto')), 20))
try {
  console.log(await Promise.race([lenta, scadenza]))
} catch (errore) {
  console.log((errore as Error).message)
}
```

```uscita
scaduto
```

## Creare una Promise con withResolvers {#promise-withresolvers}
sintassi: const { promise, resolve, reject } = Promise.withResolvers<T>()
cosa: Crea una Promise insieme alle sue funzioni di risoluzione, senza chiuderle in un callback: comodo per collegare eventi esterni.
cerca: Promise.withResolvers resolve reject deferred differita promise esterna ES2024
livello: medio
prova: esegui
vedi: ts.promise-tipo, ts.evento-in-promise

```ts
const { promise, resolve } = Promise.withResolvers<string>()
setTimeout(() => resolve('pronto'), 10)
console.log(await promise)
```

```uscita
pronto
```

## Trasformare una callback in una Promise {#callback-in-promise}
sintassi: new Promise<T>((resolve, reject) => funzione(callback))
cosa: Avvolgi la funzione con callback in una Promise tipizzata: l’errore chiama `reject`, il risultato chiama `resolve`.
cerca: callback promisify promessa convertire errore primo argomento stile Node wrapper
concetto: asincrono.callback-in-promessa
livello: medio
prova: esegui
vedi: ts.promise-tipo, ts.callback

```ts
type Callback<T> = (errore: Error | null, risultato?: T) => void
function leggiConCallback(chiave: string, fine: Callback<string>): void {
  setTimeout(() => fine(null, `valore di ${chiave}`), 5)
}
function leggi(chiave: string): Promise<string> {
  return new Promise((resolve, reject) => {
    leggiConCallback(chiave, (errore, risultato) => (errore ? reject(errore) : resolve(risultato as string)))
  })
}
console.log(await leggi('porta'))
```

```uscita
valore di porta
```

## Scrivere un generatore asincrono {#generatore-asincrono}
sintassi: async function* nome(): AsyncGenerator<T, void, void>
cosa: Un generatore asincrono produce valori nel tempo con `yield` e si consuma con `for await`; il primo parametro di `AsyncGenerator` è il tipo prodotto.
cerca: async generator AsyncGenerator yield for await generatore asincrono flusso valori nel tempo
concetto: ciclo.generatore
livello: medio
prova: esegui
vedi: ts.accetta-asynciterable, ts.async-promise, js.generatore-async

```ts
async function* conta(fino: number): AsyncGenerator<number, void, void> {
  for (let i = 1; i <= fino; i++) {
    await new Promise((resolve) => setTimeout(resolve, 5))
    yield i
  }
}
for await (const n of conta(3)) {
  console.log(n)
}
```

```uscita
1
2
3
```

## Accettare qualsiasi sequenza asincrona {#accetta-asynciterable}
sintassi: function f(valori: AsyncIterable<T>)
cosa: `AsyncIterable<T>` descrive tutto ciò che si può scorrere con `for await`: generatori asincroni, stream di Node e flussi del browser.
cerca: AsyncIterable for await iterabile asincrono parametro generatore stream accettare tipo
livello: medio
prova: esegui
vedi: ts.generatore-asincrono, ts.indice-numero

```ts
async function somma(valori: AsyncIterable<number>): Promise<number> {
  let totale = 0
  for await (const valore of valori) totale += valore
  return totale
}
async function* numeri() {
  yield 1
  yield 2
  yield 3
}
console.log(await somma(numeri()))
```

```uscita
6
```

## Raccogliere una sequenza asincrona in un array {#array-fromasync}
sintassi: await Array.fromAsync(sequenza)
cosa: `Array.fromAsync` consuma un iterabile asincrono e restituisce l’array dei valori, tipizzato, senza scrivere il ciclo `for await`.
cerca: Array.fromAsync raccogliere array asincrono iterabile generatore Node 22 collect
livello: medio
prova: esegui
vedi: ts.accetta-asynciterable, ts.generatore-asincrono

```ts
async function* lettere() {
  yield 'a'
  yield 'b'
}
const elenco: string[] = await Array.fromAsync(lettere())
console.log(elenco)
```

```uscita
[ 'a', 'b' ]
```

## Passare un AbortSignal a una funzione {#abortsignal-tipo}
sintassi: function f(opzioni: { signal?: AbortSignal })
cosa: Una funzione che accetta un `AbortSignal` può essere interrotta dal chiamante; `AbortSignal.timeout(ms)` ne crea uno che scatta da solo.
cerca: AbortSignal AbortController timeout annullare interrompere signal.reason abort listener cancellazione
concetto: asincrono.annulla
livello: medio
prova: esegui
vedi: ts.promise-race-timeout, ts.use-unknown-catch

```ts
function attendi(ms: number, segnale?: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve('finito'), ms)
    segnale?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(segnale.reason)
    }, { once: true })
  })
}
await attendi(200, AbortSignal.timeout(10)).catch((e: Error) => console.log(e.name))
```

```uscita
TimeoutError
```

## Tipizzare l’errore di .catch() con unknown {#catch-promise-unknown}
sintassi: promessa.catch((errore: unknown) => …)
cosa: Nel metodo `.catch` il parametro è `any`: annotarlo con `unknown` ti obbliga a controllare l’errore prima di usarlo.
cerca: catch promise reason any unknown errore rifiuto .catch tipo parametro strict
concetto: errore.cattura
livello: base
prova: esegui
vedi: ts.use-unknown-catch, ts.guardia-errore

```ts
const esito = await Promise.reject(new Error('rotto'))
  .catch((errore: unknown) => (errore instanceof Error ? errore.message : 'sconosciuto'))
console.log(esito)
```

```uscita
rotto
```

## Tipizzare un timer con ReturnType {#timer-tipo}
sintassi: let timer: ReturnType<typeof setTimeout> | undefined
cosa: In Node `setTimeout` restituisce un oggetto e nel browser un numero: `ReturnType<typeof setTimeout>` è corretto in entrambi i casi.
cerca: setTimeout ReturnType timer NodeJS.Timeout number debounce clearTimeout tipo handle
livello: medio
prova: esegui
vedi: ts.returntype, ts.promise-tipo

```ts
let timer: ReturnType<typeof setTimeout> | undefined
function ritarda(azione: () => void, ms: number): void {
  clearTimeout(timer)
  timer = setTimeout(azione, ms)
}
ritarda(() => console.log('primo'), 20)
ritarda(() => console.log('secondo'), 20)
```

```uscita
secondo
```

## Ritentare un’operazione asincrona {#ritenta-asincrona}
sintassi: async function ritenta<T>(operazione: () => Promise<T>, tentativi: number): Promise<T>
cosa: Una funzione generica che richiama l’operazione finché riesce o finiscono i tentativi: restituisce lo stesso tipo `T` dell’operazione.
cerca: retry ritentare tentativi errore backoff generico Promise operazione fallita riprova
concetto: asincrono.riprova
livello: medio
prova: esegui
vedi: ts.tipo-funzione, ts.generico-funzione

```ts
async function ritenta<T>(operazione: () => Promise<T>, tentativi: number): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await operazione()
    } catch (errore) {
      if (i >= tentativi) throw errore
    }
  }
}
let chiamate = 0
async function instabile(): Promise<string> {
  if (++chiamate < 3) throw new Error('fallita')
  return `riuscita al tentativo ${chiamate}`
}
console.log(await ritenta(instabile, 5))
```

```uscita
riuscita al tentativo 3
```

## Usare map con una funzione async {#async-map}
sintassi: await Promise.all(elenco.map(funzioneAsync))
cosa: `map` con una funzione `async` restituisce un array di Promise, non di valori: `Promise.all` le attende tutte e dà `T[]`.
cerca: map async Promise.all array di promesse forEach await ciclo parallelo risultati
livello: base
prova: esegui
vedi: ts.promise-all-tupla, ts.async-promise

`forEach` con `async` non attende niente: per l’ordine sequenziale usa `for…of` con `await`.

```ts
async function carica(id: number): Promise<string> {
  return `contatto ${id}`
}
const ids = [1, 2, 3]
const promesse: Promise<string>[] = ids.map(carica)
const risultati: string[] = await Promise.all(promesse)
console.log(risultati)
```

```uscita
[ 'contatto 1', 'contatto 2', 'contatto 3' ]
```

## Attendere un evento con una Promise {#evento-in-promise}
sintassi: new Promise<T>((resolve) => target.addEventListener('evento', …, { once: true }))
cosa: Trasforma il primo evento di un `EventTarget` in una Promise: il tipo del risultato lo scegli tu con il parametro di tipo.
cerca: evento Promise EventTarget CustomEvent once attendere evento una volta asincrono detail
livello: medio
prova: esegui
vedi: ts.evento-personalizzato, ts.promise-withresolvers

```ts
const bersaglio = new EventTarget()
const attesa = new Promise<string>((resolve) => {
  bersaglio.addEventListener('pronto', (evento) => {
    resolve((evento as CustomEvent<string>).detail)
  }, { once: true })
})
bersaglio.dispatchEvent(new CustomEvent('pronto', { detail: 'via' }))
console.log(await attesa)
```

```uscita
via
```

## Scrivere una funzione di attesa {#attendi-ms}
sintassi: const attendi = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
cosa: Una Promise che termina dopo qualche millisecondo, di tipo `Promise<void>`: si usa con `await` per mettere in pausa una funzione async.
cerca: sleep attendi pausa ritardo delay setTimeout Promise void await millisecondi
concetto: data.pausa
livello: base
prova: esegui
vedi: ts.promise-tipo, ts.void

```ts
const attendi = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
console.log('prima')
await attendi(20)
console.log('dopo')
```

```uscita
prima
dopo
```

## Accettare qualsiasi thenable con PromiseLike {#promiselike}
sintassi: valore: T | PromiseLike<T>
cosa: `PromiseLike<T>` descrive ogni oggetto con un metodo `then`: la funzione accetta valori, Promise e altri thenable e li unifica con `await`.
cerca: PromiseLike thenable then oggetto promise compatibile await valore o promessa
livello: avanzato
prova: esegui
vedi: ts.awaited, ts.promise-generica

```ts
async function risolvi<T>(valore: T | PromiseLike<T>): Promise<T> {
  return await valore
}
const thenable: PromiseLike<number> = {
  then: (ok) => Promise.resolve(7).then(ok),
}
console.log(await risolvi(5), await risolvi(Promise.resolve(6)), await risolvi(thenable))
```

```uscita
5 6 7
```

## Accettare un valore o una Promise {#valore-o-promise}
sintassi: type PuoEssereAsincrono<T> = T | Promise<T>
cosa: Un alias per le API che accettano callback sincrone o asincrone: `await` unifica i due casi e il risultato resta `T`.
cerca: MaybePromise valore o promise sincrono asincrono callback unione await alias
livello: medio
prova: esegui
vedi: ts.promiselike, ts.alias-generico

```ts
type PuoEssereAsincrono<T> = T | Promise<T>
async function esegui(f: () => PuoEssereAsincrono<number>): Promise<number> {
  return (await f()) * 2
}
console.log(await esegui(() => 4), await esegui(async () => 5))
```

```uscita
8 10
```

## Chiudere una risorsa asincrona con await using {#await-using-asincrono}
sintassi: await using risorsa = new Classe() · implements AsyncDisposable
cosa: Come `using`, ma per risorse che si chiudono in modo asincrono: il blocco aspetta `[Symbol.asyncDispose]()`, che deve restituire una `Promise`.
cerca: await using AsyncDisposable Symbol.asyncDispose chiusura asincrona risorsa pulizia
concetto: errore.risorsa
livello: medio
prova: esegui
da: TypeScript 5.2
vedi: ts.using-disposable, js.using-asincrono

`await using` si scrive solo dentro una funzione `async` o a livello superiore di un modulo.

```ts
class Archivio implements AsyncDisposable {
  async [Symbol.asyncDispose](): Promise<void> {
    await new Promise<void>((fine) => setTimeout(fine, 10))
    console.log('archivio chiuso')
  }
}
async function lavora(): Promise<void> {
  await using archivio = new Archivio()
  console.log('lavoro', archivio instanceof Archivio)
}
await lavora()
console.log('fine')
```

```uscita
lavoro true
archivio chiuso
fine
```
