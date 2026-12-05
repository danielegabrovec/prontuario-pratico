---
argomento: letterali-enum
titolo: Letterali, enum e tuple fisse
intro: Tipi che ammettono valori precisi: letterali, as const, enum numerici e di testo, tuple di sola lettura.
---

## Limitare un numero ai valori ammessi {#letterale-numerico}
sintassi: type Voto = 1 | 2 | 3 | 4 | 5
cosa: Un’unione di numeri letterali accetta solo quei valori: utile per voti, livelli e codici piccoli.
cerca: numeri letterali unione valori ammessi livello voto stelle intervallo fisso
livello: base
prova: esegui
vedi: ts.tipo-letterale, ts.unione-letterali

Scrivere `stelle(6)` è un errore di compilazione; un `number` calcolato a runtime va prima controllato.

```ts
type Voto = 1 | 2 | 3 | 4 | 5
function stelle(voto: Voto): string {
  return '*'.repeat(voto)
}
console.log(stelle(3))
```

```uscita
***
```

## Capire perché una proprietà diventa string {#letterale-allargamento}
sintassi: const o = { modo: 'scuro' } as const
cosa: In un oggetto non `const` i testi vengono «allargati» a `string`: per mantenere il letterale usa `as const` o annota il tipo.
cerca: widening allargamento letterale string proprietà oggetto as const annotazione inferenza
livello: base
prova: esegui
vedi: ts.as-const, ts.const-tipo-preciso

Senza l’annotazione, passare `generico.modo` a una funzione che vuole `'chiaro' | 'scuro'` darebbe errore.

```ts
type Modo = 'chiaro' | 'scuro'
const generico = { modo: 'scuro' }
const fisso = { modo: 'scuro' } as const
const annotato: { modo: Modo } = { modo: 'scuro' }
function applica(modo: Modo): string {
  return `tema ${modo}`
}
console.log(applica(fisso.modo), applica(annotato.modo), typeof generico.modo)
```

```uscita
tema scuro tema scuro string
```

## Ricavare un’unione da un array as const {#unione-da-array}
sintassi: type T = (typeof elenco)[number]
cosa: Con `as const` l’array diventa una tupla di letterali: `[number]` ne ricava l’unione, e l’elenco resta scritto in un solo posto.
cerca: array as const unione valori typeof number elenco ammessi lista letterali enum
livello: base
prova: esegui
vedi: ts.as-const, ts.keyof-typeof, ts.guardia-tipo

Il controllo a runtime usa lo stesso elenco: non devi ripetere i valori.

```ts
const colori = ['rosso', 'verde', 'blu'] as const
type Colore = (typeof colori)[number]
function eColore(testo: string): testo is Colore {
  return (colori as readonly string[]).includes(testo)
}
console.log(eColore('verde'), eColore('giallo'))
```

```uscita
true false
```

## Controllare la forma e tenere i letterali {#as-const-satisfies}
sintassi: valore as const satisfies Tipo
cosa: `as const` fissa i letterali, `satisfies` verifica che l’oggetto rispetti un tipo senza allargarlo: i due si combinano.
cerca: as const satisfies combinare letterali controllo forma record rotte configurazione
livello: medio
prova: esegui
vedi: ts.satisfies, ts.as-const

L’ordine conta: prima `as const`, poi `satisfies`.

```ts
const rotte = {
  home: '/',
  contatti: '/contatti',
} as const satisfies Record<string, `/${string}`>
type Rotta = (typeof rotte)[keyof typeof rotte]
const scelta: Rotta = '/contatti'
console.log(scelta, rotte.home)
```

```uscita
/contatti /
```

## Definire un enum numerico {#enum-numerico}
sintassi: enum Nome { A, B, C = 10, D }
cosa: Le costanti numeriche partono da `0` e crescono di uno: se ne assegni una a mano, le successive ripartono da lì.
cerca: enum numerico valori automatici incrementale priorità livello costanti numeri
livello: base
prova: esegui
vedi: ts.enum, ts.erasable-syntax-only

Node 24 esegue gli `enum` solo con `--experimental-transform-types`: con `erasableSyntaxOnly` sono vietati.

```ts
enum Priorita {
  Bassa,
  Media,
  Alta = 10,
  Urgente,
}
console.log(Priorita.Bassa, Priorita.Media, Priorita.Alta, Priorita.Urgente)
```

```uscita
0 1 10 11
```

## Risalire al nome di un enum numerico {#enum-mappa-inversa}
sintassi: Enum[valore]
cosa: Gli enum numerici hanno la mappa inversa: da un numero ottieni il nome della costante, utile per i log.
cerca: enum reverse mapping mappa inversa nome da numero valore stampa leggibile
livello: base
prova: esegui
vedi: ts.enum-numerico, ts.enum-valori-elenco

Gli enum di testo non hanno la mappa inversa.

```ts
enum Livello {
  Info,
  Avviso,
  Errore,
}
console.log(Livello[1])
console.log(Livello.Errore)
console.log(Livello[Livello.Info])
```

```uscita
Avviso
2
Info
```

## Convertire un testo in un enum di stringhe {#enum-testo-converti}
sintassi: Object.values(Enum).find((v) => v === testo)
cosa: Un enum di testo non accetta una `string` qualsiasi: per ricavarlo da un valore letto altrove si cerca tra i suoi valori.
cerca: enum stringhe string enum conversione da testo parse valore json input validare
livello: medio
prova: esegui
vedi: ts.enum, ts.guardia-tipo

Il risultato è `Stato | undefined`: gestisci il caso del testo sconosciuto.

```ts
enum Stato {
  Nuovo = 'nuovo',
  Chiuso = 'chiuso',
}
function daTesto(testo: string): Stato | undefined {
  return Object.values(Stato).find((stato) => stato === testo)
}
console.log(daTesto('chiuso'), daTesto('altro'))
```

```uscita
chiuso undefined
```

## Elencare i nomi e i valori di un enum numerico {#enum-valori-elenco}
sintassi: Object.keys(Enum).filter((k) => isNaN(Number(k)))
cosa: A runtime un enum numerico contiene nomi e numeri insieme: per averli separati si filtrano le chiavi.
cerca: enum Object.keys Object.values elencare iterare nomi numeri filtrare isNaN
livello: base
prova: esegui
vedi: ts.enum-mappa-inversa, ts.scorrere-oggetto

```ts
enum Giorno {
  Lun,
  Mar,
  Mer,
}
const nomi = Object.keys(Giorno).filter((chiave) => Number.isNaN(Number(chiave)))
const valori = Object.values(Giorno).filter((valore) => typeof valore === 'number')
console.log(nomi, valori)
```

```uscita
[ 'Lun', 'Mar', 'Mer' ] [ 0, 1, 2 ]
```

## Eliminare l’enum a runtime con const enum {#enum-const}
sintassi: const enum Nome { A, B }
cosa: Un `const enum` non produce un oggetto: il compilatore sostituisce ogni uso con il valore numerico.
cerca: const enum inline costante compilatore isolatedModules verbatimModuleSyntax preserveConstEnums
livello: avanzato
prova: compila
vedi: ts.enum, ts.enum-vs-unione

Con compilatori che trattano un file alla volta (Vite, esbuild, Babel) si comporta in modo diverso: spesso è meglio un oggetto `as const`.

```ts
const enum Direzione {
  Su,
  Giu,
}
const verso: Direzione = Direzione.Giu
console.log(verso)
```

## Usare un enum come insieme di flag {#enum-flag}
sintassi: enum Permesso { Lettura = 1, Scrittura = 2, Esecuzione = 4 }
cosa: Valori a potenza di due si combinano con `|`, si controllano con `&` e si tolgono con `& ~`.
cerca: enum flag bit maschera permessi bitwise combinare opzioni potenze di due
livello: medio
prova: esegui
vedi: ts.enum-numerico, ts.enum-calcolati

```ts
enum Permesso {
  Lettura = 1,
  Scrittura = 2,
  Esecuzione = 4,
}
let permessi = Permesso.Lettura | Permesso.Scrittura
console.log((permessi & Permesso.Scrittura) !== 0)
permessi &= ~Permesso.Scrittura
console.log(permessi)
```

```uscita
true
1
```

## Usare un enum come tipo di parametro {#enum-parametro}
sintassi: function f(taglia: Taglia)
cosa: Il nome dell’enum è anche un tipo: la funzione accetta solo i suoi membri, non un testo uguale.
cerca: enum tipo parametro funzione membri accettare stringa letterale errore non assegnabile
livello: base
prova: esegui
vedi: ts.enum, ts.enum-vs-unione

Chiamare `prezzo('L')` è un errore: per un enum di testo serve `Taglia.L`.

```ts
enum Taglia {
  S = 'S',
  M = 'M',
  L = 'L',
}
function prezzo(taglia: Taglia): number {
  return taglia === Taglia.L ? 4 : 3
}
console.log(prezzo(Taglia.L), prezzo(Taglia.S))
```

```uscita
4 3
```

## Scegliere tra enum e unione di testi {#enum-vs-unione}
sintassi: type Tema = 'chiaro' | 'scuro'
cosa: L’enum esiste a runtime come oggetto; l’unione di testi sparisce alla compilazione e non richiede import per essere usata.
cerca: enum unione letterali confronto scegliere differenza runtime oggetto stringhe alternativa
livello: base
prova: esegui
vedi: ts.ricetta-enum-unione, ts.enum-oggetto-as-const

Scegli l’enum se ti serve scorrere i valori a runtime; altrimenti l’unione è più semplice e funziona con Node senza opzioni.

```ts
enum Sfondo {
  Chiaro = 'chiaro',
  Scuro = 'scuro',
}
type Tema = 'chiaro' | 'scuro'
const tema: Tema = 'scuro'
console.log(Object.keys(Sfondo).length, tema)
```

```uscita
2 scuro
```

## Sostituire un enum con un oggetto as const {#enum-oggetto-as-const}
sintassi: const Nome = { … } as const; type Nome = (typeof Nome)[keyof typeof Nome]
cosa: Un oggetto `as const` con un tipo dello stesso nome si usa come un enum, ma è JavaScript normale e funziona con `erasableSyntaxOnly`.
cerca: enum alternativa oggetto as const erasableSyntaxOnly valori tipo stesso nome pattern
livello: medio
prova: esegui
vedi: ts.keyof-typeof, ts.erasable-syntax-only, ts.enum-vs-unione

Valore e tipo possono avere lo stesso nome perché vivono in spazi diversi.

```ts
const Stato = { Nuovo: 'nuovo', Chiuso: 'chiuso' } as const
type Stato = (typeof Stato)[keyof typeof Stato]
function chiudi(stato: Stato): Stato {
  return stato === Stato.Nuovo ? Stato.Chiuso : stato
}
console.log(chiudi(Stato.Nuovo), Object.values(Stato))
```

```uscita
chiuso [ 'nuovo', 'chiuso' ]
```

## Gestire ogni membro di un enum con switch {#enum-switch}
sintassi: switch (valore) { case Enum.A: … }
cosa: Con un `switch` che copre tutti i membri, il compilatore sa che la funzione restituisce sempre un valore.
cerca: enum switch case esaustivo tutti i membri return semaforo controllo completo
livello: base
prova: esegui
vedi: ts.esaustivita-never, ts.enum

Se aggiungi un membro e non il suo `case`, la funzione non compila più per il ritorno mancante.

```ts
enum Semaforo {
  Rosso,
  Giallo,
  Verde,
}
function azione(luce: Semaforo): string {
  switch (luce) {
    case Semaforo.Rosso: return 'fermati'
    case Semaforo.Giallo: return 'rallenta'
    case Semaforo.Verde: return 'passa'
  }
}
console.log(azione(Semaforo.Giallo))
```

```uscita
rallenta
```

## Usare membri calcolati in un enum {#enum-calcolati}
sintassi: enum E { A = 1, B = A * 2 }
cosa: Un membro può usare un’espressione costante o calcolata; dopo un membro calcolato, i successivi devono avere un valore esplicito.
cerca: enum membri calcolati computed espressione costante shift valore iniziale
livello: medio
prova: esegui
vedi: ts.enum-numerico, ts.enum-flag

```ts
enum Dimensione {
  Piccola = 1,
  Media = Piccola * 2,
  Grande = Media << 1,
  Etichetta = 'abc'.length,
}
console.log(Dimensione.Media, Dimensione.Grande, Dimensione.Etichetta)
```

```uscita
2 4 3
```

## Dichiarare una tupla di sola lettura {#tupla-readonly}
sintassi: type Punto = readonly [x: number, y: number]
cosa: Una tupla `readonly` non si può modificare: né le posizioni né con `push`; è l’ideale per coppie e coordinate immutabili.
cerca: tupla readonly sola lettura immutabile coordinate coppia punto fissa
livello: base
prova: esegui
vedi: ts.tupla-etichette, ts.array-sola-lettura

```ts
type Punto = readonly [x: number, y: number]
const origine: Punto = [0, 0]
function sposta(punto: Punto, dx: number): Punto {
  return [punto[0] + dx, punto[1]]
}
console.log(sposta(origine, 5))
```

```uscita
[ 5, 0 ]
```

## Ricavare i valori da un array di coppie {#tupla-as-const}
sintassi: (typeof coppie)[number][0]
cosa: Un array di array con `as const` diventa una tupla di tuple di sola lettura: con gli indici ricavi il tipo di ogni colonna.
cerca: as const array coppie tupla di tuple indice typeof colonna codici
livello: medio
prova: esegui
vedi: ts.as-const, ts.unione-da-array

```ts
const coppie = [['it', 'Italia'], ['de', 'Germania']] as const
type Sigla = (typeof coppie)[number][0]
const sigla: Sigla = 'de'
console.log(sigla, coppie[1][1])
```

```uscita
de Germania
```

## Descrivere testi con un formato fisso {#letterale-modello}
sintassi: type Pixel = `${number}px`
cosa: Un tipo con modello di testo accetta solo i testi che hanno quella forma, come `120px` o `#ff8800`.
cerca: template literal type pixel colore esadecimale formato testo modello stringa pattern
livello: medio
prova: esegui
vedi: ts.template-literal, ts.unione-letterali

`'120'` senza `px` non compila.

```ts
type Pixel = `${number}px`
type Colore = `#${string}`
const larghezza: Pixel = '120px'
const sfondo: Colore = '#ff8800'
console.log(larghezza, sfondo)
```

```uscita
120px #ff8800
```
