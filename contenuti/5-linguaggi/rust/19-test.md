---
argomento: test
titolo: Test
intro: Funzioni #[test], assert!, #[should_panic], moduli di test, test di integrazione e di documentazione, cargo test. Gli esempi richiamano la funzione da main perché i test girano solo con cargo test.
---

## Scrivere un test con #[test] {#test-crea}
sintassi: #[test] fn nome() { assert_eq!(…) }
cosa: Una funzione con `#[test]` è un test: `cargo test` la esegue e la dà per riuscita se non va in panico. Il programma normale la ignora.
cerca: test unit test attributo cargo test funzione prova assert_eq
concetto: test.crea
livello: base
vedi: rust.test-modulo, rust.test-cargo

Qui `main` richiama la funzione per mostrare il risultato: nel progetto vero lancia `cargo test`.

```rust
fn somma(a: i32, b: i32) -> i32 {
    a + b
}

#[test]
fn somma_di_due_numeri() {
    assert_eq!(somma(2, 3), 5);
}

fn main() {
    println!("{}", somma(2, 3));
}
```

```uscita
5
```

## Verificare una condizione con assert! {#test-assert-vero}
sintassi: assert!(condizione, "messaggio {}", valore) · assert_ne!(a, b)
cosa: `assert!` va in panico se la condizione è falsa; `assert_ne!` verifica che due valori siano diversi; `debug_assert!` controlla solo nelle build di sviluppo.
cerca: assert assert_ne debug_assert condizione verifica panic asserzione messaggio
concetto: test.vero
livello: base
vedi: rust.test-assert-eq

Le asserzioni valgono anche fuori dai test, per proteggere le ipotesi del codice.

```rust
let totale = 2 + 3;
assert!(totale > 4);
assert_ne!(totale, 6);
debug_assert!(totale < 100, "totale troppo grande: {totale}");
println!("asserzioni superate");
```

```uscita
asserzioni superate
```

## Confrontare due valori con assert_eq! {#test-assert-eq}
sintassi: assert_eq!(ottenuto, atteso, "messaggio")
cosa: `assert_eq!` confronta due valori e, se sono diversi, stampa tutti e due (`left` e `right`): è il modo più utile per capire che cosa non va.
cerca: assert_eq left right differenza confronto Debug PartialEq test fallito messaggio
concetto: test.uguale
livello: base
atteso: errore
vedi: rust.test-assert-vero

I due valori devono implementare `PartialEq` e `Debug`: derivali sulle tue struct.

```rust
let atteso = vec![1, 2, 3];
let ottenuto: Vec<i32> = (1..=3).map(|x| x * 2).collect();
assert_eq!(ottenuto, atteso, "la lista non coincide");
```

```uscita
assertion `left == right` failed: la lista non coincide
left: [2, 4, 6]
right: [1, 2, 3]
```

## Verificare che il codice vada in panico {#test-should-panic}
sintassi: #[should_panic(expected = "testo")]
cosa: Con `#[should_panic]` il test riesce solo se la funzione va in panico; `expected` controlla che il messaggio contenga il testo indicato.
cerca: should_panic expected panic test errore atteso eccezione fallisce
concetto: test.errore
livello: medio
vedi: rust.test-crea

Indica sempre `expected`: senza, il test passa anche se il panico ha un’altra causa.

```rust
fn dividi(a: i32, b: i32) -> i32 {
    assert!(b != 0, "divisione per zero");
    a / b
}

#[test]
#[should_panic(expected = "divisione per zero")]
fn dividere_per_zero() {
    dividi(1, 0);
}

fn main() {
    println!("{}", std::panic::catch_unwind(|| dividi(1, 0)).is_err());
}
```

```uscita
true
```

## Raggruppare i test in un modulo {#test-modulo}
sintassi: #[cfg(test)] mod tests { use super::*; … }
cosa: Per convenzione i test unitari stanno in un modulo `tests` nello stesso file, compilato solo con `cargo test` grazie a `#[cfg(test)]`; `use super::*` porta dentro il codice da provare.
cerca: cfg(test) mod tests use super test unitari modulo test convenzione raggruppare
concetto: test.raggruppa
livello: base
vedi: rust.test-crea, rust.test-integrazione

Il modulo `tests` può usare anche le funzioni private del file: è il vantaggio rispetto ai test di integrazione.

```rust
fn quadrato(x: i32) -> i32 {
    x * x
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn quadrato_di_tre() {
        assert_eq!(quadrato(3), 9);
    }
}
fn main() {
    println!("{}", quadrato(3));
}
```

```uscita
9
```

## Usare ? dentro un test {#test-result}
sintassi: #[test] fn nome() -> Result<(), E>
cosa: Un test può restituire un `Result`: con `?` un errore fa fallire il test e viene stampato, senza `unwrap` ovunque.
cerca: test Result ? errore propagare unwrap test restituisce Result Ok
livello: medio
vedi: rust.test-crea

Il tipo di errore deve implementare `Debug`; `Box<dyn Error>` va bene per tutto.

```rust
fn leggi_porta(testo: &str) -> Result<u16, std::num::ParseIntError> {
    testo.parse()
}

#[test]
fn porta_valida() -> Result<(), std::num::ParseIntError> {
    assert_eq!(leggi_porta("8080")?, 8080);
    Ok(())
}

fn main() {
    println!("{:?}", leggi_porta("8080"));
}
```

```uscita
Ok(8080)
```

## Provare più casi con una tabella {#test-parametrici}
sintassi: for (ingresso, atteso) in casi { assert_eq!(…) }
cosa: Rust non ha test parametrici nel linguaggio: si scrive un array di coppie e un ciclo, aggiungendo un messaggio che dice quale caso è fallito.
cerca: test parametrici table driven casi array ciclo assert messaggio rstest dati
concetto: test.parametrici
livello: medio
vedi: rust.test-assert-eq

Per generare un test per ogni caso, con il nome visibile nel risultato, esiste il crate `rstest`.

```rust
fn pari(n: i32) -> bool {
    n % 2 == 0
}

#[test]
fn casi_di_prova() {
    let casi = [(2, true), (3, false), (10, true)];
    for (n, atteso) in casi {
        assert_eq!(pari(n), atteso, "caso {n}");
    }
}

fn main() {
    println!("{}", pari(10));
}
```

```uscita
true
```

## Saltare un test con #[ignore] {#test-ignore}
sintassi: #[ignore = "motivo"] · cargo test -- --ignored
cosa: Un test con `#[ignore]` non gira con `cargo test`; si esegue solo con `-- --ignored` (o `--include-ignored` per tutti). Serve per i test lenti o che richiedono risorse esterne.
cerca: ignore ignored saltare test lento disabilitare include-ignored
concetto: test.salta
livello: medio
prova: compila
vedi: rust.test-filtro

Il motivo dopo `=` compare nel rapporto: scrivilo sempre.

```rust
#[test]
#[ignore = "troppo lento"]
fn calcolo_pesante() {
    assert_eq!(2 + 2, 4);
}

fn main() {
    println!("cargo test -- --ignored");
}
```

## Scrivere un test asincrono {#test-asincrono}
sintassi: #[tokio::test] async fn nome() { … }
cosa: `#[tokio::test]` crea un runtime Tokio per il test, che può usare `.await`. Serve il crate `tokio` con le feature `macros` e `rt`.
cerca: tokio test async await test asincrono runtime attributo macros
concetto: test.asincrono
livello: medio
vedi: tokio.test-base

Per far passare il tempo senza attendere davvero si usa `start_paused = true`: vedi il catalogo `tokio`.

```rust
async fn raddoppia(x: u32) -> u32 {
    x * 2
}

#[tokio::test]
async fn raddoppia_funziona() {
    assert_eq!(raddoppia(4).await, 8);
}

#[tokio::main]
async fn main() {
    println!("{}", raddoppia(4).await);
}
```

```uscita
8
```

## Eseguire tutti i test con cargo test {#test-cargo}
sintassi: cargo test · cargo test -- --nocapture
cosa: `cargo test` compila ed esegue test unitari, di integrazione e di documentazione; i `println!` dei test riusciti compaiono solo con `-- --nocapture`.
cerca: cargo test nocapture test-threads eseguire tutti i test output stampa risultato
concetto: test.esegui
livello: base
prova: fermo
vedi: rust.test-filtro

I test girano in parallelo: con `--test-threads=1` vanno uno alla volta, utile se condividono un file.

```bash
cargo test
cargo test -- --nocapture
cargo test -- --test-threads=1
```

## Eseguire un solo test {#test-filtro}
sintassi: cargo test parte_del_nome
cosa: Un argomento dopo `cargo test` filtra per nome: gira solo ciò che contiene quel testo; con `--exact` il nome deve essere identico.
cerca: cargo test filtro nome singolo test esatto exact eseguire uno
concetto: test.esegui-uno
livello: base
prova: fermo
vedi: rust.test-cargo

Il filtro vale sul percorso completo, per esempio `tests::quadrato_di_tre`.

```bash
cargo test quadrato
cargo test tests::quadrato_di_tre -- --exact
cargo test --test rubrica
```

## Scrivere un test di integrazione {#test-integrazione}
sintassi: tests/nome.rs → use nome_crate::…
cosa: I file nella cartella `tests/` accanto a `src/` sono test di integrazione: ognuno è un crate a sé e può usare solo l’API pubblica della libreria.
cerca: tests cartella integration test integrazione lib.rs crate API pubblica file
livello: medio
prova: fermo
vedi: rust.test-modulo, rust.test-doc

Serve una libreria (`src/lib.rs`): i test di integrazione non possono importare un file `main.rs`.

```rust
// tests/rubrica.rs
use rubrica::cerca;

#[test]
fn trova_anna() {
    assert_eq!(cerca("Anna"), Some("333 000 0101"));
}
```

## Provare gli esempi nei commenti di documentazione {#test-doc}
sintassi: /// ``` … ```
cosa: Il codice dentro un blocco di commento `///` è un doctest: `cargo test` lo compila e lo esegue, quindi la documentazione resta sempre corretta.
cerca: doctest documentazione commento /// esempio cargo test --doc rustdoc
livello: medio
prova: compila
vedi: rust.test-integrazione

Un blocco con `no_run` viene solo compilato e con `ignore` viene saltato.

~~~~rust
/// Raddoppia un numero.
///
/// ```
/// assert_eq!(rubrica::doppio(4), 8);
/// ```
pub fn doppio(x: i32) -> i32 {
    x * 2
}
~~~~

## Misurare la copertura dei test {#test-copertura}
sintassi: cargo llvm-cov
cosa: Lo strumento `cargo-llvm-cov` mostra quali righe sono state eseguite dai test, in terminale o in un rapporto HTML.
cerca: coverage copertura llvm-cov tarpaulin rapporto html righe testate
concetto: test.copertura
livello: avanzato
prova: fermo
vedi: rust.test-cargo

Si installa una volta sola, con `cargo install cargo-llvm-cov`.

```bash
cargo llvm-cov
cargo llvm-cov --html
```
