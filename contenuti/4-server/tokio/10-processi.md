---
argomento: processi
titolo: Processi esterni
intro: Lanciare programmi con tokio::process::Command, leggerne l’uscita e fermarli. Gli esempi usano rustc e sort, presenti su ogni computer con Rust.
---

## Eseguire un comando e catturare l’uscita {#processo-output}
sintassi: Command::new(programma).arg(argomento).output().await?
cosa: Lancia il programma, aspetta che finisca e restituisce un `Output` con `status`, `stdout` e `stderr` come byte.
cerca: Command output stdout stderr eseguire comando esterno catturare risultato
concetto: processo.cattura-output
livello: base
prova: esegui
vedi: tokio.processo-codice, tokio.processo-righe

Per il testo converti i byte con `String::from_utf8_lossy`.

```rust
use tokio::process::Command;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let risultato = Command::new("rustc").arg("--version").output().await?;
    let testo = String::from_utf8_lossy(&risultato.stdout);
    println!("riuscito: {}", risultato.status.success());
    println!("inizia con rustc: {}", testo.starts_with("rustc"));
    Ok(())
}
```

```uscita
riuscito: true
inizia con rustc: true
```

## Leggere il codice di uscita {#processo-codice}
sintassi: Command::new(programma).status().await?.code()
cosa: `status()` esegue il programma e restituisce solo come è finito: `code()` dà il codice di uscita, `success()` dice se è zero.
cerca: status code exit code codice di uscita success fallito Stdio null stderr
concetto: processo.codice-uscita
livello: base
prova: esegui
vedi: tokio.processo-output

`code()` è `None` se il processo è stato terminato da un segnale (Linux e macOS).

```rust
use std::process::Stdio;
use tokio::process::Command;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let stato = Command::new("rustc")
        .arg("--opzione-che-non-esiste")
        .stderr(Stdio::null())
        .status()
        .await?;
    println!("codice: {:?}, successo: {}", stato.code(), stato.success());
    Ok(())
}
```

```uscita
codice: Some(1), successo: false
```

## Leggere l’uscita riga per riga mentre arriva {#processo-righe}
sintassi: .stdout(Stdio::piped()).spawn()? · BufReader::new(child.stdout.take().unwrap()).lines()
cosa: Con `spawn` e `Stdio::piped()` il programma parte e tu ne leggi lo standard output man mano, senza aspettare la fine.
cerca: spawn piped stdout lines streaming riga per riga tempo reale Child
livello: base
prova: esegui
vedi: tokio.io-righe

Per leggerle tutte usa `while let Some(riga) = righe.next_line().await?`; chiama `wait()` alla fine per raccogliere il codice di uscita e liberare il processo.

```rust
use tokio::io::{AsyncBufReadExt, BufReader};
use tokio::process::Command;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let mut figlio = Command::new("rustc")
        .args(["--version", "--verbose"])
        .stdout(std::process::Stdio::piped())
        .spawn()?;
    let mut righe = BufReader::new(figlio.stdout.take().unwrap()).lines();
    let prima = righe.next_line().await?;
    println!("{:?}", prima.map(|riga| riga.starts_with("rustc")));
    figlio.wait().await?;
    Ok(())
}
```

```uscita
Some(true)
```

## Mandare dati allo standard input di un programma {#processo-stdin}
sintassi: .stdin(Stdio::piped()) · child.stdin.take().unwrap().write_all(…)
cosa: Con `Stdio::piped()` anche l’ingresso diventa un flusso: scrivi i dati, chiudi lo stdin con `drop` e leggi il risultato con `wait_with_output`.
cerca: stdin piped write_all wait_with_output sort filtro pipe input programma
livello: medio
prova: esegui
vedi: tokio.processo-output

Senza `drop(stdin)` il programma non vede la fine dell’input e non termina.

```rust
use std::process::Stdio;
use tokio::io::AsyncWriteExt;
use tokio::process::Command;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let mut figlio = Command::new("sort").stdin(Stdio::piped()).stdout(Stdio::piped()).spawn()?;
    let mut ingresso = figlio.stdin.take().unwrap();
    ingresso.write_all(b"Marco\nAnna\nGiulia\n").await?;
    drop(ingresso);
    let uscita = figlio.wait_with_output().await?;
    println!("{:?}", String::from_utf8_lossy(&uscita.stdout).lines().collect::<Vec<_>>());
    Ok(())
}
```

```uscita
["Anna", "Giulia", "Marco"]
```

## Fermare un processo con kill {#processo-kill}
sintassi: child.kill().await?
cosa: Termina il processo figlio e ne aspetta la fine; con `.kill_on_drop(true)` viene fermato anche se dimentichi di farlo.
cerca: kill terminare fermare processo kill_on_drop Child wait interrompere
livello: medio
prova: esegui
vedi: tokio.processo-codice

Un programma che aspetta input, come `sort` con lo stdin aperto, resta in vita finché non lo fermi.

```rust
use std::process::Stdio;
use tokio::process::Command;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let mut figlio = Command::new("sort").stdin(Stdio::piped()).kill_on_drop(true).spawn()?;
    figlio.kill().await?;
    let stato = figlio.wait().await?;
    println!("terminato con successo: {}", stato.success());
    Ok(())
}
```

```uscita
terminato con successo: false
```
