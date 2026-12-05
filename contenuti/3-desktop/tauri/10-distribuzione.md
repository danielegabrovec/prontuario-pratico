---
argomento: distribuzione
titolo: Distribuzione e pacchetti
intro: Creare l’installer per Windows, le icone, la versione, la firma e gli aggiornamenti automatici.
---

## Creare l’installer dell’app {#build-app}
sintassi: npm run tauri build
cosa: Compila il frontend, compila il Rust in modalità release e crea gli installer. Il risultato sta in `src-tauri/target/release/bundle/`.
cerca: tauri build cargo release installer bundle exe msi nsis pacchetto distribuire
concetto: web.pacchetto-app
livello: base
prova: fermo
vedi: tauri.bundle-targets, tauri.icone

Su Windows crea un installer NSIS (`.exe`) e uno MSI; la prima build è lenta.

```bash
npm run tauri build
# oppure
cargo tauri build
```

## Fare una build di prova con gli strumenti dev {#build-debug}
sintassi: npm run tauri build -- --debug
cosa: Con `--debug` il pacchetto è compilato senza ottimizzazioni e mantiene console e strumenti di sviluppo: serve per capire perché un’app installata si comporta in modo diverso.
cerca: build debug --debug installer prova devtools console eseguibile diagnosi errore
livello: medio
prova: fermo
vedi: tauri.build-app

```bash
npm run tauri build -- --debug
```

## Scegliere i formati dell’installer {#bundle-targets}
sintassi: bundle.targets: ["nsis", "msi"]
cosa: `targets` elenca i formati da produrre; `"all"` li crea tutti quelli disponibili sul sistema. Su Windows sono `nsis` e `msi`.
cerca: bundle targets nsis msi formati installer scegliere active icon configurazione
concetto: build.configurazione
livello: base
prova: sintassi
vedi: tauri.installatore-windows, tauri.build-app

Dalla riga di comando: `npm run tauri build -- --bundles nsis`.

```json
{
  "bundle": {
    "active": true,
    "targets": ["nsis", "msi"],
    "icon": ["icons/icon.ico", "icons/icon.png"]
  }
}
```

## Personalizzare l’installer NSIS {#installatore-windows}
sintassi: bundle.windows.nsis
cosa: Le opzioni `nsis` scelgono le lingue dell’installer e il tipo di installazione: `currentUser` non chiede i permessi di amministratore.
cerca: nsis installMode currentUser languages Italian installer windows opzioni lingua amministratore
livello: medio
prova: sintassi
vedi: tauri.bundle-targets, tauri.webview2-installer

```json
{
  "bundle": {
    "windows": {
      "nsis": {
        "languages": ["Italian", "English"],
        "installMode": "currentUser"
      }
    }
  }
}
```

## Gestire WebView2 nell’installer {#webview2-installer}
sintassi: bundle.windows.webviewInstallMode
cosa: Su Windows l’app usa WebView2. `webviewInstallMode` decide come installarlo se manca: scaricarlo, includerlo nell’installer, o usare una versione fissa.
cerca: webviewInstallMode WebView2 embedBootstrapper offlineInstaller downloadBootstrapper runtime windows
livello: avanzato
prova: sintassi
vedi: tauri.installatore-windows

`embedBootstrapper` aggiunge circa 2 MB ma scarica comunque WebView2 da internet; per un installer che funziona offline usa `offlineInstaller` (oltre 100 MB in più).

```json
{
  "bundle": {
    "windows": {
      "webviewInstallMode": { "type": "embedBootstrapper" }
    }
  }
}
```

## Generare le icone dell’app {#icone}
sintassi: npm run tauri icon percorso/logo.png
cosa: Da un’immagine quadrata (meglio 1024 x 1024 pixel) crea tutte le dimensioni e i formati in `src-tauri/icons/`: `.ico` per Windows, `.icns` per macOS, `.png`.
cerca: tauri icon icone logo ico icns png generare dimensioni src-tauri icons
livello: base
prova: fermo
vedi: tauri.bundle-targets

```bash
npm run tauri icon ./logo.png
```

## Impostare la versione dell’app {#versione}
sintassi: "version": "../package.json"
cosa: `version` può essere un numero o un percorso a `package.json`: così la versione si cambia in un solo posto. Dal Rust la leggi con `app.package_info().version`.
cerca: version package.json versione app semver productName aggiornare numero versione
livello: medio
prova: sintassi
vedi: tauri.tauri-conf, tauri.updater-config

```json
{
  "productName": "rubrica",
  "version": "../package.json"
}
```

## Ridurre le dimensioni dell’eseguibile {#profilo-release}
sintassi: [profile.release]
cosa: Le opzioni del profilo `release` in `Cargo.toml` riducono molto il file finale, a costo di una compilazione più lunga.
cerca: profile release lto opt-level strip panic abort codegen-units dimensione eseguibile ridurre peso
livello: avanzato
prova: sintassi
vedi: tauri.build-app

```toml
# src-tauri/Cargo.toml
[profile.release]
codegen-units = 1
lto = true
opt-level = "s"
panic = "abort"
strip = true
```

## Compilare l’installer su GitHub Actions {#ci-github}
sintassi: uses: tauri-apps/tauri-action@v0
cosa: L’azione ufficiale costruisce l’installer su una macchina Windows pulita a ogni tag di versione. Con `GITHUB_TOKEN` può anche allegarlo a una release.
cerca: github actions tauri-action workflow ci yaml rilascio tag release automatica
livello: avanzato
prova: sintassi
vedi: tauri.build-app

Per pubblicare la release aggiungi alla voce di `tauri-action` il blocco `env` con `GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}`.

```yaml
# .github/workflows/rilascio.yml
on:
  push:
    tags: ['v*']
jobs:
  windows:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24 }
      - uses: dtolnay/rust-toolchain@stable
      - run: npm ci
      - uses: tauri-apps/tauri-action@v0
```

## Configurare gli aggiornamenti automatici {#updater-config}
sintassi: plugins.updater: { pubkey, endpoints }
cosa: Il plugin `updater` controlla un indirizzo che risponde con la versione più recente. `pubkey` è la chiave pubblica con cui l’app verifica la firma dei pacchetti scaricati.
cerca: updater plugin pubkey endpoints createUpdaterArtifacts aggiornamento automatico configurazione latest.json
livello: avanzato
prova: sintassi
vedi: tauri.updater-ts, tauri.firma-aggiornamenti

Nota: gli aggiornamenti vanno firmati, senza firma l’app rifiuta il pacchetto. `{{target}}`, `{{arch}}` e `{{current_version}}` sono segnaposto che Tauri riempie.

```json
{
  "bundle": { "createUpdaterArtifacts": true },
  "plugins": {
    "updater": {
      "pubkey": "CHIAVE PUBBLICA GENERATA DA tauri signer",
      "endpoints": ["https://example.com/aggiornamenti/{{target}}/{{arch}}/{{current_version}}"]
    }
  }
}
```

## Cercare e installare un aggiornamento {#updater-ts}
sintassi: check() · downloadAndInstall()
cosa: `check()` interroga l’indirizzo configurato e restituisce l’aggiornamento disponibile, oppure `null`. `downloadAndInstall()` lo scarica e lo installa; poi si riavvia l’app.
cerca: plugin-updater check downloadAndInstall relaunch plugin-process aggiornare app nuova versione
concetto: web.aggiornamento-app
livello: avanzato
vedi: tauri.updater-config, electron.auto-update

Serve il permesso `updater:default`, e `process:default` per `relaunch`.

```ts
// src/main.ts
import { check } from '@tauri-apps/plugin-updater'
import { relaunch } from '@tauri-apps/plugin-process'

const aggiornamento = await check()
if (aggiornamento) {
  await aggiornamento.downloadAndInstall()
  await relaunch()
}
```

## Firmare i pacchetti degli aggiornamenti {#firma-aggiornamenti}
sintassi: npm run tauri signer generate -- -w percorso.key
cosa: Crea la coppia di chiavi per gli aggiornamenti. La chiave pubblica va nella configurazione, quella privata nell’ambiente di build, in `TAURI_SIGNING_PRIVATE_KEY`.
cerca: tauri signer generate chiave privata pubblica firma updater TAURI_SIGNING_PRIVATE_KEY pubkey
livello: avanzato
prova: fermo
vedi: tauri.updater-config, tauri.firma-codice

La chiave privata non va mai nel repository: se la perdi, gli utenti non potranno più aggiornare.

```bash
npm run tauri signer generate -- -w ~/.tauri/rubrica.key
export TAURI_SIGNING_PRIVATE_KEY="$(cat ~/.tauri/rubrica.key)"
npm run tauri build
```

## Firmare il codice per Windows {#firma-codice}
sintassi: bundle.windows.certificateThumbprint
cosa: La firma con un certificato di code signing evita gli avvisi di SmartScreen. Tauri firma `.exe` e installer con l’impronta del certificato installato nel sistema.
cerca: code signing certificato certificateThumbprint SmartScreen firma exe windows timestampUrl digestAlgorithm
concetto: web.firma-app
livello: avanzato
prova: sintassi
vedi: tauri.firma-aggiornamenti, tauri.installatore-windows, electron.firma-codice

È una firma diversa da quella degli aggiornamenti: servono entrambe, se usi il plugin `updater`.

```json
{
  "bundle": {
    "windows": {
      "certificateThumbprint": "0123456789ABCDEF0123456789ABCDEF01234567",
      "digestAlgorithm": "sha256",
      "timestampUrl": "http://timestamp.digicert.com"
    }
  }
}
```

## Includere un programma esterno (sidecar) {#sidecar-config}
sintassi: bundle.externalBin: ["binaries/nome"]
cosa: `externalBin` elenca i programmi da distribuire con l’app. Ogni file ha il suffisso del sistema (`nome-x86_64-pc-windows-msvc.exe`): Tauri sceglie quello giusto e lo copia accanto all’eseguibile.
cerca: externalBin sidecar binaries target triple rustc -vV host eseguibile incluso nome-x86_64-pc-windows-msvc
concetto: web.programma-incluso
livello: medio
prova: sintassi
vedi: tauri.shell-sidecar-ts, tauri.permessi-shell-comando

Il suffisso si legge da `rustc -vV` (riga `host`). La capability deve elencare lo stesso nome con `"sidecar": true`.

```json
{
  "bundle": {
    "externalBin": ["binaries/convertitore"]
  }
}
```

## Includere file e cartelle nell’app {#risorse-bundle}
sintassi: bundle.resources: ["modelli/**/*"] · { "origine": "destinazione" }
cosa: `resources` copia file accanto all’eseguibile: un elenco di modelli (glob) oppure una mappa «origine → destinazione» per cambiare il percorso. In Rust si trovano con `BaseDirectory::Resource`.
cerca: resources bundle risorse file inclusi glob modelli template json font resource_dir installer
concetto: web.risorse-incluse
livello: base
prova: sintassi
vedi: tauri.percorso-risorse, tauri.fs-risorse-ts

```json
{
  "bundle": {
    "resources": {
      "modelli/**/*": "modelli/",
      "licenze/LICENZA.txt": "LICENZA.txt"
    }
  }
}
```

## Associare un tipo di file all’app {#associazioni-file}
sintassi: bundle.fileAssociations: [{ ext, name, role }]
cosa: L’installer registra un’estensione (`.rubrica`) nel sistema: un doppio clic sul file apre la tua app, che riceve il percorso tra gli argomenti di avvio (o, su macOS, con `RunEvent::Opened`).
cerca: fileAssociations ext estensione associazione file doppio clic mimeType role Editor argomenti avvio
livello: medio
prova: sintassi
vedi: tauri.ricetta-istanza-singola, tauri.deeplink-config

Con l’istanza singola il secondo avvio ti consegna il percorso nella closure del plugin.

```json
{
  "bundle": {
    "fileAssociations": [
      { "ext": ["rubrica"], "name": "File rubrica", "description": "Rubrica di contatti", "role": "Editor" }
    ]
  }
}
```

## Descrivere l’app nell’installer {#metadati-bundle}
sintassi: bundle.publisher · copyright · category · shortDescription · longDescription
cosa: Questi campi riempiono le proprietà del programma installato (editore, copyright, descrizione) e le schede dei pacchetti Linux e macOS. Il nome e la versione vengono da `productName` e `version`.
cerca: publisher copyright category shortDescription longDescription homepage license metadati installer proprietà programma
livello: base
prova: sintassi
vedi: tauri.versione, tauri.bundle-targets

```json
{
  "bundle": {
    "publisher": "Studio Esempio",
    "copyright": "© 2026 Studio Esempio",
    "category": "Productivity",
    "shortDescription": "Rubrica dei contatti",
    "longDescription": "Gestisce contatti, gruppi e note dal desktop."
  }
}
```

## Usare le opzioni del comando build {#build-opzioni}
sintassi: tauri build --bundles nsis --no-bundle --target tripla --config file.json
cosa: `--bundles` sceglie i formati, `--no-bundle` crea solo l’eseguibile, `--target` compila per un’altra architettura (prima `rustup target add`), `--config` unisce un file in più, `--ci` evita domande.
cerca: tauri build --bundles --no-bundle --target --config --ci --features opzioni installer
livello: base
prova: fermo
vedi: tauri.build-app, tauri.conf-piattaforma

```bash
npm run tauri build -- --bundles nsis
npm run tauri build -- --no-bundle
npm run tauri build -- --target aarch64-pc-windows-msvc
npm run tauri build -- --config src-tauri/tauri.prova.conf.json
```

## Leggere le variabili d’ambiente del build {#variabili-build}
sintassi: TAURI_ENV_PLATFORM · TAURI_ENV_DEBUG · TAURI_ENV_TARGET_TRIPLE
cosa: Per `beforeDevCommand` e `beforeBuildCommand` Tauri imposta `TAURI_ENV_PLATFORM` (`windows`, `darwin`…), `TAURI_ENV_ARCH` e `TAURI_ENV_DEBUG`: il bundler del frontend le legge per adattare il build.
cerca: TAURI_ENV_PLATFORM TAURI_ENV_DEBUG TAURI_ENV_ARCH TAURI_ENV_FAMILY vite.config minify sourcemap beforeBuildCommand
livello: avanzato
vedi: tauri.frontend-vite, tauri.build-debug

```ts
// vite.config.ts
declare const process: { env: Record<string, string | undefined> }

const debug = Boolean(process.env.TAURI_ENV_DEBUG)
export default {
  build: {
    target: process.env.TAURI_ENV_PLATFORM === 'windows' ? 'chrome105' : 'safari13',
    minify: debug ? false : 'esbuild',
    sourcemap: debug,
  },
}
```

## Creare l’app per Android e iOS {#mobile-init}
sintassi: npm run tauri android init · ios init · android dev · android build
cosa: Il comando `init` genera il progetto nativo (`src-tauri/gen/android`, `gen/apple`) e `dev` o `build` lo usa. Servono Android Studio e l’NDK per Android; per iOS un Mac con Xcode.
cerca: tauri android init ios init android dev android build apk aab Xcode
livello: avanzato
prova: fermo
vedi: tauri.cfg-desktop-rust, tauri.lib-run

La logica sta in `lib.rs` con `#[cfg_attr(mobile, tauri::mobile_entry_point)]`: `main.rs` non serve su mobile.

```bash
npm run tauri android init
npm run tauri android dev
npm run tauri android build -- --apk
```

## Preparare il file latest.json degli aggiornamenti {#updater-json}
sintassi: latest.json: { version, notes, pub_date, platforms }
cosa: L’indirizzo in `endpoints` deve restituire un JSON con la versione disponibile e, per ogni piattaforma, l’URL del pacchetto e la sua firma (il contenuto del file `.sig` generato dal build).
cerca: updater latest.json static json version notes pub_date platforms windows-x86_64 signature url
livello: avanzato
prova: sintassi
vedi: tauri.updater-config, tauri.firma-aggiornamenti

```json
{
  "version": "1.5.0",
  "notes": "Importazione da CSV",
  "pub_date": "2026-12-01T10:00:00Z",
  "platforms": {
    "windows-x86_64": {
      "signature": "contenuto del file .sig",
      "url": "https://example.com/rubrica_1.5.0_x64-setup.exe"
    }
  }
}
```

## Usare i segnaposto negli indirizzi dell’updater {#updater-segnaposto}
sintassi: "endpoints": ["https://…/{{target}}/{{arch}}/{{current_version}}"]
cosa: Nell’indirizzo puoi usare `{{current_version}}`, `{{target}}` (`windows`, `linux`, `darwin`) e `{{arch}}`: il tuo server risponde con un `204` se non ci sono novità o con il JSON dell’aggiornamento.
cerca: updater endpoints segnaposto current_version target arch 204 no content server dinamico aggiornamenti
livello: avanzato
prova: sintassi
vedi: tauri.updater-json, tauri.updater-config

```json
{
  "plugins": {
    "updater": {
      "endpoints": ["https://aggiornamenti.example.com/{{target}}/{{arch}}/{{current_version}}"]
    }
  }
}
```
