---
argomento: plugin
titolo: Plugin
intro: Aggiungere e registrare i plugin ufficiali (file, dialoghi, store, SQL, rete, notifiche, sistema) e scriverne uno proprio.
---

## Aggiungere un plugin al progetto {#plugin-aggiungere}
sintassi: npm run tauri add nome-plugin
cosa: Il comando `add` installa il crate Rust e il pacchetto JavaScript del plugin, lo registra nel `Builder` e aggiunge i permessi di base.
cerca: tauri add plugin installare cargo aggiungere npm fs dialog store
concetto: build.aggiungi-dipendenza
livello: base
prova: fermo
vedi: tauri.plugin-registrare, tauri.permessi-plugin

Controlla sempre il file in `src-tauri/capabilities/`: i permessi aggiunti sono quelli minimi.

```bash
npm run tauri add dialog
# oppure
cargo tauri add dialog
```

## Registrare un plugin nel Builder {#plugin-registrare}
sintassi: Builder::plugin(tauri_plugin_xxx::init())
cosa: Ogni plugin ufficiale espone `init()` (o un `Builder` proprio) da passare a `.plugin()`. Il plugin non funziona finché non è registrato.
cerca: plugin init Builder registrare tauri_plugin fs dialog opener cargo add
livello: base
vedi: tauri.plugin-aggiungere, tauri.plugin-proprio

```rust
// src-tauri/src/lib.rs
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Scrivere un plugin proprio {#plugin-proprio}
sintassi: tauri::plugin::Builder::new("nome").invoke_handler(…).build()
cosa: Un plugin raggruppa comandi, stato e inizializzazione. Si crea con `plugin::Builder`; dalla pagina i suoi comandi si chiamano `plugin:nome|comando`.
cerca: plugin::Builder TauriPlugin Runtime plugin personalizzato comandi invoke_handler
livello: avanzato
vedi: tauri.plugin-registrare, tauri.comando-minimo

Si registra con `.plugin(saluto())` e si chiama con `invoke('plugin:saluto|versione')`.

```rust
// src-tauri/src/lib.rs
use tauri::plugin::{Builder, TauriPlugin};

#[tauri::command]
fn versione() -> &'static str {
    "1.0"
}

fn saluto<R: tauri::Runtime>() -> TauriPlugin<R> {
    Builder::new("saluto")
        .invoke_handler(tauri::generate_handler![versione])
        .build()
}
```

## Leggere un file di testo {#fs-leggi-ts}
sintassi: readTextFile(percorso, { baseDir })
cosa: Il plugin `fs` legge un file dalla pagina. `BaseDirectory.AppData` fa partire il percorso dalla cartella dati dell’app.
cerca: plugin-fs readTextFile BaseDirectory AppData leggere file frontend testo
concetto: file.leggi-tutto
livello: base
vedi: tauri.fs-scrivi-ts, tauri.permessi-scope

Servono i permessi `fs:allow-read-text-file` e uno scope che includa la cartella.

```ts
// src/main.ts
import { BaseDirectory, readTextFile } from '@tauri-apps/plugin-fs'

const testo = await readTextFile('rubrica.json', {
  baseDir: BaseDirectory.AppData,
})
console.log(testo)
```

## Scrivere un file di testo {#fs-scrivi-ts}
sintassi: writeTextFile(percorso, contenuto, { baseDir })
cosa: Crea il file o lo sostituisce. La cartella di destinazione deve esistere: creala prima con `mkdir`.
cerca: plugin-fs writeTextFile scrivere salvare file frontend AppData sovrascrive
concetto: file.scrivi
livello: base
vedi: tauri.fs-leggi-ts, tauri.fs-cartelle-ts

```ts
// src/main.ts
import { BaseDirectory, writeTextFile } from '@tauri-apps/plugin-fs'

const contatti = [{ nome: 'Anna Bianchi', email: 'anna@example.com' }]

await writeTextFile('rubrica.json', JSON.stringify(contatti), {
  baseDir: BaseDirectory.AppData,
})
```

## Creare ed elencare cartelle {#fs-cartelle-ts}
sintassi: mkdir(percorso, { recursive: true }) · readDir(percorso)
cosa: `mkdir` crea la cartella (anche annidata con `recursive`), `readDir` restituisce un array di voci con `name`, `isFile` e `isDirectory`.
cerca: plugin-fs mkdir readDir exists cartella elencare creare esiste DirEntry
concetto: cartella.elenca
livello: medio
vedi: tauri.fs-scrivi-ts

```ts
// src/main.ts
import { BaseDirectory, mkdir, readDir } from '@tauri-apps/plugin-fs'

const opzioni = { baseDir: BaseDirectory.AppData }

await mkdir('archivio', { ...opzioni, recursive: true })
for (const voce of await readDir('archivio', opzioni)) {
  console.log(voce.name, voce.isFile)
}
```

## Scegliere un file con una finestra {#dialog-apri-ts}
sintassi: open({ filters, multiple, directory })
cosa: `open` mostra la finestra di sistema per scegliere un file o una cartella. Restituisce il percorso, oppure `null` se l’utente annulla.
cerca: plugin-dialog open scegliere file selezionare filtri estensioni cartella picker
concetto: web.dialogo-file
livello: base
vedi: tauri.dialog-salva-ts, tauri.dialog-rust, electron.dialog-apri

```ts
// src/main.ts
import { open } from '@tauri-apps/plugin-dialog'

const percorso = await open({
  filters: [{ name: 'Rubrica', extensions: ['json', 'csv'] }],
})
if (percorso) {
  console.log('scelto:', percorso)
}
```

## Scegliere dove salvare un file {#dialog-salva-ts}
sintassi: save({ defaultPath, filters })
cosa: `save` apre la finestra «Salva con nome» e restituisce il percorso scelto, o `null`. Non scrive nulla: lo fa poi `writeTextFile`.
cerca: plugin-dialog save salva con nome percorso defaultPath esportare file
concetto: web.dialogo-salva
livello: base
vedi: tauri.dialog-apri-ts, tauri.fs-scrivi-ts, electron.dialog-salva

```ts
// src/main.ts
import { save } from '@tauri-apps/plugin-dialog'

const destinazione = await save({
  defaultPath: 'rubrica.csv',
  filters: [{ name: 'CSV', extensions: ['csv'] }],
})
console.log(destinazione)
```

## Chiedere conferma con un messaggio {#dialog-messaggio-ts}
sintassi: ask(testo, { title, kind })
cosa: `ask` mostra una finestra di sistema con due pulsanti e restituisce `true` o `false`. `message` mostra solo un avviso con «OK».
cerca: plugin-dialog ask message confirm conferma avviso sì no finestra messaggio
concetto: web.messaggio-dialogo
livello: base
vedi: tauri.dialog-apri-ts, electron.dialog-message-box

Il `confirm` del browser ha l’aspetto della pagina e non si integra con il sistema: nelle app Tauri meglio il plugin.

```ts
// src/main.ts
import { ask } from '@tauri-apps/plugin-dialog'

const conferma = await ask('Eliminare il contatto?', {
  title: 'Rubrica',
  kind: 'warning',
})
console.log(conferma)
```

## Scegliere un file dal Rust {#dialog-rust}
sintassi: app.dialog().file().blocking_pick_file()
cosa: Con il trait `DialogExt` il backend apre i dialoghi. Le versioni `blocking_` aspettano la risposta e vanno chiamate fuori dal thread principale, per esempio in un comando `async`.
cerca: DialogExt dialog file pick_file blocking_pick_file add_filter Rust scegliere file
livello: medio
vedi: tauri.dialog-apri-ts

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;
use tauri_plugin_dialog::DialogExt;

#[tauri::command]
async fn scegli_file(app: AppHandle) -> Option<String> {
    let scelto = app
        .dialog()
        .file()
        .add_filter("Testo", &["txt", "md"])
        .blocking_pick_file()?;
    Some(scelto.into_path().ok()?.display().to_string())
}
```

## Salvare le impostazioni con lo store {#store-ts}
sintassi: load('impostazioni.json') · store.set(chiave, valore) · store.save()
cosa: Il plugin `store` conserva coppie chiave-valore in un file JSON nella cartella dati dell’app: ideale per tema, lingua e ultime scelte.
cerca: plugin-store load set get save impostazioni preferenze chiave valore json persistente
concetto: web.salva-locale
livello: base
vedi: tauri.store-rust, tauri.percorso-dati

`get` restituisce `undefined` se la chiave non esiste: gestisci il caso del primo avvio.

```ts
// src/main.ts
import { load } from '@tauri-apps/plugin-store'

const store = await load('impostazioni.json', { defaults: {}, autoSave: false })

await store.set('tema', 'scuro')
await store.save()
console.log(await store.get<string>('tema'))
```

## Salvare le impostazioni dal Rust {#store-rust}
sintassi: app.store("file.json")
cosa: Con il trait `StoreExt` ogni `AppHandle` apre lo stesso file di impostazioni usato dalla pagina. Registra il plugin con `tauri_plugin_store::Builder::default().build()`.
cerca: StoreExt store Rust impostazioni set get save json tauri_plugin_store
livello: medio
vedi: tauri.store-ts

```rust
// src-tauri/src/lib.rs
use serde_json::json;
use tauri::AppHandle;
use tauri_plugin_store::StoreExt;

#[tauri::command]
fn salva_tema(app: AppHandle, tema: String) -> Result<(), String> {
    let store = app.store("impostazioni.json").map_err(|e| e.to_string())?;
    store.set("tema", json!(tema));
    store.save().map_err(|e| e.to_string())
}
```

## Aprire un indirizzo nel browser di sistema {#opener-url-ts}
sintassi: openUrl('https://…')
cosa: Il plugin `opener` apre un link nel browser predefinito, senza caricarlo dentro la finestra dell’app. Sostituisce `open` del plugin `shell`.
cerca: plugin-opener openUrl link browser esterno apri indirizzo web shell open
concetto: web.apri-esterno
livello: base
vedi: tauri.opener-percorso-ts, electron.shell-open-external

Gli indirizzi consentiti sono limitati dallo scope del permesso `opener:allow-open-url`.

```ts
// src/main.ts
import { openUrl } from '@tauri-apps/plugin-opener'

await openUrl('https://tauri.app')
```

## Mostrare un file in Esplora risorse {#opener-percorso-ts}
sintassi: revealItemInDir(percorso) · openPath(percorso)
cosa: `revealItemInDir` apre la cartella del sistema e seleziona il file; `openPath` apre il file con il programma predefinito.
cerca: plugin-opener revealItemInDir openPath esplora risorse finder mostra file cartella
livello: medio
vedi: tauri.opener-url-ts, tauri.percorso-ts

```ts
// src/main.ts
import { revealItemInDir } from '@tauri-apps/plugin-opener'
import { appDataDir, join } from '@tauri-apps/api/path'

const archivio = await join(await appDataDir(), 'rubrica.json')
await revealItemInDir(archivio)
```

## Usare un database SQLite dalla pagina {#sql-ts}
sintassi: Database.load('sqlite:file.db')
cosa: Il plugin `sql` apre un database SQLite (o MySQL, PostgreSQL); il file SQLite sta nella cartella di configurazione dell’app. `execute` scrive, `select` legge.
cerca: plugin-sql Database load sqlite execute INSERT database locale connessione rubrica
concetto: dbcodice.connetti
livello: medio
vedi: tauri.sql-select-ts, tauri.sql-migrazioni

I segnaposto si scrivono `$1`, `$2`: i valori non vanno mai incollati nel testo della query.

```ts
// src/main.ts
import Database from '@tauri-apps/plugin-sql'

const db = await Database.load('sqlite:rubrica.db')

await db.execute('INSERT INTO contatti (nome, email) VALUES ($1, $2)', [
  'Anna Bianchi',
  'anna@example.com',
])
```

## Leggere righe dal database {#sql-select-ts}
sintassi: db.select<Tipo[]>(query, [valori])
cosa: `select` esegue una query e restituisce un array di oggetti, uno per riga, con i nomi delle colonne come chiavi.
cerca: plugin-sql select query righe risultato array parametri WHERE leggere database
concetto: dbcodice.interroga
livello: medio
vedi: tauri.sql-ts

```ts
// src/main.ts
import Database from '@tauri-apps/plugin-sql'

interface Contatto {
  id: number
  nome: string
  citta: string | null
}

const db = await Database.load('sqlite:rubrica.db')
const romani = await db.select<Contatto[]>('SELECT id, nome, citta FROM contatti WHERE citta = $1', ['Roma'])
console.log(romani)
```

## Creare le tabelle con le migrazioni {#sql-migrazioni}
sintassi: Builder::default().add_migrations("sqlite:file.db", migrazioni)
cosa: Le migrazioni sono comandi SQL numerati che il plugin esegue una sola volta, in ordine, quando apre il database: così lo schema segue le versioni dell’app.
cerca: tauri_plugin_sql Migration MigrationKind add_migrations schema tabelle creare versione
livello: avanzato
vedi: tauri.sql-ts

Nel `Cargo.toml` attiva il database con `features = ["sqlite"]`.

```rust
// src-tauri/src/lib.rs
use tauri_plugin_sql::{Builder, Migration, MigrationKind};

pub fn run() {
    let migrazioni = vec![Migration {
        version: 1,
        description: "crea_contatti",
        sql: "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, email TEXT, citta TEXT);",
        kind: MigrationKind::Up,
    }];
    tauri::Builder::default()
        .plugin(Builder::default().add_migrations("sqlite:rubrica.db", migrazioni).build())
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Fare una richiesta HTTP con il plugin http {#http-fetch-ts}
sintassi: fetch(url, opzioni)
cosa: Il `fetch` del plugin `http` ha la stessa forma di quello del browser, ma parte dal Rust: non ha limiti CORS e rispetta lo scope degli indirizzi consentiti.
cerca: plugin-http fetch richiesta GET CORS reqwest scope url rete API
concetto: rete.get
livello: medio
vedi: tauri.permessi-scope

Gli indirizzi raggiungibili vanno elencati nello scope di `http:default`.

```ts
// src/main.ts
import { fetch } from '@tauri-apps/plugin-http'

const risposta = await fetch('https://api.example.com/contatti')
const contatti = await risposta.json()
console.log(contatti)
```

## Mostrare una notifica di sistema {#notifica-ts}
sintassi: sendNotification({ title, body })
cosa: Prima si controlla il permesso con `isPermissionGranted`, e se manca lo si chiede con `requestPermission`; poi `sendNotification` mostra la notifica.
cerca: plugin-notification sendNotification isPermissionGranted requestPermission avviso toast sistema
concetto: web.notifica
livello: medio
vedi: tauri.permessi-plugin, electron.notifica-mostra

```ts
// src/main.ts
import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/plugin-notification'

let consentito = await isPermissionGranted()
if (!consentito) {
  consentito = (await requestPermission()) === 'granted'
}
if (consentito) {
  sendNotification({ title: 'Rubrica', body: 'Contatti sincronizzati' })
}
```

## Sapere su quale sistema gira l’app {#os-ts}
sintassi: platform() · arch() · version()
cosa: Il plugin `os` dice sistema operativo, architettura e versione. Le funzioni sono sincrone e non richiedono chiamate al Rust a ogni uso.
cerca: plugin-os platform arch version type sistema operativo windows macos linux
concetto: processo.sistema
livello: base
vedi: tauri.plugin-aggiungere

`platform()` restituisce testi come `windows`, `macos`, `linux`, `android`, `ios`.

```ts
// src/main.ts
import { arch, platform, version } from '@tauri-apps/plugin-os'

console.log(platform(), arch(), version())
```

## Eseguire un programma esterno {#shell-comando-ts}
sintassi: Command.create('nome', [argomenti]).execute()
cosa: Il plugin `shell` lancia solo i programmi dichiarati in `capabilities` con il loro nome: la pagina non può eseguire comandi a piacere.
cerca: plugin-shell Command create execute spawn programma esterno processo stdout git
concetto: processo.esegui-comando
livello: avanzato
vedi: tauri.permessi-scope

Il nome passato a `create` è quello dello scope (`"name": "git"`), non il percorso del programma.

```ts
// src/main.ts
import { Command } from '@tauri-apps/plugin-shell'

const esito = await Command.create('git', ['--version']).execute()
console.log(esito.code, esito.stdout)
```

## Aprire un indirizzo o un file dal Rust {#opener-rust}
sintassi: app.opener().open_url(indirizzo, None::<&str>) · open_path · reveal_item_in_dir
cosa: Il trait `OpenerExt` apre link e file con il programma predefinito dal backend, per esempio dopo un’esportazione. Gli scope della capability valgono solo per la pagina: dal Rust decidi tu.
cerca: OpenerExt opener open_url open_path reveal_item_in_dir Rust aprire browser file programma predefinito
concetto: web.apri-esterno
livello: base
vedi: tauri.opener-url-ts, tauri.opener-percorso-ts

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;
use tauri_plugin_opener::OpenerExt;

#[tauri::command]
fn apri_sito(app: AppHandle) -> Result<(), String> {
    app.opener()
        .open_url("https://tauri.app", None::<&str>)
        .map_err(|e| e.to_string())
}
```

## Cercare e installare un aggiornamento dal Rust {#updater-rust}
sintassi: app.updater()?.check().await? · update.download_and_install(avanzamento, fine).await?
cosa: Con `UpdaterExt` il backend controlla l’aggiornamento e lo installa senza la pagina. `check` restituisce `None` se sei già all’ultima versione; dopo l’installazione riavvia con `app.restart()`.
cerca: UpdaterExt updater check download_and_install Update restart aggiornamento Rust automatico versione
concetto: web.aggiornamento-app
livello: avanzato
vedi: tauri.updater-ts, tauri.updater-config

```rust
// src-tauri/src/lib.rs
use tauri::AppHandle;
use tauri_plugin_updater::UpdaterExt;

async fn aggiorna(app: AppHandle) -> tauri_plugin_updater::Result<()> {
    if let Some(update) = app.updater()?.check().await? {
        println!("nuova versione {}", update.version);
        update.download_and_install(|_scaricati, _totale| {}, || println!("scaricato")).await?;
        app.restart();
    }
    Ok(())
}
```
