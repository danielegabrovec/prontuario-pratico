---
argomento: avvio
titolo: Avvio, Cargo e stampa
intro: Creare un progetto, compilarlo, scrivere main e stampare a video con le macro di formato.
---

## Creare un progetto con Cargo {#cargo-new}
sintassi: cargo new nome [--lib]
cosa: Crea la cartella del progetto con `Cargo.toml` e `src/main.rs` già pronto; di solito inizializza anche un repository Git.
cerca: cargo new init crate progetto nuovo scaffold binario libreria
concetto: build.crea-progetto
livello: base
prova: fermo
vedi: rust.cargo-run

`cargo init` fa lo stesso dentro una cartella che esiste già. Con `--lib` crea una libreria (`src/lib.rs`) invece di un programma.

```bash
cargo new rubrica
cd rubrica
```

## Compilare ed eseguire con Cargo {#cargo-run}
sintassi: cargo run [-- argomenti]
cosa: Compila il progetto se serve e lancia il programma. Quello che scrivi dopo `--` arriva al programma.
cerca: cargo run avviare lanciare eseguire compilare debug target
concetto: build.esegui
livello: base
prova: fermo
vedi: rust.cargo-build, rust.argomenti-programma

```bash
cargo run
cargo run -- Anna Marco
```

## Compilare senza eseguire {#cargo-build}
sintassi: cargo build
cosa: Compila il progetto in modalità debug e mette l’eseguibile in `target/debug/`. Veloce da compilare, lento da eseguire.
cerca: cargo build compilare eseguibile target debug build
concetto: build.compila
livello: base
prova: fermo

```bash
cargo build
./target/debug/rubrica
```

## Compilare in modalità release {#cargo-release}
sintassi: cargo build --release
cosa: Compila con tutte le ottimizzazioni: l’eseguibile finisce in `target/release/` ed è molto più veloce di quello debug.
cerca: release ottimizzato produzione velocità opt-level build --release
concetto: build.compila-release
livello: base
prova: fermo

Per misurare le prestazioni usa sempre `--release`: in debug il programma può essere decine di volte più lento.

```bash
cargo build --release
cargo run --release
```

## Controllare gli errori senza compilare {#cargo-check}
sintassi: cargo check
cosa: Esegue solo i controlli del compilatore, senza produrre l’eseguibile. È molto più veloce di `cargo build`.
cerca: check controllare errori tipi rapido verifica compilatore
concetto: build.controlla
livello: base
prova: fermo

```bash
cargo check
```

## Compilare un file singolo con rustc {#rustc-file}
sintassi: rustc --edition 2024 file.rs
cosa: Compila un solo file senza progetto Cargo. Va indicata l’edizione, altrimenti `rustc` usa quella del 2015.
cerca: rustc compilare file singolo senza cargo edition eseguibile exe
concetto: avvio.eseguire
livello: base
prova: fermo

```bash
rustc --edition 2024 main.rs
./main
```

## Scrivere la funzione main {#main-base}
sintassi: fn main() { … }
cosa: Ogni programma eseguibile parte da `fn main()`. Il programma finisce quando `main` termina.
cerca: main punto ingresso entry point start programma funzione principale
concetto: avvio.punto-ingresso
livello: base

```rust
fn main() {
    let nome = "rubrica";
    println!("Avvio di {nome}");
}
```

```uscita
Avvio di rubrica
```

## Stampare un messaggio {#println}
sintassi: println!("testo")
cosa: Scrive il testo seguito da un a capo. Con `print!` l’a capo non viene aggiunto.
cerca: print println stampare console output stdout hello world scrivere
concetto: avvio.ciao-mondo
livello: base

`println!` è una macro, non una funzione: il punto esclamativo è parte del nome.

```rust
println!("Ciao, mondo!");
print!("senza ");
print!("a capo");
println!();
```

```uscita
Ciao, mondo!
senza a capo
```

## Stampare sull’errore standard {#eprintln}
sintassi: eprintln!("messaggio")
cosa: Scrive su stderr invece che su stdout, così gli errori non finiscono nei file in cui reindirizzi l’output.
cerca: eprint eprintln stderr errore standard messaggi diagnostica
concetto: avvio.stampa-errore
livello: base

```rust
println!("risultato: 42");
eprintln!("attenzione: file non trovato");
```

```uscita
risultato: 42
```

## Costruire un testo con format! {#format-macro}
sintassi: format!("testo {}", valore)
cosa: Funziona come `println!` ma restituisce una `String` invece di stamparla.
cerca: format formattare stringa sprintf interpolazione template comporre
concetto: testo.interpola
livello: base
vedi: rust.format-catturate

```rust
let nome = "Anna";
let saluto = format!("Ciao, {nome}! Hai {} messaggi", 3);
println!("{saluto}");
```

```uscita
Ciao, Anna! Hai 3 messaggi
```

## Usare le variabili dentro le graffe {#format-catturate}
sintassi: println!("{nome} {eta:>5}")
cosa: Se nelle graffe scrivi il nome di una variabile, Rust la prende dal contesto. Dopo i due punti metti le opzioni di formato.
cerca: interpolazione variabili catturate inline format args segnaposto template literal
concetto: testo.interpola
livello: base
da: Rust 1.58

Funziona solo con nomi semplici: `{eta + 1}` non è ammesso, calcola prima il valore in una variabile.

```rust
let nome = "Anna";
let eta = 34;
println!("{nome} ha {eta} anni");
println!("{nome:?} {eta:>5}");
```

```uscita
Anna ha 34 anni
"Anna"    34
```

## Argomenti posizionali e nominati {#format-argomenti}
sintassi: println!("{1} {0}", a, b) · println!("{x}", x = valore)
cosa: Un numero nelle graffe sceglie l’argomento per posizione; un nome lo sceglie per etichetta. Si può usare lo stesso argomento più volte.
cerca: posizionali nominati argomenti graffe indice riordinare ripetere formato
livello: base

```rust
println!("{1} e {0}", "pane", "latte");
println!("{saluto}, {chi}! {saluto}!", saluto = "Ciao", chi = "Anna");
```

```uscita
latte e pane
Ciao, Anna! Ciao!
```

## Stampare graffe letterali {#format-graffe}
sintassi: {{ e }}
cosa: Per scrivere una graffa vera in un testo di formato la raddoppi: `{{` stampa `{` e `}}` stampa `}`.
cerca: graffe escape letterali parentesi graffe format errore backslash
livello: base

```rust
println!("{{}} e {{{}}}", 5);
```

```uscita
{} e {5}
```

## Stampare un valore con {:?} {#debug-stampa}
sintassi: println!("{:?}", valore)
cosa: `{:?}` usa il formato Debug: mostra vettori, tuple e `Option` in forma leggibile da programmatore. `{}` invece richiede il formato Display, che non tutti i tipi hanno.
cerca: debug display stampare vettore tupla option formato errore trait Debug
concetto: debug.ispeziona
livello: base

Se il compilatore dice «doesn’t implement `std::fmt::Display`», usa `{:?}`.

```rust
let nomi = vec!["Anna", "Marco"];
let coppia = (1, "uno");
println!("{:?}", nomi);
println!("{:?} {:?}", coppia, Some(5));
```

```uscita
["Anna", "Marco"]
(1, "uno") Some(5)
```

## Stampare un valore su più righe con {:#?} {#debug-pretty}
sintassi: println!("{:#?}", valore)
cosa: Il formato Debug esteso mette ogni elemento su una riga con i rientri: utile per strutture annidate.
cerca: pretty print debug indentato leggibile struct annidata alternate
concetto: debug.ispeziona
livello: base

```rust
let contatto = ("Anna", 34, vec![1, 2]);
println!("{:#?}", contatto);
```

```uscita
(
    "Anna",
    34,
    [
        1,
        2,
    ],
)
```

## Controllare un valore con dbg! {#dbg-macro}
sintassi: dbg!(espressione)
cosa: Stampa su stderr file, riga, espressione e valore, poi restituisce il valore: puoi infilarla in mezzo a un calcolo.
cerca: dbg debug stampa temporanea ispezionare espressione stderr riga
concetto: debug.stampa-valore
livello: base

`dbg!` prende il valore per spostamento: con tipi non `Copy` passa un riferimento `dbg!(&valore)`.

```rust
let a = 3;
let doppio = dbg!(a * 2) + 1;
println!("{doppio}");
```

```uscita
7
```

## Scrivere un commento {#commenti}
sintassi: // riga · /* blocco */
cosa: `//` commenta fino a fine riga, `/* … */` un blocco che può stare su più righe e anche annidarsi.
cerca: commento commenti annotazione nota riga blocco disattivare
concetto: avvio.commento
livello: base

```rust
// commento su una riga
let x = 5; // commento a fine riga
/* commento
   su più righe */
println!("{x}");
```

```uscita
5
```

## Documentare una funzione con /// {#doc-commento}
sintassi: /// testo in Markdown
cosa: I commenti `///` prima di una funzione, struct o campo diventano documentazione, che `cargo doc` trasforma in pagine HTML.
cerca: documentazione doc comment rustdoc cargo doc markdown commento ///
concetto: avvio.doc-commento
livello: base

`//!` documenta invece l’elemento che contiene il commento, di solito il modulo o il crate.

```rust
/// Somma due numeri interi.
fn somma(a: i32, b: i32) -> i32 {
    a + b
}

fn main() {
    println!("{}", somma(2, 3));
}
```

```uscita
5
```

## Leggere gli argomenti del programma {#argomenti-programma}
sintassi: std::env::args()
cosa: Restituisce un iteratore sugli argomenti: il primo è il nome del programma, gli altri sono quelli passati dall’utente.
cerca: args argv argomenti riga di comando env parametri nth collect
concetto: avvio.argomenti
livello: base

```rust
use std::env;

let tutti: Vec<String> = env::args().collect();
println!("argomenti passati: {}", tutti.len() - 1);
let nome = env::args().nth(1).unwrap_or(String::from("mondo"));
println!("Ciao, {nome}!");
```

```uscita
argomenti passati: 0
Ciao, mondo!
```

## Leggere una riga dalla tastiera {#stdin-riga}
sintassi: std::io::stdin().read_line(&mut testo)
cosa: Legge una riga e la accoda al `String`, compreso l’a capo finale. Restituisce il numero di byte letti: 0 significa fine dell’input.
cerca: stdin input tastiera read_line leggere riga utente scanf cin
concetto: avvio.leggi-input
livello: base
prova: compila

Togli l’a capo con `trim()` prima di usare il testo.

```rust
use std::io;

let mut riga = String::new();
io::stdin().read_line(&mut riga).expect("lettura fallita");
let nome = riga.trim();
println!("Ciao, {nome}!");
```

## Terminare con un codice di uscita {#exitcode}
sintassi: fn main() -> ExitCode
cosa: Se `main` restituisce `ExitCode`, il programma esce con quel codice: `SUCCESS` vale 0, `FAILURE` vale 1, `from(n)` un numero a scelta.
cerca: exit code uscita errore terminare process::exit status programma
concetto: processo.esci
livello: medio
prova: compila

```rust
use std::process::ExitCode;

fn main() -> ExitCode {
    if std::env::args().count() < 2 {
        eprintln!("uso: programma nome");
        return ExitCode::from(2);
    }
    ExitCode::SUCCESS
}
```
