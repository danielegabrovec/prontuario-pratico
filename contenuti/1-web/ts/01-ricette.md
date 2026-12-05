---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si tipizzano più spesso, ognuna completa e da copiare.
---

## Tipizzare una risposta JSON {#ricetta-risposta-json}
tipo: ricetta
cosa: Descrivi la forma dei dati, leggi il testo come `unknown` e controllalo con una guardia prima di usarlo.
cerca: json parse api fetch risposta server dati esterni validare unknown guardia
concetto: json.in-tipo
livello: base
prova: esegui
vedi: ts.guardia-tipo, ts.unknown

`JSON.parse` restituisce `any`: assegnalo a una variabile `unknown` per essere obbligato a controllarlo prima dell’uso.

### 1. Descrivere la forma
cosa: Un’interfaccia per il singolo elemento e una per l’intera risposta.

```ts
interface Contatto { id: number; nome: string; email: string | null }
interface Risposta { totale: number; contatti: Contatto[] }
```

### 2. Scrivere la guardia
cosa: Una funzione con tipo di ritorno `dato is Risposta`: deve controllare davvero ogni campo, il compilatore si fida.

```ts
function eRisposta(dato: unknown): dato is Risposta {
  // controlla totale, contatti e ogni contatto
}
```

### Completo

```ts
interface Contatto { id: number; nome: string; email: string | null }
interface Risposta { totale: number; contatti: Contatto[] }

function eContatto(dato: unknown): dato is Contatto {
  if (typeof dato !== 'object' || dato === null) return false
  const campi = dato as Record<string, unknown>
  return typeof campi.id === 'number'
    && typeof campi.nome === 'string'
    && (typeof campi.email === 'string' || campi.email === null)
}

function eRisposta(dato: unknown): dato is Risposta {
  if (typeof dato !== 'object' || dato === null) return false
  const campi = dato as Record<string, unknown>
  return typeof campi.totale === 'number'
    && Array.isArray(campi.contatti)
    && campi.contatti.every(eContatto)
}

const testo = '{"totale":2,"contatti":[{"id":1,"nome":"Anna Bianchi","email":"anna@example.com"},{"id":2,"nome":"Marco Conti","email":null}]}'
const dato: unknown = JSON.parse(testo)

if (eRisposta(dato)) {
  for (const c of dato.contatti) console.log(c.nome, c.email ?? 'senza email')
} else {
  console.log('risposta non valida')
}
```

```uscita
Anna Bianchi anna@example.com
Marco Conti senza email
```

## Tipizzare un oggetto di configurazione {#ricetta-configurazione}
tipo: ricetta
cosa: Un’interfaccia per le impostazioni, i valori predefiniti e una funzione che li unisce a quelli che passa il chiamante.
cerca: config impostazioni opzioni default partial spread unire settings
livello: base
prova: esegui
vedi: ts.proprieta-facoltativa, ts.unione-letterali

### 1. Descrivere le impostazioni
cosa: Un’interfaccia con le proprietà e, dove serve, un’unione di testi fissi.

```ts
interface Configurazione {
  readonly nome: string
  porta: number
  tema: 'chiaro' | 'scuro'
}
```

### 2. Unire i valori
cosa: `Partial<Configurazione>` rende facoltative tutte le proprietà; lo spread le sovrappone ai predefiniti.

```ts
const configurazione = { ...predefinita, ...modifiche }
```

### Completo

```ts
interface Configurazione {
  readonly nome: string
  porta: number
  debug: boolean
  tema: 'chiaro' | 'scuro'
}

const predefinita: Configurazione = {
  nome: 'rubrica',
  porta: 3000,
  debug: false,
  tema: 'chiaro',
}

function creaConfigurazione(modifiche: Partial<Configurazione> = {}): Configurazione {
  return { ...predefinita, ...modifiche }
}

console.log(creaConfigurazione())
console.log(creaConfigurazione({ porta: 8080, tema: 'scuro' }))
```

```uscita
{ nome: 'rubrica', porta: 3000, debug: false, tema: 'chiaro' }
{ nome: 'rubrica', porta: 8080, debug: false, tema: 'scuro' }
```

## Scrivere una funzione con opzioni {#ricetta-funzione-opzioni}
tipo: ricetta
cosa: Una funzione che riceve un solo oggetto di opzioni, con campi facoltativi e valori predefiniti nella destrutturazione.
cerca: parametri opzionali oggetto destrutturazione default named arguments opzioni
livello: base
prova: esegui
vedi: ts.oggetto-parametri, ts.parametro-predefinito

### 1. Il tipo delle opzioni
cosa: Solo `nome` è obbligatorio; il resto ha il punto interrogativo.

```ts
interface OpzioniSaluto { nome: string; formale?: boolean; lingua?: 'it' | 'en' }
```

### 2. I predefiniti
cosa: Nella destrutturazione del parametro assegni un valore a ogni campo facoltativo.

```ts
function saluta({ nome, formale = false, lingua = 'it' }: OpzioniSaluto): string
```

### Completo

```ts
interface OpzioniSaluto {
  nome: string
  formale?: boolean
  lingua?: 'it' | 'en'
}

function saluta({ nome, formale = false, lingua = 'it' }: OpzioniSaluto): string {
  const formule = lingua === 'it' ? ['Ciao', 'Buongiorno'] : ['Hi', 'Good morning']
  return `${formule[formale ? 1 : 0]}, ${nome}`
}

console.log(saluta({ nome: 'Anna' }))
console.log(saluta({ nome: 'Marco', formale: true }))
console.log(saluta({ nome: 'Giulia', lingua: 'en' }))
```

```uscita
Ciao, Anna
Buongiorno, Marco
Hi, Giulia
```

## Tipizzare un elenco di contatti {#ricetta-contatti}
tipo: ricetta
cosa: Un’interfaccia per il contatto e un array tipizzato su cui filtrare, trasformare e cercare con il tipo sempre corretto.
cerca: array oggetti rubrica filter map find lista tipizzata elenco
livello: base
prova: esegui
vedi: ts.array-tipo, ts.interface

### 1. Il tipo del contatto
cosa: La città è facoltativa: non tutti i contatti ce l’hanno.

```ts
interface Contatto { id: number; nome: string; citta?: string; preferito: boolean }
```

### 2. Usare i metodi dell’array
cosa: `filter`, `map` e `find` deducono i tipi da soli; `find` può restituire `undefined`.

```ts
const sara = contatti.find((c) => c.nome === 'Sara')
console.log(sara?.citta ?? 'città sconosciuta')
```

### Completo

```ts
interface Contatto {
  id: number
  nome: string
  cognome: string
  citta?: string
  preferito: boolean
}

const contatti: Contatto[] = [
  { id: 1, nome: 'Anna', cognome: 'Bianchi', citta: 'Roma', preferito: true },
  { id: 2, nome: 'Marco', cognome: 'Conti', citta: 'Milano', preferito: false },
  { id: 3, nome: 'Sara', cognome: 'Bruni', preferito: false },
]

const preferiti = contatti.filter((c) => c.preferito)
const nomi = contatti.map((c) => `${c.nome} ${c.cognome}`)
const sara = contatti.find((c) => c.nome === 'Sara')

console.log(preferiti.length, nomi)
console.log(sara?.citta ?? 'città sconosciuta')
```

```uscita
1 [ 'Anna Bianchi', 'Marco Conti', 'Sara Bruni' ]
città sconosciuta
```

## Restituire un risultato o un errore {#ricetta-ok-errore}
tipo: ricetta
cosa: Un’unione discriminata dal campo `ok`: chi chiama deve controllarlo prima di leggere il valore o il messaggio.
cerca: result either errore valore unione discriminata senza eccezioni esito
livello: medio
prova: esegui
concetto: errore.risultato
vedi: ts.unione-discriminata, ts.risultato-generico

### 1. Il tipo del risultato
cosa: Due forme possibili, distinte da `ok: true` oppure `ok: false`.

```ts
type Risultato<T> = { ok: true; valore: T } | { ok: false; errore: string }
```

### 2. Usarlo
cosa: Dopo il controllo su `ok` il compilatore sa quale campo esiste.

```ts
if (r.ok) console.log(r.valore)
else console.log(r.errore)
```

### Completo

```ts
type Risultato<T> = { ok: true; valore: T } | { ok: false; errore: string }

function dividi(a: number, b: number): Risultato<number> {
  if (b === 0) return { ok: false, errore: 'divisione per zero' }
  return { ok: true, valore: a / b }
}

for (const [a, b] of [[10, 4], [1, 0]]) {
  const r = dividi(a, b)
  if (r.ok) console.log(`risultato ${r.valore}`)
  else console.log(`errore: ${r.errore}`)
}
```

```uscita
risultato 2.5
errore: divisione per zero
```

## Usare un’unione di testi al posto di enum {#ricetta-enum-unione}
tipo: ricetta
cosa: Un array `as const` produce sia l’elenco dei valori sia il tipo unione, senza `enum`.
cerca: enum alternativa valori fissi stati costanti as const typeof elenco
livello: medio
prova: esegui
concetto: variabile.enumerazione
vedi: ts.as-const, ts.enum

### 1. Elencare i valori una volta sola
cosa: `as const` fissa i tipi letterali e rende l’array di sola lettura.

```ts
const stati = ['nuovo', 'in-corso', 'chiuso'] as const
```

### 2. Ricavare il tipo
cosa: `typeof stati[number]` è l’unione degli elementi dell’array.

```ts
type Stato = typeof stati[number]
```

### Completo

```ts
const stati = ['nuovo', 'in-corso', 'chiuso'] as const
type Stato = typeof stati[number]

function eStato(valore: string): valore is Stato {
  return (stati as readonly string[]).includes(valore)
}

const successivo: Record<Stato, Stato> = {
  'nuovo': 'in-corso',
  'in-corso': 'chiuso',
  'chiuso': 'chiuso',
}

for (const letto of ['nuovo', 'sospeso']) {
  if (eStato(letto)) console.log(letto, '->', successivo[letto])
  else console.log(letto, 'non è uno stato valido')
}
```

```uscita
nuovo -> in-corso
sospeso non è uno stato valido
```

## Ricavare le chiavi di un oggetto {#ricetta-chiavi-oggetto}
tipo: ricetta
cosa: `keyof typeof` trasforma le chiavi di un oggetto in un tipo unione, così una funzione accetta solo nomi che esistono.
cerca: keyof typeof chiavi proprietà oggetto Object.keys nomi validi
livello: base
prova: esegui
vedi: ts.keyof, ts.tipo-da-valore

### 1. Il tipo delle chiavi
cosa: `typeof prezzi` è il tipo dell’oggetto, `keyof` ne prende le chiavi.

```ts
type Prodotto = keyof typeof prezzi
```

### 2. Scorrere le chiavi
cosa: `Object.keys` restituisce `string[]`: con un’asserzione lo riporti al tipo preciso.

```ts
const prodotti = Object.keys(prezzi) as Prodotto[]
```

### Completo

```ts
const prezzi = { caffe: 1.2, cornetto: 1.5, spremuta: 3 }
type Prodotto = keyof typeof prezzi

function prezzo(prodotto: Prodotto): number {
  return prezzi[prodotto]
}

const prodotti = Object.keys(prezzi) as Prodotto[]
for (const p of prodotti) console.log(p, prezzo(p))
```

```uscita
caffe 1.2
cornetto 1.5
spremuta 3
```

## Convertire un testo in numero con controllo {#ricetta-numero-sicuro}
tipo: ricetta
cosa: Una funzione che restituisce `number | null`: il chiamante è obbligato a gestire il caso di testo non valido.
cerca: parseInt parseFloat Number NaN conversione input numero valido
livello: base
prova: esegui
concetto: variabile.testo-in-numero
vedi: ts.null-undefined, ts.restringi-uguaglianza

### 1. Restituire null se non è un numero
cosa: `Number('abc')` dà `NaN`: lo controlli con `Number.isNaN` e restituisci `null`.

```ts
function leggiNumero(testo: string): number | null
```

### 2. Usare il risultato
cosa: Con `strict` non puoi usare un `number | null` come numero senza prima controllarlo.

```ts
const n = leggiNumero('42')
if (n !== null) console.log(n + 1)
```

### Completo

```ts
function leggiNumero(testo: string): number | null {
  if (testo.trim() === '') return null
  const numero = Number(testo)
  return Number.isNaN(numero) ? null : numero
}

for (const testo of ['42', '3.5', 'abc', '']) {
  const n = leggiNumero(testo)
  console.log(JSON.stringify(testo), n === null ? 'non valido' : n * 2)
}
```

```uscita
"42" 84
"3.5" 7
"abc" non valido
"" non valido
```

## Contare le occorrenze per categoria {#ricetta-conteggio}
tipo: ricetta
cosa: Un oggetto `Record<string, number>` che conta quante volte compare ogni valore di un elenco.
cerca: contare frequenza istogramma raggruppare occorrenze dizionario Record
livello: base
prova: esegui
concetto: mappa.conta
vedi: ts.record

### 1. L’oggetto dei conteggi
cosa: `Record<string, number>` accetta qualsiasi chiave testuale con un numero come valore.

```ts
const conteggio: Record<string, number> = {}
```

### 2. Incrementare
cosa: La chiave può non esistere ancora: `?? 0` dà il punto di partenza.

```ts
conteggio[citta] = (conteggio[citta] ?? 0) + 1
```

### Completo

```ts
const elenco = ['Roma', 'Milano', 'Roma', 'Torino', 'Milano', 'Roma']
const conteggio: Record<string, number> = {}

for (const citta of elenco) {
  conteggio[citta] = (conteggio[citta] ?? 0) + 1
}

console.log(conteggio)
```

```uscita
{ Roma: 3, Milano: 2, Torino: 1 }
```

## Raggruppare gli elementi per una chiave {#ricetta-raggruppa}
tipo: ricetta
cosa: Una funzione generica che divide un array in gruppi, usando una funzione che calcola la chiave di ogni elemento.
cerca: groupBy raggruppare generico Record chiave funzione gruppi
livello: medio
prova: esegui
concetto: lista.raggruppa
vedi: ts.generico-funzione, ts.record

### 1. La firma generica
cosa: `T` è il tipo degli elementi, `K` quello della chiave; il risultato è un `Record<K, T[]>`.

```ts
function raggruppa<T, K extends string>(elementi: T[], chiave: (e: T) => K): Record<K, T[]>
```

### 2. Riempire i gruppi
cosa: `??=` crea l’array del gruppo la prima volta che serve.

```ts
(gruppi[chiave(e)] ??= []).push(e)
```

### Completo

```ts
function raggruppa<T, K extends string>(elementi: T[], chiave: (e: T) => K): Record<K, T[]> {
  const gruppi = {} as Record<K, T[]>
  for (const e of elementi) {
    (gruppi[chiave(e)] ??= []).push(e)
  }
  return gruppi
}

const contatti = [
  { nome: 'Anna', gruppo: 'famiglia' },
  { nome: 'Marco', gruppo: 'lavoro' },
  { nome: 'Paolo', gruppo: 'famiglia' },
]

const perGruppo = raggruppa(contatti, (c) => c.gruppo)
console.log(perGruppo.famiglia.map((c) => c.nome))
console.log(perGruppo.lavoro.map((c) => c.nome))
```

```uscita
[ 'Anna', 'Paolo' ]
[ 'Marco' ]
```

## Descrivere lo stato di una richiesta {#ricetta-stato-richiesta}
tipo: ricetta
cosa: Un’unione discriminata con quattro stati; ogni stato porta solo i campi che gli servono.
cerca: loading stato caricamento fetch errore dati unione discriminata switch
livello: medio
prova: esegui
concetto: web.caricamento
vedi: ts.unione-discriminata, ts.esaustivita-never

### 1. Gli stati possibili
cosa: Il campo `tipo` distingue le varianti; `dati` esiste solo in `pronto`.

```ts
type Stato =
  | { tipo: 'inattivo' }
  | { tipo: 'pronto'; dati: string[] }
```

### 2. Scegliere in base allo stato
cosa: Dentro ogni `case` il compilatore restringe il tipo e permette di leggere i campi giusti.

```ts
switch (stato.tipo) {
  case 'pronto': return stato.dati.join(', ')
}
```

### Completo

```ts
type Stato =
  | { tipo: 'inattivo' }
  | { tipo: 'caricamento' }
  | { tipo: 'pronto'; dati: string[] }
  | { tipo: 'errore'; messaggio: string }

function descrivi(stato: Stato): string {
  switch (stato.tipo) {
    case 'inattivo': return 'In attesa'
    case 'caricamento': return 'Caricamento…'
    case 'pronto': return `Contatti: ${stato.dati.join(', ')}`
    case 'errore': return `Errore: ${stato.messaggio}`
  }
}

const stati: Stato[] = [
  { tipo: 'inattivo' },
  { tipo: 'caricamento' },
  { tipo: 'pronto', dati: ['Anna', 'Marco'] },
  { tipo: 'errore', messaggio: 'rete assente' },
]
for (const s of stati) console.log(descrivi(s))
```

```uscita
In attesa
Caricamento…
Contatti: Anna, Marco
Errore: rete assente
```

## Aggiornare un oggetto senza modificarlo {#ricetta-aggiorna-immutabile}
tipo: ricetta
cosa: Con proprietà `readonly` l’oggetto non si modifica più: ne crei una copia con lo spread e cambi solo il campo che serve.
cerca: immutabile readonly spread copia aggiornare stato oggetto immutable
livello: medio
prova: esegui
concetto: oggetto.copia
vedi: ts.readonly-proprieta, ts.copia-spread

### 1. Bloccare le proprietà
cosa: `readonly` fa dare errore a ogni assegnazione diretta.

```ts
interface Contatto { readonly id: number; readonly telefono: string }
```

### 2. Creare la copia
cosa: Lo spread copia tutti i campi; quelli scritti dopo sostituiscono i precedenti.

```ts
const dopo: Contatto = { ...prima, telefono: '333 000 0199' }
```

### Completo

```ts
interface Contatto {
  readonly id: number
  readonly nome: string
  readonly telefono: string
}

const prima: Contatto = { id: 1, nome: 'Anna', telefono: '333 000 0101' }
const dopo: Contatto = { ...prima, telefono: '333 000 0199' }

console.log(prima.telefono)
console.log(dopo.telefono, dopo.nome)
console.log(prima === dopo)
```

```uscita
333 000 0101
333 000 0199 Anna
false
```

## Restituire più valori con una tupla etichettata {#ricetta-tupla-coppia}
tipo: ricetta
cosa: Una funzione che restituisce una tupla con etichette: chi chiama la destruttura e ogni posizione ha il suo tipo.
cerca: tuple più valori restituire coppia destrutturazione minimo massimo
livello: base
prova: esegui
concetto: funzione.restituisci-piu
vedi: ts.tupla, ts.ritorno-tupla

### 1. Il tipo di ritorno
cosa: Le etichette `minimo` e `massimo` documentano le posizioni e compaiono nei suggerimenti dell’editor.

```ts
function estremi(numeri: number[]): [minimo: number, massimo: number]
```

### 2. Destrutturare il risultato
cosa: Dai ai valori i nomi che vuoi: i tipi arrivano dalla tupla.

```ts
const [piccolo, grande] = estremi([4, 9, 2])
```

### Completo

```ts
function estremi(numeri: number[]): [minimo: number, massimo: number] {
  return [Math.min(...numeri), Math.max(...numeri)]
}

const [piccolo, grande] = estremi([4, 9, 2, 7])
console.log(`da ${piccolo} a ${grande}`)
```

```uscita
da 2 a 9
```

## Scrivere una funzione asincrona tipizzata {#ricetta-async-tipizzata}
tipo: ricetta
cosa: Una funzione `async` dichiara il valore finale con `Promise<T>`; chi la chiama con `await` riceve direttamente `T`.
cerca: async await promise asincrona risultato attendere setTimeout
livello: base
prova: esegui
concetto: asincrono.async-await
vedi: ts.async-promise

### 1. Il tipo della promessa
cosa: Il ritorno è `Promise<Contatto | undefined>`: la ricerca può non trovare niente.

```ts
async function trovaContatto(id: number): Promise<Contatto | undefined>
```

### 2. Attendere il valore
cosa: Dopo `await` hai un `Contatto | undefined`, da controllare come sempre.

```ts
const contatto = await trovaContatto(2)
```

### Completo

```ts
interface Contatto { id: number; nome: string }

const archivio: Contatto[] = [
  { id: 1, nome: 'Anna' },
  { id: 2, nome: 'Marco' },
]

function pausa(millisecondi: number): Promise<void> {
  return new Promise((risolvi) => setTimeout(risolvi, millisecondi))
}

async function trovaContatto(id: number): Promise<Contatto | undefined> {
  await pausa(10)
  return archivio.find((c) => c.id === id)
}

async function principale() {
  const trovato = await trovaContatto(2)
  const assente = await trovaContatto(9)
  console.log(trovato?.nome ?? 'non trovato')
  console.log(assente?.nome ?? 'non trovato')
}

principale()
```

```uscita
Marco
non trovato
```

## Scrivere un emettitore di eventi tipizzato {#ricetta-emettitore}
tipo: ricetta
cosa: Una mappa di eventi con i relativi dati: `su` ed `emetti` accettano solo nomi di evento esistenti e i dati giusti.
cerca: event emitter eventi ascoltatori observer pubblica sottoscrivi generici
concetto: oggetto.osservatore
livello: avanzato
prova: esegui
vedi: ts.generico-funzione, ts.chiave-generica

### 1. La mappa degli eventi
cosa: Un tipo che associa il nome di ogni evento al tipo dei suoi dati.

```ts
type Eventi = { nuovoContatto: string; chiamata: { chi: string; minuti: number } }
```

### 2. Funzioni legate alla chiave
cosa: `K extends keyof E` collega il nome dell’evento al tipo dei dati `E[K]`.

```ts
su<K extends keyof E>(evento: K, fn: (dati: E[K]) => void)
```

### Completo

```ts
type Eventi = {
  nuovoContatto: string
  chiamata: { chi: string; minuti: number }
}

function creaEmettitore<E>() {
  const ascoltatori = new Map<keyof E, Array<(dati: never) => void>>()
  return {
    su<K extends keyof E>(evento: K, fn: (dati: E[K]) => void) {
      const lista = ascoltatori.get(evento) ?? []
      lista.push(fn)
      ascoltatori.set(evento, lista)
    },
    emetti<K extends keyof E>(evento: K, dati: E[K]) {
      for (const fn of ascoltatori.get(evento) ?? []) {
        (fn as (dati: E[K]) => void)(dati)
      }
    },
  }
}

const bus = creaEmettitore<Eventi>()
bus.su('nuovoContatto', (nome) => console.log('nuovo:', nome))
bus.su('chiamata', (c) => console.log(`${c.chi} ha chiamato per ${c.minuti} minuti`))
bus.emetti('nuovoContatto', 'Giulia')
bus.emetti('chiamata', { chi: 'Luca', minuti: 7 })
```

```uscita
nuovo: Giulia
Luca ha chiamato per 7 minuti
```
