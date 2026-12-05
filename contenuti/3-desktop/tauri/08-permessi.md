---
argomento: permessi
titolo: Permessi, capabilities e CSP
intro: Dire a Tauri che cosa può fare ogni finestra: file di capability, permessi dei plugin, scope e sicurezza della pagina.
---

## Scrivere la capability minima della finestra {#capability-base}
sintassi: src-tauri/capabilities/default.json
cosa: Un file di capability collega un elenco di permessi a una o più finestre. Senza permessi, la pagina non può usare né le API di Tauri né i plugin.
cerca: capabilities default.json identifier windows permissions core:default permessi finestra
livello: base
prova: sintassi
vedi: tauri.permessi-plugin, tauri.capability-registrazione

Tutti i file della cartella `capabilities/` sono attivi, a meno che `tauri.conf.json` ne elenchi solo alcuni.

```json
{
  "$schema": "../gen/schemas/desktop-schema.json",
  "identifier": "default",
  "description": "Permessi della finestra principale",
  "windows": ["main"],
  "permissions": ["core:default"]
}
```

## Dare a una finestra i permessi di un plugin {#permessi-plugin}
sintassi: "permissions": ["plugin:default", "plugin:allow-azione"]
cosa: Ogni plugin pubblica un permesso `default` con le azioni più sicure e permessi singoli `allow-…` per le altre. Aggiungi solo quelli che ti servono.
cerca: permessi plugin fs:default dialog:default allow deny opener notification permission identifier
livello: base
prova: sintassi
vedi: tauri.capability-base, tauri.permessi-scope

La lista dei permessi di un plugin è nella sua pagina della documentazione, sezione «Permissions».

```json
{
  "identifier": "default",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "dialog:default",
    "fs:allow-read-text-file",
    "fs:allow-write-text-file",
    "notification:default"
  ]
}
```

## Dare i permessi per controllare la finestra {#permessi-finestre}
sintassi: core:window:allow-set-title
cosa: `core:default` permette soprattutto di leggere informazioni sulla finestra. Per modificarla (titolo, chiusura, creazione di finestre) servono permessi espliciti.
cerca: core:window allow-close allow-minimize allow-set-title create-webview-window permessi finestra not allowed
livello: medio
prova: sintassi
vedi: tauri.finestra-controlli-ts, tauri.finestra-ts-nuova

```json
{
  "identifier": "finestra-completa",
  "windows": ["main"],
  "permissions": [
    "core:window:allow-set-title",
    "core:window:allow-minimize",
    "core:window:allow-toggle-maximize",
    "core:window:allow-close",
    "core:webview:allow-create-webview-window"
  ]
}
```

## Limitare un permesso con lo scope {#permessi-scope}
sintassi: { "identifier": "fs:scope", "allow": [{ "path": "…" }] }
cosa: Lo scope elenca i percorsi (o gli indirizzi) a cui il permesso si applica. `deny` ha sempre la precedenza su `allow`. `$APPDATA`, `$HOME` e simili sono variabili.
cerca: scope allow deny path $APPDATA $HOME $DOCUMENT fs:scope limitare cartelle percorsi consentiti
livello: medio
prova: sintassi
vedi: tauri.permessi-plugin, tauri.fs-leggi-ts

Altre variabili: `$APPCONFIG`, `$APPLOCALDATA`, `$APPCACHE`, `$DOWNLOAD`, `$DESKTOP`, `$RESOURCE`, `$TEMP`.

```json
{
  "identifier": "dati-app",
  "windows": ["main"],
  "permissions": [
    "fs:allow-read-text-file",
    "fs:allow-write-text-file",
    {
      "identifier": "fs:scope",
      "allow": [{ "path": "$APPDATA/**" }],
      "deny": [{ "path": "$APPDATA/segreti/**" }]
    }
  ]
}
```

## Limitare una capability a certi sistemi {#capability-piattaforme}
sintassi: "platforms": ["windows", "linux"]
cosa: Con `platforms` la capability vale solo sui sistemi elencati: utile per i permessi che esistono solo su desktop o solo su mobile.
cerca: platforms windows linux macos android ios capability piattaforma desktop mobile
livello: avanzato
prova: sintassi
vedi: tauri.capability-base

```json
{
  "identifier": "solo-desktop",
  "windows": ["main"],
  "platforms": ["windows", "macOS", "linux"],
  "permissions": ["core:window:allow-set-always-on-top"]
}
```

## Scegliere quali capability sono attive {#capability-registrazione}
sintassi: app.security.capabilities: ["nome", …]
cosa: Di norma ogni file in `capabilities/` è attivo. Se elenchi gli identificatori in `tauri.conf.json`, restano attivi solo quelli.
cerca: security capabilities tauri.conf.json elenco attive identifier abilitare disabilitare inline
livello: medio
prova: sintassi
vedi: tauri.capability-base, tauri.tauri-conf

Nell’elenco puoi anche scrivere una capability intera, come oggetto.

```json
{
  "app": {
    "security": {
      "capabilities": ["default", "finestra-completa"]
    }
  }
}
```

## Dare permessi a una pagina remota {#capability-remote}
sintassi: "remote": { "urls": ["https://…"] }
cosa: Una pagina caricata da internet non ha permessi, salvo quelli di una capability con `remote.urls` che ne elenca l’indirizzo. Concedi pochissimo.
cerca: remote urls capability pagina esterna sito internet permessi webview fiducia
livello: avanzato
prova: sintassi
vedi: tauri.capability-base, tauri.csp

I permessi dei plugin si danno a pagine remote solo se strettamente necessario.

```json
{
  "identifier": "guida-online",
  "windows": ["guida"],
  "remote": { "urls": ["https://guida.example.com/*"] },
  "permissions": ["core:event:default"]
}
```

## Dare permessi ai comandi della tua app {#comandi-app-manifest}
sintassi: tauri_build::AppManifest::new().commands(&["comando"])
cosa: Di norma ogni comando dell’app è chiamabile da qualsiasi finestra. Dichiarandoli in `build.rs`, Tauri genera `allow-<comando>` e `deny-<comando>` e li controlla.
cerca: AppManifest build.rs commands permessi comandi app allow deny try_build tauri_build
livello: avanzato
vedi: tauri.permesso-comando, tauri.permesso-toml

Il nome del permesso usa i trattini: `elenca_contatti` diventa `allow-elenca-contatti`.

```rust
// src-tauri/build.rs
fn main() {
    tauri_build::try_build(
        tauri_build::Attributes::new().app_manifest(
            tauri_build::AppManifest::new().commands(&["elenca_contatti", "aggiungi"]),
        ),
    )
    .expect("errore nella build");
}
```

## Consentire un comando proprio in una capability {#permesso-comando}
sintassi: "permissions": ["allow-nome-comando"]
cosa: Dopo l’`AppManifest`, il permesso generato si scrive nella capability della finestra che può chiamare il comando.
cerca: allow comando app permesso capability chiamare invoke generato autogenerato
livello: avanzato
prova: sintassi
vedi: tauri.comandi-app-manifest

Se la finestra non ha il permesso, `invoke` fallisce con «not allowed».

```json
{
  "identifier": "default",
  "windows": ["main"],
  "permissions": ["core:default", "allow-elenca-contatti", "allow-aggiungi"]
}
```

## Raggruppare comandi in un permesso {#permesso-toml}
sintassi: [[permission]] identifier = "…" commands.allow = […]
cosa: Un file TOML in `src-tauri/permissions/` definisce permessi con nome tuo, che raccolgono più comandi: la capability li cita con un solo identificatore.
cerca: permissions toml permission identifier commands.allow gruppo set permesso personalizzato
livello: avanzato
prova: sintassi
vedi: tauri.permesso-comando

```toml
# src-tauri/permissions/rubrica.toml
[[permission]]
identifier = "leggi-rubrica"
description = "Consente di leggere i contatti"
commands.allow = ["elenca_contatti", "conta_contatti"]
```

## Impostare la Content Security Policy {#csp}
sintassi: app.security.csp
cosa: La CSP dice al webview da dove può caricare script, stili, immagini e connessioni. Una politica stretta limita i danni se la pagina carica contenuti non fidati.
cerca: csp content security policy default-src script-src connect-src sicurezza xss ipc
livello: medio
prova: sintassi
vedi: tauri.csp-api-esterne, tauri.asset-protocol

Con `"csp": null` la protezione è spenta: va bene solo per prove.

```json
{
  "app": {
    "security": {
      "csp": "default-src 'self'; connect-src ipc: http://ipc.localhost; style-src 'self' 'unsafe-inline'"
    }
  }
}
```

## Consentire API esterne nella CSP {#csp-api-esterne}
sintassi: connect-src 'self' https://api.example.com
cosa: Se la pagina chiama un’API con `fetch`, l’indirizzo va aggiunto a `connect-src`. `devCsp` è una politica separata, usata solo con `tauri dev`.
cerca: csp connect-src devCsp fetch api esterna blocco richiesta img-src font-src
livello: medio
prova: sintassi
vedi: tauri.csp

```json
{
  "app": {
    "security": {
      "csp": "default-src 'self'; connect-src ipc: http://ipc.localhost https://api.example.com",
      "devCsp": "default-src 'self'; connect-src ipc: http://ipc.localhost ws://localhost:5173"
    }
  }
}
```

## Mostrare immagini del disco con asset protocol {#asset-protocol}
sintassi: app.security.assetProtocol: { enable, scope }
cosa: Il protocollo `asset` permette alla pagina di usare file locali (immagini, video) con `convertFileSrc`. Lo scope limita le cartelle raggiungibili.
cerca: assetProtocol convertFileSrc asset protocol immagine locale file disco img src scope
livello: avanzato
prova: sintassi
vedi: tauri.csp, tauri.permessi-scope

Serve la funzione `protocol-asset` del crate `tauri` e `asset:` in `img-src` della CSP.

```json
{
  "app": {
    "security": {
      "csp": "default-src 'self'; img-src 'self' asset: http://asset.localhost",
      "assetProtocol": { "enable": true, "scope": ["$APPDATA/immagini/**"] }
    }
  }
}
```

## Capire l’errore «not allowed» {#errore-permesso}
cosa: Quando manca un permesso, `invoke` rifiuta la chiamata e il messaggio elenca i permessi che la autorizzerebbero. Aggiungine uno alla capability della finestra.
cerca: not allowed permissions associated command errore forbidden path scope permesso mancante
livello: base
prova: doc
vedi: tauri.capability-base, tauri.permessi-scope

Se l’errore parla di «forbidden path», il permesso c’è ma lo scope non include il percorso.

```text
fs.read_text_file not allowed. Permissions associated with this command:
fs:allow-read-text-file, fs:default, fs:read-all
```

## Leggere e scrivere nelle cartelle dell’app {#permessi-fs-cartelle-app}
sintassi: "fs:allow-appdata-read-recursive", "fs:allow-appdata-write-recursive"
cosa: I permessi con il nome della cartella (`appdata`, `appconfig`, `applocaldata`, `appcache`, `applog`) uniscono azioni e scope: accesso a quella cartella e alle sottocartelle, senza scrivere percorsi.
cerca: fs allow-appdata-read-recursive allow-app-write-recursive appconfig applocaldata permessi cartelle scope
livello: base
prova: sintassi
vedi: tauri.permessi-scope, tauri.fs-leggi-ts

Per escludere una sottocartella aggiungi `{ "identifier": "fs:scope", "deny": [{ "path": "$APPDATA/segreti/**" }] }`: `deny` vince sempre.

```json
{
  "identifier": "dati-app",
  "windows": ["main"],
  "permissions": [
    "fs:allow-appdata-read-recursive",
    "fs:allow-appdata-write-recursive",
    { "identifier": "fs:scope", "deny": [{ "path": "$APPDATA/segreti/**" }] }
  ]
}
```

## Consentire solo certi indirizzi al plugin http {#permessi-http-url}
sintassi: { "identifier": "http:default", "allow": [{ "url": "https://…" }] }
cosa: `http:default` abilita le funzioni di `fetch`, ma nessun indirizzo: ogni sito va elencato nello scope. L’asterisco copre i sottodomini; `deny` esclude gli indirizzi da non raggiungere mai.
cerca: plugin-http scope url allow deny https wildcard sottodominio fetch url not allowed
livello: base
prova: sintassi
vedi: tauri.http-fetch-ts, tauri.csp-api-esterne

```json
{
  "identifier": "rete",
  "windows": ["main"],
  "permissions": [
    {
      "identifier": "http:default",
      "allow": [{ "url": "https://api.example.com/*" }, { "url": "https://*.example.org" }],
      "deny": [{ "url": "https://api.example.com/admin/*" }]
    }
  ]
}
```

## Consentire un programma esterno e i suoi argomenti {#permessi-shell-comando}
sintassi: { "identifier": "shell:allow-execute", "allow": [{ "name", "cmd", "args" }] }
cosa: Ogni programma lanciabile dalla pagina ha un `name` (quello di `Command.create`), il `cmd` reale e gli argomenti ammessi. Un argomento libero si limita con un `validator` (regex).
cerca: shell allow-execute allow-spawn scope name cmd args validator regex Command.create
livello: avanzato
prova: sintassi
vedi: tauri.shell-comando-ts, tauri.sidecar-config

```json
{
  "identifier": "programmi",
  "windows": ["main"],
  "permissions": [
    {
      "identifier": "shell:allow-execute",
      "allow": [
        { "name": "git-versione", "cmd": "git", "args": ["--version"] },
        { "name": "git-stato", "cmd": "git", "args": ["status", { "validator": "--short|--branch" }] }
      ]
    }
  ]
}
```

## Usare una capability per più finestre {#capability-finestre-multiple}
sintassi: "windows": ["main", "dettaglio-*"]
cosa: `windows` accetta più etichette e anche modelli con `*`: tutte le finestre aperte a runtime con etichetta che inizia per `dettaglio-` ottengono gli stessi permessi, senza una capability ciascuna.
cerca: capability windows glob wildcard etichette finestre multiple dettaglio-* webviews finestre dinamiche label
livello: base
prova: sintassi
vedi: tauri.capability-base, tauri.finestra-builder

```json
{
  "identifier": "finestre-contatti",
  "description": "Finestra principale e finestre di dettaglio",
  "windows": ["main", "dettaglio-*"],
  "permissions": ["core:default", "core:window:allow-set-title", "dialog:default"]
}
```

## Dare i permessi di base: eventi, percorsi, app {#permessi-core-gruppi}
sintassi: core:event:default · core:path:default · core:app:default
cosa: `core:default` raggruppa i permessi dei moduli base. Puoi darli uno alla volta: `core:event` (emit e listen), `core:path`, `core:app`, `core:menu`, `core:tray`, `core:image`, `core:resources`.
cerca: core:default core:event core:path core:app core:menu core:tray core:image core:webview permessi base gruppi
livello: medio
prova: sintassi
vedi: tauri.capability-base, tauri.permessi-finestre

Con `core:event:allow-emit-to` la pagina può inviare eventi a una finestra precisa.

```json
{
  "identifier": "base-minima",
  "windows": ["main"],
  "permissions": [
    "core:event:default",
    "core:path:default",
    "core:app:default",
    "core:menu:default",
    "core:tray:default"
  ]
}
```

## Dare i permessi dei plugin di sistema {#permessi-plugin-sistema}
sintassi: "clipboard-manager:allow-write-text", "global-shortcut:allow-register", …
cosa: Alcuni plugin non abilitano nulla per default: appunti e scorciatoie globali vanno dati azione per azione. Altri hanno un `default` già pronto, come `autostart`, `updater` e `window-state`.
cerca: permessi clipboard-manager global-shortcut autostart process updater log deep-link window-state positioner capability
livello: medio
prova: sintassi
vedi: tauri.permessi-plugin, tauri.appunti-scrivi-ts

```json
{
  "identifier": "sistema",
  "windows": ["main"],
  "permissions": [
    "clipboard-manager:allow-write-text",
    "global-shortcut:allow-register",
    "global-shortcut:allow-unregister",
    "autostart:default",
    "process:allow-restart",
    "updater:default",
    "window-state:default"
  ]
}
```

## Isolare i messaggi con il pattern isolation {#sicurezza-isolation}
sintassi: app.security.pattern: { "use": "isolation", "options": { "dir": … } }
cosa: Il pattern isolation esegue una piccola pagina intermedia (iframe) che controlla ogni messaggio verso il Rust prima di inoltrarlo: protegge da script di terze parti nelle dipendenze del frontend.
cerca: isolation pattern iframe isolamento sicurezza ipc dipendenze compromesse supply chain dir options
livello: avanzato
prova: sintassi
vedi: tauri.csp, tauri.valida-argomenti

Rende ogni chiamata un po’ più lenta e cifra i messaggi: attivalo solo se la pagina carica codice di cui non ti fidi del tutto.

```json
{
  "app": {
    "security": {
      "pattern": { "use": "isolation", "options": { "dir": "../dist-isolation" } }
    }
  }
}
```
