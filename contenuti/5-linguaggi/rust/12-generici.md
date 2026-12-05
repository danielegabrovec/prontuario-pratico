---
argomento: generici
titolo: Trait e generici
intro: Definire e implementare trait, funzioni e tipi generici, impl Trait, dyn Trait e i trait standard che si derivano.
---

## Definire un trait {#trait-definisci}
sintassi: trait NomeTrait { fn metodo(&self) -> Tipo; }
cosa: Un trait elenca i metodi che un tipo deve offrire; è l’equivalente Rust di un’interfaccia.
cerca: interface interfaccia contratto metodi comportamento condiviso
concetto: interfaccia.definisci
livello: base
vedi: rust.trait-implementa, rust.trait-predefinito

Il metodo senza corpo termina con `;`: ogni tipo che implementa il trait deve scriverlo.

```rust
trait Saluto {
    fn saluta(&self) -> String;
}

struct Persona {
    nome: String,
}

impl Saluto for Persona {
    fn saluta(&self) -> String {
        format!("Ciao, sono {}", self.nome)
    }
}

println!("{}", Persona { nome: "Anna".to_string() }.saluta());
```

```uscita
Ciao, sono Anna
```

## Implementare un trait per un tipo {#trait-implementa}
sintassi: impl NomeTrait for Tipo { … }
cosa: `impl Trait for Tipo` scrive i metodi richiesti; si può farlo anche per i tipi della libreria standard, se il trait è tuo.
cerca: impl for implements implementare tipo esistente i32 orphan rule coerenza
concetto: interfaccia.implementa
livello: base
vedi: rust.trait-definisci

Regola di coerenza: o il trait o il tipo devono essere definiti nel tuo crate, altrimenti il compilatore rifiuta l’`impl`.

```rust
trait Descrizione {
    fn descrivi(&self) -> String;
}

impl Descrizione for i32 {
    fn descrivi(&self) -> String {
        format!("intero {self}")
    }
}
impl Descrizione for bool {
    fn descrivi(&self) -> String {
        format!("booleano {self}")
    }
}
println!("{} / {}", 42.descrivi(), true.descrivi());
```

```uscita
intero 42 / booleano true
```

## Dare un metodo predefinito a un trait {#trait-predefinito}
sintassi: trait T { fn metodo(&self) -> X { … } }
cosa: Un metodo con corpo dentro il trait vale per tutti i tipi che lo implementano, che possono comunque ridefinirlo.
cerca: default method corpo predefinito override ridefinire comportamento comune
livello: base
vedi: rust.trait-definisci

Il metodo predefinito può chiamare gli altri metodi del trait, anche quelli senza corpo.

```rust
trait Animale {
    fn nome(&self) -> String;
    fn verso(&self) -> String {
        format!("{} fa un verso", self.nome())
    }
}

struct Gatto;
impl Animale for Gatto {
    fn nome(&self) -> String {
        "Il gatto".to_string()
    }
}
println!("{}", Gatto.verso());
```

```uscita
Il gatto fa un verso
```

## Scrivere una funzione generica {#generico-funzione}
sintassi: fn nome<T: Vincolo>(a: T, b: T) -> T
cosa: Una funzione generica lavora su qualsiasi tipo `T` che rispetta i vincoli; il compilatore genera una versione per ogni tipo usato.
cerca: generics generico template parametro di tipo monomorfizzazione PartialOrd
concetto: interfaccia.generico-funzione
livello: base
vedi: rust.generico-struct, rust.generico-vincolo-where

Senza il vincolo `PartialOrd` il confronto `a > b` non compila: un generico può usare solo ciò che i vincoli promettono.

```rust
fn il_maggiore<T: PartialOrd>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

println!("{}", il_maggiore(3, 9));
println!("{}", il_maggiore("mela", "pera"));
println!("{}", il_maggiore(2.5, 1.5));
```

```uscita
9
pera
2.5
```

## Scrivere una struct generica {#generico-struct}
sintassi: struct Nome<T> { campo: T } · impl<T> Nome<T> { … }
cosa: Una struct con un parametro di tipo contiene valori di tipo scelto da chi la usa; l’`impl` ripete `<T>` e può aggiungere vincoli.
cerca: generic struct parametro tipo impl<T> contenitore coppia wrapper
concetto: interfaccia.generico-tipo
livello: base
vedi: rust.generico-funzione

Un `impl<T: Ord + Copy>` offre i metodi solo quando `T` rispetta quei vincoli.

```rust
#[derive(Debug)]
struct Coppia<T> {
    primo: T,
    secondo: T,
}

impl<T: Ord + Copy> Coppia<T> {
    fn maggiore(&self) -> T {
        self.primo.max(self.secondo)
    }
}

let c = Coppia { primo: 4, secondo: 7 };
println!("{:?} -> {}", c, c.maggiore());
```

```uscita
Coppia { primo: 4, secondo: 7 } -> 7
```

## Limitare i tipi con where {#generico-vincolo-where}
sintassi: fn f<T, U>(a: T, b: U) where T: Display, U: Debug
cosa: La clausola `where` sposta i vincoli dopo la firma: si legge meglio quando i parametri sono più di uno o i vincoli sono lunghi.
cerca: where clause bound vincoli multipli Display Debug più trait plus
concetto: interfaccia.vincolo
livello: medio
vedi: rust.generico-funzione, rust.impl-trait-parametro

Più trait sullo stesso tipo si uniscono con `+`: `T: Display + Clone`.

```rust
use std::fmt::{Debug, Display};

fn mostra<T, U>(a: T, b: U) -> String
where
    T: Display,
    U: Debug,
{
    format!("{a} / {b:?}")
}

println!("{}", mostra("ciao", vec![1, 2]));
```

```uscita
ciao / [1, 2]
```

## Accettare qualsiasi tipo con impl Trait {#impl-trait-parametro}
sintassi: fn f(x: impl Trait)
cosa: `impl Trait` come tipo di un parametro è una scorciatoia per un generico con vincolo: accetta ogni tipo che implementa il trait.
cerca: impl Trait argomento parametro scorciatoia generico anonimo static dispatch
livello: base
vedi: rust.generico-vincolo-where, rust.impl-trait-ritorno

Con `impl Trait` non puoi indicare il tipo con la sintassi `f::<Tipo>()`: se ti serve, usa il generico esplicito.

```rust
use std::fmt::Display;

fn annuncia(messaggio: impl Display) {
    println!("Attenzione: {messaggio}");
}

annuncia("riunione alle 10");
annuncia(42);
```

```uscita
Attenzione: riunione alle 10
Attenzione: 42
```

## Restituire closure e iteratori con impl Trait {#impl-trait-ritorno}
sintassi: fn f() -> impl Trait
cosa: `-> impl Trait` nasconde il tipo concreto restituito, utile per closure e iteratori il cui tipo non si può scrivere.
cerca: impl Trait return ritorno closure Fn iteratore Iterator tipo opaco nascosto
livello: medio
vedi: rust.impl-trait-parametro, rust.dyn-box-vettore

Il tipo restituito è uno solo: se una funzione deve restituire tipi diversi a seconda del caso serve `Box<dyn Trait>`.

```rust
fn moltiplicatore(fattore: i32) -> impl Fn(i32) -> i32 {
    move |x| x * fattore
}

fn pari_fino_a(n: u32) -> impl Iterator<Item = u32> {
    (0..=n).filter(|x| x % 2 == 0)
}

let triplo = moltiplicatore(3);
println!("{}", triplo(7));
println!("{:?}", pari_fino_a(8).collect::<Vec<_>>());
```

```uscita
21
[0, 2, 4, 6, 8]
```

## Mescolare tipi diversi con dyn Trait {#dyn-box-vettore}
sintassi: Vec<Box<dyn Trait>>
cosa: Un oggetto trait (`dyn`) permette di tenere in una sola collezione tipi diversi che implementano lo stesso trait; il metodo giusto si sceglie a runtime.
cerca: dyn trait object oggetto trait dynamic dispatch eterogeneo Box vettore polimorfismo
livello: medio
vedi: rust.impl-trait-ritorno, rust.trait-definisci

Costa una chiamata indiretta e un’allocazione; il trait deve essere «object safe», cioè senza metodi generici.

```rust
use std::fmt::Display;

let elementi: Vec<Box<dyn Display>> = vec![Box::new(7), Box::new("testo"), Box::new(2.5)];
for e in &elementi {
    println!("{e}");
}
```

```uscita
7
testo
2.5
```

## Dichiarare un tipo associato in un trait {#trait-tipo-associato}
sintassi: trait T { type Nome; fn f(&self) -> Self::Nome; }
cosa: Un tipo associato è un segnaposto che ogni implementazione fissa una volta sola; è come funziona `Iterator::Item`.
cerca: associated type type Item Self:: segnaposto tipo associato trait
livello: avanzato
vedi: rust.trait-definisci

Rispetto a un parametro generico del trait (`trait T<X>`), un tipo associato ammette una sola scelta per tipo implementatore.

```rust
trait Sorgente {
    type Dato;
    fn leggi(&self) -> Self::Dato;
}

struct Termometro;
impl Sorgente for Termometro {
    type Dato = f64;
    fn leggi(&self) -> f64 {
        21.5
    }
}

println!("{}", Termometro.leggi());
```

```uscita
21.5
```

## Stampare una struct con derive(Debug) {#trait-derive-debug}
sintassi: #[derive(Debug)]
cosa: `derive(Debug)` genera il codice per stampare la struct con `{:?}` (su una riga) o `{:#?}` (su più righe indentate).
cerca: derive Debug stampa formato debug pretty print {:?} {:#?} struct
concetto: debug.ispeziona
livello: base
vedi: rust.trait-display

`Debug` serve a te per controllare i dati; per il testo da mostrare all’utente implementa `Display`.

```rust
#[derive(Debug)]
struct Contatto {
    nome: String,
    eta: u8,
}

let c = Contatto { nome: "Anna".to_string(), eta: 36 };
println!("{:?}", c);
println!("{:#?}", c);
```

```uscita
Contatto { nome: "Anna", eta: 36 }
Contatto {
    nome: "Anna",
    eta: 36,
}
```

## Duplicare un valore con Clone {#trait-derive-clone}
sintassi: #[derive(Clone)] · valore.clone()
cosa: `clone()` crea una copia indipendente, anche dei dati sull’heap come `String` e `Vec`; la copia si può modificare senza toccare l’originale.
cerca: clone copia profonda duplicare derive Clone deep copy Vec String oggetto struct
concetto: oggetto.copia
livello: base
vedi: rust.trait-derive-copy, rust.ownership-clone

Senza `clone` un’assegnazione sposta l’oggetto. Clonare un valore grande ha un costo: preferisci un riferimento quando ti serve solo leggere.

```rust
#[derive(Clone, Debug)]
struct Rubrica {
    nomi: Vec<String>,
}

let originale = Rubrica { nomi: vec!["Anna".to_string()] };
let mut copia = originale.clone();
copia.nomi.push("Marco".to_string());
println!("{:?}", originale.nomi);
println!("{:?}", copia.nomi);
```

```uscita
["Anna"]
["Anna", "Marco"]
```

## Copiare automaticamente con Copy {#trait-derive-copy}
sintassi: #[derive(Clone, Copy)]
cosa: Un tipo `Copy` si duplica con un semplice `=`, senza spostamento: l’originale resta utilizzabile. Come i numeri e i `bool`.
cerca: Copy trait copia bit a bit move semantica tipi semplici derive
livello: medio
vedi: rust.trait-derive-clone

`Copy` richiede `Clone` ed è possibile solo se tutti i campi sono `Copy`: una struct con una `String` non può averlo.

```rust
#[derive(Clone, Copy, Debug)]
struct Punto {
    x: i32,
    y: i32,
}

let a = Punto { x: 1, y: 2 };
let b = a;
println!("{:?} {:?}", a, b);
```

```uscita
Punto { x: 1, y: 2 } Punto { x: 1, y: 2 }
```

## Confrontare due valori con PartialEq {#trait-derive-partialeq}
sintassi: #[derive(PartialEq)] · a == b
cosa: `derive(PartialEq)` abilita `==` e `!=` confrontando i campi uno per uno; aggiungi `Eq` se l’uguaglianza è totale.
cerca: PartialEq Eq uguaglianza == != confronto struct assert_eq derive oggetti E0369 binary
concetto: oggetto.uguaglianza
livello: base
vedi: rust.trait-derive-ord, rust.trait-derive-hash

I `f64` sono solo `PartialEq` (NaN è diverso da se stesso): una struct con un `f64` non può derivare `Eq`.

```rust
#[derive(Debug, PartialEq, Eq)]
struct Punto {
    x: i32,
    y: i32,
}

let a = Punto { x: 1, y: 2 };
println!("{}", a == Punto { x: 1, y: 2 });
println!("{}", a != Punto { x: 3, y: 2 });
assert_eq!(a, Punto { x: 1, y: 2 });
```

```uscita
true
true
```

## Ordinare una struct con PartialOrd e Ord {#trait-derive-ord}
sintassi: #[derive(PartialEq, Eq, PartialOrd, Ord)]
cosa: Con `derive(Ord)` i valori si confrontano campo per campo, nell’ordine in cui li dichiari: puoi usare `<`, `sort()`, `max()`.
cerca: Ord PartialOrd ordinamento sort confronto lessicografico derive cmp
livello: medio
vedi: rust.trait-derive-partialeq

L’ordine dei campi nella dichiarazione decide la priorità del confronto.

```rust
#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
struct Versione {
    maggiore: u32,
    minore: u32,
}

let mut v = vec![
    Versione { maggiore: 2, minore: 0 },
    Versione { maggiore: 1, minore: 5 },
];
v.sort();
println!("{:?}", v[0]);
println!("{}", v[0] < v[1]);
```

```uscita
Versione { maggiore: 1, minore: 5 }
true
```

## Usare una struct come chiave con Hash {#trait-derive-hash}
sintassi: #[derive(PartialEq, Eq, Hash)]
cosa: Per usare un tipo come chiave di `HashMap` o elemento di `HashSet` servono `Hash`, `PartialEq` ed `Eq`, tutti derivabili.
cerca: Hash HashMap HashSet chiave derive hashing doppioni univoci
livello: medio
vedi: rust.trait-derive-partialeq

Se implementi `Hash` a mano, due valori uguali devono avere lo stesso hash.

```rust
use std::collections::HashSet;

#[derive(Debug, PartialEq, Eq, Hash)]
struct Citta(String);

let mut visitate = HashSet::new();
visitate.insert(Citta("Roma".to_string()));
visitate.insert(Citta("Roma".to_string()));
visitate.insert(Citta("Milano".to_string()));
println!("{}", visitate.len());
```

```uscita
2
```

## Creare un valore predefinito con Default {#trait-derive-default}
sintassi: #[derive(Default)] · Tipo::default()
cosa: `derive(Default)` riempie ogni campo con il suo valore predefinito (0, `false`, stringa vuota); con `..Default::default()` cambi solo i campi che ti interessano.
cerca: Default default valore predefinito struct update syntax opzioni configurazione
livello: medio
vedi: rust.trait-derive-debug

Tutti i campi devono implementare `Default`; per gli `enum` scegli la variante con `#[default]`.

```rust
#[derive(Debug, Default)]
struct Opzioni {
    verboso: bool,
    tentativi: u32,
    nome: String,
}

let base = Opzioni::default();
let mio = Opzioni { tentativi: 3, ..Default::default() };
println!("{:?}", base);
println!("{:?}", mio);
```

```uscita
Opzioni { verboso: false, tentativi: 0, nome: "" }
Opzioni { verboso: false, tentativi: 3, nome: "" }
```

## Rendere stampabile un tipo con Display {#trait-display}
sintassi: impl fmt::Display for Tipo { fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result }
cosa: Implementando `Display` il tipo funziona con `{}` e ottiene gratis `to_string()`; non si può derivare, il testo lo decidi tu.
cerca: Display fmt Formatter write! to_string toString stampa testo utente impl oggetto E0277
concetto: oggetto.testo
livello: base
vedi: rust.trait-derive-debug

Dentro `fmt` usa `write!(f, …)` e restituisci il suo risultato.

```rust
use std::fmt;

struct Contatto {
    nome: String,
    citta: String,
}
impl fmt::Display for Contatto {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} ({})", self.nome, self.citta)
    }
}
let c = Contatto { nome: "Anna".to_string(), citta: "Roma".to_string() };
println!("{c}");
println!("{}", c.to_string().len());
```

```uscita
Anna (Roma)
11
```

## Convertire un tipo in un altro con From e Into {#trait-from-into}
sintassi: impl From<A> for B · let b: B = a.into()
cosa: Implementi `From<A> for B` e ottieni `B::from(a)` e `a.into()`; è anche il meccanismo con cui l’operatore `?` converte gli errori.
cerca: From Into conversione tipo from into convertire struct newtype
livello: medio
vedi: rust.trait-display

Implementa `From`, non `Into`: `Into` arriva da solo.

```rust
struct Celsius(f64);
struct Fahrenheit(f64);

impl From<Celsius> for Fahrenheit {
    fn from(c: Celsius) -> Self {
        Fahrenheit(c.0 * 9.0 / 5.0 + 32.0)
    }
}

let f = Fahrenheit::from(Celsius(100.0));
let g: Fahrenheit = Celsius(0.0).into();
println!("{} {}", f.0, g.0);
```

```uscita
212 32
```
