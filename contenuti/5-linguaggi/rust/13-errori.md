---
argomento: errori
titolo: Errori: panic e Result
intro: panic!, Result e Option, l’operatore ?, unwrap e expect, errori personalizzati, Box dyn Error, thiserror e anyhow.
---

## Fermare il programma con panic! {#panic-lancia}
sintassi: panic!("messaggio {}", valore)
cosa: `panic!` interrompe il thread con un messaggio e il programma termina con codice 101; si usa per bug e situazioni che non dovrebbero mai accadere.
cerca: panic panico crash abort terminare errore irrecuperabile exit 101
concetto: errore.lancia
livello: base
atteso: errore
vedi: rust.result-restituisci, rust.result-unwrap-expect

Per gli errori previsti (file mancante, input sbagliato) restituisci un `Result`: il panico è per i bug.

```rust
fn dividi(a: i32, b: i32) -> i32 {
    if b == 0 {
        panic!("divisione per zero: {a} / {b}");
    }
    a / b
}

println!("10 / 2 = {}", dividi(10, 2));
println!("10 / 0 = {}", dividi(10, 0));
println!("non arrivo qui");
```

```uscita
10 / 2 = 5
divisione per zero: 10 / 0
```

## Restituire un risultato o un errore {#result-restituisci}
sintassi: fn f() -> Result<T, E> · Ok(valore) · Err(errore)
cosa: `Result<T, E>` è un enum con due varianti: `Ok` porta il valore, `Err` porta l’errore; il chiamante è obbligato a gestirlo.
cerca: Result Ok Err enum esito successo fallimento errore recuperabile
concetto: errore.risultato
livello: base
vedi: rust.result-match, rust.result-punto-domanda

Ignorare un `Result` non usato produce un avviso del compilatore (`#[must_use]`).

```rust
fn radice(x: f64) -> Result<f64, String> {
    if x < 0.0 {
        Err(format!("{x} è negativo"))
    } else {
        Ok(x.sqrt())
    }
}

println!("{:?}", radice(16.0));
println!("{:?}", radice(-4.0));
```

```uscita
Ok(4.0)
Err("-4 è negativo")
```

## Gestire un Result con match {#result-match}
sintassi: match risultato { Ok(v) => …, Err(e) => … }
cosa: `match` obbliga a trattare entrambi i casi: nel ramo `Ok` hai il valore, nel ramo `Err` l’errore.
cerca: match Ok Err gestire esito if let pattern parse errore
concetto: errore.cattura
livello: base
vedi: rust.result-restituisci, rust.result-unwrap-or

Se ti interessa un caso solo, `if let Ok(v) = risultato { … }` è più corto.

```rust
fn leggi_eta(testo: &str) -> Result<u8, std::num::ParseIntError> {
    testo.trim().parse::<u8>()
}

for testo in ["36", "abc", "300"] {
    match leggi_eta(testo) {
        Ok(eta) => println!("{testo}: età {eta}"),
        Err(e) => println!("{testo}: errore ({e})"),
    }
}
```

```uscita
36: età 36
abc: errore (invalid digit found in string)
300: errore (number too large to fit in target type)
```

## Propagare l’errore con l’operatore ? {#result-punto-domanda}
sintassi: let valore = espressione?;
cosa: `?` estrae il valore da un `Ok`; se trova un `Err` esce subito dalla funzione restituendo quell’errore al chiamante.
cerca: question mark operatore ? propagare errore early return try E0277
concetto: errore.propaga
livello: base
vedi: rust.result-from-errore, rust.result-option-domanda

La funzione che usa `?` deve restituire un `Result` (o un `Option`) con un tipo di errore compatibile.

```rust
use std::num::ParseIntError;

fn somma(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let x: i32 = a.parse()?;
    let y: i32 = b.parse()?;
    Ok(x + y)
}

println!("{:?}", somma("4", "5"));
println!("{:?}", somma("4", "x"));
```

```uscita
Ok(9)
Err(ParseIntError { kind: InvalidDigit })
```

## Usare ? con Option {#result-option-domanda}
sintassi: let valore = opzione?;
cosa: In una funzione che restituisce `Option`, `?` esce con `None` appena trova un `None` e altrimenti estrae il valore dal `Some`.
cerca: Option Some None question mark ? valore assente nth catena
livello: medio
vedi: rust.result-punto-domanda, rust.result-ok-or

Non puoi mescolare `?` su `Option` e `Result` nella stessa funzione senza convertirli con `ok_or`.

```rust
fn iniziale_del_secondo(testo: &str) -> Option<char> {
    let secondo = testo.split_whitespace().nth(1)?;
    secondo.chars().next()
}

println!("{:?}", iniziale_del_secondo("Anna Bianchi"));
println!("{:?}", iniziale_del_secondo("Anna"));
```

```uscita
Some('B')
None
```

## Estrarre il valore con unwrap e expect {#result-unwrap-expect}
sintassi: risultato.unwrap() · risultato.expect("motivo")
cosa: Estraggono il valore da `Ok` o `Some`; se c’è un errore il programma va in panico. `expect` aggiunge un messaggio che spiega l’aspettativa.
cerca: unwrap expect panic Option Result quando usare scorciatoia test prototipo
concetto: variabile.forza-non-nullo
livello: base
atteso: errore
vedi: rust.result-unwrap-or, rust.panic-lancia

Usali nei test, negli esempi veloci o quando l’errore è impossibile; nel codice vero preferisci `?`, `match` o `unwrap_or`.

```rust
let porta: u16 = "8080".parse().expect("la porta deve essere un numero");
println!("porta {porta}");
let rotta = "http".parse::<u16>();
let altra = rotta.expect("la porta deve essere un numero");
println!("{altra}");
```

```uscita
porta 8080
la porta deve essere un numero: ParseIntError { kind: InvalidDigit }
```

## Usare un valore di riserva con un Result {#result-unwrap-or}
sintassi: risultato.unwrap_or(riserva) · unwrap_or_else(|e| …) · unwrap_or_default()
cosa: Se c’è un errore (o `None`) restituiscono un valore alternativo invece di andare in panico; `_else` lo calcola solo quando serve.
cerca: unwrap_or unwrap_or_else unwrap_or_default default fallback riserva Option
concetto: variabile.valore-riserva
livello: base
vedi: rust.result-unwrap-expect, rust.result-ok-or

`unwrap_or(f())` calcola `f()` sempre; con `unwrap_or_else(|| f())` solo se manca il valore.

```rust
let a: i32 = "42".parse().unwrap_or(0);
let b: i32 = "xx".parse().unwrap_or(0);
let c: i32 = "yy".parse().unwrap_or_default();
let d = "zz".parse::<i32>().unwrap_or_else(|e| {
    println!("errore: {e}");
    -1
});
println!("{a} {b} {c} {d}");
```

```uscita
errore: invalid digit found in string
42 0 0 -1
```

## Cambiare il tipo di errore con map_err {#result-map-err}
sintassi: risultato.map_err(|e| nuovo_errore)
cosa: `map_err` trasforma solo l’errore, lasciando intatto il valore `Ok`: serve per aggiungere contesto o unificare i tipi di errore.
cerca: map_err convertire errore contesto messaggio String trasformare Err
livello: medio
vedi: rust.result-from-errore, rust.result-messaggio

Per il caso opposto, cambiare il valore e lasciare l’errore, c’è `map`.

```rust
fn leggi_porta(testo: &str) -> Result<u16, String> {
    testo
        .parse::<u16>()
        .map_err(|e| format!("porta {testo} non valida: {e}"))
}

println!("{:?}", leggi_porta("80"));
println!("{:?}", leggi_porta("grande"));
```

```uscita
Ok(80)
Err("porta grande non valida: invalid digit found in string")
```

## Trasformare un Option in un Result con ok_or {#result-ok-or}
sintassi: opzione.ok_or(errore) · opzione.ok_or_else(|| errore)
cosa: `ok_or` converte `Some(v)` in `Ok(v)` e `None` nell’errore indicato, così puoi usare `?` dove manca un valore.
cerca: ok_or ok_or_else Option Result convertire None errore ricerca find
livello: medio
vedi: rust.result-option-domanda, rust.result-unwrap-or

L’inverso è `risultato.ok()`, che butta l’errore e restituisce un `Option`.

```rust
let rubrica = [("Anna", "333 000 0101"), ("Marco", "333 000 0102")];
let cerca = |nome: &str| {
    rubrica
        .iter()
        .find(|(n, _)| *n == nome)
        .map(|(_, tel)| *tel)
        .ok_or(format!("{nome} non è in rubrica"))
};
println!("{:?}", cerca("Marco"));
println!("{:?}", cerca("Luca"));
```

```uscita
Ok("333 000 0102")
Err("Luca non è in rubrica")
```

## Definire un errore con un enum {#result-enum-errore}
sintassi: enum MioErrore { … } · impl Display · impl Error
cosa: Un `enum` elenca i modi in cui l’operazione può fallire; con `Display` (messaggio) ed `Error` (marcatore) diventa un errore standard.
cerca: custom error errore personalizzato enum Display std::error::Error varianti
concetto: errore.personalizzato
livello: medio
vedi: rust.result-from-errore, rust.result-thiserror

`Error` richiede già `Debug` e `Display`: derivi il primo e scrivi il secondo.

```rust
#[derive(Debug)]
enum ErroreConto {
    SaldoInsufficiente(u32),
    ContoChiuso,
}
impl std::fmt::Display for ErroreConto {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        match self {
            Self::SaldoInsufficiente(m) => write!(f, "mancano {m} euro"),
            Self::ContoChiuso => write!(f, "conto chiuso"),
        }
    }
}
impl std::error::Error for ErroreConto {}
println!("{}", ErroreConto::SaldoInsufficiente(20));
```

```uscita
mancano 20 euro
```

## Convertire gli errori in automatico con From {#result-from-errore}
sintassi: impl From<ErroreEsterno> for MioErrore
cosa: Se il tuo errore implementa `From<E>`, l’operatore `?` converte da solo gli errori `E` nel tuo tipo.
cerca: From ? conversione automatica errore enum wrapper ParseIntError io::Error
livello: medio
vedi: rust.result-enum-errore, rust.result-punto-domanda

Così puoi usare `?` su operazioni di tipo diverso (file, parsing, rete) in una funzione sola.

```rust
use std::num::ParseIntError;

#[derive(Debug)]
enum Errore {
    Numero(ParseIntError),
}
impl From<ParseIntError> for Errore {
    fn from(e: ParseIntError) -> Self {
        Errore::Numero(e)
    }
}
fn doppio(testo: &str) -> Result<i32, Errore> {
    Ok(testo.parse::<i32>()? * 2)
}
println!("{:?} {:?}", doppio("21"), doppio("x"));
```

```uscita
Ok(42) Err(Numero(ParseIntError { kind: InvalidDigit }))
```

## Restituire un errore qualsiasi con dyn Error {#result-box-dyn}
sintassi: fn main() -> Result<(), Box<dyn Error>>
cosa: `Box<dyn Error>` accetta qualunque errore: con `?` funziona senza definire un tipo tuo. Se `main` restituisce `Err`, il programma stampa l’errore ed esce con codice 1.
cerca: Box dyn Error main Result errore generico qualsiasi trait object exit code
livello: base
atteso: errore
vedi: rust.result-anyhow, rust.result-from-errore

È comodo per programmi piccoli; in una libreria meglio un enum, perché il chiamante può distinguere i casi.

```rust
use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let porta: u16 = "8080".parse()?;
    println!("porta {porta}");
    let grande: u16 = "70000".parse()?;
    println!("non arrivo qui {grande}");
    Ok(())
}
```

```uscita
porta 8080
Error: ParseIntError { kind: PosOverflow }
```

## Collegare un errore alla sua causa con source {#result-source}
sintassi: fn source(&self) -> Option<&(dyn Error + 'static)>
cosa: Il metodo `source` di `Error` restituisce l’errore che ha causato quello corrente: permette di risalire la catena fino all’origine.
cerca: source causa catena errori wrapping inner exception cause chain
concetto: errore.causa
livello: avanzato
vedi: rust.result-enum-errore, rust.result-map-err

I programmi che stampano un errore dovrebbero percorrere anche la catena dei `source`.

```rust
use std::error::Error;
#[derive(Debug)]
struct ErroreConfig(std::num::ParseIntError);
impl std::fmt::Display for ErroreConfig {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        write!(f, "configurazione non valida")
    }
}
impl Error for ErroreConfig {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        Some(&self.0)
    }
}
let e = ErroreConfig("x".parse::<u8>().unwrap_err());
println!("{} <- {}", e, e.source().unwrap());
```

```uscita
configurazione non valida <- invalid digit found in string
```

## Leggere il messaggio di un errore {#result-messaggio}
sintassi: println!("{e}") · e.to_string() · println!("{e:?}")
cosa: Un errore ha due forme: `{}` (Display) è il messaggio per l’utente, `{:?}` (Debug) mostra la struttura interna, utile nei log.
cerca: messaggio errore to_string Display Debug stampare e.to_string testo
concetto: errore.messaggio
livello: base
vedi: rust.result-map-err

Per i messaggi all’utente usa `{}`; il Debug è fatto per te sviluppatore.

```rust
let errore = "12x".parse::<i32>().unwrap_err();
println!("{errore}");
println!("{errore:?}");
let testo: String = errore.to_string();
println!("{}", testo.len());
```

```uscita
invalid digit found in string
ParseIntError { kind: InvalidDigit }
29
```

## Definire errori con thiserror {#result-thiserror}
sintassi: #[derive(Error)] #[error("messaggio {0}")]
cosa: Il crate `thiserror` genera `Display`, `Error` e `From` a partire dagli attributi: gli enum di errore diventano molto più corti.
cerca: thiserror crate derive Error attributo error from libreria Cargo.toml
concetto: errore.personalizzato
livello: medio
vedi: rust.result-enum-errore, rust.result-anyhow

Aggiungi la dipendenza con `cargo add thiserror` (nel Cargo.toml: `thiserror = "2"`). È il crate giusto per le librerie.

```rust
use thiserror::Error;

#[derive(Debug, Error)]
enum ErroreRubrica {
    #[error("contatto {0} non trovato")]
    NonTrovato(String),
    #[error("numero non valido: {0}")]
    Numero(#[from] std::num::ParseIntError),
}

let e = ErroreRubrica::NonTrovato("Luca".to_string());
println!("{e}");
let f: ErroreRubrica = "x".parse::<u8>().unwrap_err().into();
println!("{f}");
```

```uscita
contatto Luca non trovato
numero non valido: invalid digit found in string
```

## Gestire gli errori delle applicazioni con anyhow {#result-anyhow}
sintassi: anyhow::Result<T> · .context("messaggio")
cosa: Il crate `anyhow` offre un tipo di errore unico e il metodo `context` per aggiungere spiegazioni a ogni livello: ideale per programmi e strumenti.
cerca: anyhow crate Context with_context bail Result applicazione errore generico Cargo.toml
livello: medio
atteso: errore
vedi: rust.result-box-dyn, rust.result-thiserror

Dipendenza: `anyhow = "1"`. In una libreria usa `thiserror`, così i chiamanti possono distinguere gli errori.

```rust
use anyhow::{Context, Result};

fn carica(percorso: &str) -> Result<String> {
    std::fs::read_to_string(percorso)
        .with_context(|| format!("impossibile leggere {percorso}"))
}

fn main() -> Result<()> {
    let testo = carica("rubrica-che-non-esiste.txt")?;
    println!("{testo}");
    Ok(())
}
```

```uscita
Error: impossibile leggere rubrica-che-non-esiste.txt
```

## Eseguire una pulizia con Drop {#errore-drop}
sintassi: impl Drop for Tipo { fn drop(&mut self) { … } }
cosa: Rust non ha `finally`: `drop` gira da solo quando il valore esce dall’ambito, anche se la funzione termina con un errore.
cerca: Drop RAII pulizia finally chiudere risorsa rilascio scope fine ambito
concetto: errore.risorsa
livello: medio
vedi: rust.result-punto-domanda

I valori vengono rilasciati in ordine inverso rispetto alla dichiarazione.

```rust
struct Connessione(&'static str);

impl Drop for Connessione {
    fn drop(&mut self) {
        println!("chiudo {}", self.0);
    }
}

fn lavora() -> Result<(), String> {
    let _db = Connessione("db");
    Err("guasto".to_string())
}
println!("{:?}", lavora());
```

```uscita
chiudo db
Err("guasto")
```

## Catturare un panico con catch_unwind {#errore-catch-unwind}
sintassi: std::panic::catch_unwind(|| { … })
cosa: `catch_unwind` esegue una closure e restituisce `Err` se va in panico, senza terminare il programma; serve ai confini tra componenti, non per il flusso normale.
cerca: catch_unwind panic catturare panico isolare unwind AssertUnwindSafe
concetto: errore.cattura
livello: avanzato
vedi: rust.panic-lancia

Il messaggio del panico viene comunque scritto sull’errore standard.

```rust
use std::panic;

let esito = panic::catch_unwind(|| {
    let v: Vec<i32> = Vec::new();
    v[3]
});
println!("panico catturato: {}", esito.is_err());
```

```uscita
panico catturato: true
```
