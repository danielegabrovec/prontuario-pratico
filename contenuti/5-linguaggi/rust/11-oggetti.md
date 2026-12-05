---
argomento: oggetti
titolo: Struct, enum, impl e Option
intro: Definire tipi propri con struct ed enum, aggiungere metodi con impl e gestire i valori mancanti con Option.
---

## Definire una struct {#struct-base}
sintassi: struct Nome { campo: tipo, … }
cosa: Una struct raggruppa campi con nome e tipo. Si crea scrivendo il nome seguito dai valori dei campi; i campi si leggono con il punto.
cerca: struct struttura record classe campi definire creare oggetto dati
concetto: oggetto.struttura-dati
livello: base

```rust
struct Contatto {
    nome: String,
    eta: u32,
}

fn main() {
    let anna = Contatto {
        nome: String::from("Anna"),
        eta: 34,
    };
    println!("{} {}", anna.nome, anna.eta);
}
```

```uscita
Anna 34
```

## Copiare i campi da un’altra struct {#struct-aggiorna}
sintassi: Nome { campo, ..altra }
cosa: Se una variabile ha lo stesso nome del campo la scrivi una volta sola. Con `..altra` i campi non indicati si prendono da un’altra istanza.
cerca: struct update syntax shorthand inizializzazione abbreviata copiare campi ..base spread
concetto: oggetto.crea
livello: medio

I campi non `Copy` (come `String`) vengono spostati: `base` non è più utilizzabile per intero.

```rust
#[derive(Debug)]
struct Contatto {
    nome: String,
    citta: String,
}

fn main() {
    let base = Contatto {
        nome: String::from("Anna"),
        citta: String::from("Roma"),
    };
    let nome = String::from("Marco");
    let altro = Contatto { nome, ..base };
    println!("{altro:?}");
}
```

```uscita
Contatto { nome: "Marco", citta: "Roma" }
```

## Definire una struct a tupla {#struct-tupla}
sintassi: struct Nome(tipo, tipo);
cosa: I campi non hanno nome e si leggono per posizione con `.0`, `.1`. Con un solo campo si crea un tipo distinto da quello che contiene (il «newtype»).
cerca: tuple struct newtype tupla struct campo senza nome wrapper tipo distinto
livello: medio

```rust
struct Punto(i32, i32);
struct Metri(f64);

fn main() {
    let p = Punto(3, 4);
    let lunghezza = Metri(2.5);
    println!("{} {} {}", p.0, p.1, lunghezza.0);
}
```

```uscita
3 4 2.5
```

## Aggiungere un metodo con impl {#struct-metodo}
sintassi: impl Nome { fn metodo(&self) -> tipo { … } }
cosa: Un blocco `impl` contiene i metodi del tipo. Il primo parametro `&self` presta l’istanza in sola lettura; il metodo si chiama con il punto.
cerca: impl metodo self method classe funzione membro oggetto &self lettura
concetto: oggetto.metodo
livello: base

```rust
struct Quadrato {
    lato: f64,
}

impl Quadrato {
    fn area(&self) -> f64 {
        self.lato * self.lato
    }
}

fn main() {
    let q = Quadrato { lato: 4.0 };
    println!("{}", q.area());
}
```

```uscita
16
```

## Scrivere un metodo che modifica l’oggetto {#struct-metodo-mut}
sintassi: fn metodo(&mut self) { … }
cosa: `&mut self` presta l’istanza in scrittura. Per chiamare il metodo la variabile deve essere dichiarata `mut`.
cerca: &mut self modificare metodo mut setter cambiare campo mutabile oggetto
concetto: oggetto.metodo
livello: base

Un metodo con `self` senza `&` consuma l’istanza: dopo la chiamata non si può più usare.

```rust
struct Contatore {
    valore: u32,
}

impl Contatore {
    fn incrementa(&mut self) {
        self.valore += 1;
    }
}

fn main() {
    let mut c = Contatore { valore: 10 };
    c.incrementa();
    println!("{}", c.valore);
}
```

```uscita
11
```

## Creare un oggetto con una funzione new {#struct-new}
sintassi: impl Nome { fn new(…) -> Self { … } }
cosa: Rust non ha costruttori: per convenzione una funzione associata chiamata `new` restituisce `Self`. Si chiama con `Nome::new(…)`.
cerca: new costruttore constructor funzione associata Self creare istanza inizializzare
concetto: oggetto.costruttore
livello: base

```rust
struct Contatto {
    nome: String,
    eta: u32,
}

impl Contatto {
    fn new(nome: String, eta: u32) -> Self {
        Self { nome, eta }
    }
}

fn main() {
    let c = Contatto::new(String::from("Anna"), 34);
    println!("{} {}", c.nome, c.eta);
}
```

```uscita
Anna 34
```

## Definire una funzione che appartiene al tipo {#struct-associata}
sintassi: impl Nome { fn nome(parametri) -> Self { … } }
cosa: Una funzione in `impl` senza `self` è una funzione associata, l’equivalente di un metodo statico: si chiama con `Tipo::funzione()`.
cerca: funzione associata metodo statico static method Tipo:: senza self factory
concetto: oggetto.metodo-statico
livello: base

```rust
struct Temperatura {
    celsius: f64,
}

impl Temperatura {
    fn da_fahrenheit(f: f64) -> Self {
        let celsius = (f - 32.0) / 1.8;
        Self { celsius }
    }
}

fn main() {
    let t = Temperatura::da_fahrenheit(212.0);
    println!("{:.1}", t.celsius);
}
```

```uscita
100.0
```

## Nascondere un campo {#struct-privato}
sintassi: pub struct Nome { campo: tipo }
cosa: Un campo senza `pub` è privato: si può usare solo dentro il modulo che definisce la struct. Dall’esterno si accede con metodi pubblici.
cerca: privato pub visibilità campo incapsulamento private field modulo errore E0616
concetto: oggetto.privato
livello: medio
atteso: errore

La privacy in Rust si decide per modulo, non per tipo.

```rust
mod conto {
    pub struct Conto {
        saldo: f64,
    }

    impl Conto {
        pub fn nuovo() -> Self {
            Self { saldo: 10.0 }
        }
    }
}

fn main() {
    println!("{}", conto::Conto::nuovo().saldo);
}
```

## Riusare i campi con la composizione {#struct-composizione}
sintassi: struct B { a: A }
cosa: Le struct non ereditano da altre struct. Si mette un tipo dentro l’altro come campo e si delega; il comportamento condiviso si esprime con i trait.
cerca: ereditarietà composizione extends estendere classe base campo delega inheritance
concetto: oggetto.eredita
livello: medio

```rust
struct Persona {
    eta: u32,
}

struct Studente {
    persona: Persona,
    id: u32,
}

fn main() {
    let persona = Persona { eta: 20 };
    let s = Studente { persona, id: 42 };
    println!("{} {}", s.persona.eta, s.id);
}
```

```uscita
20 42
```

## Definire un elenco di valori fissi con enum {#enum-base}
sintassi: enum Nome { Variante, Variante }
cosa: Un `enum` è un tipo che può valere una sola tra più varianti. Si usa con il percorso `Nome::Variante`.
cerca: enum enumerazione varianti valori fissi costanti elenco stati tipo
concetto: variabile.enumerazione
livello: base

```rust
#[derive(Debug)]
enum Gruppo {
    Famiglia,
    Amici,
    Lavoro,
}

fn main() {
    let g = Gruppo::Amici;
    println!("{g:?}");
}
```

```uscita
Amici
```

## Assegnare un numero a ogni variante {#enum-discriminante}
sintassi: enum Nome { A = 1, B = 5 } · Nome::A as i32
cosa: Con `= numero` ogni variante riceve un valore intero, che si legge con `as`. Senza numeri espliciti il conteggio parte da 0.
cerca: enum discriminante numero valore intero as i32 codice variante costante
livello: medio

```rust
enum Livello {
    Basso = 1,
    Medio = 5,
    Alto = 10,
}

fn main() {
    let basso = Livello::Basso as i32;
    let alto = Livello::Alto as i32;
    println!("{basso} {alto} {}", Livello::Medio as i32);
}
```

```uscita
1 10 5
```

## Associare dati alle varianti {#enum-dati}
sintassi: enum Nome { A, B(tipo), C { campo: tipo } }
cosa: Ogni variante può portare dati diversi: nessuno, una tupla o campi con nome. È il modo di Rust per modellare stati e messaggi.
cerca: enum dati variante tupla campi tagged union algebrico stato messaggio
concetto: variabile.enumerazione
livello: base

```rust
#[derive(Debug)]
enum Stato {
    InAttesa,
    Spedito(String),
    Errore { codice: i32 },
}

fn main() {
    let a = Stato::Spedito(String::from("Roma"));
    let b = Stato::Errore { codice: 7 };
    println!("{a:?} {b:?} {:?}", Stato::InAttesa);
}
```

```uscita
Spedito("Roma") Errore { codice: 7 } InAttesa
```

## Scegliere in base alla variante con match {#enum-match}
sintassi: match valore { Enum::A(x) => …, Enum::B => … }
cosa: `match` su un enum deve coprire tutte le varianti: se ne aggiungi una e ti dimentichi un ramo, il compilatore ti segnala l’errore. I dati della variante si leggono nel pattern.
cerca: match enum varianti pattern esaustivo switch stato dati estrarre
concetto: condizione.pattern-matching
livello: base

```rust
enum Moneta {
    Euro(u32),
    Centesimo,
}

fn valore(m: Moneta) -> u32 {
    match m {
        Moneta::Euro(n) => n * 100,
        Moneta::Centesimo => 1,
    }
}

fn main() {
    println!("{} {}", valore(Moneta::Euro(2)), valore(Moneta::Centesimo));
}
```

```uscita
200 1
```

## Aggiungere metodi a un enum {#enum-impl}
sintassi: impl Enum { fn metodo(&self) -> … }
cosa: Anche un `enum` può avere un blocco `impl`. Dentro il metodo `self` è la variante corrente.
cerca: impl enum metodo self variante metodi su enum matches comportamento
livello: base

```rust
enum Semaforo {
    Rosso,
    Verde,
}

impl Semaforo {
    fn si_puo_passare(&self) -> bool {
        matches!(self, Semaforo::Verde)
    }
}

fn main() {
    println!("{}", Semaforo::Rosso.si_puo_passare());
    println!("{}", Semaforo::Verde.si_puo_passare());
}
```

```uscita
false
true
```

## Rappresentare un valore che può mancare con Option {#option-base}
sintassi: Option<T> · Some(valore) · None
cosa: Rust non ha `null`. Un valore che può mancare ha tipo `Option<T>`: `Some(valore)` se c’è, `None` se manca. Il compilatore ti obbliga a gestire entrambi i casi.
cerca: option some none null nullo assenza valore opzionale mancare nil
concetto: variabile.nullo
livello: base

```rust
fn cerca_telefono(nome: &str) -> Option<&'static str> {
    match nome {
        "Anna" => Some("333 000 0101"),
        _ => None,
    }
}

fn main() {
    println!("{:?} {:?}", cerca_telefono("Anna"), cerca_telefono("Zoe"));
}
```

```uscita
Some("333 000 0101") None
```

## Controllare se un Option ha un valore {#option-is-some}
sintassi: opzione.is_some() · opzione.is_none() · if let Some(x) = opzione
cosa: `is_some` e `is_none` rispondono sì o no; `if let` verifica e al tempo stesso prende il valore interno.
cerca: is_some is_none option controllare presente assente if let null check
concetto: variabile.controlla-nullo
livello: base

```rust
let nome: Option<&str> = Some("Anna");
println!("{} {}", nome.is_some(), nome.is_none());
if let Some(n) = nome {
    println!("c’è {n}");
}
```

```uscita
true false
c’è Anna
```

## Usare un valore di riserva con un Option {#option-unwrap-or}
sintassi: opzione.unwrap_or(riserva) · unwrap_or_default() · unwrap_or_else(|| …)
cosa: Restituisce il valore se c’è, altrimenti quello di riserva. `unwrap_or_default` usa il valore predefinito del tipo; `unwrap_or_else` calcola la riserva solo se serve.
cerca: unwrap_or default riserva fallback valore predefinito option coalescing ??
concetto: variabile.valore-riserva
livello: base

```rust
let eta: Option<u32> = None;
println!("{}", eta.unwrap_or(18));
println!("{}", eta.unwrap_or_default());
println!("{}", Some(30).unwrap_or(18));
```

```uscita
18
0
30
```

## Trasformare un Option senza estrarlo con map {#option-map}
sintassi: opzione.map(|x| …) · opzione.and_then(|x| …)
cosa: `map` applica la funzione solo se c’è un valore e restituisce un altro `Option`; se è `None` resta `None`. È l’equivalente dell’accesso sicuro `?.`.
cerca: option map and_then accesso sicuro optional chaining trasformare some none concatenare
concetto: variabile.accesso-sicuro
livello: base

```rust
let nome: Option<&str> = Some("Anna");
let nessuno: Option<&str> = None;
println!("{:?} {:?}", nome.map(|n| n.len()), nessuno.map(|n| n.len()));
let maiuscolo = nome.map(str::to_uppercase).unwrap_or_default();
println!("{maiuscolo}");
```

```uscita
Some(4) None
ANNA
```
