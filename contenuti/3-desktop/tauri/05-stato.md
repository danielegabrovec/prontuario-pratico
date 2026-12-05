---
argomento: stato
titolo: Stato condiviso e percorsi dell’app
intro: Dati condivisi tra comandi con manage e State, AppHandle e cartelle standard dell’applicazione.
---

## Registrare lo stato condiviso {#stato-manage}
sintassi: Builder::manage(valore)
cosa: `manage` affida a Tauri un valore che i comandi potranno ricevere con `State`. Per modificarlo da più comandi avvolgilo in un `Mutex`.
cerca: manage stato condiviso global Mutex Builder registrare dati app state
concetto: asincrono.mutex
livello: base
vedi: tauri.stato-comando, tauri.stato-modifica

Per ogni tipo si può registrare un solo valore: un secondo `manage` dello stesso tipo viene ignorato.

```rust
// src-tauri/src/lib.rs
use std::sync::Mutex;

#[derive(Default)]
struct Rubrica {
    contatti: Vec<String>,
}

pub fn run() {
    tauri::Builder::default()
        .manage(Mutex::new(Rubrica::default()))
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Leggere lo stato in un comando {#stato-comando}
sintassi: fn comando(stato: State<'_, Mutex<Tipo>>)
cosa: Un argomento `State<T>` viene fornito da Tauri. Il tipo `T` deve essere identico a quello registrato con `manage`, `Mutex` compreso.
cerca: State argomento comando lock leggere stato condiviso tipo uguale panic
livello: base
vedi: tauri.stato-manage, tauri.stato-modifica

Un tipo diverso da quello registrato manda in errore la chiamata: controlla `Mutex<Rubrica>` contro `Rubrica`.

```rust
// src-tauri/src/lib.rs
use std::sync::Mutex;
use tauri::State;

#[derive(Default)]
struct Rubrica {
    contatti: Vec<String>,
}

#[tauri::command]
fn conta_contatti(rubrica: State<'_, Mutex<Rubrica>>) -> usize {
    rubrica.lock().unwrap().contatti.len()
}
```

## Modificare lo stato da un comando {#stato-modifica}
sintassi: stato.lock().unwrap().campo = valore
cosa: `lock()` dà accesso esclusivo ai dati: finché la guardia esiste nessun altro comando può leggerli. La guardia si libera a fine blocco.
cerca: lock MutexGuard modificare push scrivere stato mutabile contatore comando
livello: base
vedi: tauri.stato-comando, tauri.stato-async

```rust
// src-tauri/src/lib.rs
use std::sync::Mutex;
use tauri::State;

#[tauri::command]
fn aggiungi_contatto(nome: String, contatti: State<'_, Mutex<Vec<String>>>) -> usize {
    let mut contatti = contatti.lock().unwrap();
    contatti.push(nome);
    contatti.len()
}
```

## Usare lo stato in un comando asincrono {#stato-async}
sintassi: async fn comando(stato: State<'_, Mutex<Tipo>>) -> Result<T, E>
cosa: Un comando `async` con `State` deve restituire `Result`. Non tenere la guardia del `Mutex` standard attraverso un `.await`: il futuro non sarebbe `Send`.
cerca: async State Mutex await guardia Send tokio Mutex comando asincrono errore
livello: medio
vedi: tauri.stato-modifica, tauri.comando-async

Se devi attendere mentre tieni il lock, usa `tokio::sync::Mutex` al posto di `std::sync::Mutex`.

```rust
// src-tauri/src/lib.rs
use std::sync::Mutex;
use tauri::State;

#[tauri::command]
async fn conta(contatti: State<'_, Mutex<Vec<String>>>) -> Result<usize, String> {
    let contatti = contatti.lock().map_err(|e| e.to_string())?;
    Ok(contatti.len())
}
```

## Condividere un contatore senza Mutex {#stato-atomico}
sintassi: .manage(AtomicU32::new(0))
cosa: Per un semplice numero è sufficiente un tipo atomico: non serve il `Mutex`, perché si modifica con `&self`.
cerca: AtomicU32 atomic contatore fetch_add Ordering senza Mutex stato numero
livello: medio
vedi: tauri.stato-manage

```rust
// src-tauri/src/lib.rs
use std::sync::atomic::{AtomicU32, Ordering};

#[tauri::command]
fn incrementa(contatore: tauri::State<'_, AtomicU32>) -> u32 {
    contatore.fetch_add(1, Ordering::SeqCst) + 1
}

pub fn run() {
    tauri::Builder::default()
        .manage(AtomicU32::new(0))
        .invoke_handler(tauri::generate_handler![incrementa])
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Leggere lo stato fuori da un comando {#stato-app-handle}
sintassi: app.state::<Tipo>()
cosa: Con il trait `Manager` ogni `AppHandle`, finestra o `App` può leggere lo stato registrato. `try_state` restituisce `Option` invece di andare in panic.
cerca: Manager state try_state AppHandle thread leggere stato fuori comando setup
livello: medio
vedi: tauri.stato-comando, tauri.stato-setup

`state::<T>()` va in panic se il tipo non è stato registrato; `try_state::<T>()` no.

```rust
// src-tauri/src/lib.rs
use std::sync::Mutex;
use tauri::{AppHandle, Manager};

fn contatti_attuali(app: &AppHandle) -> usize {
    let stato = app.state::<Mutex<Vec<String>>>();
    stato.lock().unwrap().len()
}
```

## Creare lo stato nel setup {#stato-setup}
sintassi: app.manage(valore)
cosa: Se lo stato dipende da qualcosa che c’è solo a runtime (file letti, cartelle dell’app), crealo dentro `setup` e registralo con `app.manage`.
cerca: setup manage stato iniziale runtime caricare avvio inizializzare dati
livello: medio
vedi: tauri.stato-manage, tauri.setup-hook

```rust
// src-tauri/src/lib.rs
use std::sync::Mutex;
use tauri::Manager;

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let contatti = vec!["Anna Bianchi".to_string()];
            app.manage(Mutex::new(contatti));
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Trovare la cartella dei dati dell’app {#percorso-dati}
sintassi: app.path().app_data_dir()
cosa: Restituisce la cartella riservata all’app per i suoi dati, calcolata dall’identificatore in `tauri.conf.json`. Su Windows sta in `AppData\Roaming`.
cerca: app_data_dir PathResolver cartella dati AppData salvare database impostazioni
concetto: web.cartella-dati-app
livello: base
vedi: tauri.percorsi-utente, tauri.percorso-ts

La cartella non viene creata da sola: chiama `std::fs::create_dir_all` prima di scriverci.

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, Manager};

#[tauri::command]
fn cartella_dati(app: AppHandle) -> Result<String, String> {
    let cartella = app.path().app_data_dir().map_err(|e| e.to_string())?;
    Ok(cartella.display().to_string())
}
```

## Trovare documenti, download e home dell’utente {#percorsi-utente}
sintassi: app.path().document_dir()
cosa: `PathResolver` conosce le cartelle standard del sistema: documenti, download, desktop, home, cache, configurazione.
cerca: document_dir download_dir home_dir desktop cartelle standard sistema path resolver
concetto: percorso.cartella-utente
livello: base
vedi: tauri.percorso-dati

Altri metodi: `config_dir`, `cache_dir`, `app_log_dir`, `temp_dir`.

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, Manager};

fn cartelle(app: &AppHandle) -> tauri::Result<()> {
    let percorsi = app.path();
    println!("{:?}", percorsi.document_dir()?);
    println!("{:?}", percorsi.download_dir()?);
    println!("{:?}", percorsi.home_dir()?);
    Ok(())
}
```

## Trovare un file incluso nell’app {#percorso-risorse}
sintassi: app.path().resolve(percorso, BaseDirectory::Resource)
cosa: I file elencati in `bundle.resources` viaggiano con l’app; `resolve` con `BaseDirectory::Resource` dà il loro percorso reale sul computer dell’utente.
cerca: resource_dir resolve BaseDirectory Resource risorse bundle resources file incluso
livello: medio
vedi: tauri.risorse-bundle, tauri.fs-risorse-ts

Nel file di configurazione aggiungi `"bundle": { "resources": ["modelli/*"] }`.

```rust
// src-tauri/src/lib.rs
use std::path::PathBuf;
use tauri::path::BaseDirectory;
use tauri::{AppHandle, Manager};

fn modello_lettera(app: &AppHandle) -> tauri::Result<PathBuf> {
    app.path().resolve("modelli/lettera.txt", BaseDirectory::Resource)
}
```

## Costruire percorsi dalla pagina {#percorso-ts}
sintassi: appDataDir() · join(cartella, nome)
cosa: Il modulo `path` dell’API JavaScript dà le cartelle standard e `join` unisce i pezzi con il separatore giusto per il sistema.
cerca: appDataDir join path @tauri-apps/api/path percorso cartella frontend unire
concetto: percorso.unisci
livello: base
vedi: tauri.percorso-dati

```ts
// src/main.ts
import { appDataDir, join } from '@tauri-apps/api/path'

const cartella = await appDataDir()
const archivio = await join(cartella, 'rubrica.json')
console.log(archivio)
```

## Condividere uno stato di sola lettura {#stato-sola-lettura}
sintassi: Builder::manage(Configurazione { … }) · State<'_, Configurazione>
cosa: Se il valore non cambia dopo l’avvio (configurazione, costanti calcolate) non serve nessun `Mutex`: il comando legge i campi direttamente dallo `State`.
cerca: State manage configurazione immutabile sola lettura senza Mutex costanti stato condiviso
livello: base
vedi: tauri.stato-manage, tauri.stato-atomico

```rust
// src-tauri/src/lib.rs
use tauri::State;

struct Configurazione {
    massimo_contatti: usize,
}

#[tauri::command]
fn limite(config: State<'_, Configurazione>) -> usize {
    config.massimo_contatti
}
// .manage(Configurazione { massimo_contatti: 500 })
```

## Dividere lo stato in più campi indipendenti {#stato-campi-separati}
sintassi: struct Stato { contatti: RwLock<Vec<…>>, ricerche: AtomicU32 }
cosa: Mettere la lock su ogni campo (invece di un solo `Mutex` su tutto) lascia che comandi diversi lavorino insieme. `RwLock` permette molte letture contemporanee e una scrittura alla volta.
cerca: RwLock read write AtomicU32 struct stato campi lock separate letture concorrenti prestazioni
livello: medio
vedi: tauri.stato-comando, tauri.stato-modifica

```rust
// src-tauri/src/lib.rs
use std::sync::{atomic::{AtomicU32, Ordering}, RwLock};
use tauri::State;

#[derive(Default)]
struct Stato {
    contatti: RwLock<Vec<String>>,
    ricerche: AtomicU32,
}

#[tauri::command]
fn cerca(nome: String, stato: State<'_, Stato>) -> bool {
    stato.ricerche.fetch_add(1, Ordering::Relaxed);
    stato.contatti.read().unwrap().contains(&nome)
}
```

## Avviare un’attività in background all’avvio {#task-setup}
sintassi: tauri::async_runtime::spawn(async move { … })
cosa: Nel `setup` non c’è un runtime tokio attivo: `tokio::spawn` va in panico. `tauri::async_runtime::spawn` usa quello di Tauri; passa un clone dell’`AppHandle` per comunicare con la pagina.
cerca: async_runtime spawn setup tokio panic reactor attività background avvio AppHandle
livello: medio
vedi: tauri.setup-hook, tauri.comando-async

```rust
// src-tauri/src/lib.rs
use tauri::Emitter;

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let app = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                let _ = app.emit("avvio-completato", ());
            });
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Eseguire un’operazione a intervalli regolari {#task-periodico}
sintassi: tokio::time::interval(durata) · ritmo.tick().await
cosa: Un ciclo con `interval` dentro un task asincrono esegue un lavoro ogni tot secondi (controllo aggiornamenti, sincronizzazione) e manda i risultati alla pagina con un evento.
cerca: interval tick timer periodico ogni secondi ciclo background sincronizzazione polling async_runtime
concetto: asincrono.ripeti
livello: medio
vedi: tauri.task-setup, tauri.emit-rust

```rust
// src-tauri/src/lib.rs
use std::time::Duration;
use tauri::{AppHandle, Emitter};

fn avvia_orologio(app: AppHandle) {
    tauri::async_runtime::spawn(async move {
        let mut ritmo = tokio::time::interval(Duration::from_secs(30));
        loop {
            ritmo.tick().await;
            let _ = app.emit("sincronizza", ());
        }
    });
}
```

## Fare un lavoro pesante senza bloccare il runtime {#spawn-blocking}
sintassi: tauri::async_runtime::spawn_blocking(|| …).await
cosa: Calcoli lunghi o letture di file grandi dentro una `async fn` bloccano gli altri task. `spawn_blocking` li esegue su un thread dedicato e restituisce un `JoinHandle` da attendere.
cerca: spawn_blocking JoinHandle calcolo pesante cpu bloccante thread dedicato async hash file grande
concetto: asincrono.thread
livello: medio
vedi: tauri.comando-async, tauri.comando-async-attr

```rust
// src-tauri/src/lib.rs
use std::fs;

#[tauri::command]
async fn dimensione_totale(file: Vec<String>) -> Result<u64, String> {
    tauri::async_runtime::spawn_blocking(move || {
        file.iter()
            .map(|f| fs::metadata(f).map(|m| m.len()))
            .sum::<Result<u64, _>>()
    })
    .await
    .map_err(|e| e.to_string())?
    .map_err(|e: std::io::Error| e.to_string())
}
```

## Trovare cartelle di configurazione, cache e log {#cartelle-app}
sintassi: app.path().app_config_dir() · app_cache_dir() · app_log_dir() · app_local_data_dir()
cosa: Ogni cartella ha il suo scopo: la configurazione per le impostazioni, la cache per i dati ricostruibili, i log per i file di registro, i dati locali per ciò che non va sincronizzato tra computer.
cerca: app_config_dir app_cache_dir app_log_dir app_local_data_dir PathResolver cartelle app AppData Local Roaming
concetto: web.cartella-dati-app
livello: medio
vedi: tauri.percorso-dati, tauri.percorsi-utente

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, Manager};

fn mostra_cartelle(app: &AppHandle) -> tauri::Result<()> {
    let percorsi = app.path();
    println!("{}", percorsi.app_config_dir()?.display());
    println!("{}", percorsi.app_cache_dir()?.display());
    println!("{}", percorsi.app_log_dir()?.display());
    println!("{}", percorsi.app_local_data_dir()?.display());
    Ok(())
}
```
