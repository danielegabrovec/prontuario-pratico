---
argomento: oggetti
titolo: Tipi di oggetto: type, interface e Record
intro: Descrivere la forma degli oggetti: alias, interfacce, proprietà facoltative, chiavi dinamiche e combinazioni.
---

## Dare un nome a un tipo {#type-alias}
sintassi: type Nome = tipo
cosa: Un alias assegna un nome a qualsiasi tipo: oggetti, unioni, tuple, funzioni.
cerca: type alias alias di tipo nome tipo oggetto unione definire
concetto: oggetto.struttura-dati
livello: base
prova: esegui
vedi: ts.interface, ts.type-vs-interface

```ts
type Contatto = { nome: string; eta: number }
type Id = number | string
const anna: Contatto = { nome: 'Anna', eta: 34 }
const codice: Id = 'A-1'
console.log(anna, codice)
```

```uscita
{ nome: 'Anna', eta: 34 } A-1
```

## Descrivere un oggetto con interface {#interface}
sintassi: interface Nome { proprieta: tipo }
cosa: Un’interfaccia elenca le proprietà che un oggetto deve avere, con il tipo di ciascuna.
cerca: interface interfaccia contratto forma oggetto proprietà definire struct
concetto: interfaccia.definisci
livello: base
prova: esegui
vedi: ts.type-alias, ts.interface-extends

Per TypeScript conta la forma e non il nome: qualsiasi oggetto con queste proprietà è un `Contatto`.

```ts
interface Contatto {
  nome: string
  cognome: string
  eta: number
}
const marco: Contatto = { nome: 'Marco', cognome: 'Conti', eta: 41 }
console.log(`${marco.nome} ${marco.cognome}`)
```

```uscita
Marco Conti
```

## Rendere una proprietà facoltativa {#proprieta-facoltativa}
sintassi: proprieta?: tipo
cosa: Il punto interrogativo rende la proprietà non obbligatoria: il suo tipo diventa `tipo | undefined`.
cerca: optional facoltativo opzionale proprietà punto interrogativo undefined manca
livello: base
prova: esegui
vedi: ts.accesso-opzionale, ts.null-undefined

```ts
interface Contatto {
  nome: string
  email?: string
}
const sara: Contatto = { nome: 'Sara' }
console.log(sara.email ?? 'nessuna email', sara.email?.length)
```

```uscita
nessuna email undefined
```

## Rendere una proprietà di sola lettura {#readonly-proprieta}
sintassi: readonly proprieta: tipo
cosa: Una proprietà `readonly` si imposta alla creazione e poi non si può riassegnare.
cerca: readonly sola lettura immutabile non modificabile proprietà costante id
concetto: oggetto.sola-lettura
livello: base
atteso: errore
vedi: ts.ricetta-aggiorna-immutabile, ts.array-sola-lettura

Errore: impossibile assegnare a `id` perché è una proprietà di sola lettura. Il controllo vale solo per il compilatore.

```ts
interface Contatto {
  readonly id: number
  nome: string
}
const anna: Contatto = { id: 1, nome: 'Anna' }
anna.nome = 'Annalisa'
anna.id = 2
```

## Descrivere chiavi dinamiche con [chiave: string] {#firma-indice}
sintassi: { [chiave: string]: tipo }
cosa: Descrive un oggetto con un numero qualsiasi di chiavi testuali, tutte con lo stesso tipo di valore.
cerca: index signature indice chiavi dinamiche dizionario mappa oggetto chiave stringa
concetto: mappa.crea
livello: base
prova: esegui
vedi: ts.record

Leggere una chiave inesistente restituisce comunque `string` nel tipo, ma a runtime è `undefined`.

```ts
interface Rubrica {
  [nome: string]: string
}
const telefoni: Rubrica = { Anna: '333 000 0101' }
telefoni.Marco = '333 000 0102'
console.log(Object.keys(telefoni))
```

```uscita
[ 'Anna', 'Marco' ]
```

## Estendere un’interfaccia {#interface-extends}
sintassi: interface Figlia extends Base { … }
cosa: La nuova interfaccia eredita tutte le proprietà della base e ne aggiunge altre.
cerca: extends estendere ereditare interfaccia base derivata proprietà aggiungere
livello: base
prova: esegui
vedi: ts.intersezione, ts.interface

Si può estendere più di un’interfaccia: `extends A, B`.

```ts
interface Persona {
  nome: string
  eta: number
}
interface Dipendente extends Persona {
  ruolo: string
}
const luca: Dipendente = { nome: 'Luca', eta: 45, ruolo: 'analista' }
console.log(luca.ruolo, luca.nome)
```

```uscita
analista Luca
```

## Unire due tipi con & {#intersezione}
sintassi: TipoA & TipoB
cosa: L’intersezione crea un tipo che ha tutte le proprietà di entrambi.
cerca: intersection intersezione & combinare unire tipi mixin composizione
livello: base
prova: esegui
vedi: ts.interface-extends, ts.unione

Non confonderla con `|`: l’unione accetta A oppure B, l’intersezione richiede A e B insieme.

```ts
type ConNome = { nome: string }
type ConEmail = { email: string }
type Contatto = ConNome & ConEmail
const elena: Contatto = { nome: 'Elena', email: 'elena@example.com' }
console.log(elena)
```

```uscita
{ nome: 'Elena', email: 'elena@example.com' }
```

## Descrivere una mappa con Record {#record}
sintassi: Record<Chiave, Valore>
cosa: Un oggetto con chiavi di un tipo e valori di un altro: è la scrittura breve della firma di indice.
cerca: Record dizionario mappa oggetto chiavi valori utility tipo chiave valore
concetto: mappa.crea
livello: base
prova: esegui
vedi: ts.firma-indice, ts.record-chiavi-fisse

```ts
const telefoni: Record<string, string> = {
  Anna: '333 000 0101',
  Marco: '333 000 0102',
}
telefoni.Giulia = '333 000 0103'
console.log(Object.keys(telefoni).length)
```

```uscita
3
```

## Limitare le chiavi di un Record a un’unione {#record-chiavi-fisse}
sintassi: Record<'a' | 'b', tipo>
cosa: Se la chiave è un’unione di testi, l’oggetto deve avere esattamente quelle chiavi, né più né meno.
cerca: Record unione chiavi obbligatorie tutte le chiavi esaustivo mappa completa
livello: medio
prova: esegui
vedi: ts.record, ts.unione-letterali

Se dimentichi una chiave, il compilatore segnala la proprietà mancante: utile per le tabelle di conversione.

```ts
type Gruppo = 'famiglia' | 'amici' | 'lavoro'
const conteggio: Record<Gruppo, number> = {
  famiglia: 2,
  amici: 3,
  lavoro: 2,
}
console.log(conteggio.amici)
```

```uscita
3
```

## Controllare il tipo senza perderne i dettagli {#satisfies}
sintassi: valore satisfies Tipo
cosa: Verifica che il valore rispetti un tipo ma conserva il tipo più preciso dedotto da TypeScript.
cerca: satisfies verifica tipo preciso inferenza annotazione controllo senza allargare
livello: medio
prova: esegui
da: TypeScript 4.9
vedi: ts.as-const

Con l’annotazione `: Record<…>` perderesti il fatto che `rosso` è un array e `verde` un testo.

```ts
const colori = {
  rosso: [255, 0, 0],
  verde: '#00ff00',
} satisfies Record<string, string | number[]>
console.log(colori.rosso.map((c) => c / 255), colori.verde.toUpperCase())
```

```uscita
[ 1, 0, 0 ] #00FF00
```

## Scegliere tra type e interface {#type-vs-interface}
sintassi: type Nome = … · interface Nome { … }
cosa: Per gli oggetti sono quasi equivalenti; `type` serve anche per unioni, tuple e funzioni, `interface` si estende e si riapre.
cerca: type interface differenza quale usare confronto alias interfaccia scelta
livello: base
vedi: ts.type-alias, ts.interface, ts.declaration-merging

Una scelta pratica: `interface` per gli oggetti che altri possono estendere, `type` per tutto il resto.

```ts
type Id = number | string
type Coppia = [number, number]
interface Persona { id: Id; nome: string }
interface Dipendente extends Persona { reparto: string }
type Pagato = Persona & { pagato: boolean }
```

## Riaprire un’interfaccia {#declaration-merging}
sintassi: interface Nome { … } interface Nome { … }
cosa: Due interfacce con lo stesso nome si fondono in una sola; un `type` ripetuto invece è un errore.
cerca: declaration merging fusione interfacce stesso nome estendere globale librerie
livello: avanzato
prova: esegui
vedi: ts.type-vs-interface

Serve per aggiungere proprietà a tipi di una libreria o a quelli globali.

```ts
interface Impostazioni { tema: string }
interface Impostazioni { lingua: string }
const base: Impostazioni = { tema: 'scuro', lingua: 'it' }
console.log(base)
```

```uscita
{ tema: 'scuro', lingua: 'it' }
```

## Descrivere i metodi in un’interfaccia {#metodi-interfaccia}
sintassi: nomeMetodo(parametro: tipo): tipoRitorno
cosa: Un’interfaccia descrive anche le funzioni di un oggetto; dentro il metodo `this` è l’oggetto stesso.
cerca: metodo interfaccia funzione proprietà oggetto this contratto metodi
concetto: oggetto.metodo
livello: base
prova: esegui
vedi: ts.interface, ts.this-tipo

```ts
interface Contatore {
  valore: number
  incrementa(passo?: number): void
}
const contatore: Contatore = {
  valore: 0,
  incrementa(passo = 1) {
    this.valore += passo
  },
}
contatore.incrementa()
contatore.incrementa(5)
console.log(contatore.valore)
```

```uscita
6
```

## Descrivere oggetti annidati {#oggetto-annidato}
sintassi: proprieta: { campo: tipo } oppure proprieta: Interfaccia
cosa: Una proprietà può essere a sua volta un oggetto o un array: dai un nome al tipo interno per riusarlo.
cerca: annidato nested oggetto dentro oggetto sotto-tipo struttura array proprietà
livello: base
prova: esegui
vedi: ts.interface, ts.accesso-opzionale

```ts
interface Indirizzo { via: string; citta: string }
interface Contatto {
  nome: string
  indirizzo: Indirizzo
  tag: string[]
}
const paolo: Contatto = {
  nome: 'Paolo',
  indirizzo: { via: 'Via Roma 1', citta: 'Napoli' },
  tag: ['famiglia'],
}
console.log(paolo.indirizzo.citta)
```

```uscita
Napoli
```

## Capire l’errore sulle proprietà in più {#proprieta-in-eccesso}
sintassi: const x: Tipo = { … }
cosa: Un oggetto letterale assegnato a un tipo non può avere proprietà che il tipo non conosce.
cerca: excess property check proprietà extra sconosciuta oggetto letterale errore TS2353
livello: base
atteso: errore
vedi: ts.interface

Errore: l’oggetto letterale può specificare solo proprietà note, e `telefono` non esiste in `Contatto`. Il controllo non scatta se assegni prima l’oggetto a una variabile.

```ts
interface Contatto {
  nome: string
  email: string
}
const c: Contatto = {
  nome: 'Anna',
  email: 'anna@example.com',
  telefono: '333 000 0101',
}
```

## Destrutturare un oggetto tipizzato {#destrutturare-tipi}
sintassi: const { campo, altro = predefinito } = oggetto
cosa: Estrae le proprietà in variabili che ereditano il tipo; il valore predefinito copre le proprietà facoltative.
cerca: destructuring destrutturazione estrarre proprietà oggetto predefinito variabili
concetto: variabile.destruttura
livello: base
prova: esegui
vedi: ts.oggetto-parametri, ts.proprieta-facoltativa

```ts
interface Contatto {
  nome: string
  cognome: string
  citta?: string
}
const contatto: Contatto = { nome: 'Anna', cognome: 'Bianchi' }
const { nome, citta = 'n/d' } = contatto
console.log(nome, citta)
```

```uscita
Anna n/d
```

## Leggere una proprietà che può mancare {#accesso-opzionale}
sintassi: oggetto?.proprieta ?? riserva
cosa: `?.` si ferma e dà `undefined` se l’oggetto manca; `??` fornisce un valore di riserva.
cerca: optional chaining catena opzionale ?. ?? nullish coalescing valore riserva undefined
concetto: variabile.accesso-sicuro
livello: base
prova: esegui
vedi: ts.proprieta-facoltativa, ts.null-undefined

```ts
interface Contatto {
  nome: string
  indirizzo?: { citta: string }
}
const contatti: Contatto[] = [
  { nome: 'Anna', indirizzo: { citta: 'Roma' } },
  { nome: 'Sara' },
]
for (const c of contatti) console.log(c.nome, c.indirizzo?.citta ?? 'n/d')
```

```uscita
Anna Roma
Sara n/d
```

## Definire un enum {#enum}
sintassi: enum Nome { Voce = valore }
cosa: Un `enum` raggruppa costanti con nome, numeriche o testuali, ed esiste anche a runtime come oggetto.
cerca: enum enumerazione costanti nominate valori fissi stato const enum
concetto: variabile.enumerazione
livello: base
vedi: ts.ricetta-enum-unione, ts.erasable-syntax-only

Node non toglie gli `enum` e `erasableSyntaxOnly` li vieta: spesso conviene un’unione di testi.

```ts
enum Stato {
  Nuovo = 'nuovo',
  Chiuso = 'chiuso',
}
const attuale: Stato = Stato.Nuovo
console.log(attuale)
```

## Scorrere un oggetto tipizzato {#scorrere-oggetto}
sintassi: Object.entries(oggetto)
cosa: Restituisce le coppie `[chiave, valore]`; con un `Record<string, T>` il valore ha già il tipo giusto.
cerca: Object.entries Object.keys Object.values scorrere iterare oggetto chiavi valori ciclo
concetto: mappa.scorri
livello: base
prova: esegui
vedi: ts.ricetta-chiavi-oggetto, ts.record

`Object.keys` restituisce sempre `string[]`, anche quando l’oggetto ha chiavi precise.

```ts
const prezzi: Record<string, number> = { caffe: 1.2, cornetto: 1.5 }
for (const [prodotto, prezzo] of Object.entries(prezzi)) {
  console.log(prodotto, prezzo.toFixed(2))
}
```

```uscita
caffe 1.20
cornetto 1.50
```

## Copiare un oggetto cambiando un campo {#copia-spread}
sintassi: { ...originale, campo: nuovo }
cosa: Lo spread copia le proprietà in un nuovo oggetto; quelle scritte dopo sostituiscono le precedenti.
cerca: spread copia clone oggetto aggiornare immutabile ...oggetto shallow copy
concetto: oggetto.copia
livello: base
prova: esegui
vedi: ts.ricetta-aggiorna-immutabile

La copia è superficiale: gli oggetti annidati restano condivisi.

```ts
interface Contatto { nome: string; citta: string }
const anna: Contatto = { nome: 'Anna', citta: 'Roma' }
const copia: Contatto = { ...anna, citta: 'Milano' }
console.log(anna.citta, copia.citta)
```

```uscita
Roma Milano
```

## Capire la tipizzazione strutturale {#tipizzazione-strutturale}
sintassi: function f(p: Punto) · f(oggettoConLaStessaForma)
cosa: TypeScript confronta la forma e non il nome: un valore è accettato se ha tutte le proprietà richieste, anche se viene da un’altra interfaccia o da una classe.
cerca: structural typing duck typing tipizzazione strutturale forma compatibile nominale assegnabilità
livello: base
prova: esegui
vedi: ts.interface, ts.classe-come-tipo, ts.proprieta-in-eccesso, ts.branded

Le proprietà in più sono ammesse, tranne negli oggetti letterali scritti direttamente. Per distinguere due tipi con la stessa forma serve una marca (branded type).

```ts
interface Punto { x: number; y: number }
interface Segnaposto { x: number; y: number; etichetta: string }
class Cursore {
  x = 6
  y = 8
}
function distanza(punto: Punto): number {
  return Math.hypot(punto.x, punto.y)
}
const segnaposto: Segnaposto = { x: 3, y: 4, etichetta: 'A' }
console.log(distanza(segnaposto), distanza(new Cursore()))
```

```uscita
5 10
```
