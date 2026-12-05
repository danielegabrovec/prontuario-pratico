---
argomento: da-rust
titolo: Interazione con il codice Rust
intro: Riferimenti deboli alla finestra, aggiornare la UI da un thread, timer e gestione delle finestre dal Rust.
---

## Usare la finestra dentro una chiusura {#as-weak}
sintassi: let debole = finestra.as_weak();  …  debole.unwrap()
cosa: `as_weak()` dà un riferimento debole alla finestra. Si copia nella chiusura del callback; dentro, `unwrap()` lo trasforma in finestra per leggere e scrivere le proprietà.
cerca: as_weak Weak upgrade unwrap chiusura closure riferimento debole ciclo capture move
livello: medio
prova: compila
vedi: slint.upgrade-in-event-loop, slint.callback-rust, rust.closure-move

Catturare la finestra stessa nella chiusura crea un ciclo di riferimenti e la finestra non viene mai liberata: per questo si usa il `Weak`.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window {
        in-out property <int> conta; callback premuto(); TouchArea { clicked => { root.premuto(); } }
    }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    let debole = finestra.as_weak();
    finestra.on_premuto(move || {
        let ui = debole.unwrap();
        ui.set_conta(ui.get_conta() + 1);
    });
    finestra.run().unwrap();
}
```

## Aggiornare la finestra da un altro thread {#upgrade-in-event-loop}
sintassi: debole.upgrade_in_event_loop(|ui| …)
cosa: La finestra vive nel thread principale. Da un thread di lavoro si tiene il `Weak` e si chiama `upgrade_in_event_loop`: la chiusura viene eseguita nel thread della UI.
cerca: upgrade_in_event_loop thread spawn aggiornare interfaccia lavoro sfondo Weak Send ui thread principale
concetto: gui.lavoro-lungo
livello: medio
prova: compila
vedi: slint.as-weak, slint.invoke-from-event-loop, rust.thread-spawn

Il risultato è un `Result`: è un errore solo se il ciclo degli eventi non c’è più, e di solito lo si ignora con `.ok()`. Se la finestra non esiste più, la chiusura non viene eseguita.

```rust
use std::{thread, time::Duration};
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window { in property <string> stato: "In attesa"; Text { text: root.stato; } }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    let debole = finestra.as_weak();
    thread::spawn(move || {
        thread::sleep(Duration::from_secs(2));
        debole.upgrade_in_event_loop(|ui| ui.set_stato("Fatto".into())).ok();
    });
    finestra.run().unwrap();
}
```

## Eseguire codice nel thread della UI {#invoke-from-event-loop}
sintassi: slint::invoke_from_event_loop(|| …)
cosa: Accoda una chiusura nel ciclo degli eventi, da qualsiasi thread. A differenza di `upgrade_in_event_loop` la chiusura non riceve la finestra: tu usi un `Weak` copiato dentro.
cerca: invoke_from_event_loop thread coda eventi ui thread callback sicuro cross thread Send
livello: avanzato
prova: compila
vedi: slint.upgrade-in-event-loop, slint.as-weak

Dentro la chiusura `debole.unwrap()` è sicuro perché gira nel thread della UI; chiamato da un altro thread va in panico.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window { in property <int> risultato; Text { text: root.risultato; } }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    let debole = finestra.as_weak();
    std::thread::spawn(move || {
        let risultato = 6 * 7;
        slint::invoke_from_event_loop(move || debole.unwrap().set_risultato(risultato)).unwrap();
    });
    finestra.run().unwrap();
}
```

## Eseguire codice a intervalli con Timer {#timer}
sintassi: let timer = Timer::default(); timer.start(TimerMode::Repeated, durata, || …)
cosa: `slint::Timer` richiama una chiusura a intervalli regolari nel thread della UI, senza thread propri. Il timer si ferma quando la variabile che lo contiene viene eliminata.
cerca: Timer start TimerMode Repeated intervallo ripetere periodico orologio contatore tick stop restart
concetto: web.timer
livello: medio
prova: compila
vedi: slint.timer-singolo, slint.as-weak, qt.timer-periodico, rust.time-duration

Tieni il `Timer` in una variabile che vive quanto la finestra: se lo lasci cadere subito, non scatta mai.

```rust
use std::time::Duration;
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window { in-out property <int> secondi; Text { text: "Secondi: " + root.secondi; } }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    let debole = finestra.as_weak();
    let timer = slint::Timer::default();
    timer.start(slint::TimerMode::Repeated, Duration::from_secs(1), move || {
        let ui = debole.unwrap();
        ui.set_secondi(ui.get_secondi() + 1);
    });
    finestra.run().unwrap();
}
```

## Eseguire codice una volta dopo un ritardo {#timer-singolo}
sintassi: Timer::single_shot(durata, || …)
cosa: `single_shot` esegue la chiusura una sola volta dopo il tempo indicato, nel thread della UI. Non serve conservare il timer: è comodo per nascondere un messaggio.
cerca: single_shot ritardo dopo attesa una volta timeout nascondere messaggio delay Timer singolo
concetto: asincrono.ritardo
livello: base
prova: compila
vedi: slint.timer, slint.as-weak, qt.timer-singolo

Per poterlo annullare crea un `Timer` e usa `start` con `TimerMode::SingleShot`.

```rust
use std::time::Duration;
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window { in-out property <string> messaggio: "Salvataggio…"; Text { text: root.messaggio; } }
}
fn main() {
    let finestra = Finestra::new().unwrap();
    let debole = finestra.as_weak();
    slint::Timer::single_shot(Duration::from_secs(2), move || {
        debole.unwrap().set_messaggio("Salvato".into());
    });
    finestra.run().unwrap();
}
```

## Mostrare, nascondere e gestire più finestre {#mostra-nascondi}
sintassi: finestra.show() · finestra.hide() · slint::run_event_loop()
cosa: `run()` mostra una finestra e ferma il codice finché non si chiude. Con più finestre chiama `show()` su ognuna e poi `slint::run_event_loop()`; `hide()` chiude.
cerca: show hide run_event_loop quit_event_loop più finestre secondaria aprire chiudere window ciclo eventi
concetto: web.finestra
livello: medio
prova: compila
vedi: slint.run-finestra, slint.finestra-radice, qt.finestra-qwidget

`run_event_loop` termina quando si chiude l’ultima finestra; per tenere vivo il programma (per esempio con un’icona di sistema) usa `run_event_loop_until_quit`.

```rust
slint::slint! {
    #[edition = "1.19"]
    export component Finestra inherits Window { Text { text: "Ciao"; } }
}
fn main() -> Result<(), slint::PlatformError> {
    let principale = Finestra::new()?;
    let secondaria = Finestra::new()?;
    principale.show()?;
    secondaria.show()?;
    slint::run_event_loop()
}
```
