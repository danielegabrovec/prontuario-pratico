---
argomento: prove
titolo: Prove dell’adattatore Tokio
---

## Attività in parallelo {#t-spawn-ok}
cosa: Deve passare ed essere eseguito: con .await il frammento diventa #[tokio::main].
cerca: prova collaudo tokio spawn
prova: esegui

```rust
let attivita = tokio::spawn(async { 12 + 4 });
println!("minuti: {}", attivita.await?);
```

```uscita
minuti: 16
```

## Tipo sbagliato {#t-errore-ko}
cosa: Deve fallire la compilazione.
cerca: prova collaudo tokio errore

```rust
let attivita = tokio::spawn(async { 1 });
let testo: String = attivita.await.unwrap();
println!("{testo}");
```
