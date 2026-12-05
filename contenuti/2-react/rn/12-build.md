---
argomento: build
titolo: Configurazione, build e distribuzione
intro: app.json, icone, build con EAS, invio agli store e aggiornamenti senza store.
---

## Configurare l’app in app.json {#app-json}
sintassi: { "expo": { "name", "slug", "version" } }
cosa: Il file `app.json` contiene il nome, l’identificativo e le impostazioni dell’app per Android e iOS.
cerca: app.json configurazione expo name slug bundleIdentifier package orientation
livello: base
prova: sintassi

`slug` e gli identificativi `bundleIdentifier` e `package` sono scelti una volta: poi non si cambiano più.

```json
{
  "expo": {
    "name": "Rubrica",
    "slug": "rubrica",
    "version": "1.0.0",
    "orientation": "portrait",
    "ios": { "bundleIdentifier": "it.example.rubrica" },
    "android": { "package": "it.example.rubrica" }
  }
}
```

## Configurare in codice con app.config.ts {#app-config}
sintassi: export default (): ExpoConfig => ({ … })
cosa: Un file `app.config.ts` al posto di `app.json` permette di calcolare i valori, per esempio da variabili d’ambiente.
cerca: app.config.ts app.config.js ExpoConfig dinamico variabili ambiente configurazione codice
livello: medio

Se esistono entrambi, `app.config` riceve il contenuto di `app.json` e lo può modificare.

```ts prepara
// file: expo-env.d.ts
/// <reference types="expo/types" />
```

```ts
import type { ExpoConfig } from 'expo/config'

export default (): ExpoConfig => ({
  name: process.env.APP_VARIANTE === 'prova' ? 'Rubrica (prova)' : 'Rubrica',
  slug: 'rubrica',
  version: '1.0.0',
})
```

## Cambiare icona e schermata di avvio {#icona-splash}
sintassi: "icon": "./assets/icon.png" e il plugin expo-splash-screen
cosa: L’icona è un’immagine PNG quadrata (1024 pixel); la schermata di avvio si imposta con il plugin `expo-splash-screen`.
cerca: icon splash icona schermata avvio caricamento adaptive-icon plugin immagine
livello: base
prova: sintassi

Nei progetti più vecchi la schermata di avvio si imposta con la chiave `splash`. Per Android l’icona adattiva ha `foregroundImage` e `backgroundColor` in `android.adaptiveIcon`.

```json
{
  "expo": {
    "icon": "./assets/icon.png",
    "plugins": [
      ["expo-splash-screen", { "image": "./assets/splash.png", "backgroundColor": "#ffffff" }]
    ]
  }
}
```

## Dichiarare permessi e motivazioni {#app-json-permessi}
sintassi: ios.infoPlist e android.permissions
cosa: Su iOS ogni permesso vuole una frase che spiega perché serve; su Android si elencano i permessi usati.
cerca: infoPlist NSCameraUsageDescription android permissions permesso motivazione fotocamera galleria
livello: medio
prova: sintassi

Senza la frase su iOS, l’app si chiude quando chiede il permesso.

```json
{
  "expo": {
    "ios": {
      "infoPlist": { "NSCameraUsageDescription": "La fotocamera serve per la foto del contatto" }
    },
    "android": { "permissions": ["CAMERA"] }
  }
}
```

## Numero di versione e numero di build {#versione-build}
sintassi: version, ios.buildNumber, android.versionCode
cosa: `version` è quella mostrata agli utenti; `buildNumber` e `versionCode` sono interi che crescono a ogni invio allo store.
cerca: version buildNumber versionCode numero build incrementare store autoIncrement
livello: medio
prova: sintassi

Con `"appVersionSource": "remote"` in `eas.json` EAS può incrementarli da solo.

```json
{
  "expo": {
    "version": "1.2.0",
    "ios": { "buildNumber": "14" },
    "android": { "versionCode": 14 }
  }
}
```

## Configurare EAS Build {#eas-configura}
sintassi: npx eas-cli build:configure
cosa: EAS Build costruisce l’app nel cloud di Expo: il comando crea `eas.json` con i profili di build. Serve un account Expo.
cerca: eas build configure eas.json account expo login cloud compilare
livello: base
prova: fermo

```bash
npx eas-cli login
npx eas-cli build:configure
```

## Definire i profili in eas.json {#eas-json}
sintassi: { "build": { "profilo": { … } } }
cosa: Ogni profilo descrive un tipo di build: sviluppo con client dedicato, anteprima da distribuire ai collaudatori, produzione per gli store.
cerca: eas.json profili build development preview production distribution internal apk
livello: medio
prova: sintassi

Per ottenere un file `.apk` installabile direttamente, nel profilo di anteprima aggiungi `"android": { "buildType": "apk" }`.

```json
{
  "build": {
    "development": { "developmentClient": true, "distribution": "internal" },
    "preview": { "distribution": "internal" },
    "production": {}
  }
}
```

## Costruire l’app per Android o iOS {#eas-build}
sintassi: eas build --platform android|ios --profile nome
cosa: Lancia la build nel cloud e alla fine dà un link per scaricare o installare il risultato.
cerca: eas build platform profile apk aab ipa costruire app android ios
livello: base
prova: fermo

Per iOS serve un account Apple Developer a pagamento.

```bash
npx eas-cli build --platform android --profile preview
```

## Creare una build di sviluppo {#dev-client}
sintassi: npx expo install expo-dev-client
cosa: Una build di sviluppo è come Expo Go, ma con le tue librerie native: la usi quando Expo Go non è sufficiente.
cerca: expo-dev-client development build sviluppo librerie native expo go limiti
livello: medio
prova: fermo

```bash
npx expo install expo-dev-client
npx eas-cli build --platform android --profile development
npx expo start --dev-client
```

## Generare le cartelle android e ios {#expo-prebuild}
sintassi: npx expo prebuild
cosa: Crea le cartelle native del progetto partendo da `app.json`: serve se vuoi compilare in locale con `expo run`.
cerca: prebuild run:android run:ios cartelle native android ios compilare locale
livello: avanzato
prova: fermo

Le cartelle generate si possono ricreare: non modificarle a mano se vuoi tenerle allineate.

```bash
npx expo prebuild
npx expo run:android
```

## Inviare l’app agli store {#eas-submit}
sintassi: eas submit --platform android|ios
cosa: Carica la build finita su Google Play o su App Store Connect, senza passare dai programmi dei due store.
cerca: eas submit google play app store connect pubblicare invio store rilascio
livello: medio
prova: fermo

Servono gli account degli store e, la prima volta, l’app creata a mano nei rispettivi pannelli.

```bash
npx eas-cli submit --platform android --latest
```

## Aggiornare l’app senza passare dagli store {#eas-update}
sintassi: eas update --channel canale --message "testo"
cosa: Gli aggiornamenti OTA di `expo-updates` mandano ai telefoni il nuovo codice JavaScript, ma non il codice nativo.
cerca: eas update OTA expo-updates aggiornamento over-the-air channel codice javascript senza store
livello: avanzato
prova: fermo

Una modifica che cambia librerie native richiede una nuova build. Le regole degli store limitano che cosa si può cambiare in questo modo.

```bash
npx expo install expo-updates
npx eas-cli update --channel production --message "Correzione elenco contatti"
```
