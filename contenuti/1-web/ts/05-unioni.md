---
argomento: unioni
titolo: Unioni e restringimento del tipo
intro: Valori di più tipi possibili e i controlli che permettono di usarli in sicurezza.
---

## Dichiarare un valore di uno tra più tipi {#unione}
sintassi: TipoA | TipoB
cosa: Un’unione accetta un valore di uno qualsiasi dei tipi elencati; usa solo ciò che hanno in comune, finché non restringi.
cerca: union unione | oppure più tipi alternativa o variabile multipla
concetto: interfaccia.unione
livello: base
prova: esegui
vedi: ts.restringi-typeof, ts.membri-comuni

```ts
function descrivi(valore: string | number): string {
  return `valore: ${valore}`
}
console.log(descrivi('ciao'), descrivi(42))
```

```uscita
valore: ciao valore: 42
```

## Limitare un valore a testi fissi {#unione-letterali}
sintassi: type Nome = 'a' | 'b' | 'c'
cosa: Elenca i soli valori ammessi: è l’alternativa leggera a `enum` e dà il completamento automatico.
cerca: literal union unione letterali valori ammessi stringhe fisse enum alternativa direzione
livello: base
prova: esegui
vedi: ts.tipo-letterale, ts.ricetta-enum-unione

Chiamare `muovi('dietro')` è un errore di compilazione: `'dietro'` non è nell’unione.

```ts
type Direzione = 'su' | 'giu' | 'sinistra' | 'destra'
function muovi(direzione: Direzione): string {
  return `vado ${direzione}`
}
console.log(muovi('su'))
```

```uscita
vado su
```

## Restringere con typeof {#restringi-typeof}
sintassi: if (typeof valore === 'string') { … }
cosa: Dentro il blocco il tipo si riduce a quello controllato; fuori dal blocco resta l’altro.
cerca: typeof narrowing restringere tipo controllo string number boolean type guard
concetto: variabile.tipo-di
livello: base
prova: esegui
vedi: ts.unione, ts.unknown

`typeof` distingue `string`, `number`, `boolean`, `bigint`, `symbol`, `undefined`, `function` e `object`.

```ts
function raddoppia(valore: string | number): string | number {
  if (typeof valore === 'string') return valore.repeat(2)
  return valore * 2
}
console.log(raddoppia('ab'), raddoppia(21))
```

```uscita
abab 42
```

## Restringere con l’uguaglianza {#restringi-uguaglianza}
sintassi: if (a === b) { … }
cosa: Confrontare due valori o un valore con una costante riduce il tipo a quello che i due hanno in comune.
cerca: uguaglianza === !== null undefined narrowing restringere confronto tipo comune
livello: base
prova: esegui
vedi: ts.restringi-verita, ts.null-undefined

Con `!== null` e `!== undefined` togli i due valori assenti da un tipo.

```ts
function confronta(a: string | number, b: string | boolean): string {
  if (a === b) {
    return a.toUpperCase()
  }
  return 'diversi'
}
console.log(confronta('ok', 'ok'), confronta(1, true))
```

```uscita
OK diversi
```

## Restringere con la verità {#restringi-verita}
sintassi: if (valore) { … }
cosa: Un controllo di verità toglie `null`, `undefined`, `0`, `''` e `false`: il tipo rimasto è quello utilizzabile.
cerca: truthy falsy verità condizione narrowing if valore esiste vuoto
livello: base
prova: esegui
vedi: ts.restringi-uguaglianza

Attenzione: la stringa vuota e lo zero sono falsi, anche se per te sono valori validi.

```ts
function lunghezza(testo?: string): number {
  if (testo) return testo.length
  return 0
}
console.log(lunghezza('Roma'), lunghezza())
```

```uscita
4 0
```

## Restringere con in {#restringi-in}
sintassi: if ('proprieta' in oggetto) { … }
cosa: Controlla se un oggetto ha una proprietà e riduce l’unione ai tipi che la contengono.
cerca: operatore in proprietà esiste narrowing oggetti diversi forma presente
livello: medio
prova: esegui
vedi: ts.unione-discriminata

Funziona bene per tipi senza un campo comune; con un campo comune è meglio l’unione discriminata.

```ts
type Cane = { abbaia: () => string }
type Gatto = { miagola: () => string }
function verso(animale: Cane | Gatto): string {
  return 'abbaia' in animale ? animale.abbaia() : animale.miagola()
}
console.log(verso({ abbaia: () => 'bau' }), verso({ miagola: () => 'miao' }))
```

```uscita
bau miao
```

## Restringere con instanceof {#restringi-instanceof}
sintassi: if (valore instanceof Classe) { … }
cosa: Controlla se un oggetto è stato creato da una classe e riduce il tipo a quella classe.
cerca: instanceof classe istanza narrowing Date Error oggetto tipo runtime
concetto: oggetto.istanza-di
livello: base
prova: esegui
vedi: ts.restringi-typeof

Vale solo per le classi: le interfacce non esistono a runtime e non si controllano con `instanceof`.

```ts
function descrivi(valore: Date | string): string {
  if (valore instanceof Date) return `anno ${valore.getFullYear()}`
  return valore.toUpperCase()
}
console.log(descrivi(new Date(2027, 4, 3)), descrivi('ciao'))
```

```uscita
anno 2027 CIAO
```

## Restringere un array con Array.isArray {#restringi-array-isarray}
sintassi: Array.isArray(valore)
cosa: Distingue un array da un altro tipo: utile per accettare un elemento singolo oppure un elenco.
cerca: Array.isArray array singolo oppure elenco normalizzare narrowing lista
livello: medio
prova: esegui
vedi: ts.unione

```ts
function elenco(valore: string | string[]): string[] {
  return Array.isArray(valore) ? valore : [valore]
}
console.log(elenco('Anna'), elenco(['Anna', 'Marco']))
```

```uscita
[ 'Anna' ] [ 'Anna', 'Marco' ]
```

## Descrivere varianti con un’unione discriminata {#unione-discriminata}
sintassi: type T = { tipo: 'a'; … } | { tipo: 'b'; … }
cosa: Oggetti diversi con un campo comune a valore letterale: controllando quel campo il compilatore sa quali altri campi esistono.
cerca: discriminated union tagged union campo tipo kind variante algebraic
livello: base
prova: esegui
vedi: ts.switch-discriminata, ts.esaustivita-never

Il campo comune si chiama di solito `tipo`, `kind` o `type`.

```ts
type Forma =
  | { tipo: 'cerchio'; raggio: number }
  | { tipo: 'rettangolo'; larghezza: number; altezza: number }
function area(forma: Forma): number {
  if (forma.tipo === 'cerchio') return Math.round(Math.PI * forma.raggio ** 2)
  return forma.larghezza * forma.altezza
}
console.log(area({ tipo: 'cerchio', raggio: 2 }), area({ tipo: 'rettangolo', larghezza: 3, altezza: 4 }))
```

```uscita
13 12
```

## Scegliere con switch su un’unione {#switch-discriminata}
sintassi: switch (valore.tipo) { case 'a': … }
cosa: Ogni `case` restringe l’unione a una variante: dentro puoi leggere i campi di quella sola variante.
cerca: switch case unione discriminata narrowing gestire varianti evento
concetto: condizione.switch
livello: base
prova: esegui
vedi: ts.unione-discriminata, ts.esaustivita-never

```ts
type Evento =
  | { tipo: 'click'; x: number; y: number }
  | { tipo: 'tasto'; codice: string }
function descrivi(evento: Evento): string {
  switch (evento.tipo) {
    case 'click': return `click in ${evento.x},${evento.y}`
    case 'tasto': return `tasto ${evento.codice}`
  }
}
console.log(descrivi({ tipo: 'click', x: 4, y: 7 }))
console.log(descrivi({ tipo: 'tasto', codice: 'Invio' }))
```

```uscita
click in 4,7
tasto Invio
```

## Controllare di aver gestito ogni caso {#esaustivita-never}
sintassi: const impossibile: never = valore
cosa: Nel ramo `default` assegna il valore a una variabile `never`: se aggiungi un caso all’unione e non lo gestisci, c’è un errore.
cerca: esaustivo exhaustive never switch default caso mancante unione controllo completo
livello: medio
prova: esegui
vedi: ts.never, ts.switch-discriminata

Quando aggiungi `'giallo'` a `Colore` senza un `case`, l’assegnazione a `never` smette di compilare.

```ts
type Colore = 'rosso' | 'verde' | 'blu'
function esadecimale(colore: Colore): string {
  switch (colore) {
    case 'rosso': return '#f00'
    case 'verde': return '#0f0'
    case 'blu': return '#00f'
    default: {
      const impossibile: never = colore
      throw new Error(`colore non gestito: ${impossibile}`)
    }
  }
}
console.log(esadecimale('blu'))
```

```uscita
#00f
```

## Scrivere una guardia di tipo {#guardia-tipo}
sintassi: function eTipo(valore: unknown): valore is Tipo
cosa: Una funzione che restituisce un booleano e dichiara `valore is Tipo`: se è vero, il chiamante può usare il tipo.
cerca: type guard type predicate is guardia predicato tipo personalizzata validare
livello: base
prova: esegui
vedi: ts.guardia-filtro, ts.ricetta-risposta-json

Il compilatore si fida della dichiarazione: la funzione deve controllare davvero tutto ciò che promette.

```ts
interface Contatto { nome: string; email: string }
function eContatto(valore: unknown): valore is Contatto {
  return typeof valore === 'object' && valore !== null
    && 'nome' in valore && 'email' in valore
}
const dato: unknown = { nome: 'Anna', email: 'anna@example.com' }
if (eContatto(dato)) console.log(dato.email)
```

```uscita
anna@example.com
```

## Filtrare un array con una guardia {#guardia-filtro}
sintassi: elenco.filter((v): v is Tipo => condizione)
cosa: Con un predicato di tipo, `filter` restituisce un array del tipo ristretto: per esempio senza i `null`.
cerca: filter guardia null togliere nullable array predicato non null compact
concetto: lista.filtra
livello: medio
prova: esegui
vedi: ts.guardia-tipo, ts.filtra-nonnullable, ts.guardia-dedotta

Dalla versione 5.5 TypeScript riconosce da solo molti predicati semplici, ma scriverlo rende chiaro l’intento.

```ts
const valori: (string | null)[] = ['Anna', null, 'Marco', null]
const nomi: string[] = valori.filter((v): v is string => v !== null)
console.log(nomi)
```

```uscita
[ 'Anna', 'Marco' ]
```

## Scrivere una funzione di asserzione (asserts) {#funzione-asserzione}
sintassi: function assicura(condizione: unknown): asserts condizione
cosa: Una funzione che lancia un errore se la condizione è falsa: dopo la chiamata il tipo resta ristretto.
cerca: asserts assertion function asserzione lancia errore condizione restringere assert
livello: medio
prova: esegui
vedi: ts.guardia-tipo, ts.uscita-anticipata, ts.asserzione-tipo-preciso, ts.asserzione-esiste

La funzione va dichiarata con `function` e con il tipo scritto: una freccia senza annotazione non funziona.

```ts
function assicura(condizione: unknown, messaggio: string): asserts condizione {
  if (!condizione) throw new Error(messaggio)
}
function lunghezza(testo: string | null): number {
  assicura(testo !== null, 'testo mancante')
  return testo.length
}
console.log(lunghezza('Roma'))
```

```uscita
4
```

## Dire al compilatore il tipo con as {#asserzione-as}
sintassi: valore as Tipo
cosa: Dici al compilatore di trattare un valore come un altro tipo; non converte niente e non controlla niente a runtime.
cerca: as type assertion cast asserzione tipo forzare conversione tipizzare
livello: base
prova: esegui
vedi: ts.guardia-tipo, ts.non-null

Se sbagli, l’errore compare a runtime. Quando puoi, controlla il valore invece di asserirlo.

```ts
const dato: unknown = '42'
const testo = dato as string
console.log(testo.length)
```

```uscita
2
```

## Escludere null con l’operatore ! {#non-null}
sintassi: espressione!
cosa: Il punto esclamativo finale toglie `null` e `undefined` dal tipo, senza nessun controllo a runtime.
cerca: non-null assertion punto esclamativo ! bang togliere null undefined forzare
concetto: variabile.forza-non-nullo
livello: base
prova: esegui
vedi: ts.asserzione-as, ts.restringi-uguaglianza

Se il valore manca, il programma fallisce più avanti con un errore poco chiaro: usalo solo quando sei certo.

```ts
const campi = new Map<string, string>([['nome', 'Anna']])
const nome = campi.get('nome')!
console.log(nome.toUpperCase())
```

```uscita
ANNA
```

## Forzare un tipo con as unknown as {#asserzione-doppia}
sintassi: valore as unknown as Tipo
cosa: Passando per `unknown` si aggira il rifiuto del compilatore su due tipi incompatibili: ultima risorsa.
cerca: as unknown as doppia asserzione forzare tipo incompatibile cast hack
livello: avanzato
prova: esegui
vedi: ts.asserzione-as

Il compilatore smette di proteggerti: il valore resta quello che era.

```ts
const numero = 42
const testo = numero as unknown as string
console.log(typeof testo)
```

```uscita
number
```

## Capire l’errore sui membri non comuni {#membri-comuni}
sintassi: (string | number).proprieta
cosa: Su un’unione puoi usare solo i membri presenti in tutti i tipi: per gli altri devi prima restringere.
cerca: unione proprietà non esiste errore TS2339 membro comune restringere property
livello: base
atteso: errore
vedi: ts.restringi-typeof, ts.unione

Errore: la proprietà `length` non esiste sul tipo `number`.

```ts
function lunghezza(valore: string | number): number {
  return valore.length
}
```

## Capire come cambia il tipo dopo un’assegnazione {#restringi-assegnazione}
sintassi: let x: A | B = valoreA
cosa: Dopo un’assegnazione il compilatore considera il tipo del valore assegnato, fino alla prossima assegnazione.
cerca: assegnazione narrowing flusso controllo control flow analysis let tipo cambia
livello: medio
prova: esegui
vedi: ts.restringi-typeof

```ts
let valore: string | number = 'ciao'
console.log(valore.toUpperCase())
valore = 42
console.log(valore.toFixed(1))
```

```uscita
CIAO
42.0
```

## Uscire subito per restringere {#uscita-anticipata}
sintassi: if (!valore) throw …
cosa: Un `return` o un `throw` all’inizio elimina il caso indesiderato: il resto della funzione lavora con il tipo ristretto.
cerca: early return guard clause uscita anticipata throw narrowing controllo iniziale
concetto: condizione.uscita-anticipata
livello: base
prova: esegui
vedi: ts.funzione-asserzione, ts.restringi-verita

```ts
function primoNome(contatto?: { nome: string }): string {
  if (!contatto) throw new Error('contatto mancante')
  return contatto.nome
}
console.log(primoNome({ nome: 'Anna' }))
```

```uscita
Anna
```
