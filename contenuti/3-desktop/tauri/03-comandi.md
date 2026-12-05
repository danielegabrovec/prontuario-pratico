---
argomento: comandi
titolo: Comandi Rust chiamati dalla pagina
intro: Funzioni Rust esposte alla pagina con #[tauri::command], argomenti, errori, async e invoke.
---

## Definire un comando Rust {#comando-minimo}
sintassi: #[tauri::command] fn nome(argomenti) -> Tipo
cosa: Una funzione Rust con `#[tauri::command]`, registrata in `generate_handler!`, diventa chiamabile dalla pagina con `invoke`.
cerca: command invoke_handler generate_handler IPC funzione esposta backend command not found
concetto: web.comunicazione-nativa
livello: base
vedi: tauri.invoke-ts, tauri.argomenti-camelcase, electron.ipc-handle

Senza `generate_handler!` il comando esiste, ma la pagina riceve l’errore «command not found».

```rust
// src-tauri/src/lib.rs
#[tauri::command]
fn saluta(nome: String) -> String {
    format!("Ciao, {nome}!")
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![saluta])
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Chiamare un comando dalla pagina {#invoke-ts}
sintassi: invoke<Risposta>('nome_comando', { argomento })
cosa: `invoke` manda il nome del comando e gli argomenti in un oggetto, e restituisce una promessa con il valore restituito dal Rust.
cerca: invoke @tauri-apps/api/core chiamare comando promessa await frontend
concetto: web.comunicazione-nativa
livello: base
vedi: tauri.comando-minimo, tauri.invoke-errore, electron.ipc-invoke

```ts
// src/main.ts
import { invoke } from '@tauri-apps/api/core'

const messaggio = await invoke<string>('saluta', { nome: 'Anna' })
console.log(messaggio)
```

## Passare gli argomenti: snake_case e camelCase {#argomenti-camelcase}
sintassi: invoke('crea_contatto', { nomeCompleto: 'Anna' })
cosa: Tauri converte i parametri Rust `nome_completo` nella chiave `nomeCompleto` dell’oggetto passato a `invoke`. Il nome del comando resta com’è.
cerca: camelCase snake_case argomenti parametri nomi chiavi invoke conversione missing key
livello: base
vedi: tauri.rinomina-argomenti, tauri.struct-dalla-pagina

Se scrivi `nome_completo` in JS, il comando fallisce con «missing required key».

```rust
// src-tauri/src/lib.rs
#[tauri::command]
fn crea_contatto(nome_completo: String, eta_anni: u8) -> String {
    format!("{nome_completo} ({eta_anni} anni)")
}

// pagina: invoke('crea_contatto', { nomeCompleto: 'Anna Bianchi', etaAnni: 31 })
```

## Tenere i nomi in snake_case {#rinomina-argomenti}
sintassi: #[tauri::command(rename_all = "snake_case")]
cosa: L’attributo cambia la regola di conversione dei nomi degli argomenti: con `snake_case` la pagina usa gli stessi nomi del Rust.
cerca: rename_all snake_case argomenti nomi attributo command convenzione
livello: medio
vedi: tauri.argomenti-camelcase

```rust
// src-tauri/src/lib.rs
#[tauri::command(rename_all = "snake_case")]
fn crea_contatto(nome_completo: String, eta_anni: u8) -> String {
    format!("{nome_completo} ({eta_anni} anni)")
}

// pagina: invoke('crea_contatto', { nome_completo: 'Anna Bianchi', eta_anni: 31 })
```

## Ricevere una struct dalla pagina {#struct-dalla-pagina}
sintassi: #[derive(Deserialize)] struct Nome { campo: Tipo }
cosa: Un argomento strutturato arriva come oggetto JSON: la struct deve derivare `Deserialize` e i campi devono avere gli stessi nomi dell’oggetto.
cerca: serde Deserialize struct oggetto argomento json derive payload
concetto: json.in-tipo
livello: base
vedi: tauri.restituire-dati

I campi della struct non vengono convertiti in camelCase: per farlo aggiungi `#[serde(rename_all = "camelCase")]`.

```rust
// src-tauri/src/lib.rs
use serde::Deserialize;

#[derive(Deserialize)]
struct NuovoContatto {
    nome: String,
    email: String,
}

#[tauri::command]
fn aggiungi(contatto: NuovoContatto) -> String {
    format!("{} <{}>", contatto.nome, contatto.email)
}
```

## Restituire dati alla pagina {#restituire-dati}
sintassi: #[derive(Serialize)] struct Nome { campo: Tipo }
cosa: Il valore restituito viene convertito in JSON: una `Vec<Contatto>` diventa un array di oggetti nella promessa di `invoke`.
cerca: serde Serialize struct vettore array risposta json restituire dati
livello: base
vedi: tauri.invoke-tipi, tauri.struct-dalla-pagina

```rust
// src-tauri/src/lib.rs
use serde::Serialize;

#[derive(Serialize)]
struct Contatto {
    id: u32,
    nome: String,
}

#[tauri::command]
fn elenca_contatti() -> Vec<Contatto> {
    vec![Contatto { id: 1, nome: "Anna Bianchi".into() }]
}
```

## Segnalare un errore con Result {#result-string}
sintassi: fn comando() -> Result<T, String>
cosa: `Ok` risolve la promessa di `invoke`, `Err` la rifiuta: nella pagina il valore dell’errore arriva nel `catch`.
cerca: Result Err errore promessa rifiutata reject catch comando fallisce
concetto: errore.risultato
livello: base
vedi: tauri.errore-thiserror, tauri.invoke-errore

```rust
// src-tauri/src/lib.rs
#[tauri::command]
fn dividi(a: f64, b: f64) -> Result<f64, String> {
    if b == 0.0 {
        return Err("divisione per zero".into());
    }
    Ok(a / b)
}
```

## Creare un errore serializzabile con thiserror {#errore-thiserror}
sintassi: impl Serialize for Errore
cosa: Il tipo dell’errore di un comando deve implementare `Serialize`. Con `thiserror` scrivi i messaggi, poi serializzi l’errore come testo.
cerca: thiserror Serialize errore personalizzato enum messaggio comando anyhow
concetto: errore.personalizzato
livello: medio
vedi: tauri.result-string

`anyhow::Error` non è serializzabile: va convertito in testo o in un tipo come questo.

```rust
// src-tauri/src/lib.rs
use serde::{Serialize, Serializer};

#[derive(Debug, thiserror::Error)]
enum Errore {
    #[error("contatto {0} non trovato")]
    NonTrovato(u32),
}

impl Serialize for Errore {
    fn serialize<S: Serializer>(&self, s: S) -> Result<S::Ok, S::Error> {
        s.serialize_str(&self.to_string())
    }
}
```

## Gestire l’errore di un comando in TypeScript {#invoke-errore}
sintassi: try { await invoke(…) } catch (errore) { … }
cosa: Quando il comando restituisce `Err`, la promessa viene rifiutata con il valore serializzato dell’errore. Si gestisce con `try/catch`.
cerca: invoke catch errore rifiutata try await gestire fallimento
concetto: errore.cattura
livello: base
vedi: tauri.result-string, tauri.invoke-ts

```ts
// src/main.ts
import { invoke } from '@tauri-apps/api/core'

try {
  const risultato = await invoke<number>('dividi', { a: 10, b: 0 })
  console.log(risultato)
} catch (errore) {
  console.error('Errore dal backend:', errore)
}
```

## Validare gli argomenti di un comando {#valida-argomenti}
sintassi: if argomento non valido { return Err(…) }
cosa: Il Rust non si fida di ciò che arriva dalla pagina: controlla lunghezza e caratteri prima di usare un nome per costruire un percorso.
cerca: validazione argomenti sicurezza input path traversal nome file comando fiducia pagina compromessa
livello: medio
vedi: tauri.result-string, tauri.permessi-scope

I permessi limitano quali comandi la pagina può chiamare, non che cosa ci scrive dentro: i dati vanno controllati comunque.

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, Manager};

#[tauri::command]
fn leggi_nota(app: AppHandle, nome: String) -> Result<String, String> {
    let valido = !nome.is_empty()
        && nome.len() <= 64
        && nome.chars().all(|c| c.is_alphanumeric() || c == '-' || c == '_');
    if !valido {
        return Err("nome della nota non valido".into());
    }
    let cartella = app.path().app_data_dir().map_err(|e| e.to_string())?;
    std::fs::read_to_string(cartella.join("note").join(format!("{nome}.txt"))).map_err(|e| e.to_string())
}
```

## Scrivere un comando asincrono {#comando-async}
sintassi: #[tauri::command] async fn nome() -> Result<T, String>
cosa: Un comando `async` gira nel pool dei thread e non blocca l’interfaccia. Per calcoli lunghi usa `spawn_blocking`.
cerca: async await spawn_blocking thread pool calcolo lungo non blocca interfaccia
concetto: asincrono.async-await
livello: medio
vedi: tauri.comando-minimo, tauri.canale-progressi

Un comando senza `async` gira sul thread principale: un calcolo lungo congela la finestra. Un comando `async` con argomenti per riferimento (`&str`, `State`) deve restituire `Result`.

```rust
// src-tauri/src/lib.rs
#[tauri::command]
async fn conta_primi(limite: u32) -> Result<usize, String> {
    tauri::async_runtime::spawn_blocking(move || {
        (2..=limite).filter(|n| (2..*n).all(|d| n % d != 0)).count()
    })
    .await
    .map_err(|e| e.to_string())
}
```

## Usare AppHandle in un comando {#comando-app-handle}
sintassi: fn comando(app: tauri::AppHandle)
cosa: Un argomento di tipo `AppHandle` viene fornito da Tauri, non dalla pagina. Dà accesso a finestre, percorsi, stato ed eventi.
cerca: AppHandle argomento iniettato app handle Manager finestre webview_windows clonare thread
livello: base
vedi: tauri.comando-finestra, tauri.stato-app-handle, tauri.app-esci-rust

`AppHandle` si può clonare e spostare in un thread: il `State` invece segue il comando.

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, Manager};

#[tauri::command]
fn etichette_finestre(app: AppHandle) -> Vec<String> {
    app.webview_windows().keys().cloned().collect()
}
```

## Conoscere la finestra che chiama il comando {#comando-finestra}
sintassi: fn comando(finestra: tauri::WebviewWindow)
cosa: Con un argomento `WebviewWindow` il comando riceve la finestra da cui parte l’`invoke`: utile con più finestre.
cerca: WebviewWindow argomento finestra chiamante label set_title più finestre
livello: medio
vedi: tauri.comando-app-handle, tauri.finestra-builder

```rust
// src-tauri/src/lib.rs
use tauri::WebviewWindow;

#[tauri::command]
fn imposta_titolo(finestra: WebviewWindow, titolo: String) -> Result<(), String> {
    finestra.set_title(&titolo).map_err(|e| e.to_string())
}
```

## Mettere i comandi in un modulo separato {#comando-modulo}
sintassi: generate_handler![modulo::comando]
cosa: Nei moduli i comandi sono `pub` e si registrano con il percorso del modulo. Nella radice di `lib.rs` non devono essere `pub`.
cerca: mod modulo file separato pub generate_handler percorso organizzare comandi
concetto: modulo.pacchetto
livello: medio
vedi: tauri.comando-minimo

Un comando `pub` nella radice di `lib.rs` dà un errore sulle macro duplicate.

```rust
// src-tauri/src/lib.rs
mod comandi {
    #[tauri::command]
    pub fn versione() -> &'static str {
        "1.0"
    }
}

pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![comandi::versione])
        .run(tauri::generate_context!())
        .expect("impossibile avviare l'app");
}
```

## Tipizzare invoke con una funzione {#invoke-tipi}
sintassi: invoke<Tipo>('comando')
cosa: Il parametro di tipo di `invoke` descrive la risposta. Una piccola funzione per comando tiene i nomi e i tipi in un solo posto.
cerca: invoke tipo generico interface typescript wrapper tipizzare risposta
livello: medio
vedi: tauri.restituire-dati, tauri.invoke-ts

TypeScript non controlla che il tipo coincida con il Rust: lo dichiari tu.

```ts
// src/api.ts
import { invoke } from '@tauri-apps/api/core'

interface Contatto {
  id: number
  nome: string
}

export function elencaContatti(): Promise<Contatto[]> {
  return invoke<Contatto[]>('elenca_contatti')
}
```

## Passare byte senza JSON {#risposta-binaria}
sintassi: tauri::ipc::Response::new(byte)
cosa: Per immagini e file grandi, `Response` evita la conversione in JSON: la pagina riceve un `ArrayBuffer`.
cerca: Response ipc binario byte ArrayBuffer immagine file grande Vec<u8>
livello: avanzato
vedi: tauri.comando-minimo

Un `Vec<u8>` restituito direttamente verrebbe invece serializzato come array di numeri.

```rust
// src-tauri/src/lib.rs
use tauri::ipc::Response;

#[tauri::command]
fn leggi_immagine() -> Response {
    let byte: Vec<u8> = vec![0x89, 0x50, 0x4E, 0x47];
    Response::new(byte)
}

// pagina: const dati = await invoke<ArrayBuffer>('leggi_immagine')
```

## Rendere facoltativo un argomento con Option {#argomento-opzionale}
sintassi: fn comando(limite: Option<u32>)
cosa: Un parametro `Option<T>` si può omettere nell’oggetto di `invoke`: nel Rust arriva `None`.
cerca: Option argomento facoltativo opzionale None default parametro omesso
livello: medio
vedi: tauri.argomenti-camelcase

```rust
// src-tauri/src/lib.rs
#[tauri::command]
fn cerca(testo: String, limite: Option<u32>) -> String {
    format!("{testo}: massimo {}", limite.unwrap_or(10))
}

// pagina: invoke('cerca', { testo: 'Anna' })
```

## Usare invoke senza bundler {#invoke-globale}
sintassi: window.__TAURI__.core.invoke
cosa: Con `app.withGlobalTauri` a `true` Tauri espone le API in `window.__TAURI__`: serve per pagine HTML semplici senza `import`.
cerca: withGlobalTauri window.__TAURI__ global senza bundler html semplice script
livello: medio
vedi: tauri.invoke-ts, tauri.tauri-conf

In `tauri.conf.json` aggiungi `"app": { "withGlobalTauri": true }`.

```ts
// src/main.ts
type Tauri = typeof import('@tauri-apps/api')

const { invoke } = (window as unknown as { __TAURI__: Tauri }).__TAURI__.core
console.log(await invoke<string>('saluta', { nome: 'Luca' }))
```

## Usare i campi in camelCase nella pagina {#serde-camelcase}
sintassi: #[serde(rename_all = "camelCase")]
cosa: I campi di una struct arrivano alla pagina con il nome Rust (`con_email`). Con `rename_all = "camelCase"` diventano `conEmail`, come ci si aspetta in JavaScript. Vale anche per le struct ricevute.
cerca: serde rename_all camelCase campi struct nomi json snake_case conversione risposta proprietà
livello: base
vedi: tauri.restituire-dati, tauri.argomenti-camelcase

```rust
// src-tauri/src/lib.rs
use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Riepilogo {
    totale_contatti: usize,
    con_email: usize,
}

#[tauri::command]
fn riepilogo() -> Riepilogo {
    Riepilogo { totale_contatti: 8, con_email: 7 }
}
```

## Restituire un valore facoltativo o una mappa {#restituire-option-mappa}
sintassi: fn comando() -> Option<T> · HashMap<String, T>
cosa: `Option<T>` diventa `T | null` nella pagina; `HashMap<String, T>` diventa un oggetto con le chiavi; una tupla diventa un array. Tutto ciò che implementa `Serialize` si può restituire.
cerca: Option null None HashMap mappa tupla array oggetto Serialize restituire opzionale
livello: base
vedi: tauri.restituire-dati

```rust
// src-tauri/src/lib.rs
use std::collections::HashMap;

#[tauri::command]
fn trova_telefono(nome: String) -> Option<String> {
    (nome == "Anna Bianchi").then(|| "333 000 0101".to_string())
}

#[tauri::command]
fn contatti_per_citta() -> HashMap<String, u32> {
    HashMap::from([("Roma".to_string(), 3), ("Milano".to_string(), 2)])
}
```

## Eseguire un comando fuori dal thread principale {#comando-async-attr}
sintassi: #[tauri::command(async)]
cosa: Un comando normale (non `async`) gira sul thread principale e può bloccare l’interfaccia. L’attributo `async` lo sposta su un thread del pool, senza dover scrivere `async fn` e `await`.
cerca: command async attributo thread principale blocco interfaccia bloccata lento pool sincrono freeze
livello: medio
vedi: tauri.comando-async

Una `async fn` non bloccante è più efficiente, ma l’attributo è il modo più rapido per sistemare un comando lento già scritto.

```rust
// src-tauri/src/lib.rs
use std::{thread, time::Duration};

#[tauri::command(async)]
fn ricalcola_indice() -> usize {
    thread::sleep(Duration::from_secs(2));
    8
}
```

## Annullare un lavoro lungo {#comando-annulla}
sintassi: AtomicBool nello stato · annulla.store(true, Ordering::SeqCst)
cosa: Un secondo comando alza un flag condiviso; il lavoro lungo lo controlla a ogni passo e si ferma. È più semplice e sicuro di terminare il thread.
cerca: annullare cancel interrompere stop lavoro lungo flag AtomicBool stato condiviso passo
livello: medio
vedi: tauri.stato-atomico, tauri.canale-progressi

Registra il flag con `.manage(AtomicBool::new(false))` e fai un secondo comando che esegue `annulla.store(true, SeqCst)`.

```rust
// src-tauri/src/lib.rs
use std::{sync::atomic::{AtomicBool, Ordering::SeqCst}, time::Duration};
use tauri::State;

#[tauri::command]
async fn importa_tutto(annulla: State<'_, AtomicBool>) -> Result<u32, String> {
    annulla.store(false, SeqCst);
    for passo in 1..=100 {
        if annulla.load(SeqCst) {
            return Err(format!("annullato al passo {passo}"));
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    Ok(100)
}
```

## Rendere un comando generico sul runtime {#comando-generico}
sintassi: fn comando<R: tauri::Runtime>(app: tauri::AppHandle<R>)
cosa: Rendere il comando generico su `R` permette di usarlo sia con il runtime vero sia con quello dei test (`tauri::test::MockRuntime`). I plugin devono scriverli sempre così.
cerca: Runtime generico AppHandle<R> MockRuntime test comando plugin trait bound tauri::test
livello: avanzato
vedi: tauri.test-app-finta-rust, tauri.plugin-proprio

```rust
// src-tauri/src/lib.rs
use tauri::{AppHandle, Manager, Runtime};

#[tauri::command]
fn nome_app<R: Runtime>(app: AppHandle<R>) -> String {
    app.package_info().name.clone()
}

#[tauri::command]
fn finestre_aperte<R: Runtime>(app: AppHandle<R>) -> usize {
    app.webview_windows().len()
}
```

## Inviare byte grezzi a un comando {#comando-byte-ricevuti}
sintassi: fn comando(richiesta: tauri::ipc::Request<'_>) · InvokeBody::Raw(byte)
cosa: Per file o immagini evita il JSON: la pagina passa un `Uint8Array` come argomento e il comando legge `richiesta.body()`. I dati in più viaggiano nelle intestazioni (`headers`).
cerca: ipc Request InvokeBody Raw byte Uint8Array upload file grande binario headers
livello: avanzato
vedi: tauri.risposta-binaria, tauri.invia-byte-ts

```rust
// src-tauri/src/lib.rs
use tauri::ipc::{InvokeBody, Request};

#[tauri::command]
fn salva_byte(richiesta: Request<'_>) -> Result<String, String> {
    let InvokeBody::Raw(byte) = richiesta.body() else {
        return Err("servono dei byte".into());
    };
    let nome = richiesta.headers().get("nome-file").and_then(|v| v.to_str().ok());
    Ok(format!("{}: {} byte", nome.unwrap_or("senza nome"), byte.len()))
}
```

## Inviare byte da TypeScript a Rust {#invia-byte-ts}
sintassi: invoke('comando', uint8array, { headers: { … } })
cosa: Se il secondo argomento di `invoke` è un `Uint8Array` o un `ArrayBuffer`, i byte arrivano al comando senza passare dal JSON. Il terzo argomento porta le intestazioni.
cerca: invoke Uint8Array ArrayBuffer headers InvokeOptions byte binario upload file comando Request
livello: avanzato
vedi: tauri.comando-byte-ricevuti

```ts
// src/main.ts
import { invoke } from '@tauri-apps/api/core'

const byte = new TextEncoder().encode('contenuto della foto')
const esito = await invoke<string>('salva_byte', byte, {
  headers: { 'nome-file': 'anna.png' },
})
console.log(esito)
```
