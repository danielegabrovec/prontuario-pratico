---
argomento: nativo
titolo: Funzioni del telefono
intro: Collegamenti, condivisione, avvisi, vibrazione, permessi, foto e notifiche.
---

## Aprire un indirizzo web {#linking-apri}
sintassi: Linking.openURL('https://…')
cosa: `Linking.openURL` apre l’indirizzo nell’app giusta del telefono: il browser per i siti web.
cerca: Linking openURL browser sito web link esterno aprire url
livello: base

```tsx
import { Button, Linking } from 'react-native'

export default function SitoWeb() {
  return <Button title="Apri il sito" onPress={() => Linking.openURL('https://example.com')} />
}
```

## Chiamare o scrivere con tel e mailto {#linking-tel}
sintassi: Linking.openURL('tel:numero') o 'mailto:indirizzo'
cosa: Gli schemi `tel:`, `sms:` e `mailto:` aprono l’app Telefono, Messaggi o Posta già compilata.
cerca: tel mailto sms chiamare telefonare email messaggio Linking schema
livello: base

Sul simulatore iOS le chiamate non funzionano: provale su un telefono vero.

```tsx
import { Button, Linking, View } from 'react-native'

export default function Contatta() {
  return (
    <View>
      <Button title="Chiama Anna" onPress={() => Linking.openURL('tel:3330000101')} />
      <Button title="Scrivi ad Anna" onPress={() => Linking.openURL('mailto:anna@example.com')} />
    </View>
  )
}
```

## Controllare se un indirizzo si può aprire {#linking-can-open}
sintassi: await Linking.canOpenURL(indirizzo)
cosa: Prima di aprire un indirizzo, `canOpenURL` dice se c’è un’app in grado di gestirlo.
cerca: canOpenURL verificare app installata whatsapp schema esiste
livello: medio

Su iOS gli schemi da controllare vanno elencati in `LSApplicationQueriesSchemes`.

```tsx
import { Linking } from 'react-native'

export async function apriSePossibile(indirizzo: string) {
  if (await Linking.canOpenURL(indirizzo)) {
    await Linking.openURL(indirizzo)
  } else {
    console.log('Nessuna app può aprire', indirizzo)
  }
}
```

## Aprire le impostazioni dell’app {#linking-impostazioni}
sintassi: Linking.openSettings()
cosa: Porta l’utente alla pagina delle impostazioni della tua app, dove può cambiare i permessi negati.
cerca: openSettings impostazioni permessi negati app sistema attivare
livello: base

```tsx
import { Button, Linking } from 'react-native'

export default function PermessoNegato() {
  return <Button title="Apri le impostazioni" onPress={() => Linking.openSettings()} />
}
```

## Condividere un testo con altre app {#share-testo}
sintassi: Share.share({ message })
cosa: Apre il foglio di condivisione del sistema, con le app a cui mandare il testo.
cerca: Share share condividere messaggio testo foglio condivisione whatsapp
livello: base

```tsx
import { Button, Share } from 'react-native'

export default function Condividi() {
  const invia = () => Share.share({ message: 'Anna Bianchi, 333 000 0101' })
  return <Button title="Condividi" onPress={invia} />
}
```

## Far vibrare il telefono {#vibration}
sintassi: Vibration.vibrate(durata)
cosa: Su Android `vibrate` accetta la durata in millisecondi o un elenco di pause e vibrazioni; su iOS la durata fissa non conta.
cerca: Vibration vibrate vibrazione pattern feedback aptico cancel
livello: base

Per un feedback più curato su iOS e Android usa `expo-haptics`.

```tsx
import { Button, Vibration } from 'react-native'

export default function Vibra() {
  return <Button title="Vibra" onPress={() => Vibration.vibrate([0, 200, 100, 200])} />
}
```

## Mostrare un avviso {#alert}
sintassi: Alert.alert(titolo, messaggio)
cosa: Apre una finestra di sistema con titolo e messaggio e un pulsante OK.
cerca: Alert alert avviso messaggio popup dialogo conferma notifica
livello: base

```tsx
import { Alert, Button } from 'react-native'

export default function Avviso() {
  return <Button title="Salva" onPress={() => Alert.alert('Salvato', 'Anna Bianchi è nella rubrica')} />
}
```

## Chiedere una conferma prima di eliminare {#alert-conferma}
sintassi: Alert.alert(titolo, messaggio, [pulsanti])
cosa: Il terzo argomento è l’elenco dei pulsanti: `style: 'cancel'` o `'destructive'` ne cambia l’aspetto sulla piattaforma.
cerca: Alert conferma elimina destructive cancel pulsanti sicuro eliminazione
livello: base

```tsx
import { Alert, Button } from 'react-native'

export default function Elimina() {
  const chiedi = () =>
    Alert.alert('Elimina contatto', 'Vuoi eliminare Marco Conti?', [
      { text: 'Annulla', style: 'cancel' },
      { text: 'Elimina', style: 'destructive', onPress: () => console.log('Eliminato') },
    ])
  return <Button title="Elimina" onPress={chiedi} />
}
```

## Chiedere un permesso su Android {#permessi-android}
sintassi: await PermissionsAndroid.request(permesso)
cosa: Su Android 6 e successivi i permessi pericolosi si chiedono a runtime: il risultato è `granted`, `denied` o `never_ask_again`.
cerca: PermissionsAndroid request permesso fotocamera contatti posizione runtime granted
livello: medio

Va dichiarato anche in `AndroidManifest.xml`. Su iOS la richiesta non esiste in questa API.

```tsx
import { PermissionsAndroid, Platform } from 'react-native'

export async function chiediFotocamera() {
  if (Platform.OS !== 'android') return true
  const esito = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA)
  return esito === PermissionsAndroid.RESULTS.GRANTED
}
```

## Chiedere un permesso con le librerie Expo {#permessi-expo}
sintassi: await ImagePicker.requestMediaLibraryPermissionsAsync()
cosa: Ogni libreria Expo ha le sue funzioni `request…PermissionsAsync` che funzionano allo stesso modo su iOS e Android.
cerca: permessi expo requestPermissionsAsync granted galleria fotocamera posizione richiesta
livello: base

Il testo che spiega all’utente il perché della richiesta si scrive in `app.json`, nel plugin della libreria.

```tsx
import * as ImagePicker from 'expo-image-picker'

export async function chiediGalleria() {
  const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync()
  return granted
}
```

## Scegliere una foto dalla galleria {#image-picker-galleria}
sintassi: await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] })
cosa: Apre la galleria del telefono: il risultato ha `canceled` e, se l’utente ha scelto, `assets[0].uri` con l’indirizzo della foto.
cerca: expo-image-picker launchImageLibraryAsync galleria foto scegliere immagine uri assets
livello: base

Installa con `npx expo install expo-image-picker`. Per ritagliare passa `allowsEditing: true`.

```tsx
import * as ImagePicker from 'expo-image-picker'

export async function scegliFoto() {
  const risultato = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 })
  if (risultato.canceled) return null
  return risultato.assets[0].uri
}
```

## Scattare una foto con la fotocamera {#image-picker-fotocamera}
sintassi: await ImagePicker.launchCameraAsync()
cosa: Apre la fotocamera del sistema: serve prima il permesso `requestCameraPermissionsAsync`.
cerca: launchCameraAsync fotocamera scattare foto camera expo-image-picker permesso
livello: base

```tsx
import * as ImagePicker from 'expo-image-picker'

export async function scatta() {
  const { granted } = await ImagePicker.requestCameraPermissionsAsync()
  if (!granted) return null
  const foto = await ImagePicker.launchCameraAsync({ quality: 0.8 })
  return foto.canceled ? null : foto.assets[0].uri
}
```

## Mostrare la foto scelta {#foto-mostra}
sintassi: <Image source={{ uri }} />
cosa: L’indirizzo restituito dal selettore di foto si usa direttamente come `uri` di un’immagine.
cerca: Image uri foto scelta mostrare avatar anteprima galleria stato useState
livello: base
vedi: rn.image-picker-galleria

```tsx
import * as ImagePicker from 'expo-image-picker'
import { useState } from 'react'
import { Button, Image } from 'react-native'

export default function Avatar() {
  const [uri, setUri] = useState<string | null>(null)
  const scegli = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] })
    if (!r.canceled) setUri(r.assets[0].uri)
  }
  return <>
    <Button title="Scegli foto" onPress={scegli} />
    {uri && <Image source={{ uri }} style={{ width: 96, height: 96 }} />}
  </>
}
```

## Mandare una notifica {#notifiche-nota}
sintassi: Notifications.scheduleNotificationAsync({ content, trigger })
cosa: `expo-notifications` mostra notifiche locali: con `trigger: null` parte subito. Le notifiche push da server richiedono molta più configurazione.
cerca: expo-notifications notifica locale push scheduleNotificationAsync permesso avviso
livello: avanzato

Chiedi prima il permesso con `Notifications.requestPermissionsAsync()`. Le notifiche push non funzionano in Expo Go su Android: usa una build di sviluppo.

```tsx
import * as Notifications from 'expo-notifications'

export async function ricordaChiamata() {
  await Notifications.requestPermissionsAsync()
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Rubrica', body: 'Richiama Giulia Amato' },
    trigger: null,
  })
}
```

## Copiare un testo negli appunti {#clipboard}
sintassi: await Clipboard.setStringAsync(testo)
cosa: `expo-clipboard` copia e legge il testo degli appunti del telefono.
cerca: clipboard appunti copia incolla setStringAsync getStringAsync expo-clipboard
livello: medio

```tsx
import * as Clipboard from 'expo-clipboard'
import { Button } from 'react-native'

export default function Copia() {
  return <Button title="Copia email" onPress={() => Clipboard.setStringAsync('anna@example.com')} />
}
```
