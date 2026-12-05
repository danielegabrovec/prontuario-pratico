---
argomento: prove
titolo: Prove di Slint
---

## Componente con proprietà, callback e run {#t-contatore-ok}
cosa: Deve passare: compilato in prove-slint, eseguito sulla piattaforma senza finestre; run() ritorna da solo.
cerca: prova collaudo slint componente run
prova: esegui

```rust
slint::slint! {
    export component Contatore inherits Window {
        in-out property <int> conteggio: 0;
        callback aumenta();
        aumenta => { conteggio += 1; }
        Text { text: "Conteggio: " + conteggio; }
    }
}

fn main() -> Result<(), slint::PlatformError> {
    let ui = Contatore::new()?;
    ui.invoke_aumenta();
    ui.invoke_aumenta();
    let timer = slint::Timer::default();
    timer.start(slint::TimerMode::SingleShot, std::time::Duration::from_millis(50), || println!("timer"));
    ui.run()?;
    println!("conteggio = {}", ui.get_conteggio());
    Ok(())
}
```

```uscita
timer
conteggio = 2
```

## Proprietà inesistente {#t-proprieta-ko}
cosa: Deve fallire: il compilatore di Slint non trova la proprietà.
cerca: prova collaudo slint errore

```rust
slint::slint! {
    export component Scheda inherits Window {
        Text { testo: "Anna"; }
    }
}

let _ui = Scheda::new().unwrap();
```
