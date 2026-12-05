---
argomento: store-sql-http
titolo: Store, SQL e HTTP
intro: Impostazioni persistenti, database SQLite e PostgreSQL, richieste di rete: i plugin store, sql e http a fondo.
---

## Impostare i valori predefiniti dello store {#store-default-ts}
sintassi: load(file, { defaults, autoSave })
cosa: `defaults` dà i valori iniziali alla prima apertura; se il file esiste già vince il contenuto salvato. Con `autoSave: false` scrivi sul disco solo quando chiami `save`.
cerca: plugin-store load defaults valori predefiniti primo avvio impostazioni iniziali autoSave has get
concetto: web.salva-locale
livello: base
vedi: tauri.store-ts, tauri.store-salva-ritardo-ts

```ts
// src/main.ts
import { load } from '@tauri-apps/plugin-store'

const store = await load('impostazioni.json', {
  defaults: { tema: 'chiaro', lingua: 'it', ultimoGruppo: 'Famiglia' },
  autoSave: false,
})
console.log(await store.get<string>('tema'), await store.has('lingua'))
```

## Salvare lo store in automatico {#store-salva-ritardo-ts}
sintassi: load(file, { defaults: {}, autoSave: 300 })
cosa: Con `autoSave` pari a un numero di millisecondi, ogni `set` programma una scrittura dopo quel ritardo: più modifiche ravvicinate producono un solo salvataggio.
cerca: plugin-store autoSave debounce salvataggio automatico ritardo millisecondi save scrittura disco
livello: medio
vedi: tauri.store-default-ts

Il valore predefinito è 100 ms: passa `false` per disattivare il salvataggio automatico.

```ts
// src/main.ts
import { load } from '@tauri-apps/plugin-store'

const store = await load('impostazioni.json', { defaults: {}, autoSave: 300 })

await store.set('finestraLarghezza', 1100)
await store.set('finestraAltezza', 720)
console.log(await store.length())
```

## Elencare ed eliminare le chiavi dello store {#store-chiavi-ts}
sintassi: store.keys() · store.entries() · store.delete(chiave)
cosa: `keys` e `entries` leggono tutto il contenuto, `delete` toglie una chiave (restituisce `true` se c’era), `clear` svuota lo store e `reset` torna ai valori predefiniti.
cerca: plugin-store keys values entries delete clear reset length chiavi elencare eliminare svuotare
livello: base
vedi: tauri.store-default-ts

```ts
// src/main.ts
import { load } from '@tauri-apps/plugin-store'

const store = await load('impostazioni.json', { defaults: { tema: 'chiaro' }, autoSave: false })

await store.set('ultimaRicerca', 'Bianchi')
for (const [chiave, valore] of await store.entries<unknown>()) {
  console.log(chiave, valore)
}
console.log(await store.delete('ultimaRicerca'))
```

## Reagire al cambio di una chiave {#store-osserva-ts}
sintassi: store.onKeyChange(chiave, callback) · store.onChange(callback)
cosa: La funzione si attiva quando la chiave cambia, anche per una modifica fatta dal Rust o da un’altra finestra. Restituisce la funzione per smettere di ascoltare.
cerca: plugin-store onKeyChange onChange osservare cambiamento tema reattivo sincronizzare finestre unlisten
livello: medio
vedi: tauri.store-rust, tauri.unlisten-ts

```ts
// src/main.ts
import { load } from '@tauri-apps/plugin-store'

const store = await load('impostazioni.json', { defaults: {}, autoSave: false })

const smetti = await store.onKeyChange<string>('tema', (tema) => {
  document.documentElement.dataset.tema = tema ?? 'chiaro'
})
// quando non serve più
smetti()
```

## Condividere lo store in tutta l’app con LazyStore {#store-lazy-ts}
sintassi: export const store = new LazyStore('impostazioni.json')
cosa: `LazyStore` si crea subito in un modulo, ma apre il file solo al primo uso: tutti i moduli importano la stessa istanza senza `await` all’avvio.
cerca: plugin-store LazyStore istanza condivisa modulo singleton importare store lazy init
livello: medio
vedi: tauri.store-ts

```ts
// src/impostazioni.ts
import { LazyStore } from '@tauri-apps/plugin-store'

export const impostazioni = new LazyStore('impostazioni.json', {
  defaults: { tema: 'chiaro' },
  autoSave: 200,
})

export async function cambiaTema(tema: 'chiaro' | 'scuro') {
  await impostazioni.set('tema', tema)
}
```

## Inserire una riga e sapere il suo id {#sql-id-inserito-ts}
sintassi: const { lastInsertId, rowsAffected } = await db.execute(query, valori)
cosa: `execute` restituisce `rowsAffected` (righe toccate) e `lastInsertId` (la chiave generata dall’ultimo `INSERT`, per SQLite e MySQL).
cerca: plugin-sql execute lastInsertId rowsAffected id inserito autoincrement INSERT risultato
concetto: sql.ultimo-id
livello: base
vedi: tauri.sql-ts, tauri.sql-aggiorna-ts

```ts
// src/main.ts
import Database from '@tauri-apps/plugin-sql'

const db = await Database.load('sqlite:rubrica.db')
const esito = await db.execute(
  'INSERT INTO contatti (nome, email, citta) VALUES ($1, $2, $3)',
  ['Giulia Amato', 'giulia@example.com', 'Torino'],
)
console.log('nuovo id:', esito.lastInsertId, 'righe:', esito.rowsAffected)
```

## Aggiornare ed eliminare righe {#sql-aggiorna-ts}
sintassi: db.execute('UPDATE … WHERE id = $1', [id])
cosa: `UPDATE` e `DELETE` passano da `execute`; `rowsAffected` dice quante righe sono cambiate, quindi `0` significa che nessuna riga corrispondeva.
cerca: plugin-sql UPDATE DELETE aggiornare eliminare rowsAffected WHERE parametri execute modificare riga
concetto: dbcodice.aggiorna
livello: base
vedi: tauri.sql-id-inserito-ts

```ts
// src/main.ts
import Database from '@tauri-apps/plugin-sql'

const db = await Database.load('sqlite:rubrica.db')

const modifica = await db.execute('UPDATE contatti SET citta = $1 WHERE nome = $2', ['Napoli', 'Luca Ferri'])
console.log('aggiornati:', modifica.rowsAffected)

const rimozione = await db.execute('DELETE FROM contatti WHERE nome = $1', ['Paolo Galli'])
console.log('eliminati:', rimozione.rowsAffected)
```

## Cercare per nome con LIKE {#sql-cerca-ts}
sintassi: select('… WHERE nome LIKE $1', ['%' + testo + '%'])
cosa: I caratteri `%` si aggiungono al valore del parametro, non alla query: così il testo digitato dall’utente non può cambiare l’SQL.
cerca: plugin-sql LIKE ricerca nome parametro sql injection filtro barra select
concetto: sql.filtra-testo
livello: base
vedi: tauri.sql-select-ts

```ts
// src/main.ts
import Database from '@tauri-apps/plugin-sql'

interface Contatto {
  id: number
  nome: string
}

const db = await Database.load('sqlite:rubrica.db')
const testo = 'Bian'
const trovati = await db.select<Contatto[]>(
  'SELECT id, nome FROM contatti WHERE nome LIKE $1 ORDER BY nome',
  [`%${testo}%`],
)
console.log(trovati.map((c) => c.nome))
```

## Collegarsi a PostgreSQL o MySQL {#sql-postgres-ts}
sintassi: Database.load('postgres://utente:password@host/database')
cosa: Lo stesso plugin apre anche PostgreSQL e MySQL: cambia l’indirizzo e attiva la feature nel `Cargo.toml` (`features = ["postgres"]`). Con PostgreSQL i segnaposto sono `$1`, `$2`; con MySQL `?`.
cerca: plugin-sql postgres mysql connessione stringa url server remoto feature postgres mysql sqlite
concetto: dbcodice.connetti
livello: medio
vedi: tauri.sql-ts

Non scrivere la password nel codice della pagina: tutto ciò che sta nel frontend si può leggere.

```ts
// src/main.ts
import Database from '@tauri-apps/plugin-sql'

const db = await Database.load('postgres://rubrica:segreto@localhost:5432/rubrica')
const righe = await db.select<{ totale: number }[]>('SELECT COUNT(*) AS totale FROM contatti')
console.log(righe[0].totale)
```

## Aggiungere una colonna con una seconda migrazione {#sql-migrazioni-multiple}
sintassi: vec![Migration { version: 1, … }, Migration { version: 2, … }]
cosa: Ogni migrazione ha un numero di versione crescente e viene eseguita una sola volta; per cambiare lo schema aggiungi una migrazione nuova, senza modificare quelle già distribuite.
cerca: tauri_plugin_sql Migration version ALTER TABLE ADD COLUMN schema aggiornamento database versione
concetto: dbcodice.migrazione
livello: avanzato
vedi: tauri.sql-migrazioni

```rust
// src-tauri/src/lib.rs
use tauri_plugin_sql::{Migration, MigrationKind};

fn migrazione(version: i64, description: &'static str, sql: &'static str) -> Migration {
    Migration { version, description, sql, kind: MigrationKind::Up }
}

fn main() {
    let migrazioni = vec![
        migrazione(1, "crea_contatti", "CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT);"),
        migrazione(2, "aggiungi_citta", "ALTER TABLE contatti ADD COLUMN citta TEXT;"),
    ];
    println!("{} migrazioni", migrazioni.len());
}
```

## Inviare dati JSON con POST {#http-post-json-ts}
sintassi: fetch(url, { method: 'POST', headers, body })
cosa: Con il `fetch` del plugin `http` un POST con JSON si scrive come nel browser. Controlla `risposta.ok` prima di leggere il corpo.
cerca: plugin-http fetch POST json body headers Content-Type inviare dati API rest
concetto: rete.post
livello: base
vedi: tauri.http-fetch-ts, tauri.http-errore-ts

```ts
// src/main.ts
import { fetch } from '@tauri-apps/plugin-http'

const risposta = await fetch('https://api.example.com/contatti', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome: 'Elena Costa', email: 'elena@example.com' }),
})
console.log(risposta.status, risposta.ok)
```

## Gestire gli errori di una richiesta {#http-errore-ts}
sintassi: if (!risposta.ok) …
cosa: `fetch` fallisce (eccezione) per problemi di rete o per un indirizzo non consentito dallo scope; una risposta 404 o 500 arriva invece normale e si riconosce da `ok`.
cerca: plugin-http errore risposta ok status 404 500 try catch url not allowed
concetto: rete.stato
livello: base
vedi: tauri.http-post-json-ts, tauri.permessi-scope

```ts
// src/main.ts
import { fetch } from '@tauri-apps/plugin-http'

try {
  const risposta = await fetch('https://api.example.com/contatti/99')
  if (!risposta.ok) {
    console.log('il server risponde', risposta.status)
  } else {
    console.log(await risposta.json())
  }
} catch (errore) {
  console.log('richiesta non riuscita:', errore)
}
```

## Annullare una richiesta dopo un tempo massimo {#http-timeout-ts}
sintassi: fetch(url, { signal: AbortSignal.timeout(ms), connectTimeout })
cosa: `AbortSignal.timeout` interrompe tutta la richiesta dopo il tempo dato; `connectTimeout` (opzione del plugin, in millisecondi) limita solo la fase di connessione.
cerca: plugin-http timeout AbortSignal connectTimeout maxRedirections annullare richiesta lenta tempo massimo
concetto: rete.timeout
livello: base
vedi: tauri.http-errore-ts

```ts
// src/main.ts
import { fetch } from '@tauri-apps/plugin-http'

const risposta = await fetch('https://api.example.com/rubrica', {
  signal: AbortSignal.timeout(8000),
  connectTimeout: 3000,
  maxRedirections: 2,
})
console.log(risposta.status)
```

## Scaricare un file su disco {#http-scarica-ts}
sintassi: writeFile(percorso, new Uint8Array(await risposta.arrayBuffer()))
cosa: Si legge la risposta come `arrayBuffer` e si salva con il plugin `fs`. Per file molto grandi è meglio scaricare dal Rust e mandare i progressi su un canale.
cerca: plugin-http scaricare download file arrayBuffer writeFile salvare disco allegato immagine
concetto: rete.scarica
livello: medio
vedi: tauri.fs-scrivi-binario-ts, tauri.canale-progressi

```ts
// src/main.ts
import { fetch } from '@tauri-apps/plugin-http'
import { BaseDirectory, writeFile } from '@tauri-apps/plugin-fs'

const risposta = await fetch('https://example.com/logo.png')
const byte = new Uint8Array(await risposta.arrayBuffer())
await writeFile('logo.png', byte, { baseDir: BaseDirectory.AppData })
console.log(byte.length, 'byte salvati')
```

## Fare richieste di rete dal Rust con reqwest {#http-reqwest-rust}
sintassi: tauri_plugin_http::reqwest::Client::new().get(url).send().await?
cosa: Il plugin `http` riesporta `reqwest`: dal Rust non ci sono scope né CORS. Imposta un `timeout` sul client e leggi il corpo con `text()`.
cerca: reqwest Client get send text timeout tauri_plugin_http Rust richiesta http backend async
concetto: rete.get
livello: medio
vedi: tauri.http-fetch-ts, tauri.comando-async

```rust
// src-tauri/src/lib.rs
use std::time::Duration;
use tauri_plugin_http::reqwest;

#[tauri::command]
async fn scarica_testo(indirizzo: String) -> Result<String, String> {
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(10))
        .build()
        .map_err(|e| e.to_string())?;
    let risposta = client.get(&indirizzo).send().await.map_err(|e| e.to_string())?;
    risposta.text().await.map_err(|e| e.to_string())
}
```
