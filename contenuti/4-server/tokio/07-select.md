---
argomento: select
titolo: select e join
intro: Aspettare più futuri insieme: il primo che finisce con select!, tutti con join!.
---

## Aspettare il primo che finisce con select! {#select-base}
sintassi: tokio::select! { pattern = futuro => azione, … }
cosa: Avvia più futuri insieme ed esegue il ramo di quello che termina per primo; gli altri vengono distrutti.
cerca: tokio::select macro primo vince race corsa rami futuri annullare Promise.race
concetto: asincrono.prima-che-finisce
livello: base
prova: esegui
vedi: tokio.tempo-sleep

I rami non vincenti non arrivano a termine: ciò che stavano facendo si interrompe.

```rust
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() {
    tokio::select! {
        _ = sleep(Duration::from_millis(20)) => println!("vince il primo"),
        _ = sleep(Duration::from_millis(300)) => println!("vince il secondo"),
    }
}
```

```uscita
vince il primo
```

## Usare il valore del ramo vincente {#select-valore}
sintassi: let risultato = tokio::select! { Some(v) = ricevi.recv() => v, … };
cosa: `select!` è un’espressione: tutti i rami devono dare lo stesso tipo. Il pattern a sinistra può scomporre il risultato del futuro.
cerca: select valore pattern espressione Some recv binding risultato ramo
livello: base
prova: esegui
vedi: tokio.select-base

Se il pattern non corrisponde (per esempio `None`), quel ramo viene escluso e `select!` aspetta gli altri.

```rust
use tokio::sync::mpsc;
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() {
    let (invia, mut ricevi) = mpsc::channel(1);
    invia.send("Anna").await.unwrap();
    let nome = tokio::select! {
        Some(nome) = ricevi.recv() => nome,
        _ = sleep(Duration::from_millis(500)) => "nessuno",
    };
    println!("{nome}");
}
```

```uscita
Anna
```

## Dare la precedenza al primo ramo con biased {#select-biased}
sintassi: tokio::select! { biased; … }
cosa: Normalmente `select!` sceglie a caso fra i rami pronti; con `biased;` li prova nell’ordine in cui sono scritti.
cerca: biased ordine priorità equità random rami pronti select precedenza
livello: avanzato
prova: esegui
vedi: tokio.select-base

Con `biased` metti per primo il ramo di chiusura, così non viene mai trascurato; un ramo sempre pronto in cima, però, fa morire di fame gli altri.

```rust
#[tokio::main]
async fn main() {
    tokio::select! {
        biased;
        _ = async {} => println!("primo ramo"),
        _ = async {} => println!("secondo ramo"),
    }
}
```

```uscita
primo ramo
```

## Che cosa succede ai rami perdenti {#select-cancellazione}
sintassi: tokio::select! { _ = lungo() => …, _ = sleep(…) => … }
cosa: Il futuro perdente viene distrutto: il suo codice si ferma all’ultimo `.await` e i suoi valori locali vengono rilasciati (`Drop`).
cerca: cancellazione cancel safe cancellation safety drop futuro perdente interrotto select annullamento
livello: medio
prova: esegui
vedi: tokio.select-base, tokio.task-abort

Un futuro distrutto a metà può perdere dati: la documentazione di ogni funzione dice se è «cancel safe» (`recv` lo è, `write_all` no).

```rust
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() {
    let lavoro = async {
        sleep(Duration::from_millis(300)).await;
        println!("fine del lavoro");
    };
    tokio::select! {
        _ = sleep(Duration::from_millis(10)) => println!("tempo scaduto"),
        _ = lavoro => {}
    }
    sleep(Duration::from_millis(400)).await;
    println!("il lavoro non è mai finito");
}
```

```uscita
tempo scaduto
il lavoro non è mai finito
```

## Un ciclo che ascolta più fonti {#select-ciclo}
sintassi: loop { tokio::select! { … } }
cosa: Un `loop` con `select!` gestisce messaggi e scadenze insieme; per riusare una scadenza a ogni giro si fissa con `pin!` e si passa `&mut`.
cerca: loop select pin &mut futuro ciclo eventi messaggi timeout riuso Unpin PhantomPinned
livello: base
prova: esegui
vedi: tokio.select-base

Senza `pin!` il passaggio di `&mut fine` non compila, perché `Sleep` non è `Unpin`.

```rust
#[tokio::main]
async fn main() {
    let (invia, mut ricevi) = tokio::sync::mpsc::channel(4);
    invia.send("uno").await.unwrap();
    invia.send("due").await.unwrap();
    let fine = tokio::time::sleep(std::time::Duration::from_millis(100));
    tokio::pin!(fine);
    loop {
        tokio::select! {
            Some(testo) = ricevi.recv() => println!("messaggio {testo}"),
            _ = &mut fine => break,
        }
    }
    println!("tempo finito");
}
```

```uscita
messaggio uno
messaggio due
tempo finito
```

## Il ramo else quando tutti i rami sono esclusi {#select-else}
sintassi: tokio::select! { …, else => azione }
cosa: Il ramo `else` parte quando nessun altro ramo può più vincere, per esempio perché tutti i pattern non corrispondono: è il modo di uscire da un ciclo.
cerca: else select ramo finale canale chiuso None uscire ciclo disabilitato
livello: medio
prova: esegui
vedi: tokio.select-ciclo

Senza `else`, se tutti i rami sono esclusi `select!` va in panico.

```rust
use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (invia, mut ricevi) = mpsc::channel(2);
    invia.send(1).await.unwrap();
    drop(invia);
    loop {
        tokio::select! {
            Some(numero) = ricevi.recv() => println!("ricevuto {numero}"),
            else => break,
        }
    }
    println!("canale chiuso");
}
```

```uscita
ricevuto 1
canale chiuso
```

## Escludere un ramo con una condizione {#select-condizione}
sintassi: pattern = futuro, if condizione => azione
cosa: Dopo una virgola, `if` attiva il ramo solo quando la condizione è vera; se è falsa il ramo resta spento e il suo futuro non viene mai eseguito.
cerca: select if precondizione ramo condizionale disabilitare attivo flag
livello: medio
prova: esegui
vedi: tokio.select-base

La condizione è valutata a ogni giro del ciclo: ideale per spegnere un ramo già esaurito.

```rust
use tokio::time::{Duration, sleep};

#[tokio::main]
async fn main() {
    let attivo = false;
    tokio::select! {
        _ = sleep(Duration::from_millis(10)), if attivo => println!("non parte"),
        _ = sleep(Duration::from_millis(30)) => println!("secondo ramo"),
    }
}
```

```uscita
secondo ramo
```

## Aspettarli tutti insieme con join! {#join-macro}
sintassi: let (a, b) = tokio::join!(futuro_a, futuro_b)
cosa: Fa avanzare più futuri insieme nello stesso task e restituisce una tupla con tutti i risultati, quando sono finiti tutti.
cerca: join macro tupla parallelo aspettare tutti futuri insieme concorrenza stesso task
concetto: asincrono.attendi-tutte
livello: base
prova: esegui
vedi: tokio.joinset-ordine

I futuri di `join!` girano nello stesso task, quindi non sono paralleli su più thread: per quello serve `spawn`.

```rust
use tokio::time::{Duration, sleep};

async fn carica(nome: &str, ms: u64) -> String {
    sleep(Duration::from_millis(ms)).await;
    format!("{nome} caricato")
}

#[tokio::main]
async fn main() {
    let (primo, secondo) = tokio::join!(carica("Anna", 50), carica("Marco", 20));
    println!("{primo}; {secondo}");
}
```

```uscita
Anna caricato; Marco caricato
```

## Fermarsi al primo errore con try_join! {#try-join}
sintassi: tokio::try_join!(futuro_a, futuro_b)
cosa: Come `join!` ma per futuri che restituiscono `Result`: al primo `Err` restituisce quell’errore e distrugge gli altri.
cerca: try_join Result errore primo fallimento join fail fast propagare
concetto: asincrono.attendi-tutte
livello: base
prova: esegui
vedi: tokio.join-macro

Gli errori devono avere lo stesso tipo (o essere convertibili con `From`).

```rust
async fn valida(numero: i32) -> Result<i32, String> {
    if numero > 0 { Ok(numero) } else { Err(format!("{numero} non valido")) }
}

#[tokio::main]
async fn main() {
    match tokio::try_join!(valida(1), valida(-2), valida(3)) {
        Ok(valori) => println!("{valori:?}"),
        Err(errore) => println!("errore: {errore}"),
    }
}
```

```uscita
errore: -2 non valido
```

## Aspettare un elenco di futuri con join_all {#join-all}
sintassi: futures::future::join_all(iteratore_di_futuri).await
cosa: Per un numero di futuri noto solo a runtime: li fa avanzare insieme e restituisce un `Vec` con i risultati, nello stesso ordine di partenza.
cerca: join_all futures vec elenco futuri dinamico iteratore map parallelo
concetto: asincrono.attendi-tutte
livello: medio
prova: esegui
vedi: tokio.join-macro

`join_all` è nel crate `futures`; per molti futuri (migliaia) preferisci `JoinSet` o `FuturesUnordered`.

```rust
use futures::future::join_all;

async fn saluta(nome: &str) -> String {
    format!("Ciao {nome}")
}

#[tokio::main]
async fn main() {
    let nomi = ["Anna", "Marco", "Giulia"];
    let saluti = join_all(nomi.iter().map(|nome| saluta(nome))).await;
    println!("{saluti:?}");
}
```

```uscita
["Ciao Anna", "Ciao Marco", "Ciao Giulia"]
```
