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
vedi: tauri.updater-config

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
livello: avanzato
prova: sintassi
vedi: tauri.firma-aggiornamenti, tauri.installatore-windows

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
