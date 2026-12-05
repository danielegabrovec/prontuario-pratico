---
argomento: test-bench
titolo: Test e benchmark
intro: Lanciare i test del progetto con cargo test, filtrarli, vederne l’output e conoscere i test di integrazione e i doctest.
---

## Eseguire i test con cargo test {#test}
sintassi: cargo test
cosa: Compila il progetto in modalità test e lancia tre famiglie di prove: i test di unità in `src/`, quelli di integrazione in `tests/` e gli esempi nei commenti di documentazione.
cerca: test eseguire lanciare unit integration doctest risultato ok failed cargo prove
concetto: build.esegui-test
livello: base
vedi: rust.test-cargo, npm.test
prova: sintassi

Se un test fallisce, Cargo esce con un codice diverso da zero.

```bash
cargo test
```

## Eseguire solo alcuni test {#test-filtro}
sintassi: cargo test testo · cargo test percorso::nome -- --exact
cosa: Il testo dopo `cargo test` seleziona i test il cui nome lo contiene, compreso il percorso del modulo. Con `-- --exact` il nome deve coincidere per intero.
cerca: filtro filter nome test singolo uno solo modulo exact selezionare
concetto: test.esegui-uno
livello: base
vedi: rust.test-filtro
prova: sintassi

Il filtro agisce sul nome, e quindi `cargo test somma` esegue anche `somma_negativi`.

```bash
cargo test somma
cargo test tests::somma_due_numeri -- --exact
```

## Vedere l’output dei test con --nocapture {#nocapture}
sintassi: cargo test -- --nocapture
cosa: Di norma Cargo nasconde ciò che un test stampa se il test riesce. Con `--nocapture` (o `--show-output`) `println!` appare subito, utile per capire cosa succede.
cerca: nocapture show-output println stampa output test debug catturato nascosto
livello: base
vedi: cargo.test, cargo.test-threads
prova: sintassi

Le opzioni dopo `--` sono per il programma di test, non per Cargo.

```bash
cargo test -- --nocapture
cargo test -- --show-output
```

## Eseguire i test uno alla volta {#test-threads}
sintassi: cargo test -- --test-threads=1
cosa: Cargo lancia i test in parallelo. Con un solo thread si eseguono in sequenza: serve se i test condividono un file, una porta o un database, e si disturbano a vicenda.
cerca: test-threads sequenza parallelo thread serie ordine condivisione file porta database flaky
livello: medio
vedi: cargo.nocapture
prova: sintassi

Con un thread solo l’output di `--nocapture` esce nell’ordine giusto.

```bash
cargo test -- --test-threads=1
```

## Eseguire i test ignorati {#test-ignored}
sintassi: cargo test -- --ignored · --include-ignored
cosa: I test marcati `#[ignore]` sono saltati di norma, perché lenti o dipendenti dalla rete. Con `--ignored` esegui solo quelli, con `--include-ignored` tutti insieme agli altri.
cerca: ignored ignore test lenti saltati include-ignored rete lunghi eseguire
livello: medio
vedi: rust.test-ignore
prova: sintassi

Nei test lenti scrivi `#[ignore = "motivo"]`: il motivo compare nel resoconto.

```bash
cargo test -- --ignored
cargo test -- --include-ignored
```

## Scrivere i test di unità nello stesso file {#test-unitario}
sintassi: #[cfg(test)] mod tests { #[test] fn ... }
cosa: Un modulo `tests` con `#[cfg(test)]` esiste solo quando lanci `cargo test`: non finisce nel programma. Ogni funzione con `#[test]` è un test.
cerca: unit test cfg(test) mod tests assert_eq modulo test unità src stesso file
livello: base
vedi: rust.test-crea, rust.test-modulo
prova: esegui

Il modulo vede le funzioni private del file con `super::`.

```rust
fn somma(a: i32, b: i32) -> i32 {
    a + b
}

fn main() {
    println!("{}", somma(2, 3));
}

#[cfg(test)]
mod tests {
    #[test]
    fn somma_due_numeri() {
        assert_eq!(super::somma(2, 3), 5);
    }
}
```

```uscita
5
```

## Scrivere un test di integrazione in tests/ {#test-integrazione}
sintassi: tests/nome.rs
cosa: Ogni file nella cartella `tests/` è un programma di test a sé, che usa la libreria come farebbe un altro pacchetto: vede solo ciò che è `pub`. Non serve `#[cfg(test)]`.
cerca: integration tests cartella tests api pubblica libreria file test integrazione lib.rs
livello: medio
vedi: rust.test-integrazione, cargo.test-selezione
prova: fermo

Per provare funzioni di un programma binario, spostale in `src/lib.rs`: i test di integrazione non vedono `main.rs`.

```rust
// tests/api.rs
use rubrica::somma;

#[test]
fn somma_due_numeri() {
    assert_eq!(somma(2, 3), 5);
}
```

## Provare gli esempi nei commenti con i doctest {#doctest}
sintassi: blocco di codice dentro un commento ///
cosa: Il codice scritto in un blocco di un commento `///` viene compilato ed eseguito da `cargo test`: la documentazione resta sempre corretta. Vale solo per le librerie.
cerca: doctest doc test commento documentazione esempio rustdoc /// verifica esempi libreria
livello: medio
vedi: rust.test-doc, rust.doc-commento
prova: fermo

Per un blocco che deve solo compilare usa `no_run`, per uno da non provare `ignore`.

~~~~rust
/// Somma due numeri.
///
/// ```
/// assert_eq!(rubrica::somma(2, 3), 5);
/// ```
pub fn somma(a: i32, b: i32) -> i32 {
    a + b
}
~~~~

## Scegliere quale tipo di test eseguire {#test-selezione}
sintassi: cargo test --lib | --bins | --doc | --test nome
cosa: Con `--lib` provi solo i test di unità della libreria, con `--doc` solo i doctest, con `--test nome` il file `tests/nome.rs`. `--bins` considera i programmi.
cerca: lib doc bins selezionare tipo integrazione unità solo uno opzioni
livello: medio
vedi: cargo.test, cargo.test-integrazione
prova: sintassi

I doctest sono lenti: durante lo sviluppo `cargo test --lib` è più rapido.

```bash
cargo test --lib
cargo test --doc
cargo test --test api
```

## Misurare le prestazioni con cargo bench {#bench}
sintassi: cargo bench [filtro]
cosa: Compila in modalità release ed esegue i benchmark della cartella `benches/`. Con Rust stabile si usa un pacchetto come `criterion`, perché `#[bench]` è disponibile solo su nightly.
cerca: bench benchmark prestazioni criterion misurare velocità tempo benches nightly
livello: avanzato
vedi: cargo.release
prova: sintassi

Per ogni benchmark `criterion` richiede nel `Cargo.toml` una sezione `[[bench]]` con `harness = false`.

```bash
cargo add --dev criterion
cargo bench
cargo bench somma
```
