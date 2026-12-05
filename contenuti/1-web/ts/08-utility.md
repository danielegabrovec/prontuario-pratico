---
argomento: utility
titolo: Tipi di utilità
intro: I tipi già pronti di TypeScript per trasformare altri tipi: Partial, Pick, Omit, ReturnType, Awaited e gli altri.
---

## Rendere facoltative tutte le proprietà {#partial}
sintassi: Partial<Tipo>
cosa: Crea un tipo uguale all’originale ma con ogni proprietà facoltativa: serve per filtri e aggiornamenti parziali.
cerca: Partial opzionali tutte proprietà patch filtro utility parziale
livello: base
prova: esegui
ex: pl:typescript/ts-funzioni-classi-generics#6
vedi: ts.required, ts.aggiorna-partial, ts.proprieta-facoltativa

Il risultato vale solo per il primo livello: le proprietà di oggetti annidati restano obbligatorie.

```ts
interface Contatto {
  nome: string
  email: string
  eta: number
}
const filtro: Partial<Contatto> = { eta: 34 }
console.log(filtro)
```

```uscita
{ eta: 34 }
```

## Rendere obbligatorie tutte le proprietà {#required}
sintassi: Required<Tipo>
cosa: È l’opposto di `Partial`: toglie il `?` a ogni proprietà e ne elimina anche l’`undefined`.
cerca: Required obbligatorie tutte proprietà rimuove opzionale utility completo
livello: base
prova: esegui
ex: pl:typescript/ts-funzioni-classi-generics#6
vedi: ts.partial, ts.required-errore

Utile dopo aver applicato i valori predefiniti a un oggetto di opzioni.

```ts
interface Opzioni {
  porta?: number
  host?: string
}
const completa: Required<Opzioni> = { porta: 3000, host: 'localhost' }
console.log(completa.porta.toFixed(0), completa.host.toUpperCase())
```

```uscita
3000 LOCALHOST
```

## Capire l’errore sulle proprietà con Required {#required-errore}
sintassi: const x: Required<Tipo> = { … }
cosa: Con `Required` ogni proprietà è obbligatoria: se ne dimentichi una, il compilatore non accetta l’oggetto.
cerca: Required errore proprietà mancante missing TS2741 obbligatoria property is missing
livello: base
atteso: errore
vedi: ts.required

Errore: la proprietà `host` manca ma è richiesta da `Required<Opzioni>`.

```ts
interface Opzioni {
  porta?: number
  host?: string
}
const completa: Required<Opzioni> = { porta: 3000 }
```

## Bloccare tutte le proprietà {#readonly-tipo}
sintassi: Readonly<Tipo>
cosa: Rende di sola lettura ogni proprietà del tipo: dopo la creazione non si possono riassegnare.
cerca: Readonly sola lettura immutabile congelare utility tutte proprietà non modificabile
livello: base
prova: esegui
ex: pl:typescript/ts-funzioni-classi-generics#6
vedi: ts.readonly-proprieta, ts.copia-spread

Il blocco è superficiale: un array dentro l’oggetto si può ancora modificare con `push`. Per copiare e cambiare un campo usa lo spread.

```ts
interface Impostazioni {
  tema: string
  righe: number
}
const base: Readonly<Impostazioni> = { tema: 'scuro', righe: 20 }
const nuova: Impostazioni = { ...base, righe: 30 }
console.log(base, nuova)
```

```uscita
{ tema: 'scuro', righe: 20 } { tema: 'scuro', righe: 30 }
```

## Tenere solo alcune proprietà {#pick}
sintassi: Pick<Tipo, 'a' | 'b'>
cosa: Costruisce un tipo con le sole proprietà indicate: comodo per anteprime, elenchi e righe di tabella.
cerca: Pick selezionare scegliere sottoinsieme proprietà utility campi anteprima
livello: base
prova: esegui
ex: pl:typescript/ts-rif-generici-e-trasformazioni#12
vedi: ts.omit, ts.combinare-utility

Le chiavi sono controllate: se scrivi un nome che non esiste in `Contatto`, il compilatore segnala l’errore.

```ts
interface Contatto {
  id: number
  nome: string
  email: string
  eta: number
}
type Anteprima = Pick<Contatto, 'id' | 'nome'>
const riga: Anteprima = { id: 1, nome: 'Anna' }
console.log(riga)
```

```uscita
{ id: 1, nome: 'Anna' }
```

## Togliere alcune proprietà {#omit}
sintassi: Omit<Tipo, 'a' | 'b'>
cosa: Costruisce un tipo senza le proprietà indicate: tipico per i dati di un nuovo record, che non ha ancora l’`id`.
cerca: Omit escludere togliere rimuovere proprietà utility senza campo nuovo record
livello: base
prova: esegui
ex: pl:typescript/ts-rif-generici-e-trasformazioni#13
vedi: ts.pick, ts.omit-unione

A differenza di `Pick`, `Omit` non controlla che la chiave esista: un errore di battitura passa senza segnalazioni.

```ts
interface Contatto {
  id: number
  nome: string
  email: string
}
type NuovoContatto = Omit<Contatto, 'id'>
function salva(dati: NuovoContatto): Contatto {
  return { id: 1, ...dati }
}
console.log(salva({ nome: 'Marco', email: 'marco@example.com' }))
```

```uscita
{ id: 1, nome: 'Marco', email: 'marco@example.com' }
```

## Escludere membri da un’unione {#exclude}
sintassi: Exclude<Unione, Escluso>
cosa: Toglie da un’unione tutti i membri assegnabili al secondo tipo e tiene gli altri.
cerca: Exclude escludere unione togliere membri letterali utility filtrare tipi
livello: base
prova: esegui
ex: pl:typescript/ts-rif-generici-e-trasformazioni#18
vedi: ts.extract, ts.estrai-membro-unione

```ts
type Gruppo = 'famiglia' | 'amici' | 'lavoro'
type Esterni = Exclude<Gruppo, 'famiglia'>
const gruppo: Esterni = 'lavoro'
console.log(gruppo)
```

```uscita
lavoro
```

## Tenere i membri di un’unione {#extract}
sintassi: Extract<Unione, Tenuto>
cosa: È il contrario di `Exclude`: conserva dell’unione solo i membri assegnabili al secondo tipo.
cerca: Extract estrarre unione filtrare membri tipo utility selezionare
livello: base
prova: esegui
vedi: ts.exclude, ts.estrai-membro-unione

```ts
type Valore = string | number | boolean
type Numerico = Extract<Valore, number | bigint>
const quantita: Numerico = 42
console.log(quantita)
```

```uscita
42
```

## Togliere null e undefined da un tipo {#nonnullable}
sintassi: NonNullable<Tipo>
cosa: Rimuove `null` e `undefined` da un tipo: lo usi per i parametri che dopo un controllo non possono più mancare.
cerca: NonNullable null undefined togliere rimuovere utility nullo vuoto
livello: base
prova: esegui
ex: pl:typescript/ts-rif-generici-e-trasformazioni#19
vedi: ts.null-undefined, ts.filtra-nonnullable

Il tipo non controlla niente a runtime: devi comunque verificare il valore prima di passarlo.

```ts
type Email = string | null | undefined
function scrivi(email: NonNullable<Email>): void {
  console.log(email.toLowerCase())
}
const trovata: Email = 'ANNA@example.com'
if (trovata != null) scrivi(trovata)
```

```uscita
anna@example.com
```

## Ricavare il tipo restituito da una funzione {#returntype}
sintassi: ReturnType<typeof funzione>
cosa: Dà il tipo del valore che la funzione restituisce: eviti di riscriverlo e resta sempre allineato.
cerca: ReturnType tipo ritorno restituito funzione typeof utility dedurre risultato
livello: base
prova: esegui
ex: pl:typescript/ts-rif-generici-e-trasformazioni#15
vedi: ts.parameters, ts.awaited-returntype, ts.tipo-da-valore

Serve `typeof`: `ReturnType` vuole il tipo della funzione, non la funzione.

```ts
function creaContatto(nome: string) {
  return { nome, attivo: true }
}
type Contatto = ReturnType<typeof creaContatto>
const c: Contatto = creaContatto('Anna')
console.log(c)
```

```uscita
{ nome: 'Anna', attivo: true }
```

## Ricavare i tipi dei parametri di una funzione {#parameters}
sintassi: Parameters<typeof funzione>
cosa: Dà una tupla con il tipo di ogni parametro, nell’ordine: perfetta per inoltrare gli argomenti a un’altra chiamata.
cerca: Parameters parametri argomenti tupla funzione typeof utility inoltrare wrapper
livello: medio
prova: esegui
vedi: ts.returntype, ts.parametri-tupla

Per un solo parametro usa l’indice: `Parameters<typeof invia>[0]`.

```ts
function invia(a: string, oggetto: string, urgente = false): string {
  return `${oggetto} -> ${a}${urgente ? ' (urgente)' : ''}`
}
type Argomenti = Parameters<typeof invia>
const argomenti: Argomenti = ['anna@example.com', 'Ciao', true]
console.log(invia(...argomenti))
```

```uscita
Ciao -> anna@example.com (urgente)
```

## Ricavare il tipo dentro una Promise {#awaited}
sintassi: Awaited<Tipo>
cosa: Toglie le Promise dal tipo, anche annidate, e dà il valore che ottieni con `await`.
cerca: Awaited promise await risolto valore annidata utility asincrono unwrap
livello: medio
prova: esegui
da: TypeScript 4.5
vedi: ts.awaited-returntype, ts.promise-generica

```ts
type Annidata = Promise<Promise<number>>
type Numero = Awaited<Annidata>
const totale: Numero = 5
console.log(totale + 1)
```

```uscita
6
```

## Ricavare il tipo del risultato di una async {#awaited-returntype}
sintassi: Awaited<ReturnType<typeof funzione>>
cosa: Una funzione `async` restituisce una Promise: con `Awaited` ricavi il tipo dei dati che arrivano dopo l’attesa.
cerca: Awaited ReturnType async funzione risultato promessa dati fetch tipo ricavato
livello: medio
prova: esegui
vedi: ts.awaited, ts.returntype, ts.ricetta-async-tipizzata

```ts
async function caricaContatti() {
  return [{ nome: 'Anna', eta: 34 }]
}
type Contatti = Awaited<ReturnType<typeof caricaContatti>>
caricaContatti().then((contatti: Contatti) => console.log(contatti[0].nome))
```

```uscita
Anna
```

## Ricavare il tipo dell’istanza di una classe {#instancetype}
sintassi: InstanceType<typeof Classe>
cosa: Ricava il tipo degli oggetti creati con `new` da una classe o da un tipo costruttore.
cerca: InstanceType istanza classe costruttore new typeof utility oggetto creato
livello: medio
prova: esegui
vedi: ts.constructorparameters, ts.tipo-costruttore

Per le classi non serve: il nome della classe è già il tipo delle sue istanze. `InstanceType` serve con i parametri generici.

```ts
class Contatto {
  nome = 'Anna'
}
function crea<C extends new () => object>(classe: C): InstanceType<C> {
  return new classe() as InstanceType<C>
}
const c = crea(Contatto)
console.log(c.nome)
```

```uscita
Anna
```

## Ricavare i tipi degli argomenti di un costruttore {#constructorparameters}
sintassi: ConstructorParameters<typeof Classe>
cosa: Dà la tupla dei parametri del costruttore: serve a scrivere funzioni che creano oggetti inoltrando gli argomenti.
cerca: ConstructorParameters costruttore parametri argomenti classe tupla utility factory
livello: avanzato
prova: esegui
vedi: ts.instancetype, ts.parameters

```ts
class Gruppo {
  nome: string
  massimo: number
  constructor(nome: string, massimo = 100) {
    this.nome = nome
    this.massimo = massimo
  }
}
type Argomenti = ConstructorParameters<typeof Gruppo>
const argomenti: Argomenti = ['Famiglia', 50]
console.log(new Gruppo(...argomenti))
```

```uscita
Gruppo { nome: 'Famiglia', massimo: 50 }
```

## Impedire che un argomento influenzi T {#noinfer}
sintassi: NoInfer<Tipo>
cosa: Dice al compilatore di non ricavare `T` da quella posizione: `T` viene dedotto solo dagli altri argomenti.
cerca: NoInfer inferenza generico predefinito deduzione argomento utility blocca
livello: avanzato
prova: esegui
da: TypeScript 5.4
vedi: ts.generico-inferenza

Senza `NoInfer`, chiamare `scegli(['rosso'], 'blu')` allargherebbe `T` e non darebbe errore. Con `NoInfer` la riga non compila.

```ts
function scegli<T extends string>(opzioni: T[], predefinita: NoInfer<T>): T {
  return opzioni.includes(predefinita) ? predefinita : opzioni[0]
}
console.log(scegli(['rosso', 'verde'], 'verde'))
```

```uscita
verde
```

## Cambiare le maiuscole nei tipi {#maiuscole-tipo}
sintassi: Uppercase<T> · Lowercase<T> · Capitalize<T> · Uncapitalize<T>
cosa: Quattro tipi predefiniti trasformano un tipo testo letterale: tutto maiuscolo, minuscolo, o solo la prima lettera.
cerca: Uppercase Lowercase Capitalize Uncapitalize maiuscole minuscole tipo letterale template
livello: medio
prova: esegui
vedi: ts.template-literal, ts.getter-tipi

```ts
type Maiuscolo = Uppercase<'anna'>
type Titolo = Capitalize<'marco'>
const a: Maiuscolo = 'ANNA'
const b: Titolo = 'Marco'
console.log(a, b)
```

```uscita
ANNA Marco
```

## Scrivere una funzione di modifiche parziali {#aggiorna-partial}
sintassi: function aggiorna(x: T, modifiche: Partial<T>): T
cosa: Con `Partial` il secondo parametro accetta solo alcune proprietà del primo, ma non quelle sbagliate.
cerca: aggiornare patch update modifiche parziali Partial funzione copia oggetto merge
livello: base
prova: esegui
vedi: ts.partial, ts.ricetta-aggiorna-immutabile

La funzione restituisce una copia: l’oggetto originale non cambia.

```ts
interface Contatto {
  nome: string
  citta: string
}
function aggiorna(c: Contatto, modifiche: Partial<Contatto>): Contatto {
  return { ...c, ...modifiche }
}
const anna: Contatto = { nome: 'Anna', citta: 'Roma' }
console.log(aggiorna(anna, { citta: 'Milano' }), anna.citta)
```

```uscita
{ nome: 'Anna', citta: 'Milano' } Roma
```

## Combinare più utility {#combinare-utility}
sintassi: Partial<Tipo> & Pick<Tipo, 'a'>
cosa: Le utility si annidano e si uniscono: qui una bozza ha tutti i campi facoltativi tranne l’`id`.
cerca: combinare utility Partial Pick Omit intersezione annidare bozza campi obbligatori
livello: medio
prova: esegui
vedi: ts.pick, ts.partial, ts.intersezione

```ts
interface Contatto {
  id: number
  nome: string
  email: string
}
type Bozza = Partial<Contatto> & Pick<Contatto, 'id'>
type Modificabili = Partial<Pick<Contatto, 'nome' | 'email'>>
const bozza: Bozza = { id: 7 }
const modifica: Modificabili = { email: 'sara@example.com' }
console.log(bozza, modifica)
```

```uscita
{ id: 7 } { email: 'sara@example.com' }
```

## Estrarre un caso da un’unione discriminata {#estrai-membro-unione}
sintassi: Extract<Unione, { tipo: 'x' }>
cosa: `Extract` ed `Exclude` filtrano anche gli oggetti: dai il valore della proprietà discriminante e ottieni quel caso.
cerca: Extract Exclude unione discriminata caso membro oggetto tipo evento filtrare
livello: medio
prova: esegui
vedi: ts.unione-discriminata, ts.extract, ts.exclude

```ts
type Evento = { tipo: 'click'; x: number } | { tipo: 'tasto'; codice: string }
type EventoClick = Extract<Evento, { tipo: 'click' }>
type SenzaClick = Exclude<Evento, { tipo: 'click' }>
const click: EventoClick = { tipo: 'click', x: 10 }
const tasto: SenzaClick = { tipo: 'tasto', codice: 'Enter' }
console.log(click.x, tasto.codice)
```

```uscita
10 Enter
```

## Togliere null e undefined da un array {#filtra-nonnullable}
sintassi: array.filter((v): v is NonNullable<typeof v> => v != null)
cosa: Filtra i valori mancanti e dice a TypeScript che nel risultato non ci sono più `null` né `undefined`.
cerca: filter NonNullable null undefined array guardia predicato rimuovere vuoti
livello: medio
prova: esegui
vedi: ts.nonnullable, ts.guardia-filtro, ts.guardia-dedotta

Con TypeScript 5.5 o successivo l’annotazione non serve più per `v => v != null` (vedi i predicati dedotti); resta utile quando il controllo è più complesso.

```ts
const valori = ['Anna', null, 'Marco', undefined]
const presenti = valori.filter((v): v is NonNullable<typeof v> => v != null)
console.log(presenti.map((nome) => nome.toUpperCase()))
```

```uscita
[ 'ANNA', 'MARCO' ]
```

## Applicare Omit a un’unione {#omit-unione}
sintassi: type OmitUnione<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
cosa: `Omit` non si distribuisce sulle unioni e le appiattisce; un tipo condizionale lo applica a ogni membro.
cerca: Omit unione distributivo appiattisce perde proprietà tipo condizionale distribuire
livello: avanzato
prova: esegui
vedi: ts.omit, ts.condizionale-distributivo

Con `Omit<Forma, 'nome'>` restano solo le chiavi comuni a tutti i membri.

```ts
type Forma =
  | { nome: string; raggio: number }
  | { nome: string; lato: number }
type OmitUnione<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never
const cerchio: OmitUnione<Forma, 'nome'> = { raggio: 2 }
const quadrato: OmitUnione<Forma, 'nome'> = { lato: 3 }
console.log(cerchio, quadrato)
```

```uscita
{ raggio: 2 } { lato: 3 }
```
