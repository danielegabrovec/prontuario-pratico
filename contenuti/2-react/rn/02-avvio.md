---
argomento: avvio
titolo: Avvio e struttura del progetto
intro: Creare un progetto con Expo, provarlo sul telefono e sapere dove stanno i file.
---

## Creare un progetto con Expo {#expo-crea}
sintassi: npx create-expo-app@latest nome-progetto
cosa: Crea una cartella con un’app React Native pronta, già configurata con Expo e con la navigazione a file.
cerca: scaffold nuovo progetto create-expo-app iniziare template npx
concetto: build.crea-progetto
livello: base
prova: fermo

Serve Node installato. Il modello predefinito usa TypeScript ed Expo Router.

```bash
npx create-expo-app@latest rubrica
cd rubrica
```

## Avviare il server di sviluppo {#expo-avvia}
sintassi: npx expo start
cosa: Avvia Metro, il server che impacchetta il codice, e mostra un codice QR da scansionare con il telefono.
cerca: metro bundler dev server qr localhost start sviluppo
concetto: web.server-sviluppo
livello: base
prova: fermo

Ogni salvataggio aggiorna l’app sul telefono senza riavviarla (Fast Refresh).

```bash
npx expo start
```

## Provare l’app sul telefono con Expo Go {#expo-go}
cosa: Installa Expo Go dallo store, avvia `npx expo start` e inquadra il codice QR: l’app si apre nel telefono.
cerca: expo go telefono qr scansiona provare dispositivo reale
livello: base
prova: fermo

Telefono e computer devono stare sulla stessa rete Wi-Fi, oppure usa `--tunnel`. Le librerie con codice nativo proprio non funzionano in Expo Go: servono le build di sviluppo.

```bash
npx expo start --tunnel
```

## Aprire l’app su emulatore o simulatore {#expo-emulatore}
sintassi: npx expo start --android | --ios | --web
cosa: Con un emulatore Android o un simulatore iOS già installato, apri l’app direttamente da riga di comando.
cerca: emulator simulator android studio xcode avd aprire web
livello: base
prova: fermo

Dal terminale di `expo start` puoi anche premere `a` per Android, `i` per iOS e `w` per il browser. Il simulatore iOS esiste solo su Mac.

```bash
npx expo start --android
```

## Struttura di un progetto Expo {#struttura-expo}
cosa: Le schermate stanno in `app/`, le immagini in `assets/`, la configurazione in `app.json`.
cerca: cartelle file progetto albero app assets components package.json
livello: base
prova: fermo

Ogni file dentro `app/` diventa una schermata; `_layout.tsx` ne decide la cornice.

```text
rubrica/
  app/
    _layout.tsx
    index.tsx
  assets/
  app.json
  package.json
```

## Indicare il punto d’ingresso con Expo Router {#entry-expo-router}
sintassi: "main": "expo-router/entry"
cosa: Nel `package.json`, il campo `main` dice a Expo da dove partire; con Expo Router è il file di ingresso della libreria.
cerca: main package.json entry index.js expo-router punto ingresso
livello: medio
prova: fermo

Nei progetti creati con `create-expo-app` c’è già: non toccarlo senza motivo.

```json
{
  "name": "rubrica",
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start"
  }
}
```

## Registrare il componente radice {#registra-app}
sintassi: AppRegistry.registerComponent(nome, () => Componente)
cosa: Senza Expo Router, l’app parte da un componente registrato con `AppRegistry`: è il punto d’ingresso classico.
cerca: AppRegistry registerComponent index.js root radice entry
concetto: web.avvio-app
livello: medio

Il nome deve coincidere con quello del progetto nativo. Expo fa questo passaggio al posto tuo.

```tsx
import { AppRegistry, Text, View } from 'react-native'

function App() {
  return (
    <View>
      <Text>Rubrica</Text>
    </View>
  )
}

AppRegistry.registerComponent('Rubrica', () => App)
```

## Installare una libreria compatibile con Expo {#expo-install}
sintassi: npx expo install pacchetto
cosa: Installa il pacchetto nella versione giusta per la versione di Expo del progetto, al posto di `npm install`.
cerca: install dipendenza pacchetto versione compatibile sdk npm
concetto: build.aggiungi-dipendenza
livello: base
prova: fermo

Con `npm install` rischi una versione non compatibile con l’SDK di Expo.

```bash
npx expo install expo-image-picker
```

## Controllare che il progetto sia in ordine {#expo-doctor}
sintassi: npx expo-doctor
cosa: Cerca dipendenze con versioni sbagliate e configurazioni rotte, e dice come sistemarle.
cerca: doctor diagnosi controllo dipendenze errore versioni problemi
livello: medio
prova: fermo

Lancialo quando l’app non parte dopo un aggiornamento.

```bash
npx expo-doctor
```

## Ripulire la cache di Metro {#expo-cache}
sintassi: npx expo start --clear
cosa: Riavvia il server svuotando la cache: risolve molte stranezze dopo aver cambiato pacchetti o configurazione.
cerca: clear cache metro reset errore bundle strano pulire
livello: base
prova: fermo

```bash
npx expo start --clear
```

## Creare un progetto senza Expo {#senza-expo}
sintassi: npx @react-native-community/cli@latest init NomeApp
cosa: Il modo senza Expo: crea le cartelle `android` e `ios` e ti lascia gestire il codice nativo.
cerca: cli community bare workflow senza expo android ios xcode android studio
livello: avanzato
prova: fermo

Servono Android Studio, e su Mac Xcode. Per quasi tutti i progetti la strada con Expo è più semplice.

```bash
npx @react-native-community/cli@latest init Rubrica
cd Rubrica
npx react-native start
```

## Leggere una variabile d’ambiente pubblica {#expo-env}
sintassi: process.env.EXPO_PUBLIC_NOME
cosa: Le variabili del file `.env` che iniziano con `EXPO_PUBLIC_` finiscono nel codice dell’app e si leggono con `process.env`.
cerca: env variabile ambiente dotenv api url configurazione segreti
livello: medio

Tutto ciò che è nel codice dell’app è leggibile da chiunque: non metterci chiavi segrete.

```ts prepara
// file: expo-env.d.ts
/// <reference types="expo/types" />
```

```tsx
const indirizzo = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000'

export async function caricaContatti() {
  const risposta = await fetch(`${indirizzo}/contatti`)
  return risposta.json()
}
```
