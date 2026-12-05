---
argomento: distribuzione
titolo: Distribuzione
intro: Impacchettare l’app, creare gli installer, firmarla e aggiornarla con Electron Forge ed electron-builder.
---

## Impacchettare l’app con Electron Forge {#forge-package}
sintassi: npm run package
cosa: Crea la cartella dell’app pronta da eseguire (senza installer) per il tuo sistema operativo, dentro `out/`.
cerca: forge package electron-forge impacchettare cartella out exe app asar build
livello: base
prova: fermo
vedi: electron.forge-make

Serve in un progetto creato con Forge. Lo script `package` del `package.json` lancia `electron-forge package`.

```bash
npm run package
```

## Creare gli installer con Electron Forge {#forge-make}
sintassi: npm run make
cosa: Impacchetta l’app e crea gli installer per la piattaforma corrente (per esempio `.exe`, `.dmg`, `.deb`, `.zip`), dentro `out/make`.
cerca: forge installer exe dmg deb rpm zip squirrel maker out
concetto: web.pacchetto-app
livello: base
prova: fermo
vedi: electron.forge-config

I formati prodotti dipendono dai «maker» configurati. Windows, macOS e Linux richiedono di solito il loro sistema operativo.

```bash
npm run make
```

## Configurare i maker di Electron Forge {#forge-config}
sintassi: module.exports = { packagerConfig, makers }
cosa: Il file `forge.config.js` dice come impacchettare e quali installer creare per ogni piattaforma.
cerca: forge.config.js makers maker-squirrel maker-zip maker-deb maker-rpm packagerConfig configurazione
livello: medio
vedi: electron.icone-app, electron.firma-codice

Ogni maker è un pacchetto npm `@electron-forge/maker-…` da installare con `npm install --save-dev`.

```js
// forge.config.js
module.exports = {
  packagerConfig: { name: 'Rubrica', asar: true },
  makers: [
    { name: '@electron-forge/maker-squirrel', config: {} },
    { name: '@electron-forge/maker-zip', platforms: ['darwin'] },
    { name: '@electron-forge/maker-deb', config: {} },
  ],
}
```

## Creare l’installer con electron-builder {#builder-build}
sintassi: npx electron-builder
cosa: electron-builder è l’alternativa a Forge: legge la configurazione nel `package.json` e crea gli installer in `dist/`.
cerca: electron-builder installer nsis dmg appimage build dist distribuzione pacchetto exe script
concetto: web.pacchetto-app
livello: base
prova: fermo
vedi: electron.builder-config

Aggiungi uno script `"dist": "electron-builder"` e lancia `npm run dist`.

```bash
npm install --save-dev electron-builder
npx electron-builder --win --x64
```

## Configurare electron-builder nel package.json {#builder-config}
sintassi: "build": { "appId": …, "win": …, "mac": … }
cosa: La sezione `build` fissa identificativo, nome, cartella di uscita e il formato dell’installer per ogni sistema.
cerca: electron-builder build appId productName nsis dmg AppImage target configurazione
livello: medio
prova: sintassi
vedi: electron.builder-build

L’`appId` è un nome univoco in stile dominio rovesciato e non deve cambiare tra le versioni.

```json
{
  "build": {
    "appId": "com.example.rubrica",
    "productName": "Rubrica",
    "directories": { "output": "dist" },
    "win": { "target": "nsis" },
    "mac": { "target": "dmg" },
    "linux": { "target": "AppImage" }
  }
}
```

## Preparare le icone dell’app {#icone-app}
sintassi: packagerConfig: { icon: 'assets/icona' }
cosa: Ogni sistema vuole un formato diverso: `.ico` per Windows, `.icns` per macOS, `.png` per Linux.
cerca: icona icon ico icns png dimensioni 512 logo app packagerConfig formato installer
livello: medio
vedi: electron.forge-config

In Forge si scrive il percorso senza estensione: il pacchetto aggiunge quella giusta per la piattaforma. Parti da un PNG quadrato grande, almeno 512 pixel.

```js
// forge.config.js
module.exports = {
  packagerConfig: {
    name: 'Rubrica',
    icon: 'assets/icona', // assets/icona.ico, assets/icona.icns
  },
}
```

## Firmare e notarizzare l’app {#firma-codice}
sintassi: packagerConfig: { osxSign, osxNotarize }
cosa: La firma del codice prova chi ha creato l’app: senza, Windows e macOS mostrano avvisi di sicurezza o bloccano l’installazione.
cerca: firma codice code signing notarizzazione notarize osxSign certificato Developer ID smartscreen
concetto: web.firma-app
livello: avanzato
vedi: electron.forge-config

Servono un certificato a pagamento per Windows e un account Apple Developer per macOS. Le credenziali stanno nelle variabili d’ambiente, mai nel codice.

```js
// forge.config.js
module.exports = {
  packagerConfig: {
    osxSign: {},
    osxNotarize: {
      appleId: process.env.APPLE_ID,
      appleIdPassword: process.env.APPLE_PASSWORD,
      teamId: process.env.APPLE_TEAM_ID,
    },
  },
}
```

## Aggiornare l’app con il modulo autoUpdater {#auto-update}
sintassi: autoUpdater.setFeedURL({ url })
cosa: Il modulo `autoUpdater` controlla un indirizzo, scarica la nuova versione e la installa al riavvio.
cerca: autoUpdater aggiornamenti automatici update setFeedURL checkForUpdates quitAndInstall electron-updater squirrel
concetto: web.aggiornamento-app
livello: avanzato
vedi: electron.firma-codice, tauri.updater-ts

Il modulo integrato funziona solo su Windows e macOS, con l’app installata (e firmata su macOS). Per iniziare in fretta ci sono `update-electron-app` ed `electron-updater`.

```js
// main.js
const { app, autoUpdater } = require('electron')

app.whenReady().then(() => {
  autoUpdater.setFeedURL({ url: 'https://aggiornamenti.example.com/rubrica' })
  autoUpdater.on('update-downloaded', () => autoUpdater.quitAndInstall())
  autoUpdater.on('error', (errore) => console.error(errore.message))
  autoUpdater.checkForUpdates()
})
```

## Includere file extra nell’app impacchettata {#asar-risorse}
sintassi: process.resourcesPath
cosa: I file elencati in `extraResource` finiscono accanto all’app; `process.resourcesPath` ne dà la cartella a runtime.
cerca: extraResource resourcesPath asar file extra risorse impacchettata assets percorso runtime unpack
concetto: web.risorse-incluse
livello: avanzato

Dentro l’archivio `asar` i file sono di sola lettura e alcuni programmi esterni non li vedono: i file da dare ad altri processi vanno fuori dall’archivio.

```js
// main.js
const { app } = require('electron')
const path = require('node:path')

const base = app.isPackaged ? process.resourcesPath : __dirname
const modello = path.join(base, 'assets', 'modello.csv')
console.log(modello)

// forge.config.js: packagerConfig: { extraResource: ['./assets'] }
```

## Creare l’app per un’altra piattaforma {#cross-build}
sintassi: npx electron-forge make --platform=… --arch=…
cosa: Con `--platform` e `--arch` scegli sistema e architettura da produrre, dove gli strumenti lo permettono.
cerca: cross compile platform arch win32 darwin linux x64 arm64 piattaforma architettura
livello: avanzato
prova: fermo
vedi: electron.forge-make

L’app per macOS si crea di solito su un Mac, soprattutto per firma e notarizzazione. Per le altre piattaforme conviene un servizio di integrazione continua con un computer per sistema.

```bash
npx electron-forge make --platform=win32 --arch=x64
npx electron-forge make --platform=linux --arch=arm64
```
