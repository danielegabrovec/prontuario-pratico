---
argomento: classi
titolo: Classi
intro: Proprietà, costruttori, visibilità, interfacce implementate, classi astratte, membri statici e ereditarietà.
---

## Definire una classe {#classe-base}
sintassi: class Nome { proprieta = valore; metodo(): tipo { … } }
cosa: Una classe raggruppa dati e metodi; ogni proprietà ha un tipo, scritto o dedotto dal valore iniziale.
cerca: class classe oggetto proprietà metodo new istanza definire campo
concetto: oggetto.classe
livello: base
prova: esegui
vedi: ts.costruttore, ts.classe-come-tipo

`new Contatore()` crea un’istanza; dentro i metodi `this` è l’istanza.

```ts
class Contatore {
  valore = 0
  incrementa(): void {
    this.valore++
  }
}
const contatore = new Contatore()
contatore.incrementa()
contatore.incrementa()
console.log(contatore.valore)
```

```uscita
2
```

## Inizializzare le proprietà nel costruttore {#costruttore}
sintassi: constructor(parametro: tipo) { this.proprieta = parametro }
cosa: Il costruttore riceve i dati alla creazione e li assegna alle proprietà, che vanno dichiarate sopra con il loro tipo.
cerca: constructor costruttore this inizializzare assegnare parametri new creare oggetto
concetto: oggetto.costruttore
livello: base
prova: esegui
vedi: ts.parametri-proprieta, ts.non-inizializzata

```ts
class Contatto {
  nome: string
  email?: string
  constructor(nome: string, email?: string) {
    this.nome = nome
    this.email = email
  }
  descrivi(): string {
    return `${this.nome} <${this.email ?? 'n/d'}>`
  }
}
console.log(new Contatto('Anna', 'anna@example.com').descrivi())
```

```uscita
Anna <anna@example.com>
```

## Abbreviare il costruttore con i modificatori {#parametri-proprieta}
sintassi: constructor(public nome: string, private id: number) {}
cosa: Un modificatore davanti al parametro dichiara e assegna la proprietà in un colpo solo, senza ripetere il nome tre volte.
cerca: parameter properties proprietà parametro costruttore abbreviato public private readonly scorciatoia
livello: medio
prova: compila
vedi: ts.costruttore, ts.erasable-syntax-only

Node non sa togliere questa sintassi: con `erasableSyntaxOnly` è un errore, e un file `.ts` eseguito direttamente non parte.

```ts
class Contatto {
  constructor(
    public nome: string,
    private readonly id: number,
  ) {}
  descrivi(): string {
    return `${this.id}: ${this.nome}`
  }
}
const anna = new Contatto('Anna', 1)
console.log(anna.descrivi())
```

## Nascondere un membro con private {#private-ts}
sintassi: private proprieta: tipo
cosa: Un membro `private` si usa solo dentro la classe: fuori, il compilatore segnala l’errore.
cerca: private privato visibilità accesso nascondere incapsulamento TS2341 modificatore
concetto: oggetto.privato
livello: base
atteso: errore
vedi: ts.protected, ts.private-vs-hash, ts.campo-privato-js

Errore: la proprietà `saldo` è privata e accessibile solo dentro la classe `Conto`.

```ts
class Conto {
  private saldo = 100
  deposita(importo: number): void {
    this.saldo += importo
  }
}
const conto = new Conto()
conto.deposita(50)
console.log(conto.saldo)
```

## Aprire un membro alle sottoclassi con protected {#protected}
sintassi: protected proprieta: tipo
cosa: Un membro `protected` si vede nella classe e nelle classi che la estendono, ma non da fuori.
cerca: protected protetto sottoclasse ereditarietà visibilità accesso estendere modificatore
livello: base
prova: esegui
vedi: ts.private-ts, ts.extends-classe

Leggere `cliente.nome` fuori dalla classe è un errore di compilazione.

```ts
class Persona {
  protected nome: string
  constructor(nome: string) {
    this.nome = nome
  }
}
class Cliente extends Persona {
  saluta(): string {
    return `Ciao, sono ${this.nome}`
  }
}
console.log(new Cliente('Anna').saluta())
```

```uscita
Ciao, sono Anna
```

## Nascondere un campo davvero con # {#campo-privato-js}
sintassi: #proprieta: tipo
cosa: Un campo che inizia con `#` è privato anche a runtime: nessun codice esterno può leggerlo, nemmeno ignorando i tipi.
cerca: hash campo privato #nome ECMAScript private fields runtime vero privato incapsulamento
concetto: oggetto.privato
livello: medio
prova: esegui
vedi: ts.private-vs-hash, ts.private-ts

Node esegue i campi `#` senza problemi, perché sono JavaScript e non una sintassi di TypeScript.

```ts
class Conto {
  #saldo = 0
  deposita(importo: number): void {
    this.#saldo += importo
  }
  get saldo(): number {
    return this.#saldo
  }
}
const conto = new Conto()
conto.deposita(80)
console.log(conto.saldo)
```

```uscita
80
```

## Scegliere tra private e # {#private-vs-hash}
sintassi: private nome · #nome
cosa: `private` è solo un controllo del compilatore e a runtime il campo c’è; `#` nasconde davvero il campo.
cerca: private hash differenza runtime Object.keys visibile nascosto JavaScript confronto privacy
livello: avanzato
prova: esegui
vedi: ts.private-ts, ts.campo-privato-js

Chi usa `JSON.stringify` o `Object.keys` vede i campi `private` ma non quelli `#`.

```ts
class Esempio {
  private visibile = 1
  #nascosto = 2
  somma(): number {
    return this.visibile + this.#nascosto
  }
}
const e = new Esempio()
console.log(Object.keys(e), e.somma())
```

```uscita
[ 'visibile' ] 3
```

## Impedire di riassegnare una proprietà {#readonly-campo}
sintassi: readonly proprieta: tipo
cosa: Una proprietà `readonly` si assegna alla dichiarazione o nel costruttore e poi non cambia più.
cerca: readonly sola lettura classe costante proprietà costruttore TS2540 immutabile id
concetto: oggetto.sola-lettura
livello: base
atteso: errore
vedi: ts.readonly-proprieta

Errore: impossibile assegnare a `id` perché è una proprietà di sola lettura.

```ts
class Contatto {
  readonly id: number
  constructor(id: number) {
    this.id = id
  }
}
const contatto = new Contatto(1)
contatto.id = 2
```

## Far rispettare un’interfaccia a una classe {#implements}
sintassi: class Nome implements Interfaccia { … }
cosa: La classe deve avere tutti i membri dell’interfaccia, altrimenti il compilatore segnala l’errore.
cerca: implements implementare interfaccia contratto classe obbligo membri impl
concetto: interfaccia.implementa
livello: base
prova: esegui
vedi: ts.interface, ts.abstract-classe

Per implementarne più di una separale con la virgola: `implements Salvabile, Stampabile`. L’interfaccia non aggiunge niente alla classe: i membri li scrivi tu.

```ts
interface Stampabile {
  descrivi(): string
}
class Contatto implements Stampabile {
  nome = 'Anna'
  descrivi(): string {
    return `Contatto ${this.nome}`
  }
}
const voce: Stampabile = new Contatto()
console.log(voce.descrivi())
```

```uscita
Contatto Anna
```

## Scrivere una classe base da non istanziare {#abstract-classe}
sintassi: abstract class Nome { abstract metodo(): tipo }
cosa: Una classe astratta fissa i metodi che le sottoclassi devono scrivere e può già contenere codice condiviso.
cerca: abstract astratta classe base metodo astratto template sottoclasse template method
concetto: oggetto.classe-astratta
livello: medio
prova: esegui
vedi: ts.abstract-errore, ts.extends-classe

Una sottoclasse concreta deve implementare tutti i metodi astratti, altrimenti il compilatore dà errore.

```ts
abstract class Forma {
  abstract area(): number
  descrivi(): string {
    return `area ${this.area()}`
  }
}
class Quadrato extends Forma {
  lato = 3
  area(): number {
    return this.lato ** 2
  }
}
console.log(new Quadrato().descrivi())
```

```uscita
area 9
```

## Capire l’errore su una classe astratta {#abstract-errore}
sintassi: new ClasseAstratta()
cosa: Una classe `abstract` non si istanzia: serve una sottoclasse concreta che implementi tutti i metodi astratti.
cerca: abstract new istanza errore TS2511 cannot create instance classe astratta
livello: medio
atteso: errore
vedi: ts.abstract-classe

Errore: impossibile creare un’istanza di una classe astratta.

```ts
abstract class Forma {
  abstract area(): number
}
const forma = new Forma()
```

## Dichiarare membri statici di una classe {#static-membri}
sintassi: static proprieta = valore · static metodo() { … }
cosa: Un membro `static` appartiene alla classe e non alle istanze: lo chiami con il nome della classe.
cerca: static statico metodo proprietà classe contatore factory membro condiviso
concetto: oggetto.metodo-statico
livello: base
prova: esegui
vedi: ts.static-blocco, ts.tipo-costruttore

Un metodo statico che restituisce un’istanza è un modo comune per offrire un secondo modo di crearla.

```ts
class Contatto {
  static creati = 0
  nome: string
  constructor(nome: string) {
    this.nome = nome
    Contatto.creati++
  }
  static daTesto(testo: string): Contatto {
    return new Contatto(testo.trim())
  }
}
Contatto.daTesto('  Anna ')
new Contatto('Marco')
console.log(Contatto.creati)
```

```uscita
2
```

## Preparare i membri statici con un blocco {#static-blocco}
sintassi: static { istruzioni }
cosa: Un blocco `static` gira una volta sola quando la classe viene definita: serve per inizializzazioni che richiedono più istruzioni.
cerca: static block blocco statico inizializzazione classe ciclo tabella configurazione
livello: avanzato
prova: esegui
da: TypeScript 4.4
vedi: ts.static-membri

```ts
class Tabella {
  static readonly quadrati: number[] = []
  static {
    for (let n = 1; n <= 4; n++) {
      Tabella.quadrati.push(n * n)
    }
  }
}
console.log(Tabella.quadrati)
```

```uscita
[ 1, 4, 9, 16 ]
```

## Scrivere getter e setter {#getter-setter}
sintassi: get nome(): tipo { … } · set nome(valore: tipo) { … }
cosa: Si leggono e si assegnano come proprietà normali ma eseguono codice: calcolano valori o controllano quello che arriva.
cerca: get set getter setter proprietà calcolata accessor accessori valore derivato
concetto: oggetto.getter-setter
livello: base
prova: esegui
vedi: ts.campo-privato-js

Un getter senza setter produce una proprietà di sola lettura.

```ts
class Cerchio {
  raggio = 1
  get area(): number {
    return Math.PI * this.raggio ** 2
  }
  set diametro(valore: number) {
    this.raggio = valore / 2
  }
}
const cerchio = new Cerchio()
cerchio.diametro = 10
console.log(cerchio.raggio, cerchio.area.toFixed(2))
```

```uscita
5 78.54
```

## Sovrascrivere un metodo con override {#override}
sintassi: override metodo(): tipo { … }
cosa: La parola `override` dichiara che il metodo ridefinisce quello della classe base: se il metodo base sparisce, il compilatore avvisa.
cerca: override sovrascrivere ridefinire metodo sottoclasse noImplicitOverride ereditarietà TS4114
concetto: oggetto.sovrascrivi
livello: medio
prova: esegui
da: TypeScript 4.3
vedi: ts.extends-classe, ts.noimplicitoverride

Con l’opzione `noImplicitOverride` diventa obbligatoria su ogni metodo che ne sostituisce un altro.

```ts
class Animale {
  verso(): string {
    return '...'
  }
}
class Cane extends Animale {
  override verso(): string {
    return 'Bau'
  }
}
console.log(new Animale().verso(), new Cane().verso())
```

```uscita
... Bau
```

## Estendere un’altra classe {#extends-classe}
sintassi: class Figlia extends Base { constructor() { super() } }
cosa: La sottoclasse eredita proprietà e metodi della base; `super` chiama il costruttore o i metodi della base.
cerca: extends ereditarietà estendere super sottoclasse classe figlia base eredita
concetto: oggetto.eredita
livello: base
prova: esegui
vedi: ts.override, ts.abstract-classe

Se la sottoclasse scrive un costruttore, deve chiamare `super(...)` prima di usare `this`. Senza costruttore eredita quello della base.

```ts
class Persona {
  nome: string
  constructor(nome: string) { this.nome = nome }
  saluta(): string { return `Ciao, sono ${this.nome}` }
}
class Dipendente extends Persona {
  ruolo = 'analista'
  saluta(): string { return `${super.saluta()}, ruolo: ${this.ruolo}` }
}
console.log(new Dipendente('Luca').saluta())
```

```uscita
Ciao, sono Luca, ruolo: analista
```

## Usare una classe come tipo {#classe-come-tipo}
sintassi: function f(x: NomeClasse) { … }
cosa: Il nome di una classe è anche un tipo: ogni oggetto con la stessa forma va bene, anche se non è stato creato con `new`.
cerca: classe come tipo tipizzazione strutturale duck typing forma oggetto letterale istanza
livello: medio
prova: esegui
vedi: ts.classe-base, ts.interface

Se la classe ha membri `private` o `#`, la forma da sola non è sufficiente e serve un’istanza vera.

```ts
class Punto {
  x = 0
  y = 0
}
function stampa(punto: Punto): void {
  console.log(punto.x, punto.y)
}
stampa({ x: 3, y: 4 })
stampa(new Punto())
```

```uscita
3 4
0 0
```

## Evitare di perdere this in un metodo {#freccia-this}
sintassi: metodo = (): tipo => { … }
cosa: Una proprietà con una funzione freccia ricorda l’istanza: puoi passarla come callback senza perdere `this`.
cerca: this perso callback bind freccia metodo evento undefined classe proprietà funzione
livello: medio
prova: esegui
vedi: ts.this-tipo, ts.callback

Un metodo normale estratto dall’oggetto perde `this`; la freccia no, ma ogni istanza ne ha una copia.

```ts
class Pulsante {
  etichetta = 'Salva'
  clicca = (): string => `Premuto ${this.etichetta}`
}
const { clicca } = new Pulsante()
console.log(clicca())
```

```uscita
Premuto Salva
```

## Ricavare il tipo della classe stessa {#tipo-costruttore}
sintassi: typeof NomeClasse
cosa: Il nome di una classe indica le istanze; `typeof NomeClasse` indica la classe stessa, con costruttore e membri statici.
cerca: typeof classe costruttore tipo statici passare classe parametro metaclasse
livello: avanzato
prova: esegui
vedi: ts.costruttore-generico, ts.instancetype, ts.static-membri

```ts
class Contatto {
  static tabella = 'contatti'
  nome = 'Anna'
}
function nomeTabella(classe: typeof Contatto): string {
  return classe.tabella
}
console.log(nomeTabella(Contatto))
```

```uscita
contatti
```

## Assegnare dopo la creazione con ! {#definite-assign}
sintassi: proprieta!: tipo
cosa: Il punto esclamativo dice al compilatore che la proprietà sarà assegnata prima dell’uso, anche se non nel costruttore.
cerca: definite assignment assertion ! proprietà inizializzata dopo strictPropertyInitialization init tardiva
livello: avanzato
prova: esegui
vedi: ts.non-inizializzata

Se sbagli, `elemento` resta `undefined` a runtime. Meglio un valore iniziale o un tipo con `| undefined`.

```ts
class Gestore {
  elemento!: string
  avvia(): void {
    this.elemento = 'pronto'
  }
}
const gestore = new Gestore()
gestore.avvia()
console.log(gestore.elemento)
```

```uscita
pronto
```

## Capire l’errore sulla proprietà senza valore {#non-inizializzata}
sintassi: nome: tipo
cosa: Con `strict` ogni proprietà deve avere un valore dopo il costruttore: altrimenti il compilatore segnala la dimenticanza.
cerca: strictPropertyInitialization TS2564 has no initializer proprietà non inizializzata costruttore errore
livello: medio
atteso: errore
vedi: ts.costruttore, ts.definite-assign

Errore: la proprietà `nome` non ha un valore iniziale e non è assegnata nel costruttore. Dai un valore, assegnala nel costruttore o rendila facoltativa con `?`.

```ts
class Contatto {
  nome: string
}
console.log(new Contatto())
```
