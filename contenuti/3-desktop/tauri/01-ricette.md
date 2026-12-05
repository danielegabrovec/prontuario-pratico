---
argomento: ricette
titolo: Ricette pronte
intro: Compiti completi di un’app Tauri: comandi, impostazioni, progressi, stato, finestre, menu, database ed esportazione.
---

## Chiamare un comando Rust e ricevere un risultato {#ricetta-comando}
tipo: ricetta
cosa: Un comando Rust calcola le statistiche della rubrica e la pagina le riceve come oggetto tipizzato.
cerca: invoke comando risultato struct serde statistiche frontend backend esempio completo
concetto: web.comunicazione-nativa
livello: base
vedi: tauri.comando-minimo, tauri.invoke-tipi

### 1. Definire il comando e il tipo di risposta
cosa: La struct derivata da `Serialize` diventa un oggetto JSON nella pagina.

```rust
#[derive(Serialize)]
struct Statistiche {
    totale: usize,
    con_email: usize,
}
```

### 2. Registrare il comando
cosa: `generate_handler!` elenca i comandi che la pagina può chiamare.

```rust
tauri::Builder::default().invoke_handler(tauri::generate_handler![statistiche_rubrica])
```

### 3. Chiamarlo dalla pagina
cosa: Il tipo generico di `invoke` descrive la risposta; i nomi dei campi restano quelli del Rust.

```ts
import { invoke } from '@tauri-apps/api/core'

interface Statistiche {
  totale: number
  con_email: number
}

const s = await invoke<Statistiche>('statistiche_rubrica')
console.log(`${s.con_email} contatti su ${s.totale} hanno un’email`)
```

### Completo

```rust
// src-tauri/src/lib.rs
use serde::Serialize;

#[derive(Serialize)]
struct Statistiche {
    totale: usize,
    con_email: usize,
    citta: Vec<String>,
}

#[tauri::command]
fn statistiche_rubrica() -> Statistiche {
    let contatti = [
        ("Anna Bianchi", Some("anna@example.com"), "Roma"),
        ("Marco Conti", Some("marco@example.com"), "Milano"),
        ("Davide Marini", None, "Roma"),
    ];
    let mut citta: Vec<String> = contatti.iter().map(|c| c.2.to_string()).collect();
    citta.sort();
    citta.dedup();
    Statistiche {
        totale: contatti.len(),
        con_email: contatti.iter().filter(|c| c.1.is_some()).count(),
        citta,
    }
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![statistiche_rubrica])
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Salvare le impostazioni in un file JSON {#ricetta-impostazioni}
tipo: ricetta
cosa: Due comandi leggono e scrivono `impostazioni.json` nella cartella di configurazione dell’app, senza plugin.
cerca: impostazioni tema lingua file json app_config_dir serde salvare preferenze configurazione utente
concetto: web.salva-locale
livello: medio
vedi: tauri.percorso-dati, tauri.store-ts

### 1. Trovare il file
cosa: `app_config_dir` dà la cartella dell’app; va creata se non esiste.

```rust
let cartella = app.path().app_config_dir().map_err(|e| e.to_string())?;
fs::create_dir_all(&cartella).map_err(|e| e.to_string())?;
```

### 2. Leggere con valori predefiniti
cosa: Al primo avvio il file non c’è: il comando restituisce le impostazioni di partenza.

```rust
if !file.exists() {
    return Ok(Impostazioni { tema: "chiaro".into(), lingua: "it".into() });
}
```

### 3. Usarle dalla pagina
cosa: La pagina legge all’avvio e salva a ogni modifica.

```ts
import { invoke } from '@tauri-apps/api/core'

const impostazioni = await invoke<{ tema: string; lingua: string }>('leggi_impostazioni')
await invoke('salva_impostazioni', { impostazioni: { ...impostazioni, tema: 'scuro' } })
```

### Completo

```rust
// src-tauri/src/lib.rs
use serde::{Deserialize, Serialize};
use std::{fs, path::PathBuf};
use tauri::{AppHandle, Manager};

#[derive(Serialize, Deserialize)]
struct Impostazioni {
    tema: String,
    lingua: String,
}

fn file_impostazioni(app: &AppHandle) -> Result<PathBuf, String> {
    let cartella = app.path().app_config_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&cartella).map_err(|e| e.to_string())?;
    Ok(cartella.join("impostazioni.json"))
}

#[tauri::command]
fn leggi_impostazioni(app: AppHandle) -> Result<Impostazioni, String> {
    let file = file_impostazioni(&app)?;
    if !file.exists() {
        return Ok(Impostazioni { tema: "chiaro".into(), lingua: "it".into() });
    }
    let testo = fs::read_to_string(file).map_err(|e| e.to_string())?;
    serde_json::from_str(&testo).map_err(|e| e.to_string())
}

#[tauri::command]
fn salva_impostazioni(app: AppHandle, impostazioni: Impostazioni) -> Result<(), String> {
    let file = file_impostazioni(&app)?;
    let testo = serde_json::to_string_pretty(&impostazioni).map_err(|e| e.to_string())?;
    fs::write(file, testo).map_err(|e| e.to_string())
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![leggi_impostazioni, salva_impostazioni])
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Aprire un file con una finestra di dialogo {#ricetta-apri-file}
tipo: ricetta
cosa: L’utente sceglie un file di testo con il dialogo di sistema e la pagina ne mostra il contenuto.
cerca: dialog open fs readTextFile file testo scegliere aprire plugin capability permessi
concetto: web.dialogo-file
livello: medio
vedi: tauri.dialog-apri-ts, tauri.fs-leggi-ts

### 1. Installare i plugin
cosa: Servono `dialog` per la finestra e `fs` per leggere il file.

```bash
npm run tauri add dialog
npm run tauri add fs
```

### 2. Dare i permessi
cosa: Il file scelto con `open` entra da solo nello scope di `fs` per la sessione: serve solo il permesso di lettura.

```json
{
  "identifier": "default",
  "windows": ["main"],
  "permissions": ["core:default", "dialog:default", "fs:allow-read-text-file"]
}
```

### 3. Scegliere e leggere
cosa: `open` restituisce il percorso o `null`; `readTextFile` ne legge il testo.

```ts
import { open } from '@tauri-apps/plugin-dialog'
import { readTextFile } from '@tauri-apps/plugin-fs'

const percorso = await open({ filters: [{ name: 'Testo', extensions: ['txt', 'md'] }] })
if (percorso) {
  console.log(await readTextFile(percorso))
}
```

### Completo

```rust
// src-tauri/src/lib.rs
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Mostrare i progressi di un lavoro lungo {#ricetta-progressi}
tipo: ricetta
cosa: Un comando avvia un thread che invia eventi di avanzamento e la pagina aggiorna una barra.
cerca: progress barra avanzamento thread emit listen importazione evento lavoro lungo sleep
concetto: web.evento-nativo
livello: medio
vedi: tauri.emit-rust, tauri.listen-ts, tauri.canale-progressi

### 1. Lanciare il lavoro in un thread
cosa: Il comando torna subito; il lavoro continua nel thread con una copia di `AppHandle`.

```rust
thread::spawn(move || {
    // lavoro lungo
});
```

### 2. Inviare i progressi
cosa: A ogni passo `emit` manda un payload con lo stato.

```rust
app.emit("importazione", Avanzamento { fatti, totale }).ok();
```

### 3. Ascoltare nella pagina
cosa: `listen` aggiorna la barra; `smetti()` chiude l’ascolto a fine lavoro.

```ts
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'

const barra = document.querySelector('progress') as HTMLProgressElement
const smetti = await listen<{ fatti: number; totale: number }>('importazione', (e) => {
  barra.max = e.payload.totale
  barra.value = e.payload.fatti
})
await listen('importazione-finita', () => smetti())
await invoke('importa_contatti')
```

### Completo

```rust
// src-tauri/src/lib.rs
use serde::Serialize;
use std::{thread, time::Duration};
use tauri::{AppHandle, Emitter};

#[derive(Clone, Serialize)]
struct Avanzamento {
    fatti: u32,
    totale: u32,
}

#[tauri::command]
fn importa_contatti(app: AppHandle) {
    thread::spawn(move || {
        let totale = 5;
        for fatti in 1..=totale {
            thread::sleep(Duration::from_millis(300));
            app.emit("importazione", Avanzamento { fatti, totale }).ok();
        }
        app.emit("importazione-finita", ()).ok();
    });
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![importa_contatti])
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Tenere una rubrica in memoria con lo stato {#ricetta-rubrica-stato}
tipo: ricetta
cosa: Tre comandi (elenca, aggiungi, elimina) condividono una rubrica protetta da un `Mutex`.
cerca: Mutex State manage rubrica crud elenco aggiungi elimina memoria stato condiviso contatti
concetto: asincrono.mutex
livello: medio
vedi: tauri.stato-manage, tauri.stato-modifica

### 1. Definire lo stato
cosa: Un contatore degli id e il vettore dei contatti, dentro un `Mutex`.

```rust
#[derive(Default)]
struct Rubrica {
    prossimo_id: u32,
    contatti: Vec<Contatto>,
}
```

### 2. Registrarlo
cosa: `manage` mette la rubrica a disposizione di tutti i comandi.

```rust
.manage(Mutex::new(Rubrica::default()))
```

### 3. Usarlo dalla pagina
cosa: Ogni chiamata passa dal `Mutex`: nessun comando vede la rubrica a metà.

```ts
import { invoke } from '@tauri-apps/api/core'

await invoke('aggiungi', { nome: 'Giulia Amato', email: 'giulia@example.com' })
console.log(await invoke('elenca'))
```

### Completo

```rust
// src-tauri/src/lib.rs
use serde::Serialize;
use std::sync::Mutex;
use tauri::State;

#[derive(Clone, Serialize)]
struct Contatto {
    id: u32,
    nome: String,
    email: String,
}

#[derive(Default)]
struct Rubrica {
    prossimo_id: u32,
    contatti: Vec<Contatto>,
}

#[tauri::command]
fn elenca(rubrica: State<'_, Mutex<Rubrica>>) -> Vec<Contatto> {
    rubrica.lock().unwrap().contatti.clone()
}

#[tauri::command]
fn aggiungi(nome: String, email: String, rubrica: State<'_, Mutex<Rubrica>>) -> Contatto {
    let mut r = rubrica.lock().unwrap();
    r.prossimo_id += 1;
    let contatto = Contatto { id: r.prossimo_id, nome, email };
    r.contatti.push(contatto.clone());
    contatto
}

#[tauri::command]
fn elimina(id: u32, rubrica: State<'_, Mutex<Rubrica>>) -> Result<(), String> {
    let mut r = rubrica.lock().unwrap();
    let prima = r.contatti.len();
    r.contatti.retain(|c| c.id != id);
    if r.contatti.len() == prima {
        return Err(format!("contatto {id} non trovato"));
    }
    Ok(())
}

pub fn run() {
    tauri::Builder::default()
        .manage(Mutex::new(Rubrica::default()))
        .invoke_handler(tauri::generate_handler![elenca, aggiungi, elimina])
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Usare un database SQLite con il plugin sql {#ricetta-sqlite}
tipo: ricetta
cosa: Lo schema nasce con una migrazione nel Rust e la pagina inserisce e legge i contatti con SQL.
cerca: sqlite plugin-sql migrazioni database locale contatti insert select persistenza dati
concetto: dbcodice.connetti
livello: avanzato
vedi: tauri.sql-ts, tauri.sql-select-ts, tauri.sql-migrazioni

### 1. Aggiungere il plugin
cosa: Il comando installa crate e pacchetto; nel `Cargo.toml` va attivata la funzione `sqlite`.

```bash
npm run tauri add sql
```

### 2. Creare la tabella con una migrazione
cosa: La migrazione 1 gira una sola volta, alla prima apertura del database.

```rust
Migration {
    version: 1,
    description: "crea_contatti",
    sql: "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT);",
    kind: MigrationKind::Up,
}
```

### 3. Dare i permessi
cosa: `sql:default` consente di aprire il database e leggere; per scrivere serve `sql:allow-execute`.

```json
{
  "identifier": "default",
  "windows": ["main"],
  "permissions": ["core:default", "sql:default", "sql:allow-execute"]
}
```

### 4. Scrivere e leggere dalla pagina
cosa: Gli stessi parametri `$1`, `$2` evitano di incollare i valori nel testo SQL.

```ts
import Database from '@tauri-apps/plugin-sql'

const db = await Database.load('sqlite:rubrica.db')
await db.execute('INSERT INTO contatti (nome, email) VALUES ($1, $2)', ['Luca Ferri', 'luca@example.com'])
console.log(await db.select('SELECT * FROM contatti'))
```

### Completo

```rust
// src-tauri/src/lib.rs
use tauri_plugin_sql::{Builder, Migration, MigrationKind};

pub fn run() {
    let migrazioni = vec![Migration {
        version: 1,
        description: "crea_contatti",
        sql: "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT);",
        kind: MigrationKind::Up,
    }];
    tauri::Builder::default()
        .plugin(Builder::default().add_migrations("sqlite:rubrica.db", migrazioni).build())
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Aprire una finestra secondaria con i dettagli {#ricetta-finestra-dettaglio}
tipo: ricetta
cosa: Un comando apre una seconda finestra con i dettagli; se esiste già, la porta in primo piano e le manda il nuovo contatto.
cerca: finestra secondaria dettaglio WebviewWindowBuilder emit_to get_webview_window query string label
concetto: web.finestra
livello: medio
vedi: tauri.finestra-builder, tauri.emit-finestra, tauri.finestra-trova

### 1. Controllare se la finestra esiste
cosa: `get_webview_window` con l’etichetta evita di aprire due finestre uguali.

```rust
if let Some(finestra) = app.get_webview_window("dettaglio") {
    finestra.set_focus().map_err(|e| e.to_string())?;
}
```

### 2. Crearla con l’id nell’indirizzo
cosa: L’id va nella query string: la pagina lo legge appena si apre, senza rischiare di perdere un evento.

```rust
let pagina = WebviewUrl::App(format!("dettaglio.html?id={id}").into());
```

### 3. Leggere l’id nella pagina
cosa: `URLSearchParams` estrae l’id; un evento successivo lo aggiorna se la finestra è già aperta.

```ts
import { listen } from '@tauri-apps/api/event'

const id = new URLSearchParams(location.search).get('id')
console.log('contatto', id)
await listen<number>('contatto-scelto', (e) => console.log('contatto', e.payload))
```

### Completo

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, Emitter, Manager, WebviewUrl, WebviewWindowBuilder};

#[tauri::command]
async fn apri_dettaglio(app: AppHandle, id: u32) -> Result<(), String> {
    let etichetta = "dettaglio";
    if let Some(finestra) = app.get_webview_window(etichetta) {
        finestra.set_focus().map_err(|e| e.to_string())?;
        return app.emit_to(etichetta, "contatto-scelto", id).map_err(|e| e.to_string());
    }
    let pagina = WebviewUrl::App(format!("dettaglio.html?id={id}").into());
    WebviewWindowBuilder::new(&app, etichetta, pagina)
        .title("Dettaglio contatto")
        .inner_size(420.0, 360.0)
        .build()
        .map_err(|e| e.to_string())?;
    Ok(())
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![apri_dettaglio])
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Mandare le azioni del menu alla pagina {#ricetta-menu-azioni}
tipo: ricetta
cosa: Il menu File ha «Nuovo contatto» ed «Esporta CSV»: un clic manda alla pagina un evento con il nome dell’azione.
cerca: menu applicazione on_menu_event emit azioni File Modifica SubmenuBuilder listen evento menu
concetto: web.menu
livello: medio
vedi: tauri.menu-crea, tauri.menu-eventi

### 1. Costruire il menu in setup
cosa: Gli identificatori delle voci (`nuovo`, `esporta`) sono quelli che poi arrivano negli eventi.

```rust
let file = SubmenuBuilder::new(app, "File")
    .text("nuovo", "Nuovo contatto")
    .text("esporta", "Esporta CSV")
    .build()?;
```

### 2. Inoltrare i clic
cosa: `on_menu_event` riceve ogni clic; `emit` lo gira alla pagina.

```rust
.on_menu_event(|app, evento| {
    app.emit("menu-azione", evento.id().as_ref()).ok();
})
```

### 3. Reagire nella pagina
cosa: Il payload è l’identificatore della voce cliccata.

```ts
import { listen } from '@tauri-apps/api/event'

await listen<string>('menu-azione', (e) => {
  if (e.payload === 'nuovo') {
    console.log('apri il modulo del nuovo contatto')
  }
})
```

### Completo

```rust
// src-tauri/src/lib.rs
use tauri::menu::{MenuBuilder, SubmenuBuilder};
use tauri::Emitter;

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let file = SubmenuBuilder::new(app, "File")
                .text("nuovo", "Nuovo contatto")
                .text("esporta", "Esporta CSV")
                .separator()
                .quit()
                .build()?;
            let modifica = SubmenuBuilder::new(app, "Modifica").copy().paste().build()?;
            let menu = MenuBuilder::new(app).items(&[&file, &modifica]).build()?;
            app.set_menu(menu)?;
            Ok(())
        })
        .on_menu_event(|app, evento| {
            let azione = evento.id().as_ref();
            if azione == "nuovo" || azione == "esporta" {
                app.emit("menu-azione", azione).ok();
            }
        })
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Tenere l’app attiva nella tray alla chiusura {#ricetta-tray}
tipo: ricetta
cosa: Chiudendo la finestra l’app si nasconde; dalla icona nella tray si riapre o si esce.
cerca: tray nascondere chiusura finestra icona area notifica esci riapri prevent_close sfondo background
concetto: web.icona-tray
livello: avanzato
vedi: tauri.tray-crea, tauri.finestra-nascondi-rust

### 1. Attivare la funzione tray-icon
cosa: Senza la funzione `tray-icon` il modulo `tauri::tray` non esiste.

```toml
tauri = { version = "2", features = ["tray-icon"] }
```

### 2. Creare l’icona con il menu
cosa: Due voci: `apri` e `esci`, con l’icona dell’app.

```rust
let menu = Menu::with_items(app, &[&apri, &esci])?;
TrayIconBuilder::new().icon(icona).menu(&menu).build(app)?;
```

### 3. Nascondere invece di chiudere
cosa: `prevent_close` ferma la chiusura; `hide` toglie la finestra dallo schermo.

```rust
.on_window_event(|finestra, evento| {
    if let WindowEvent::CloseRequested { api, .. } = evento {
        api.prevent_close();
        let _ = finestra.hide();
    }
})
```

### Completo

```rust
// src-tauri/src/lib.rs
use tauri::menu::{Menu, MenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::{Manager, WindowEvent};

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let apri = MenuItem::with_id(app, "apri", "Apri la rubrica", true, None::<&str>)?;
            let esci = MenuItem::with_id(app, "esci", "Esci", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&apri, &esci])?;
            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .on_menu_event(|app, evento| match evento.id().as_ref() {
                    "apri" => {
                        if let Some(finestra) = app.get_webview_window("main") {
                            let _ = finestra.show();
                            let _ = finestra.set_focus();
                        }
                    }
                    "esci" => app.exit(0),
                    _ => {}
                })
                .build(app)?;
            Ok(())
        })
        .on_window_event(|finestra, evento| {
            if let WindowEvent::CloseRequested { api, .. } = evento {
                api.prevent_close();
                let _ = finestra.hide();
            }
        })
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Mandare alla pagina errori tipizzati {#ricetta-errori}
tipo: ricetta
cosa: Un enum di errori serializzato come oggetto `{ tipo, dettaglio }` permette alla pagina di distinguere i casi senza leggere il testo.
cerca: errori enum thiserror serde tag content catch tipo dettaglio discriminated union validazione
concetto: errore.personalizzato
livello: avanzato
vedi: tauri.errore-thiserror, tauri.invoke-errore

### 1. Definire l’enum
cosa: `thiserror` scrive i messaggi; `serde` con `tag` e `content` decide la forma del JSON.

```rust
#[derive(Debug, Serialize, thiserror::Error)]
#[serde(tag = "tipo", content = "dettaglio", rename_all = "camelCase")]
enum Errore {
    #[error("contatto {0} non trovato")]
    NonTrovato(u32),
}
```

### 2. Usarlo nei comandi
cosa: Il comando restituisce `Result<T, Errore>`: `Err` arriva alla pagina come promessa rifiutata.

```rust
Err(Errore::NonTrovato(id))
```

### 3. Distinguere i casi in TypeScript
cosa: Un’unione discriminata sul campo `tipo` fa controllare al compilatore che tutti i casi siano gestiti.

```ts
import { invoke } from '@tauri-apps/api/core'

type Errore =
  | { tipo: 'nonTrovato'; dettaglio: number }
  | { tipo: 'emailNonValida'; dettaglio: string }

try {
  await invoke('trova_contatto', { id: 7 })
} catch (e) {
  const errore = e as Errore
  console.error(errore.tipo, errore.dettaglio)
}
```

### Completo

```rust
// src-tauri/src/lib.rs
use serde::Serialize;

#[derive(Debug, Serialize, thiserror::Error)]
#[serde(tag = "tipo", content = "dettaglio", rename_all = "camelCase")]
enum Errore {
    #[error("contatto {0} non trovato")]
    NonTrovato(u32),
    #[error("email non valida: {0}")]
    EmailNonValida(String),
}

#[tauri::command]
fn trova_contatto(id: u32) -> Result<String, Errore> {
    match id {
        1 => Ok("Anna Bianchi".into()),
        _ => Err(Errore::NonTrovato(id)),
    }
}

#[tauri::command]
fn controlla_email(email: String) -> Result<String, Errore> {
    if email.contains('@') {
        Ok(email.to_lowercase())
    } else {
        Err(Errore::EmailNonValida(email))
    }
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![trova_contatto, controlla_email])
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Esportare la rubrica in un file CSV {#ricetta-esporta-csv}
tipo: ricetta
cosa: La pagina manda i contatti al Rust, che scrive `rubrica.csv` nella cartella Download e restituisce il percorso.
cerca: esporta csv download_dir file scrivere rubrica contatti esportazione fs write struct Vec
concetto: formato.csv-scrivi
livello: medio
vedi: tauri.percorsi-utente, tauri.struct-dalla-pagina

### 1. Ricevere i dati
cosa: Un vettore di struct con `Deserialize` accetta direttamente l’array di oggetti della pagina.

```rust
#[derive(Deserialize)]
struct Riga {
    nome: String,
    email: String,
}
```

### 2. Scrivere il file
cosa: `download_dir` dà la cartella Download dell’utente; il testo CSV si costruisce riga per riga.

```rust
let cartella = app.path().download_dir().map_err(|e| e.to_string())?;
fs::write(cartella.join("rubrica.csv"), testo).map_err(|e| e.to_string())?;
```

### 3. Chiamare il comando
cosa: Il comando restituisce il percorso del file creato.

```ts
import { invoke } from '@tauri-apps/api/core'

const righe = [{ nome: 'Anna Bianchi', email: 'anna@example.com' }]
const percorso = await invoke<string>('esporta_csv', { righe })
console.log('salvato in', percorso)
```

### Completo

```rust
// src-tauri/src/lib.rs
use serde::Deserialize;
use std::fs;
use tauri::{AppHandle, Manager};

#[derive(Deserialize)]
struct Riga {
    nome: String,
    email: String,
}

#[tauri::command]
fn esporta_csv(app: AppHandle, righe: Vec<Riga>) -> Result<String, String> {
    let cartella = app.path().download_dir().map_err(|e| e.to_string())?;
    let file = cartella.join("rubrica.csv");
    let mut testo = String::from("nome,email\n");
    for riga in righe {
        testo.push_str(&format!("{},{}\n", riga.nome, riga.email));
    }
    fs::write(&file, testo).map_err(|e| e.to_string())?;
    Ok(file.display().to_string())
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![esporta_csv])
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Inviare i risultati di una ricerca su un canale {#ricetta-canale-ricerca}
tipo: ricetta
cosa: Il comando manda alla pagina ogni contatto trovato appena lo trova e un messaggio finale con il totale.
cerca: Channel ricerca streaming risultati progressivi enum tag content onmessage ipc invio continuo
livello: avanzato
vedi: tauri.canale-progressi, tauri.canale-ts

### 1. Descrivere i messaggi
cosa: Un enum con `tag` e `content` produce oggetti `{ evento, dati }` facili da distinguere in TypeScript.

```rust
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase", tag = "evento", content = "dati")]
enum Ricerca {
    Trovato { nome: String },
    Finito { totale: usize },
}
```

### 2. Inviare sul canale
cosa: Il comando riceve un `Channel<Ricerca>` e chiama `send` per ogni risultato.

```rust
su_evento.send(Ricerca::Trovato { nome: nome.to_string() }).map_err(|e| e.to_string())?;
```

### 3. Ricevere nella pagina
cosa: `onmessage` riceve i messaggi in ordine, e `evento` dice di che tipo sono.

```ts
import { Channel, invoke } from '@tauri-apps/api/core'

type Ricerca =
  | { evento: 'trovato'; dati: { nome: string } }
  | { evento: 'finito'; dati: { totale: number } }

const canale = new Channel<Ricerca>()
canale.onmessage = (m) => console.log(m.evento, m.dati)
await invoke('cerca_contatti', { testo: 'an', suEvento: canale })
```

### Completo

```rust
// src-tauri/src/lib.rs
use serde::Serialize;
use tauri::ipc::Channel;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase", tag = "evento", content = "dati")]
enum Ricerca {
    Trovato { nome: String },
    Finito { totale: usize },
}

#[tauri::command]
async fn cerca_contatti(testo: String, su_evento: Channel<Ricerca>) -> Result<(), String> {
    let contatti = ["Anna Bianchi", "Marco Conti", "Giulia Amato", "Luca Ferri"];
    let cercato = testo.to_lowercase();
    let mut totale = 0;
    for nome in contatti.iter().filter(|n| n.to_lowercase().contains(&cercato)) {
        su_evento
            .send(Ricerca::Trovato { nome: nome.to_string() })
            .map_err(|e| e.to_string())?;
        totale += 1;
    }
    su_evento.send(Ricerca::Finito { totale }).map_err(|e| e.to_string())
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![cerca_contatti])
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Consentire una sola istanza dell’app {#ricetta-istanza-singola}
tipo: ricetta
cosa: Se l’utente lancia l’app una seconda volta, la nuova copia si chiude e la finestra già aperta viene portata in primo piano.
cerca: single-instance istanza singola plugin seconda copia avvio doppio set_focus argomenti duplicato
concetto: web.istanza-unica
livello: medio
vedi: tauri.plugin-registrare, tauri.finestra-trova, electron.ricetta-istanza-unica

### 1. Aggiungere il plugin
cosa: Il plugin è solo per desktop.

```bash
npm run tauri add single-instance
```

### 2. Registrarlo per primo
cosa: Va messo prima degli altri plugin, altrimenti non intercetta tutti i casi.

```rust
.plugin(tauri_plugin_single_instance::init(|app, argomenti, cartella| { /* … */ }))
```

### Completo

```rust
// src-tauri/src/lib.rs
use tauri::Manager;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _argomenti, _cartella| {
            if let Some(finestra) = app.get_webview_window("main") {
                let _ = finestra.show();
                let _ = finestra.set_focus();
            }
        }))
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```
