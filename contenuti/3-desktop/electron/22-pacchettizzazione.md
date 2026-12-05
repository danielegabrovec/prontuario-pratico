---
argomento: pacchettizzazione
titolo: Pacchettizzazione, installer e aggiornamenti
intro: La configurazione completa di Forge ed electron-builder, la pubblicazione su GitHub, gli aggiornamenti automatici e l’identità dell’app su Windows.
---

## Scrivere un forge.config.js completo {#forge-config-completo}
sintassi: module.exports = { packagerConfig, rebuildConfig, makers, plugins, publishers }
cosa: Le sezioni di Forge: cosa impacchettare (`packagerConfig`), quali installer creare (`makers`), plugin e dove pubblicare.
cerca: forge.config.js packagerConfig makers plugins publishers rebuildConfig ignore asar configurazione completa forge
livello: medio
vedi: electron.forge-config, electron.asar-risorse

`ignore` esclude dall’archivio file che non servono a runtime (sorgenti, test): l’app pesa meno e non regala il codice dei test.

```js
// forge.config.js
module.exports = {
  packagerConfig: {
    name: 'Rubrica',
    executableName: 'rubrica',
    icon: 'assets/icona',
    asar: { unpack: '**/*.node' },
    ignore: [/^\/test/, /^\/\.vscode/, /\.md$/],
  },
  rebuildConfig: {},
  makers: [{ name: '@electron-forge/maker-zip', platforms: ['darwin', 'linux'] }],
  plugins: [],
}
```

## Gestire l’avvio dopo l’installazione con Squirrel {#forge-squirrel}
sintassi: if (require('electron-squirrel-startup')) app.quit()
cosa: L’installer Squirrel di Windows lancia l’app più volte (installazione, aggiornamento, rimozione): all’inizio del `main.js` si esce subito in quei casi.
cerca: electron-squirrel-startup squirrel windows installer maker-squirrel setup.exe shortcut collegamento installazione
livello: base
prova: doc
vedi: electron.forge-make

I template di Forge includono già questa riga. Senza, durante l’installazione si apre una finestra dell’app che non deve esistere.

```js
// main.js
const { app } = require('electron')

if (require('electron-squirrel-startup')) {
  app.quit()
}

app.whenReady().then(() => {
  // … crea la finestra
})
```

## Pubblicare le versioni su GitHub {#forge-publish}
sintassi: publishers: [{ name: '@electron-forge/publisher-github', config }]
cosa: `npm run publish` crea gli installer e li carica come release di GitHub, dove l’aggiornamento automatico li va a cercare.
cerca: forge publish publisher-github release github repository prerelease draft token pubblicare versione upload
livello: medio
prova: doc
vedi: electron.update-electron-app

Il token serve per scrivere sulle release: tienilo in una variabile d’ambiente (`GITHUB_TOKEN`), mai nel repository.

```js
// forge.config.js
module.exports = {
  publishers: [
    {
      name: '@electron-forge/publisher-github',
      config: {
        repository: { owner: 'esempio', name: 'rubrica' },
        prerelease: false,
        draft: true,
      },
    },
  ],
}
```

## Attivare i Fuses con il plugin di Forge {#forge-fuses}
sintassi: new FusesPlugin({ version: FuseVersion.V1, … })
cosa: Il plugin `plugin-fuses` imposta i Fuses sul programma impacchettato a ogni build, così non ci si dimentica di chiuderli.
cerca: FusesPlugin fuses forge plugin-fuses RunAsNode EnableCookieEncryption OnlyLoadAppFromAsar sicurezza hardening build
livello: avanzato
prova: doc
vedi: electron.fuses

`EnableEmbeddedAsarIntegrityValidation` verifica che l’archivio `asar` non sia stato modificato dopo la build.

```js
// forge.config.js
const { FusesPlugin } = require('@electron-forge/plugin-fuses')
const { FuseV1Options, FuseVersion } = require('@electron/fuses')

module.exports = {
  plugins: [
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
}
```

## Aggiornare l’app con update-electron-app {#update-electron-app}
sintassi: updateElectronApp(opzioni)
cosa: Una riga controlla le release di GitHub, scarica la nuova versione e avvisa l’utente: il modo più rapido per aggiornare un’app creata con Forge.
cerca: update-electron-app aggiornamenti automatici github releases update.electronjs.org autoUpdater forge squirrel
concetto: web.aggiornamento-app
livello: medio
prova: doc
vedi: electron.forge-publish, electron.auto-update

Funziona su macOS e Windows, con l’app firmata e il repository pubblico. Controlla solo se `app.isPackaged` è vero.

```js
// main.js
const { app } = require('electron')
const { updateElectronApp } = require('update-electron-app')

if (app.isPackaged) {
  updateElectronApp({ updateInterval: '1 hour' })
}
```

## Reagire agli eventi dell’aggiornamento {#updater-eventi}
sintassi: autoUpdater.on('update-available' | 'update-downloaded' | 'error', …)
cosa: L’`autoUpdater` racconta ogni fase: controllo, aggiornamento trovato, scaricato, errore; di solito si avvisa l’utente alla fine.
cerca: autoUpdater eventi checking-for-update update-available update-not-available update-downloaded error quitAndInstall
livello: avanzato
vedi: electron.auto-update

Non riavviare di colpo: chiedi all’utente con un dialogo e chiama `quitAndInstall()` solo se accetta.

```js
// main.js
const { app, autoUpdater, dialog } = require('electron')

app.whenReady().then(() => {
  autoUpdater.on('update-available', () => console.log('Nuova versione trovata'))
  autoUpdater.on('update-downloaded', async (evento, note, nome) => {
    const { response } = await dialog.showMessageBox({ message: `Versione ${nome} pronta`, buttons: ['Riavvia', 'Più tardi'] })
    if (response === 0) autoUpdater.quitAndInstall()
  })
  autoUpdater.on('error', (errore) => console.error(errore.message))
})
```

## Aggiornare con electron-updater {#updater-builder}
sintassi: autoUpdater.checkForUpdatesAndNotify()
cosa: Con electron-builder si usa il pacchetto `electron-updater`: legge il file `latest.yml` accanto agli installer e funziona anche su Linux (AppImage).
cerca: electron-updater checkForUpdatesAndNotify latest.yml electron-builder aggiornamento appimage github nsis publish
concetto: web.aggiornamento-app
livello: medio
prova: doc
vedi: electron.builder-publish

L’installer deve essere pubblicato con la stessa configurazione `publish` di electron-builder, altrimenti `latest.yml` non esiste.

```js
// main.js
const { app } = require('electron')
const { autoUpdater } = require('electron-updater')

app.whenReady().then(() => {
  autoUpdater.on('update-available', (info) => console.log('Disponibile', info.version))
  autoUpdater.on('error', (errore) => console.error(errore.message))
  autoUpdater.checkForUpdatesAndNotify()
})
```

## Pubblicare con electron-builder {#builder-publish}
sintassi: "build": { "publish": { "provider": "github" } }
cosa: La sezione `publish` dice a electron-builder dove caricare gli installer e dove `electron-updater` deve cercarli.
cerca: electron-builder publish provider github s3 generic url release owner repo pubblicare aggiornamenti
livello: medio
prova: sintassi
vedi: electron.updater-builder, electron.builder-config

Con `provider: generic` serve solo un server web qualunque che metta a disposizione i file: utile se non vuoi usare GitHub.

```json
{
  "build": {
    "appId": "com.example.rubrica",
    "publish": [
      { "provider": "github", "owner": "esempio", "repo": "rubrica" }
    ]
  }
}
```

## Includere file e cartelle con electron-builder {#builder-files}
sintassi: "files", "extraResources", "asarUnpack"
cosa: `files` dice cosa mettere nell’app, `extraResources` cosa copiare accanto all’archivio, `asarUnpack` cosa estrarre dall’`asar` per i programmi esterni.
cerca: electron-builder files extraResources asarUnpack glob escludere includere risorse eseguibili esterni cartelle
concetto: web.risorse-incluse
livello: base
prova: sintassi
vedi: electron.asar-risorse

I percorsi sono glob: `!**/*.map` esclude i file di mappa. I file in `extraResources` si leggono da `process.resourcesPath`.

```json
{
  "build": {
    "files": ["dist/**/*", "package.json", "!**/*.map"],
    "extraResources": [{ "from": "assets/modelli", "to": "modelli" }],
    "asarUnpack": ["**/*.node"]
  }
}
```

## Scegliere come si installa su Windows con NSIS {#builder-nsis}
sintassi: "nsis": { "oneClick": false, "perMachine": false }
cosa: Le opzioni di NSIS decidono se l’installer è guidato o silenzioso, se va per utente o per tutto il computer e se l’utente sceglie la cartella.
cerca: nsis oneClick perMachine allowToChangeInstallationDirectory createDesktopShortcut installer windows electron-builder guidato
livello: medio
prova: sintassi
vedi: electron.builder-config

`oneClick: true` installa subito, senza domande, per l’utente corrente: va bene per app semplici che non richiedono permessi di amministratore.

```json
{
  "build": {
    "win": { "target": "nsis" },
    "nsis": {
      "oneClick": false,
      "perMachine": false,
      "allowToChangeInstallationDirectory": true,
      "createDesktopShortcut": "always"
    }
  }
}
```

## Dare un’identità all’app su Windows {#app-user-model-id}
sintassi: app.setAppUserModelId('com.example.rubrica')
cosa: Windows identifica l’app con l’AppUserModelID: serve per le notifiche, per raggruppare le finestre nella barra e per la jump list.
cerca: setAppUserModelId AppUserModelID windows notifiche toast taskbar raggruppare identificativo app appId
livello: base
vedi: electron.notifica-mostra

Usa lo stesso valore di `appId` di electron-builder. In sviluppo le notifiche mostrano `electron.app.Electron` finché non lo imposti.

```js
// main.js
const { app, Notification } = require('electron')

if (process.platform === 'win32') {
  app.setAppUserModelId('com.example.rubrica')
}

app.whenReady().then(() => {
  new Notification({ title: 'Rubrica', body: 'Pronta' }).show()
})
```
