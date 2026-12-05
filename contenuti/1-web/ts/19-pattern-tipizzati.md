---
argomento: pattern-tipizzati
titolo: Pattern tipizzati
intro: Schemi di programmazione scritti con i tipi di TypeScript: mixin, Result, builder, validatori, macchine a stati, registri e risorse con using.
---

## Scrivere un mixin di classi tipizzato {#mixin-classe}
sintassi: function Mixin<B extends new (...args: any[]) => object>(Base: B) { return class extends Base { … } }
cosa: Una funzione che riceve una classe e ne restituisce una estesa: aggiunge campi e metodi a classi diverse senza una gerarchia comune.
cerca: mixin classe extends costruttore composizione ereditarietà multipla new args any
concetto: oggetto.composizione
livello: avanzato
prova: esegui
vedi: ts.extends-classe, ts.decoratore-classe-estesa

Il tipo restituito conosce sia i membri della classe base sia quelli aggiunti.

```ts
type Costruttore<T = {}> = new (...args: any[]) => T
function ConData<Base extends Costruttore>(Classe: Base) {
  return class extends Classe {
    creato = 'oggi'
  }
}
class Contatto {
  constructor(public nome: string) {}
}
const ContattoConData = ConData(Contatto)
const anna = new ContattoConData('Anna')
console.log(anna.nome, anna.creato)
```

```uscita
Anna oggi
```

## Creare Result con le funzioni ok ed err {#result-helper}
sintassi: const ok = <T>(valore: T): Risultato<T, never> => …
cosa: Due funzioni di supporto creano i due casi del risultato con tipi esatti: `never` nel lato non usato permette di combinarli.
cerca: Result ok err Either risultato errore senza eccezioni unione discriminata helper never
livello: medio
prova: esegui
vedi: ts.ricetta-ok-errore, ts.risultato-generico, ts.result-catena

```ts
type Risultato<T, E> = { ok: true; valore: T } | { ok: false; errore: E }
const ok = <T>(valore: T): Risultato<T, never> => ({ ok: true, valore })
const err = <E>(errore: E): Risultato<never, E> => ({ ok: false, errore })
function dividi(a: number, b: number): Risultato<number, string> {
  return b === 0 ? err('divisione per zero') : ok(a / b)
}
for (const r of [dividi(6, 3), dividi(1, 0)]) {
  console.log(r.ok ? r.valore : r.errore)
}
```

```uscita
2
divisione per zero
```

## Concatenare operazioni su un Result {#result-catena}
sintassi: mappa(risultato, (valore) => nuovoValore)
cosa: Una funzione `mappa` trasforma il valore solo se il risultato è riuscito e lascia passare l’errore: i controlli `if` non si ripetono a ogni passo.
cerca: Result map andThen catena railway errore propagare trasformare funzionale monade
livello: medio
prova: esegui
vedi: ts.result-helper, ts.ricetta-ok-errore

```ts
type R<T> = { ok: true; valore: T } | { ok: false; errore: string }
function mappa<T, U>(r: R<T>, f: (valore: T) => U): R<U> {
  return r.ok ? { ok: true, valore: f(r.valore) } : r
}
function leggiNumero(testo: string): R<number> {
  const n = Number(testo)
  return Number.isNaN(n) ? { ok: false, errore: `non è un numero: ${testo}` } : { ok: true, valore: n }
}
const doppio = (n: number) => n * 2
console.log(mappa(leggiNumero('21'), doppio))
console.log(mappa(leggiNumero('x'), doppio))
```

```uscita
{ ok: true, valore: 42 }
{ ok: false, errore: 'non è un numero: x' }
```

## Scrivere un builder che traccia i campi {#builder-tipizzato}
sintassi: con<K extends string, V>(chiave: K, valore: V): Costruttore<T & Record<K, V>>
cosa: Ogni chiamata a `con` restituisce un tipo che include il nuovo campo: alla fine `costruisci()` ha esattamente la forma costruita.
cerca: builder pattern fluent API concatenabile generico Record intersezione costruttore oggetto
livello: avanzato
prova: esegui
vedi: ts.this-polimorfico, ts.intersezione

```ts
class Costruttore<T extends object = {}> {
  constructor(private readonly dati: T = {} as T) {}
  con<K extends string, V>(chiave: K, valore: V): Costruttore<T & Record<K, V>> {
    return new Costruttore({ ...this.dati, [chiave]: valore } as T & Record<K, V>)
  }
  costruisci(): T {
    return this.dati
  }
}
const contatto = new Costruttore().con('nome', 'Anna').con('eta', 34).costruisci()
console.log(contatto.nome, contatto.eta + 1)
```

```uscita
Anna 35
```

## Leggere JSON da fetch con il tipo atteso {#fetch-tipizzato}
sintassi: async function leggiJson<T>(risposta: Response): Promise<T>
cosa: Un parametro di tipo sul risultato di `json()` dà il tipo al chiamante, ma è una promessa non verificata: i dati veri vanno controllati.
cerca: fetch generico json risposta tipizzata Response Promise T as validazione ok status
concetto: rete.corpo-json
livello: base
prova: esegui
vedi: ts.ricetta-risposta-json, ts.validazione-manuale

Se il server cambia forma, TypeScript non se ne accorge: per dati non fidati usa una validazione.

```ts
async function leggiJson<T>(risposta: Response): Promise<T> {
  if (!risposta.ok) throw new Error(`HTTP ${risposta.status}`)
  return (await risposta.json()) as T
}
const finta = new Response(JSON.stringify({ nome: 'Anna' }))
const contatto = await leggiJson<{ nome: string }>(finta)
console.log(contatto.nome)
```

```uscita
Anna
```

## Validare a mano dati esterni {#validazione-manuale}
sintassi: function leggi(dato: unknown): Tipo
cosa: Una funzione riceve `unknown`, controlla ogni campo e restituisce l’oggetto tipizzato oppure lancia: dopo la chiamata il tipo è garantito.
cerca: validazione manuale unknown json parse controllo campi runtime schema senza librerie
concetto: json.valida
livello: medio
prova: esegui
vedi: ts.guardia-unknown-oggetto, ts.guardia-json-parse

```ts
interface Contatto {
  nome: string
  eta: number
}
function leggiContatto(dato: unknown): Contatto {
  if (typeof dato !== 'object' || dato === null) throw new Error('serve un oggetto')
  const { nome, eta } = dato as Record<string, unknown>
  if (typeof nome !== 'string') throw new Error('nome non valido')
  if (typeof eta !== 'number') throw new Error('eta non valida')
  return { nome, eta }
}
console.log(leggiContatto(JSON.parse('{"nome":"Anna","eta":34}')))
```

```uscita
{ nome: 'Anna', eta: 34 }
```

## Comporre validatori in uno schema {#validatori-componibili}
sintassi: type Validatore<T> = (valore: unknown) => T
cosa: Piccole funzioni che controllano un tipo si combinano in uno schema: il tipo dell’oggetto validato si ricava dallo schema, come nelle librerie.
cerca: validatori schema zod componibile ReturnType mapped type validazione runtime inferenza tipo
livello: avanzato
prova: esegui
vedi: ts.validazione-manuale, ts.tipo-mappato, ts.returntype

```ts
type Validatore<T> = (valore: unknown) => T
const primitivo = <T>(tipo: string): Validatore<T> => (v) => {
  if (typeof v !== tipo) throw new Error(`serve un valore di tipo ${tipo}`)
  return v as T
}
const testo = primitivo<string>('string')
const numero = primitivo<number>('number')
function oggetto<S extends Record<string, Validatore<unknown>>>(schema: S) {
  return (v: unknown) => Object.fromEntries(
    Object.entries(schema).map(([k, f]) => [k, f((v as Record<string, unknown>)[k])]),
  ) as { [K in keyof S]: ReturnType<S[K]> }
}
console.log(oggetto({ nome: testo, eta: numero })({ nome: 'Anna', eta: 34 }))
```

```uscita
{ nome: 'Anna', eta: 34 }
```

## Scrivere una funzione assertNever {#assert-never}
sintassi: function assertNever(valore: never): never
cosa: Una funzione che accetta solo `never` e lancia un errore: nel `default` di uno `switch` segnala a compilazione i casi dimenticati.
cerca: assertNever never esaustivo switch default helper funzione caso non gestito errore
livello: base
prova: esegui
vedi: ts.esaustivita-never, ts.never

```ts
function assertNever(valore: never): never {
  throw new Error(`caso non gestito: ${JSON.stringify(valore)}`)
}
type Comando = { tipo: 'avvia' } | { tipo: 'ferma' }
function esegui(comando: Comando): string {
  switch (comando.tipo) {
    case 'avvia': return 'partito'
    case 'ferma': return 'fermo'
    default: return assertNever(comando)
  }
}
console.log(esegui({ tipo: 'ferma' }))
```

```uscita
fermo
```

## Scegliere il ritorno con gli overload {#overload-ritorno}
sintassi: function f(k: 'a'): number; function f(k: 'b'): string
cosa: Con più firme ogni chiamata ottiene il suo tipo di ritorno esatto; un’unione di ritorno costringerebbe il chiamante a restringere.
cerca: overload ritorno dipende argomento letterale firme implementazione unione scegliere confronto
livello: avanzato
prova: esegui
vedi: ts.overload, ts.unione-letterali

La firma dell’implementazione non è visibile all’esterno: conta solo l’elenco di overload.

```ts
function leggi(chiave: 'porta'): number
function leggi(chiave: 'host'): string
function leggi(chiave: 'porta' | 'host'): number | string {
  return chiave === 'porta' ? 8080 : 'localhost'
}
const porta: number = leggi('porta')
const host: string = leggi('host')
console.log(porta + 1, host.toUpperCase())
```

```uscita
8081 LOCALHOST
```

## Congelare un oggetto con Object.freeze {#freeze-tipo}
sintassi: Object.freeze(oggetto)
cosa: `Object.freeze` blocca l’oggetto a runtime e il suo tipo diventa `Readonly`: una riassegnazione è un errore sia del compilatore sia, in modalità strict, di JavaScript.
cerca: Object.freeze readonly immutabile congelare oggetto costante isFrozen configurazione
concetto: oggetto.congela
livello: base
prova: esegui
vedi: ts.as-const, ts.readonly-tipo, ts.deep-readonly

Il blocco è superficiale: gli oggetti annidati restano modificabili.

```ts
const configurazione = Object.freeze({ porta: 8080, host: 'localhost' })
const copia = { ...configurazione, porta: 9000 }
console.log(Object.isFrozen(configurazione), copia.porta)
```

```uscita
true 9000
```

## Limitare le transizioni di una macchina a stati {#macchina-stati-mappa}
sintassi: (typeof transizioni)[S][number]
cosa: Una mappa `as const` elenca da quale stato si può andare a quale: il tipo del secondo argomento dipende dal primo e le mosse vietate non compilano.
cerca: macchina a stati state machine transizioni mappa as const indicizzato generico stato
livello: avanzato
prova: esegui
vedi: ts.as-const, ts.tipo-indicizzato, ts.reducer-stati

```ts
const transizioni = {
  nuovo: ['aperto'],
  aperto: ['chiuso', 'nuovo'],
  chiuso: [],
} as const
type Stato = keyof typeof transizioni
function passa<S extends Stato>(da: S, a: (typeof transizioni)[S][number]): string {
  return `${da} -> ${a}`
}
console.log(passa('nuovo', 'aperto'), passa('aperto', 'chiuso'))
```

```uscita
nuovo -> aperto aperto -> chiuso
```

## Scrivere un reducer con stati ed eventi tipizzati {#reducer-stati}
sintassi: function transizione(stato: Stato, evento: Evento): Stato
cosa: Due unioni discriminate, una per gli stati e una per gli eventi, rendono la funzione di transizione completa e controllata dal compilatore.
cerca: reducer stato evento macchina a stati unione discriminata transizione useReducer pura
concetto: web.reducer
livello: medio
prova: esegui
vedi: ts.macchina-stati-mappa, ts.switch-discriminata

```ts
type Stato = { nome: 'fermo' } | { nome: 'corsa'; velocita: number }
type Evento = { tipo: 'via'; velocita: number } | { tipo: 'stop' }
function transizione(stato: Stato, evento: Evento): Stato {
  switch (evento.tipo) {
    case 'via': return stato.nome === 'fermo' ? { nome: 'corsa', velocita: evento.velocita } : stato
    case 'stop': return { nome: 'fermo' }
  }
}
let attuale: Stato = { nome: 'fermo' }
for (const evento of [{ tipo: 'via', velocita: 5 }, { tipo: 'stop' }] as Evento[]) {
  attuale = transizione(attuale, evento)
  console.log(attuale)
}
```

```uscita
{ nome: 'corsa', velocita: 5 }
{ nome: 'fermo' }
```

## Dedurre i parametri con satisfies {#satisfies-contesto}
sintassi: const gestori = { click: (e) => … } satisfies Record<string, Gestore>
cosa: `satisfies` dà il tipo ai parametri delle funzioni dell’oggetto senza annotarli, e controlla le chiavi senza perderne i nomi.
cerca: satisfies contesto parametri dedotti callback oggetto funzioni gestori Record inferenza
livello: medio
prova: esegui
vedi: ts.satisfies, ts.as-const-satisfies

`gestori.altro` resta un errore: il tipo conserva le chiavi scritte.

```ts
type Gestore = (evento: { x: number; y: number }) => string
const gestori = {
  click: (e) => `click ${e.x},${e.y}`,
  sopra: (e) => `sopra ${e.x}`,
} satisfies Record<string, Gestore>
console.log(gestori.click({ x: 1, y: 2 }), gestori.sopra({ x: 7, y: 0 }))
```

```uscita
click 1,2 sopra 7
```

## Creare un valore marcato con validazione {#branded-costruttore}
sintassi: function email(testo: string): Email
cosa: Una funzione di creazione controlla il testo e lo restituisce con il tipo marcato: le funzioni che chiedono `Email` ricevono solo valori già verificati.
cerca: branded type email validazione costruttore marcato smart constructor opaque nominal
livello: avanzato
prova: esegui
vedi: ts.branded, ts.asserzione-as

Passare un `string` qualunque a `invia` è un errore di compilazione.

```ts
type Email = string & { readonly __marca: 'Email' }
function email(testo: string): Email {
  if (!/^[^@\s]+@[^@\s]+$/.test(testo)) throw new Error(`email non valida: ${testo}`)
  return testo as Email
}
function invia(destinatario: Email): string {
  return `invio a ${destinatario}`
}
console.log(invia(email('anna@example.com')))
```

```uscita
invio a anna@example.com
```

## Scrivere una fabbrica con argomenti dedotti {#fabbrica-argomenti}
sintassi: function crea<K extends keyof typeof fabbriche>(tipo: K, ...args: Parameters<…>)
cosa: Con `Parameters` e `ReturnType` una sola funzione `crea` accetta gli argomenti giusti per ogni tipo e restituisce l’oggetto corretto.
cerca: factory fabbrica Parameters ReturnType generico chiave argomenti dedotti creare oggetti
livello: medio
prova: esegui
vedi: ts.parameters, ts.returntype, ts.chiave-generica

```ts
const fabbriche = {
  cerchio: (raggio: number) => ({ tipo: 'cerchio' as const, raggio }),
  quadrato: (lato: number, pieno = false) => ({ tipo: 'quadrato' as const, lato, pieno }),
}
type Fabbriche = typeof fabbriche
function crea<K extends keyof Fabbriche>(tipo: K, ...args: Parameters<Fabbriche[K]>): ReturnType<Fabbriche[K]> {
  return (fabbriche[tipo] as (...a: any[]) => any)(...args)
}
console.log(crea('quadrato', 3), crea('cerchio', 2))
```

```uscita
{ tipo: 'quadrato', lato: 3, pieno: false } { tipo: 'cerchio', raggio: 2 }
```

## Scrivere un registro di servizi tipizzato {#registro-servizi}
sintassi: function ottieni<K extends keyof Servizi>(nome: K): Servizi[K]
cosa: Un’interfaccia associa nomi e servizi: `registra` e `ottieni` verificano che il servizio corrisponda al nome, anche con l’iniezione delle dipendenze.
cerca: registro servizi dependency injection container chiave tipizzata keyof interfaccia Map
livello: avanzato
prova: esegui
vedi: ts.chiave-generica, ts.tipo-indicizzato

```ts
interface Servizi {
  log: { scrivi(testo: string): void }
  orologio: { ora(): number }
}
const registro = new Map<keyof Servizi, unknown>()
function registra<K extends keyof Servizi>(nome: K, servizio: Servizi[K]): void {
  registro.set(nome, servizio)
}
function ottieni<K extends keyof Servizi>(nome: K): Servizi[K] {
  return registro.get(nome) as Servizi[K]
}
registra('log', { scrivi: (testo) => console.log(`[log] ${testo}`) })
registra('orologio', { ora: () => 1000 })
ottieni('log').scrivi(`ora ${ottieni('orologio').ora()}`)
```

```uscita
[log] ora 1000
```

## Comporre funzioni con pipe tipizzata {#pipe-tipizzata}
sintassi: function pipe<A, B, C>(f: (a: A) => B, g: (b: B) => C): (a: A) => C
cosa: Con più overload ogni funzione riceve il tipo restituito dalla precedente: i parametri delle frecce si deducono da soli.
cerca: pipe compose composizione funzioni catena overload generici pipeline funzionale tipi
concetto: funzione.pipe
livello: medio
prova: esegui
vedi: ts.overload, ts.generico-funzione

```ts
function pipe<A, B, C>(f: (a: A) => B, g: (b: B) => C): (a: A) => C
function pipe<A, B, C, D>(f: (a: A) => B, g: (b: B) => C, h: (c: C) => D): (a: A) => D
function pipe(...funzioni: Array<(x: any) => any>) {
  return (valore: unknown) => funzioni.reduce((acc, f) => f(acc), valore)
}
const lunghezzaPulita = pipe(
  (t: string) => t.trim(),
  (t) => t.toLowerCase(),
  (t) => t.length,
)
console.log(lunghezzaPulita('  CIAO  '))
```

```uscita
4
```

## Memoizzare una funzione mantenendo la firma {#memoizza-tipizzata}
sintassi: function memoizza<Args extends unknown[], R>(f: (...args: Args) => R)
cosa: Con un parametro di tipo per gli argomenti e uno per il risultato, la versione con cache ha la stessa firma dell’originale.
cerca: memoize cache memoizza funzione generica Args tupla JSON.stringify risultato wrapper
concetto: funzione.memoizza
livello: medio
prova: esegui
vedi: ts.parametri-tupla, ts.generico-funzione

La chiave è il JSON degli argomenti: non adatta a oggetti circolari o a funzioni.

```ts
function memoizza<Args extends unknown[], R>(funzione: (...args: Args) => R): (...args: Args) => R {
  const cache = new Map<string, R>()
  return (...args) => {
    const chiave = JSON.stringify(args)
    if (!cache.has(chiave)) cache.set(chiave, funzione(...args))
    return cache.get(chiave) as R
  }
}
const quadrato = memoizza((n: number) => {
  console.log('calcolo', n)
  return n * n
})
console.log(quadrato(4), quadrato(4))
```

```uscita
calcolo 4
16 16
```

## Definire errori propri con un codice {#errore-con-codice}
sintassi: class ErroreApp extends Error { constructor(readonly codice: Codice, …) }
cosa: Una sottoclasse di `Error` con un codice a valori fissi permette di distinguere i casi con `instanceof` e di gestirli in modo esaustivo.
cerca: errore personalizzato custom error extends Error codice enum cause instanceof classe eccezione
concetto: errore.codice
livello: base
prova: esegui
vedi: ts.guardia-errore, ts.restringi-instanceof

```ts
type Codice = 'NON_TROVATO' | 'NON_AUTORIZZATO'
class ErroreApp extends Error {
  constructor(readonly codice: Codice, messaggio: string, opzioni?: ErrorOptions) {
    super(messaggio, opzioni)
    this.name = 'ErroreApp'
  }
}
try {
  throw new ErroreApp('NON_TROVATO', 'contatto assente')
} catch (errore) {
  if (errore instanceof ErroreApp) console.log(errore.codice, errore.message)
}
```

```uscita
NON_TROVATO contatto assente
```

## Scrivere un archivio con iscrizioni annullabili {#negozio-iscrizioni}
sintassi: iscrivi(ascoltatore): () => void
cosa: Il metodo di iscrizione restituisce la funzione che annulla l’iscrizione: lo stesso schema usato dai negozi di stato e da `useSyncExternalStore`.
cerca: store osservabile subscribe unsubscribe observer pattern ascoltatori Set generico stato
concetto: oggetto.osservatore
livello: avanzato
prova: esegui
vedi: ts.ricetta-emettitore, ts.classe-generica

```ts
class Negozio<T> {
  private ascoltatori = new Set<(valore: T) => void>()
  iscrivi(ascoltatore: (valore: T) => void): () => void {
    this.ascoltatori.add(ascoltatore)
    return () => this.ascoltatori.delete(ascoltatore)
  }
  imposta(valore: T): void {
    this.ascoltatori.forEach((a) => a(valore))
  }
}
const negozio = new Negozio<number>()
const annulla = negozio.iscrivi((v) => console.log('nuovo valore', v))
negozio.imposta(1)
annulla()
negozio.imposta(2)
```

```uscita
nuovo valore 1
```

## Chiudere una risorsa con using e Disposable {#using-disposable}
sintassi: using risorsa = new Classe() · implements Disposable
cosa: `using` chiama `[Symbol.dispose]()` alla fine del blocco, anche se c’è un errore: il tipo `Disposable` obbliga la classe a scrivere quel metodo.
cerca: using Disposable Symbol.dispose risorsa chiudere pulizia blocco esnext.disposable
concetto: errore.risorsa
livello: medio
prova: esegui
da: TypeScript 5.2
vedi: ts.await-using-asincrono, js.simbolo-dispose, ts.lib

Serve `lib` con `esnext` (c’è `esnext.disposable`) e un Node recente; il funzionamento a runtime è spiegato nella voce di JavaScript.

```ts
class Connessione implements Disposable {
  constructor(readonly nome: string) {}
  [Symbol.dispose](): void {
    console.log(`chiusa ${this.nome}`)
  }
}
{
  using connessione = new Connessione('rubrica')
  console.log(`uso ${connessione.nome}`)
}
console.log('fuori dal blocco')
```

```uscita
uso rubrica
chiusa rubrica
fuori dal blocco
```
