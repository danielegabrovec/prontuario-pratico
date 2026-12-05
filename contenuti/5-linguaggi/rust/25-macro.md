---
argomento: macro
titolo: Macro
intro: macro_rules! con argomenti e ripetizioni, le macro standard write!, todo!, include_str! e stringify!, e le macro derive di serde. Per vec! vedi i vettori.
---

## Scrivere una macro con macro_rules! {#macro-rules-base}
sintassi: macro_rules! nome { ($arg:expr) => { … }; }
cosa: `macro_rules!` definisce una macro dichiarativa: confronta gli argomenti con un modello (`$nome:tipo`) e genera il codice del ramo che corrisponde. Si chiama con `nome!(…)`.
cerca: macro_rules macro dichiarativa pattern expr ident tt $ frammento generare codice
livello: medio
vedi: rust.macro-rules-ripetizione, rust.macro-stringify

I tipi di frammento più usati sono `expr` (espressione), `ident` (nome), `ty` (tipo) e `tt` (qualsiasi token).

```rust
macro_rules! saluta {
    ($nome:expr) => {
        println!("Ciao, {}!", $nome)
    };
}
saluta!("Anna");
saluta!(2 + 3);
```

```uscita
Ciao, Anna!
Ciao, 5!
```

## Accettare un numero variabile di argomenti {#macro-rules-ripetizione}
sintassi: $( $x:expr ),+ · $( … )*
cosa: Il blocco `$( … ),+` ripete il modello una o più volte, separando con la virgola; un ramo ricorsivo può consumare un argomento alla volta.
cerca: macro ripetizione $( ),* + variadica ricorsiva numero variabile argomenti massimo
livello: avanzato
vedi: rust.macro-rules-base, rust.macro-rules-mappa

`*` ammette zero ripetizioni, `+` almeno una, `?` al massimo una.

```rust
macro_rules! massimo {
    ($x:expr) => ($x);
    ($x:expr, $($resto:expr),+) => {{
        let a = $x;
        let b = massimo!($($resto),+);
        if a > b { a } else { b }
    }};
}
println!("{}", massimo!(3, 9, 4));
```

```uscita
9
```

## Costruire una HashMap con una macro {#macro-rules-mappa}
sintassi: macro_rules! mappa { ($($k:expr => $v:expr),* $(,)?) => { … } }
cosa: Una macro può inventare una sintassi che il linguaggio non ha: qui `mappa! { chiave => valore, … }` crea una `HashMap` come fa `vec!` con i vettori.
cerca: macro HashMap letterale mappa => ripetizione hashmap! costruire collezione sintassi
livello: avanzato
vedi: rust.macro-rules-ripetizione

`$(,)?` alla fine accetta una virgola finale facoltativa.

```rust
macro_rules! mappa {
    ($($chiave:expr => $valore:expr),* $(,)?) => {{
        let mut m = std::collections::HashMap::new();
        $(m.insert($chiave, $valore);)*
        m
    }};
}
let voti = mappa! { "Anna" => 28, "Marco" => 24 };
println!("{}", voti["Marco"]);
```

```uscita
24
```

## Scrivere in una String con write! e writeln! {#macro-write}
sintassi: write!(destinazione, "formato", argomenti)
cosa: `write!` e `writeln!` funzionano come `print!`, ma scrivono in un qualsiasi destinatario: una `String` (con `std::fmt::Write`), un file o `stdout` (con `std::io::Write`).
cerca: write writeln fmt::Write io::Write String scrivere formattato destinazione buffer
livello: medio
vedi: rust.trait-display

Restituiscono un `Result`: con una `String` non può fallire, quindi l’`unwrap()` è sicuro.

```rust
use std::fmt::Write;

let mut testo = String::new();
write!(testo, "{}-", 1).unwrap();
writeln!(testo, "{}", 2).unwrap();
print!("{testo}");
```

```uscita
1-2
```

## Lasciare un segnaposto con todo! {#macro-todo}
sintassi: todo!() · todo!("motivo") · unimplemented!()
cosa: `todo!` compila come qualsiasi espressione di qualsiasi tipo, ma va in panico se viene eseguita: serve per lasciare un buco nel codice mentre scrivi il resto.
cerca: todo unimplemented segnaposto not yet implemented panic da finire bozza
livello: base
atteso: errore
vedi: rust.panic-lancia

`unimplemented!` dice «non lo farò», `todo!` dice «lo farò»: il comportamento è lo stesso.

```rust
fn sconto(totale: f64) -> f64 {
    todo!("regole dello sconto per {totale}")
}
println!("prima");
println!("{}", sconto(100.0));
```

```uscita
prima
not yet implemented: regole dello sconto per 100
```

## Dichiarare un ramo impossibile con unreachable! {#macro-unreachable}
sintassi: unreachable!("motivo")
cosa: `unreachable!` segna un punto che il programma non dovrebbe mai raggiungere: se succede, va in panico con il messaggio indicato. È utile nei `match` che coprono casi già validati.
cerca: unreachable impossibile ramo match default panic invariante assert
livello: medio
vedi: rust.macro-todo

Se non puoi garantire che il ramo sia impossibile, restituisci un errore: il panico segnala un bug.

```rust
let giorno = 3;
let nome = match giorno {
    1 => "lunedì",
    2 => "martedì",
    3 => "mercoledì",
    _ => unreachable!("giorno {giorno} già validato"),
};
println!("{nome}");
```

```uscita
mercoledì
```

## Incorporare un file di testo con include_str! {#macro-include-str}
sintassi: include_str!("file.txt") · include_bytes!("file.bin")
cosa: `include_str!` legge il file mentre compila e lo mette nel programma come `&'static str`; il percorso parte dalla cartella del file sorgente. `include_bytes!` fa lo stesso con i byte.
cerca: include_str include_bytes incorporare file compilazione embed testo risorsa percorso sorgente
livello: medio
vedi: rust.fs-leggi-tutto

Il file deve esistere al momento della compilazione, ma non serve più a runtime: finisce nel binario.

```bash prepara
printf 'Anna\nMarco\n' > nomi.txt
```

```rust
const NOMI: &str = include_str!("nomi.txt");
println!("{}", NOMI.lines().count());
println!("{}", NOMI.lines().next().unwrap());
```

```uscita
2
Anna
```

## Mostrare il codice e il valore con stringify! {#macro-stringify}
sintassi: stringify!(espressione) · concat!("a", 1, "b")
cosa: `stringify!` trasforma i token ricevuti in un letterale di testo, senza valutarli; `concat!` unisce più letterali in uno solo a tempo di compilazione.
cerca: stringify concat testo di codice token letterale debug asserzione mostra espressione
livello: avanzato
vedi: rust.macro-rules-base

È ciò che fa `assert!` per mostrare la condizione nel messaggio.

```rust
macro_rules! mostra {
    ($e:expr) => {
        println!("{} = {}", stringify!($e), $e)
    };
}
mostra!(2 + 3 * 4);
println!("{}", concat!("versione ", 1, ".", 2));
```

```uscita
2 + 3 * 4 = 14
versione 1.2
```

## Leggere dati di Cargo con env! {#macro-env}
sintassi: env!("CARGO_PKG_VERSION") · option_env!("NOME")
cosa: `env!` legge una variabile d’ambiente al momento della compilazione: Cargo ne imposta diverse (`CARGO_PKG_NAME`, `CARGO_PKG_VERSION`). `option_env!` restituisce un `Option` se la variabile manca.
cerca: env option_env CARGO_PKG_VERSION CARGO_PKG_NAME versione compilazione variabile ambiente
livello: medio
prova: fermo
vedi: rust.macro-include-str

Con `rustc` da solo le variabili di Cargo non esistono e `env!` non compila: serve `cargo build`.

```rust
println!("{} {}", env!("CARGO_PKG_NAME"), env!("CARGO_PKG_VERSION"));
```

## Generare codice con una macro derive di serde {#macro-derive-serde}
sintassi: #[derive(Serialize, Deserialize)]
cosa: Le macro procedurali come `derive` scrivono codice per te: `serde` genera da solo la conversione di una struct in JSON e viceversa. Dipendenze: `serde` (feature `derive`) e `serde_json`.
cerca: derive macro procedurale serde Serialize Deserialize JSON proc macro attributo crate
livello: medio
vedi: rust.trait-derive-debug

Le macro procedurali vivono in un crate separato di tipo `proc-macro`: per scriverne una serve un progetto a parte.

```rust
use serde::Serialize;

#[derive(Serialize)]
struct Contatto {
    nome: String,
    eta: u8,
}
let c = Contatto { nome: "Anna".into(), eta: 36 };
println!("{}", serde_json::to_string(&c).unwrap());
```

```uscita
{"nome":"Anna","eta":36}
```
