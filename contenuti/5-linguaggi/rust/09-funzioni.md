---
argomento: funzioni
titolo: Funzioni e closure
intro: Definire funzioni, restituire valori, passare riferimenti, closure e funzioni come parametri.
---

## Definire una funzione {#fn-base}
sintassi: fn nome(parametro: tipo) { … }
cosa: `fn` dichiara una funzione. I tipi dei parametri vanno sempre scritti. Per convenzione il nome è in snake_case.
cerca: fn funzione definire dichiarare parametri chiamare procedura metodo
concetto: funzione.definisci
livello: base

```rust
fn saluta(nome: &str) {
    println!("Ciao, {nome}!");
}

fn main() {
    saluta("Anna");
}
```

```uscita
Ciao, Anna!
```

## Restituire un valore da una funzione {#fn-ritorno}
sintassi: fn nome(…) -> tipo { espressione }
cosa: Il tipo di ritorno si scrive dopo `->`. L’ultima espressione del corpo, senza punto e virgola, è il valore restituito; `return` serve per uscire prima.
cerca: return ritorno restituire valore ultima espressione freccia -> E0308 mismatched types
livello: base

Con il punto e virgola dopo l’ultima riga il valore diventa `()` e il compilatore segnala un errore di tipo.

```rust
fn quadrato(n: i32) -> i32 {
    n * n
}

fn positivo_o_zero(n: i32) -> i32 {
    if n < 0 {
        return 0;
    }
    n
}

fn main() {
    println!("{} {}", quadrato(7), positivo_o_zero(-3));
}
```

```uscita
49 0
```

## Restituire più valori con una tupla {#fn-tupla}
sintassi: fn nome(…) -> (tipo1, tipo2)
cosa: Una funzione restituisce un solo valore, ma può essere una tupla. Chi chiama la scompone con un pattern.
cerca: più valori tupla restituire multipli coppia destrutturare ritorno multiplo
concetto: funzione.restituisci-piu
livello: base

```rust
fn minimo_massimo(v: &[i32]) -> (i32, i32) {
    let min = *v.iter().min().unwrap();
    let max = *v.iter().max().unwrap();
    (min, max)
}

fn main() {
    let (min, max) = minimo_massimo(&[4, 9, 2]);
    println!("{min} {max}");
}
```

```uscita
2 9
```

## Passare un riferimento in lettura {#fn-riferimento}
sintassi: fn nome(valore: &tipo)
cosa: Con `&` la funzione prende in prestito il valore senza diventarne proprietaria: chi chiama può continuare a usarlo. Per i testi si preferisce `&str` a `&String`.
cerca: riferimento prestito borrow reference parametro & lettura non consumare
livello: base

```rust
fn conta_vocali(testo: &str) -> usize {
    testo.chars().filter(|c| "aeiou".contains(*c)).count()
}

fn main() {
    let frase = String::from("rust è veloce");
    println!("{}", conta_vocali(&frase));
    println!("{frase}");
}
```

```uscita
4
rust è veloce
```

## Passare un riferimento modificabile {#fn-mut-riferimento}
sintassi: fn nome(valore: &mut tipo) · nome(&mut x)
cosa: Con `&mut` la funzione può modificare il valore di chi chiama. La variabile deve essere `mut` e, finché dura il prestito, nessun altro può leggerla.
cerca: mut riferimento mutabile modificare parametro prestito &mut E0596 cannot borrow mutable E0499
livello: base

```rust
fn aggiungi_giulia(nomi: &mut Vec<String>) {
    nomi.push(String::from("Giulia"));
}

fn main() {
    let mut nomi = vec![String::from("Anna")];
    aggiungi_giulia(&mut nomi);
    println!("{nomi:?}");
}
```

```uscita
["Anna", "Giulia"]
```

## Scrivere una closure {#closure-base}
sintassi: |parametri| espressione
cosa: Una closure è una funzione senza nome che si salva in una variabile. I tipi dei parametri di solito si deducono; il corpo può essere un’espressione o un blocco.
cerca: closure lambda funzione anonima arrow barre verticali chiusura inline
concetto: funzione.anonima
livello: base

```rust
let doppio = |x| x * 2;
let somma = |a: i32, b: i32| a + b;
println!("{} {}", doppio(21), somma(3, 4));
```

```uscita
42 7
```

## Usare le variabili esterne in una closure {#closure-cattura}
sintassi: let f = |x| x + esterna;
cosa: Una closure può usare le variabili definite fuori: le prende in prestito, o le modifica se serve. Non c’è bisogno di passarle come parametri.
cerca: closure cattura catturare variabili esterne ambiente scope capture chiusura
concetto: funzione.chiusura
livello: base

```rust
let sconto = 0.2;
let scontato = |prezzo: f64| prezzo * (1.0 - sconto);
println!("{:.2}", scontato(50.0));
let mut contatore = 0;
let mut incrementa = || contatore += 1;
incrementa();
incrementa();
println!("{contatore}");
```

```uscita
40.00
2
```

## Far possedere le variabili alla closure con move {#closure-move}
sintassi: move |…| …
cosa: `move` sposta dentro la closure le variabili che usa. Serve quando la closure deve sopravvivere a chi l’ha creata, per esempio in un thread o restituita da una funzione.
cerca: move closure possesso spostare thread catturare ownership 'static
livello: medio

```rust
let nome = String::from("Anna");
let saluta = move || println!("Ciao, {nome}");
saluta();
```

```uscita
Ciao, Anna
```

## Passare una funzione come parametro {#fn-parametro-funzione}
sintassi: fn nome(f: fn(i32) -> i32)
cosa: Il tipo `fn(i32) -> i32` accetta una funzione normale o una closure che non cattura niente. Per closure che catturano si usa `impl Fn(…)`.
cerca: funzione come parametro callback fn puntatore a funzione passare higher order
concetto: funzione.passa-funzione
livello: base
vedi: rust.fn-impl-fn

```rust
fn applica(valore: i32, operazione: fn(i32) -> i32) -> i32 {
    operazione(valore)
}

fn triplo(n: i32) -> i32 {
    n * 3
}

fn main() {
    println!("{}", applica(5, triplo));
    println!("{}", applica(5, |n| n + 1));
}
```

```uscita
15
6
```

## Passare una closure che cattura variabili {#fn-impl-fn}
sintassi: fn nome(f: impl Fn(i32) -> i32)
cosa: `impl Fn(…)` accetta qualunque funzione o closure con quella firma, anche se cattura variabili. `FnMut` serve se la closure modifica lo stato, `FnOnce` se lo consuma.
cerca: impl Fn FnMut FnOnce closure parametro callback catturare trait firma
concetto: funzione.passa-funzione
livello: medio

```rust
fn applica_due_volte(f: impl Fn(i32) -> i32, x: i32) -> i32 {
    f(f(x))
}

fn main() {
    let passo = 10;
    println!("{}", applica_due_volte(|n| n + passo, 1));
}
```

```uscita
21
```

## Descrivere il tipo di una funzione {#fn-tipo}
sintassi: fn(tipo, tipo) -> tipo
cosa: Una funzione si può mettere in una variabile, in un array o in una struct, e il suo tipo si scrive `fn(parametri) -> ritorno`.
cerca: fn pointer puntatore a funzione tipo funzione variabile array di funzioni signature
concetto: funzione.tipo-funzione
livello: medio

```rust
fn quadrato(n: i32) -> i32 {
    n * n
}

fn main() {
    let f: fn(i32) -> i32 = quadrato;
    println!("{}", f(6));
}
```

```uscita
36
```

## Comporre più funzioni in sequenza {#fn-composizione}
sintassi: elenco.iter().fold(valore, |acc, f| f(acc))
cosa: Mettendo le funzioni in un array si applicano una dopo l’altra con `fold`: l’uscita di una è l’ingresso della successiva.
cerca: comporre composizione pipeline funzioni in sequenza fold catena compose
concetto: funzione.composizione
livello: avanzato

```rust
fn raddoppia(n: i32) -> i32 {
    n * 2
}

fn incrementa(n: i32) -> i32 {
    n + 1
}

fn main() {
    let passi: [fn(i32) -> i32; 2] = [raddoppia, incrementa];
    let risultato = passi.iter().fold(5, |acc, f| f(acc));
    println!("{risultato}");
}
```

```uscita
11
```

## Simulare un parametro predefinito con Option {#fn-predefiniti}
sintassi: fn nome(a: &str, b: Option<&str>)
cosa: Rust non ha parametri con valore predefinito. Si prende un `Option` e dentro la funzione si usa `unwrap_or`; chi chiama passa `None` per il caso normale.
cerca: parametro predefinito default opzionale option unwrap_or argomento facoltativo
concetto: funzione.parametri-predefiniti
livello: base

```rust
fn saluta(nome: &str, saluto: Option<&str>) -> String {
    format!("{}, {nome}!", saluto.unwrap_or("Ciao"))
}

fn main() {
    println!("{}", saluta("Anna", None));
    println!("{}", saluta("Marco", Some("Buongiorno")));
}
```

```uscita
Ciao, Anna!
Buongiorno, Marco!
```

## Simulare i parametri nominati con una struct {#fn-parametri-struct}
sintassi: fn nome(testo: &str, opzioni: Opzioni)
cosa: Rust non ha argomenti con nome. Si raccolgono le opzioni in una struct: chi chiama scrive i campi per nome e il codice resta leggibile.
cerca: parametri nominati named arguments keyword opzioni struct configurazione argomenti
concetto: funzione.parametri-nominati
livello: medio

```rust
struct Opzioni {
    volte: usize,
    sep: &'static str,
}

fn stampa(testo: &str, opzioni: Opzioni) {
    let parti = vec![testo; opzioni.volte];
    println!("{}", parti.join(opzioni.sep));
}

fn main() {
    stampa("ciao", Opzioni { volte: 3, sep: "-" });
}
```

```uscita
ciao-ciao-ciao
```

## Accettare un numero variabile di valori {#fn-slice-parametro}
sintassi: fn nome(valori: &[tipo])
cosa: Rust non ha funzioni con argomenti variabili. Si prende una slice `&[T]`, che accetta array, vettori e loro parti.
cerca: varargs numero variabile parametri slice argomenti multipli rest parameters
concetto: funzione.parametri-variabili
livello: base

```rust
fn somma(numeri: &[i32]) -> i32 {
    numeri.iter().sum()
}

fn main() {
    println!("{}", somma(&[1, 2, 3]));
    println!("{}", somma(&vec![10, 20]));
}
```

```uscita
6
30
```

## Scrivere una funzione ricorsiva {#fn-ricorsione}
sintassi: fn f(n) { … f(n - 1) … }
cosa: Una funzione può chiamare se stessa: serve sempre un caso base che chiude la ricorsione. Rust non ottimizza la ricorsione di coda: con input molto grandi si esaurisce lo stack.
cerca: ricorsione ricorsiva fattoriale caso base stack overflow chiamata ricorsiva
concetto: funzione.ricorsione
livello: base

```rust
fn fattoriale(n: u64) -> u64 {
    if n <= 1 { 1 } else { n * fattoriale(n - 1) }
}

fn main() {
    println!("{}", fattoriale(10));
}
```

```uscita
3628800
```
