---
argomento: decoratori
titolo: Decoratori
intro: I decoratori standard di TypeScript 5 e 7: su classi, metodi, campi e accessor, con fabbriche, contesto e metadati.
---

## Decorare un metodo {#decoratore-metodo}
sintassi: @decoratore metodo() { … }
cosa: Un decoratore di metodo riceve la funzione originale e il contesto e restituisce quella che la sostituisce: serve per log, cache, controlli.
cerca: decorator decoratore metodo ClassMethodDecoratorContext wrapper log sostituire funzione
concetto: funzione.decoratore
livello: medio
prova: compila
vedi: ts.decoratore-contesto, ts.decoratore-fabbrica

Node 24 non esegue la sintassi `@`: serve un compilatore o un bundler che la trasformi. L’esempio stampa `chiamo cerca` e poi `trovato Anna`.

```ts
function registra<This, Args extends unknown[], Ritorno>(
  metodo: (this: This, ...args: Args) => Ritorno,
  contesto: ClassMethodDecoratorContext,
) {
  return function (this: This, ...args: Args): Ritorno {
    console.log(`chiamo ${String(contesto.name)}`)
    return metodo.call(this, ...args)
  }
}
class Rubrica {
  @registra
  cerca(nome: string) { return `trovato ${nome}` }
}
console.log(new Rubrica().cerca('Anna'))
```

## Decorare una classe {#decoratore-classe}
sintassi: @decoratore class Nome { … }
cosa: Un decoratore di classe riceve la classe e il contesto: può registrarla, aggiungere inizializzazioni oppure restituirne una nuova.
cerca: decorator classe ClassDecoratorContext registrare plugin registro classi nome
livello: medio
prova: compila
vedi: ts.decoratore-classe-estesa, ts.decoratore-contesto

L’esempio stampa `[ 'Contatto', 'Gruppo' ]`.

```ts
const registro: string[] = []
function registraClasse(classe: Function, contesto: ClassDecoratorContext) {
  registro.push(String(contesto.name))
}
@registraClasse
class Contatto {}
@registraClasse
class Gruppo {}
console.log(registro)
```

## Sostituire una classe con una sottoclasse {#decoratore-classe-estesa}
sintassi: return class extends classe { … }
cosa: Se il decoratore restituisce una classe, questa prende il posto dell’originale: così si aggiungono campi o comportamenti.
cerca: decorator classe extends sostituire mixin aggiungere proprietà sottoclasse costruttore
livello: avanzato
prova: compila
vedi: ts.decoratore-classe, ts.mixin-classe

Il tipo della classe decorata non cambia: il campo aggiunto esiste a runtime ma TypeScript non lo conosce.

```ts
function conData<T extends new (...args: any[]) => object>(classe: T, contesto: ClassDecoratorContext<T>) {
  return class extends classe {
    creato = 'oggi'
  }
}
@conData
class Appunto {}
console.log((new Appunto() as { creato?: string }).creato)
```

## Decorare un campo {#decoratore-campo}
sintassi: @decoratore campo = valore
cosa: Un decoratore di campo restituisce una funzione che trasforma il valore iniziale: serve per normalizzare, validare o registrare.
cerca: decorator campo field ClassFieldDecoratorContext valore iniziale trasformare proprietà
livello: medio
prova: compila
vedi: ts.decoratore-accessor, ts.decoratore-contesto

Il primo argomento del decoratore di un campo è sempre `undefined`. L’esempio stampa `ABC`.

```ts
function maiuscolo(_: undefined, contesto: ClassFieldDecoratorContext<unknown, string>) {
  return (valore: string) => valore.toUpperCase()
}
class Sigla {
  @maiuscolo
  codice = 'abc'
}
console.log(new Sigla().codice)
```

## Intercettare una proprietà con accessor {#decoratore-accessor}
sintassi: @decoratore accessor nome = valore
cosa: La parola `accessor` trasforma un campo in una coppia getter e setter nascosti: il decoratore può sostituirli e vedere ogni scrittura.
cerca: accessor auto-accessor ClassAccessorDecoratorContext osservare cambiamenti setter getter reattivo
livello: medio
prova: compila
vedi: ts.decoratore-campo, ts.getter-setter

L’esempio stampa `totale diventa 5`: l’assegnazione iniziale non passa dal `set`.

```ts
function osserva<This, Valore>(
  destinazione: ClassAccessorDecoratorTarget<This, Valore>,
  contesto: ClassAccessorDecoratorContext<This, Valore>,
): ClassAccessorDecoratorResult<This, Valore> {
  return {
    set(valore: Valore) {
      console.log(`${String(contesto.name)} diventa`, valore)
      destinazione.set.call(this, valore)
    },
  }
}
class Contatore {
  @osserva accessor totale = 0
}
new Contatore().totale = 5
```

## Calcolare un getter una volta sola {#decoratore-getter}
sintassi: @decoratore get nome() { … }
cosa: Un decoratore di getter sostituisce la funzione di lettura: qui la sostituisce con una versione che calcola una sola volta per istanza.
cerca: decorator getter ClassGetterDecoratorContext cache memoize calcolo una volta WeakMap
livello: medio
prova: compila
vedi: ts.decoratore-metodo, ts.getter-setter

L’esempio stampa `calcolo` una volta sola e poi `42 42`.

```ts
function unaVolta<This extends object, Valore>(getter: (this: This) => Valore, _: ClassGetterDecoratorContext) {
  const cache = new WeakMap<This, Valore>()
  return function (this: This): Valore {
    if (!cache.has(this)) cache.set(this, getter.call(this))
    return cache.get(this) as Valore
  }
}
class Resoconto {
  @unaVolta get totale() {
    console.log('calcolo')
    return 42
  }
}
const resoconto = new Resoconto()
console.log(resoconto.totale, resoconto.totale)
```

## Passare parametri a un decoratore (fabbrica) {#decoratore-fabbrica}
sintassi: @decoratore(argomento)
cosa: Per passare opzioni si scrive una funzione che restituisce il decoratore: `@registra('rubrica')` chiama prima la fabbrica, poi applica il risultato.
cerca: decorator factory fabbrica parametri opzioni closure argomenti decoratore configurabile
livello: medio
prova: compila
vedi: ts.decoratore-metodo, ts.decoratore-ordine

L’esempio stampa `[rubrica] aggiungi`.

```ts
function registra(prefisso: string) {
  return function <This, Args extends unknown[], R>(
    metodo: (this: This, ...args: Args) => R,
    contesto: ClassMethodDecoratorContext,
  ) {
    return function (this: This, ...args: Args): R {
      console.log(`[${prefisso}] ${String(contesto.name)}`)
      return metodo.call(this, ...args)
    }
  }
}
class Rubrica {
  @registra('rubrica') aggiungi(nome: string) { return nome }
}
new Rubrica().aggiungi('Anna')
```

## Leggere il contesto di un decoratore {#decoratore-contesto}
sintassi: contesto.kind · contesto.name · contesto.static · contesto.private
cosa: Il secondo argomento descrive il membro decorato: il genere (`method`, `field`…), il nome, se è statico o privato e dà accesso a `addInitializer`.
cerca: decorator context contesto kind name static private access metadata addInitializer
livello: medio
prova: compila
vedi: ts.decoratore-metodo, ts.decoratore-membri

L’esempio stampa `method fabbrica true false`, `method metodo false false` e `method #segreto false true`: i membri statici vengono per primi.

```ts
function descrivi(_: unknown, contesto: ClassMethodDecoratorContext) {
  console.log(contesto.kind, String(contesto.name), contesto.static, contesto.private)
}
class Esempio {
  @descrivi metodo() {}
  @descrivi static fabbrica() {}
  @descrivi #segreto() {}
}
```

## Agganciare un metodo con addInitializer {#decoratore-autobind}
sintassi: contesto.addInitializer(function () { … })
cosa: `addInitializer` esegue codice a ogni creazione dell’istanza: qui lega il metodo a `this`, così si può passare come callback senza perderlo.
cerca: addInitializer autobind bind this metodo callback perdere decorator istanza inizializzatore
livello: medio
prova: compila
vedi: ts.freccia-this, ts.decoratore-contesto

L’esempio stampa `Salva`: senza il decoratore, `clic()` fuori dall’oggetto fallirebbe.

```ts
function legato<This extends object>(_: Function, contesto: ClassMethodDecoratorContext<This>) {
  const nome = contesto.name as keyof This
  contesto.addInitializer(function () {
    const metodo = this[nome] as Function
    Object.assign(this, { [nome]: metodo.bind(this) })
  })
}
class Pulsante {
  etichetta = 'Salva'
  @legato clic() { return this.etichetta }
}
const { clic } = new Pulsante()
console.log(clic())
```

## Scrivere un decoratore per più tipi di membro {#decoratore-membri}
sintassi: contesto: ClassMemberDecoratorContext
cosa: `ClassMemberDecoratorContext` è l’unione dei contesti dei membri: con `contesto.kind` distingui metodo, campo, getter, setter e accessor.
cerca: ClassMemberDecoratorContext kind switch decoratore generico membro metodo campo getter setter
livello: medio
prova: compila
vedi: ts.decoratore-contesto, ts.switch-discriminata

L’esempio stampa `method calcola` e `field totale`.

```ts
function etichetta(_: unknown, contesto: ClassMemberDecoratorContext) {
  switch (contesto.kind) {
    case 'method':
    case 'field':
      console.log(contesto.kind, String(contesto.name))
      break
    default:
      console.log('altro membro')
  }
}
class Conti {
  @etichetta calcola() {}
  @etichetta totale = 0
}
```

## Salvare informazioni con i metadati {#decoratore-metadata}
sintassi: contesto.metadata · Classe[Symbol.metadata]
cosa: Ogni classe decorata ha un oggetto `metadata` condiviso tra i suoi decoratori: lo si legge poi da `Classe[Symbol.metadata]`.
cerca: Symbol.metadata metadata decorator metadati DecoratorMetadata campi registrare lettura
livello: avanzato
prova: compila
vedi: ts.decoratore-contesto, ts.decoratore-campo

Node 24 non definisce `Symbol.metadata`: la prima riga è il polyfill. L’esempio stampa `[ 'nome', 'email' ]`.

```ts
;(Symbol as { metadata: symbol }).metadata ??= Symbol.for('Symbol.metadata')
function campo(nome: string) {
  return (_: undefined, contesto: ClassFieldDecoratorContext) => {
    const elenco = (contesto.metadata.campi as string[] | undefined) ?? []
    contesto.metadata.campi = [...elenco, nome]
  }
}
class Contatto {
  @campo('nome') nome = ''
  @campo('email') email = ''
}
console.log(Contatto[Symbol.metadata]?.campi)
```

## Capire in che ordine agiscono i decoratori {#decoratore-ordine}
sintassi: @primo @secondo metodo() { … }
cosa: Le espressioni si valutano dall’alto in basso, ma i decoratori si applicano dal basso in alto: alla chiamata passa prima quello più in alto.
cerca: decorator ordine applicazione più decoratori sovrapposti composizione bottom-up esecuzione
livello: medio
prova: compila
vedi: ts.decoratore-fabbrica, ts.decoratore-metodo

L’esempio stampa `valuto primo`, `valuto secondo`, `applico secondo`, `applico primo`, poi alla chiamata `eseguo primo`, `eseguo secondo` e `corpo`.

```ts
function segna(nome: string) {
  console.log(`valuto ${nome}`)
  return (metodo: Function) => {
    console.log(`applico ${nome}`)
    return function (this: unknown, ...args: unknown[]) {
      console.log(`eseguo ${nome}`)
      return metodo.apply(this, args)
    }
  }
}
class Prova {
  @segna('primo') @segna('secondo') esegui() { console.log('corpo') }
}
new Prova().esegui()
```

## Scegliere tra decoratori standard e sperimentali {#decoratore-sperimentali}
sintassi: "experimentalDecorators": true
cosa: Senza opzioni `tsc` usa i decoratori standard; con `experimentalDecorators` usa la vecchia versione, con firma diversa, richiesta da Angular e NestJS.
cerca: experimentalDecorators emitDecoratorMetadata legacy vecchi decoratori Angular NestJS TypeORM tsconfig
livello: medio
prova: sintassi
vedi: ts.decoratore-metodo, ts.decoratore-in-node

I due sistemi non sono compatibili: un decoratore scritto per uno non funziona con l’altro.

```json
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

## Eseguire i decoratori in Node o nel browser {#decoratore-in-node}
sintassi: "target": "ES2022"
cosa: I decoratori non sono ancora nei motori JavaScript: con `target` precedente a ESNext `tsc` li trasforma, altrimenti li lascia e Node dà errore di sintassi.
cerca: decoratori Node errore sintassi target ES2022 compilare esbuild vite type stripping @
livello: medio
prova: sintassi
vedi: ts.node-esegui-ts, ts.target

Anche il type stripping di Node non li toglie: usa `tsc`, esbuild o Vite.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "ESNext.Decorators"]
  }
}
```
