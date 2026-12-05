---
argomento: stato
titolo: Stato condiviso
intro: Dati che tutti i gestori vedono: configurazione, contatori, rubrica in memoria e sottostati con FromRef.
---

## Passare lo stato con with_state {#stato-with-state}
sintassi: Router::new().route(...).with_state(stato)
cosa: `with_state` consegna lo stato ai gestori che lo chiedono con `State<T>`. Il tipo deve implementare `Clone`: ogni richiesta ne riceve una copia.
cerca: with_state state stato struct clone router tipo applicazione dati globali
livello: base
prova: esegui
vedi: axum.estr-state, axum.stato-arc, node.express-app

`with_state` trasforma un `Router<Stato>` in `Router<()>`: solo allora lo puoi passare a `axum::serve`. Se ti dimentichi, il compilatore protesta lì.

```rust
use axum::{Router, body::Body, extract::State, http::Request, routing::get};
use tower::ServiceExt;
#[derive(Clone)]
struct Stato {
    titolo: &'static str,
}
async fn titolo(State(stato): State<Stato>) {
    println!("{}", stato.titolo);
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(titolo)).with_state(Stato { titolo: "Rubrica" });
    app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
Rubrica
```

## Condividere una configurazione con Arc {#stato-arc}
sintassi: State<Arc<Configurazione>>
cosa: `Arc` rende economica la copia dello stato: viene clonato solo il puntatore, non i dati. Va bene per tutto ciò che si legge e non si modifica.
cerca: arc clone puntatore condiviso configurazione sola lettura immutabile rc contatore riferimenti
livello: base
prova: esegui
vedi: axum.stato-with-state, axum.stato-mutex

```rust
use axum::{Router, body::Body, extract::State, http::Request, routing::get};
use std::sync::Arc;
use tower::ServiceExt;
struct Config {
    nome: String,
    max_contatti: usize,
}
#[tokio::main]
async fn main() {
    let config = Arc::new(Config { nome: "Rubrica".into(), max_contatti: 8 });
    let mostra = |State(c): State<Arc<Config>>| async move { println!("{} (max {})", c.nome, c.max_contatti) };
    let app = Router::new().route("/", get(mostra)).with_state(config);
    app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
Rubrica (max 8)
```

## Modificare lo stato con un Mutex {#stato-mutex}
sintassi: State<Arc<Mutex<Tipo>>> · stato.lock().unwrap()
cosa: Per dati che cambiano metti un `Mutex` dentro l’`Arc`: `lock()` dà accesso esclusivo finché la guardia non esce dall’ambito.
cerca: mutex lock arc modificare stato condiviso guardia std future cannot be sent
concetto: asincrono.mutex
livello: base
prova: esegui
vedi: axum.stato-mutex-tokio, axum.ricetta-crud, tokio.mutex-std

Con il `Mutex` di `std` non tenere la guardia attraverso un `.await`: il gestore non sarebbe più `Send` e non compila.

```rust
use axum::{Router, body::Body, extract::State, http::Request, routing::post};
use std::sync::{Arc, Mutex};
use tower::ServiceExt;
async fn aggiungi(State(nomi): State<Arc<Mutex<Vec<String>>>>) {
    let mut nomi = nomi.lock().unwrap();
    nomi.push("Anna Bianchi".to_string());
    println!("{} contatti", nomi.len());
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", post(aggiungi)).with_state(Arc::new(Mutex::new(Vec::new())));
    for _ in 0..2 {
        app.clone().oneshot(Request::post("/").body(Body::empty()).unwrap()).await.unwrap();
    }
}
```

```uscita
1 contatti
2 contatti
```

## Tenere il lock attraverso un await {#stato-mutex-tokio}
sintassi: tokio::sync::Mutex · stato.lock().await
cosa: La guardia del `Mutex` di Tokio si può tenere attraverso un `.await` (una query al database, una chiamata di rete). Il lock si prende con `lock().await`.
cerca: tokio mutex lock await asincrono guardia attraversare send database sleep
livello: medio
prova: esegui
vedi: axum.stato-mutex, tokio.mutex-tokio

Se dentro il blocco non c’è nessun `.await`, il `Mutex` di `std` è più semplice e più veloce.

```rust
use axum::{Router, body::Body, extract::State, http::Request, routing::post};
use std::sync::Arc;
use tokio::{sync::Mutex, time::{Duration, sleep}};
use tower::ServiceExt;
async fn aggiorna(State(contatore): State<Arc<Mutex<u32>>>) {
    let mut valore = contatore.lock().await;
    sleep(Duration::from_millis(10)).await;
    *valore += 1;
    println!("valore {valore}");
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", post(aggiorna)).with_state(Arc::new(Mutex::new(0)));
    app.oneshot(Request::post("/").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
valore 1
```

## Molti lettori e pochi scrittori con RwLock {#stato-rwlock}
sintassi: Arc<RwLock<Tipo>> · stato.read() · stato.write()
cosa: `RwLock` permette a più richieste di leggere insieme e blocca tutti solo quando qualcuno scrive. Conviene se si legge molto più di quanto si scriva.
cerca: rwlock read write lettori scrittori hashmap lettura concorrente cache std
livello: medio
prova: esegui
vedi: axum.stato-mutex

Un `RwLock` non è sempre più veloce di un `Mutex`: con pochi lettori e sezioni brevissime il `Mutex` può vincere.

```rust
use axum::{Router, body::Body, extract::State, http::Request, routing::get};
use std::{collections::HashMap, sync::{Arc, RwLock}};
use tower::ServiceExt;
type Rubrica = Arc<RwLock<HashMap<&'static str, &'static str>>>;
async fn telefono(State(rubrica): State<Rubrica>) {
    println!("{:?}", rubrica.read().unwrap().get("Anna Bianchi"));
}
#[tokio::main]
async fn main() {
    let rubrica = Rubrica::default();
    rubrica.write().unwrap().insert("Anna Bianchi", "333 000 0101");
    let app = Router::new().route("/", get(telefono)).with_state(rubrica);
    app.oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
Some("333 000 0101")
```

## Contare le richieste con un contatore atomico {#stato-atomico}
sintassi: Arc<AtomicUsize> · contatore.fetch_add(1, Ordering::Relaxed)
cosa: Per un semplice numero non serve il `Mutex`: `AtomicUsize` si incrementa da più thread senza bloccare niente.
cerca: atomic atomico contatore visite fetch_add ordering relaxed senza lock numero contare
livello: medio
prova: esegui
vedi: axum.stato-mutex, tokio.contatore-atomico

`Ordering::Relaxed` va bene per un contatore isolato; se il numero deve ordinare altre letture serve un ordinamento più forte (`Acquire`/`Release` o `SeqCst`).

```rust
use axum::{Router, body::Body, extract::State, http::Request, routing::get};
use std::sync::{Arc, atomic::{AtomicUsize, Ordering}};
use tower::ServiceExt;
async fn visita(State(visite): State<Arc<AtomicUsize>>) {
    visite.fetch_add(1, Ordering::Relaxed);
}
#[tokio::main]
async fn main() {
    let visite = Arc::new(AtomicUsize::new(0));
    let app = Router::new().route("/", get(visita)).with_state(visite.clone());
    for _ in 0..3 {
        app.clone().oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
    }
    println!("visite: {}", visite.load(Ordering::Relaxed));
}
```

```uscita
visite: 3
```

## Estrarre una parte dello stato con FromRef {#stato-fromref}
sintassi: impl FromRef<StatoApp> for Parte { fn from_ref(stato: &StatoApp) -> Parte }
cosa: Con `FromRef` un gestore chiede solo la parte dello stato che gli serve, senza conoscere la struct intera.
cerca: fromref sottostato parte stato extract state sub-state from_ref convertire riferimento
livello: medio
prova: esegui
vedi: axum.stato-fromref-derive

Meglio un tipo tuo (`struct Titolo(String)`) di una `String` nuda: se hai più stringhe nello stato non si distinguono.

```rust
use axum::{Router, body::Body, extract::{FromRef, State}, http::Request, routing::get};
use tower::ServiceExt;
#[derive(Clone)]
struct StatoApp {
    titolo: String,
}
impl FromRef<StatoApp> for String {
    fn from_ref(stato: &StatoApp) -> String { stato.titolo.clone() }
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|State(t): State<String>| async move { println!("{t}") }));
    app.with_state(StatoApp { titolo: "Rubrica".into() }).oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
Rubrica
```

## Derivare FromRef per ogni campo dello stato {#stato-fromref-derive}
sintassi: #[derive(Clone, FromRef)] struct StatoApp { campo: Tipo }
cosa: `#[derive(FromRef)]` scrive un `FromRef` per ogni campo: i gestori chiedono `State<Tipo>` per il campo che vogliono. Serve la funzione `macros`.
cerca: derive fromref macro campi stato sottostati macros feature struct estrarre
livello: medio
prova: esegui
vedi: axum.stato-fromref

Due campi dello stesso tipo non si possono distinguere: avvolgili in tipi diversi.

```rust
use axum::{Router, body::Body, extract::{FromRef, State}, http::Request, routing::get};
use tower::ServiceExt;
#[derive(Clone)]
struct Titolo(&'static str);
#[derive(Clone, FromRef)]
struct StatoApp {
    titolo: Titolo,
    massimo: usize,
}
#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|State(t): State<Titolo>, State(max): State<usize>| async move { println!("{} {max}", t.0) }));
    app.with_state(StatoApp { titolo: Titolo("Rubrica"), massimo: 8 }).oneshot(Request::get("/").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
Rubrica 8
```

## Dividere le rotte in moduli con lo stesso stato {#stato-router-modulo}
sintassi: fn contatti() -> Router<Stato> · Router::new().merge(contatti()).with_state(stato)
cosa: Una funzione che restituisce `Router<Stato>` raccoglie le rotte di un tema. Lo stato si fornisce una sola volta, sul router finale.
cerca: modulo router stato funzione organizzare file separati merge nest tipo router generico
livello: medio
prova: esegui
vedi: axum.rotte-merge, axum.stato-with-state

Chiamare `with_state` dentro la funzione modulo obbligherebbe a ripeterlo ovunque: lascia il router come `Router<Stato>`.

```rust
use axum::{Router, body::Body, extract::State, http::Request, routing::get};
use std::sync::Arc;
use tower::ServiceExt;
fn contatti() -> Router<Arc<String>> {
    Router::new().route("/contatti", get(|State(nome): State<Arc<String>>| async move { println!("rubrica {nome}") }))
}
#[tokio::main]
async fn main() {
    let app = Router::new().merge(contatti()).with_state(Arc::new("Anna".to_string()));
    app.oneshot(Request::get("/contatti").body(Body::empty()).unwrap()).await.unwrap();
}
```

```uscita
rubrica Anna
```
