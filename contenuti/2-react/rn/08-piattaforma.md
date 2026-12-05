---
argomento: piattaforma
titolo: Piattaforma e schermo
intro: Differenze tra iOS e Android, dimensioni dello schermo, barra di stato, aree sicure e tema.
---

## Sapere su quale sistema gira l’app {#platform-os}
sintassi: Platform.OS
cosa: `Platform.OS` vale `'ios'` o `'android'` (e `'web'` se usi Expo per il browser): serve per piccoli rami di codice.
cerca: Platform OS ios android sistema operativo piattaforma condizione
livello: base

```tsx
import { Platform, Text } from 'react-native'

export default function Sistema() {
  return <Text>{Platform.OS === 'ios' ? 'Sei su iPhone' : 'Sei su Android'}</Text>
}
```

## Scegliere un valore per piattaforma {#platform-select}
sintassi: Platform.select({ ios: …, android: …, default: … })
cosa: Restituisce il valore della piattaforma corrente: più pulito di un `if` quando cambiano margini, font o stili.
cerca: Platform.select ios android default valore stile per piattaforma font
livello: base

```tsx
import { Platform, StyleSheet, Text } from 'react-native'

export default function Titolo() {
  return <Text style={stili.titolo}>Rubrica</Text>
}

const stili = StyleSheet.create({
  titolo: {
    fontSize: 22,
    fontFamily: Platform.select({ ios: 'Helvetica', android: 'sans-serif', default: 'System' }),
  },
})
```

## File diversi per iOS e Android {#file-piattaforma}
sintassi: Nome.ios.tsx e Nome.android.tsx
cosa: Con le estensioni `.ios.tsx` e `.android.tsx` Metro sceglie da solo il file giusto quando importi `./Nome`.
cerca: .ios.tsx .android.tsx .native.tsx file specifici estensione piattaforma import
livello: medio
prova: fermo

L’import si scrive senza la piattaforma: `import Pulsante from './Pulsante'`. Un file `.native.tsx` vale per entrambe, ma non per il web.

```text
components/
  Pulsante.ios.tsx
  Pulsante.android.tsx
  Pulsante.tsx
```

## Leggere la versione del sistema {#platform-version}
sintassi: Platform.Version
cosa: Su Android è il livello dell’API (un numero), su iOS la versione come testo: serve per usare funzioni disponibili solo dalle versioni nuove.
cerca: Platform.Version versione android api level ios sistema compatibilità
livello: avanzato

```tsx
import { Platform, Text } from 'react-native'

export default function Versione() {
  const recente = Platform.OS === 'android' && Number(Platform.Version) >= 33
  return <Text>{recente ? 'Android 13 o più nuovo' : 'Altro sistema'}</Text>
}
```

## Misurare lo schermo una volta {#dimensions}
sintassi: Dimensions.get('window')
cosa: Restituisce larghezza e altezza della finestra: va bene per calcoli fissi, ma non si aggiorna se ruoti il telefono.
cerca: Dimensions get window screen larghezza altezza schermo misura
livello: base
vedi: rn.window-dimensions

```tsx
import { Dimensions, View } from 'react-native'

const { width } = Dimensions.get('window')

export default function Quadrato() {
  return <View style={{ width: width / 2, height: width / 2, backgroundColor: 'teal' }} />
}
```

## Dimensioni dello schermo che si aggiornano {#window-dimensions}
sintassi: const { width, height } = useWindowDimensions()
cosa: L’hook restituisce le dimensioni e fa ridisegnare il componente quando cambiano, per esempio con la rotazione.
cerca: useWindowDimensions larghezza altezza rotazione responsive reattivo schermo
livello: base

```tsx
import { Text, useWindowDimensions } from 'react-native'

export default function Misure() {
  const { width, height } = useWindowDimensions()
  return <Text>{Math.round(width)} × {Math.round(height)}</Text>
}
```

## Cambiare il layout in orizzontale {#orientamento}
sintassi: const orizzontale = width > height
cosa: Confronta larghezza e altezza di `useWindowDimensions` per sapere se il telefono è girato di lato.
cerca: orientamento landscape portrait orizzontale verticale rotazione layout adattivo
livello: medio

Per bloccare l’orientamento imposta `orientation` in `app.json`.

```tsx
import { Text, useWindowDimensions, View } from 'react-native'

export default function Adattivo() {
  const { width, height } = useWindowDimensions()
  return (
    <View style={{ flexDirection: width > height ? 'row' : 'column' }}>
      <Text>Anna Bianchi</Text>
      <Text>333 000 0101</Text>
    </View>
  )
}
```

## Densità dello schermo con PixelRatio {#pixelratio}
sintassi: PixelRatio.get()
cosa: Dice quanti pixel fisici ci sono per ogni punto di layout; `getFontScale` dà la scala del testo scelta dall’utente.
cerca: PixelRatio get getFontScale roundToNearestPixel densità retina pixel
livello: avanzato

```tsx
import { PixelRatio, Text } from 'react-native'

export default function Densita() {
  const spessore = PixelRatio.roundToNearestPixel(0.7)
  return <Text>Densità {PixelRatio.get()}, linea {spessore}</Text>
}
```

## Colore e stile della barra di stato {#statusbar}
sintassi: <StatusBar barStyle="dark-content" />
cosa: `StatusBar` cambia il colore delle icone in alto (ora, batteria): `dark-content` per sfondi chiari, `light-content` per sfondi scuri.
cerca: StatusBar barStyle barra di stato ora batteria hidden colore icone
livello: base

Su Android `backgroundColor` non ha effetto nelle app a bordo a bordo.

```tsx
import { StatusBar, Text, View } from 'react-native'

export default function Schermata() {
  return (
    <View style={{ flex: 1, backgroundColor: '#111' }}>
      <StatusBar barStyle="light-content" />
      <Text style={{ color: 'white' }}>Rubrica</Text>
    </View>
  )
}
```

## Misurare i bordi sicuri con useSafeAreaInsets {#safe-area-contesto}
sintassi: const insets = useSafeAreaInsets()
cosa: La libreria `react-native-safe-area-context` dà i margini da lasciare per notch, barra di stato e barra di navigazione.
cerca: safe area insets useSafeAreaInsets SafeAreaProvider notch tacca margini top bottom
livello: base

Serve un `SafeAreaProvider` in alto; Expo Router lo mette già.

```tsx
import { Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export default function Schermata() {
  const insets = useSafeAreaInsets()
  return (
    <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <Text>Rubrica</Text>
    </View>
  )
}
```

## Area sicura con il SafeAreaView della libreria {#safe-area-view-contesto}
sintassi: <SafeAreaView edges={['top', 'bottom']}>
cosa: Il componente della libreria sostituisce quello deprecato di React Native e funziona su entrambe le piattaforme; `edges` sceglie i lati.
cerca: SafeAreaView edges react-native-safe-area-context area sicura lati top bottom
livello: base
vedi: rn.safe-area-view

```tsx
import { Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function Schermata() {
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
      <Text>Rubrica</Text>
    </SafeAreaView>
  )
}
```

## Conoscere il tema del sistema con Appearance {#tema-appearance}
sintassi: Appearance.getColorScheme()
cosa: `Appearance` dà il tema chiaro o scuro anche fuori dai componenti e permette di ascoltare i cambi con `addChangeListener`.
cerca: Appearance getColorScheme addChangeListener tema scuro dark light sistema
livello: medio
vedi: rn.tema-scuro

```tsx
import { useEffect } from 'react'
import { Appearance } from 'react-native'

export default function useTemaLog() {
  useEffect(() => {
    console.log('Tema iniziale', Appearance.getColorScheme())
    const sub = Appearance.addChangeListener(({ colorScheme }) => console.log('Nuovo tema', colorScheme))
    return () => sub.remove()
  }, [])
}
```

## Gestire il tasto indietro di Android {#back-handler}
sintassi: BackHandler.addEventListener('hardwareBackPress', funzione)
cosa: Intercetta il tasto indietro del telefono: se la funzione restituisce `true` l’azione normale è bloccata.
cerca: BackHandler hardwareBackPress tasto indietro android uscire conferma
livello: medio

Solo su Android; restituire `false` lascia fare al sistema.

```tsx
import { useEffect } from 'react'
import { BackHandler } from 'react-native'

export default function useBloccaIndietro(attivo: boolean) {
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => attivo)
    return () => sub.remove()
  }, [attivo])
}
```

## Sapere se l’app è in primo piano {#app-state}
sintassi: AppState.addEventListener('change', funzione)
cosa: `AppState` dice se l’app è `active`, in `background` o `inactive`: utile per fermare timer o ricaricare i dati al ritorno.
cerca: AppState background foreground active inactive primo piano ritorno app
livello: medio

```tsx
import { useEffect } from 'react'
import { AppState } from 'react-native'

export default function useRitorno(ricarica: () => void) {
  useEffect(() => {
    const sub = AppState.addEventListener('change', (stato) => stato === 'active' && ricarica())
    return () => sub.remove()
  }, [ricarica])
}
```
