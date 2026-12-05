---
argomento: navigazione
titolo: Navigazione tra schermate
intro: Expo Router (le schermate sono file) e React Navigation (le schermate si dichiarano nel codice).
---

## Una schermata è un file nella cartella app {#router-file}
sintassi: app/nome.tsx → /nome
cosa: Con Expo Router ogni file dentro `app/` è una schermata e il suo percorso è l’indirizzo; `index.tsx` è la schermata iniziale.
cerca: expo router file based routing app index schermata percorso pagina
concetto: web.routing
livello: base

Il componente della schermata si esporta con `export default`. Expo Router è una libreria a parte, già inclusa nel modello di `create-expo-app`.

```tsx
// app/index.tsx
import { Text, View } from 'react-native'

export default function Home() {
  return (
    <View>
      <Text>Rubrica</Text>
    </View>
  )
}
```

## Collegare due schermate con Link {#router-link}
sintassi: <Link href="/percorso">…</Link>
cosa: `Link` porta a un’altra schermata: `href` è il percorso, come l’indirizzo di una pagina web.
cerca: Link href expo-router collegamento anchor navigare tocco
concetto: web.link
livello: base

```tsx
import { Link } from 'expo-router'
import { View } from 'react-native'

export default function Home() {
  return (
    <View>
      <Link href="/contatti">Apri la rubrica</Link>
    </View>
  )
}
```

## Navigare da codice con router.push {#router-push}
sintassi: router.push('/percorso')
cosa: Apre una schermata da una funzione, per esempio dopo un salvataggio, aggiungendola alla pila.
cerca: router push navigate useRouter programmatica navigazione codice
concetto: web.naviga-codice
livello: base

Il pulsante indietro riporta alla schermata precedente.

```tsx
import { router } from 'expo-router'
import { Button } from 'react-native'

export default function Salva() {
  return <Button title="Salva e vai alla rubrica" onPress={() => router.push('/contatti')} />
}
```

## Tornare indietro {#router-back}
sintassi: router.back()
cosa: Chiude la schermata corrente e torna alla precedente; `router.canGoBack()` dice se c’è una schermata a cui tornare.
cerca: back indietro canGoBack chiudere annulla pila stack tornare
livello: base

```tsx
import { router } from 'expo-router'
import { Button } from 'react-native'

export default function Annulla() {
  return <Button title="Annulla" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
}
```

## Sostituire la schermata senza poter tornare {#router-replace}
sintassi: router.replace('/percorso')
cosa: Mette un’altra schermata al posto di quella attuale: dopo un accesso non si deve più tornare al login.
cerca: replace sostituire login logout redirect senza indietro pila
livello: medio

```tsx
import { router } from 'expo-router'
import { Button } from 'react-native'

export default function Accedi() {
  return <Button title="Accedi" onPress={() => router.replace('/contatti')} />
}
```

## Schermata con un parametro nel nome del file {#router-parametro-file}
sintassi: app/contatti/[id].tsx
cosa: Un file con il nome tra parentesi quadre vale per ogni valore: `/contatti/1`, `/contatti/2`; lo leggi con `useLocalSearchParams`.
cerca: useLocalSearchParams parametro dinamico [id] rotta dettaglio slug
concetto: web.rotta-parametro
livello: base

I valori dei parametri sono sempre stringhe.

```tsx
// app/contatti/[id].tsx
import { useLocalSearchParams } from 'expo-router'
import { Text } from 'react-native'

export default function Dettaglio() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return <Text>Contatto numero {id}</Text>
}
```

## Passare un parametro a una schermata {#router-parametro-passa}
sintassi: router.push({ pathname: '/contatti/[id]', params: { id } })
cosa: Indichi il percorso con il segnaposto e i valori in `params`: Expo Router li inserisce nell’indirizzo.
cerca: params pathname push parametri query string passare dati schermata
livello: base
vedi: rn.router-parametro-file

```tsx
import { router } from 'expo-router'
import { Pressable, Text } from 'react-native'

export default function Riga() {
  return (
    <Pressable onPress={() => router.push({ pathname: '/contatti/[id]', params: { id: '3' } })}>
      <Text>Giulia Amato</Text>
    </Pressable>
  )
}
```

## Cornice a pila con Stack {#router-stack}
sintassi: <Stack />
cosa: Il file `_layout.tsx` di una cartella avvolge le sue schermate; `Stack` le impila con la barra del titolo e il pulsante indietro.
cerca: Stack _layout layout pila intestazione header root navigatore
livello: base

Il layout radice è `app/_layout.tsx`.

```tsx
// app/_layout.tsx
import { Stack } from 'expo-router'

export default function Layout() {
  return <Stack />
}
```

## Titolo e opzioni di una schermata {#router-opzioni}
sintassi: <Stack.Screen name="…" options={{ title: '…' }} />
cosa: Nel layout puoi dare a ogni schermata il titolo e altre opzioni come `headerShown` o `presentation`.
cerca: Stack.Screen options title headerShown intestazione nascondere titolo barra
livello: base

```tsx
// app/_layout.tsx
import { Stack } from 'expo-router'

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Rubrica' }} />
      <Stack.Screen name="contatti/[id]" options={{ title: 'Contatto' }} />
    </Stack>
  )
}
```

## Schede in basso con Tabs {#router-tabs}
sintassi: <Tabs><Tabs.Screen name="…" /></Tabs>
cosa: `Tabs` crea la barra di schede in fondo allo schermo; ogni file della cartella è una scheda.
cerca: Tabs tab bar schede navigazione basso bottom tabs menu
livello: base

Per le icone usa `tabBarIcon` nelle opzioni: serve un set di icone, per esempio `@expo/vector-icons`.

```tsx
// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router'

export default function Schede() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Contatti' }} />
      <Tabs.Screen name="gruppi" options={{ title: 'Gruppi' }} />
    </Tabs>
  )
}
```

## Cartelle di gruppo tra parentesi {#router-gruppi}
sintassi: app/(nome)/schermata.tsx
cosa: Una cartella con il nome tra parentesi tonde raggruppa i file e il suo layout, ma non compare nell’indirizzo.
cerca: group gruppo parentesi (tabs) cartella layout organizzare percorso invisibile
livello: medio
prova: fermo

Così `app/(tabs)/index.tsx` resta raggiungibile come `/`.

```text
app/
  _layout.tsx
  (tabs)/
    _layout.tsx
    index.tsx
    gruppi.tsx
  contatti/
    [id].tsx
```

## Schermata che si apre come finestra modale {#router-modale}
sintassi: options={{ presentation: 'modal' }}
cosa: Con `presentation: 'modal'` la schermata sale dal basso sopra le altre, come un foglio da chiudere.
cerca: presentation modal finestra foglio sale basso schermata modale expo router
livello: medio

```tsx
// app/_layout.tsx
import { Stack } from 'expo-router'

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" />
      <Stack.Screen name="nuovo" options={{ presentation: 'modal', title: 'Nuovo contatto' }} />
    </Stack>
  )
}
```

## Pagina per i percorsi che non esistono {#router-non-trovata}
sintassi: app/+not-found.tsx
cosa: Il file `+not-found.tsx` viene mostrato quando l’indirizzo non corrisponde a nessuna schermata.
cerca: not-found 404 percorso inesistente errore pagina non trovata
concetto: web.pagina-non-trovata
livello: medio

```tsx
// app/+not-found.tsx
import { Link } from 'expo-router'
import { Text, View } from 'react-native'

export default function NonTrovata() {
  return (
    <View>
      <Text>Questa schermata non esiste</Text>
      <Link href="/">Torna alla rubrica</Link>
    </View>
  )
}
```

## React Navigation: installare i pacchetti {#rnav-installa}
sintassi: npm install @react-navigation/native @react-navigation/native-stack
cosa: React Navigation è l’alternativa a Expo Router: le schermate si dichiarano nel codice, senza cartella `app`.
cerca: react-navigation installare native-stack screens safe-area-context alternativa
livello: medio
prova: fermo

Servono anche `react-native-screens` e `react-native-safe-area-context`: con Expo li installi con `npx expo install`.

```bash
npm install @react-navigation/native @react-navigation/native-stack
npx expo install react-native-screens react-native-safe-area-context
```

## React Navigation: una pila di schermate {#rnav-stack}
sintassi: createNativeStackNavigator<Parametri>()
cosa: `NavigationContainer` avvolge l’app, il navigatore elenca le schermate: la prima è quella iniziale.
cerca: NavigationContainer createNativeStackNavigator Navigator Screen stack pila react navigation
concetto: web.routing
livello: medio

Il tipo dei parametri fa controllare i nomi delle schermate.

```tsx prepara
// file: schermate.tsx
import { Text } from 'react-native'

export const Rubrica = () => <Text>Rubrica</Text>
export const Dettaglio = () => <Text>Dettaglio</Text>
```

```tsx
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { Dettaglio, Rubrica } from './schermate'

const Stack = createNativeStackNavigator<{ Rubrica: undefined; Dettaglio: { id: string } }>()
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Rubrica" component={Rubrica} />
        <Stack.Screen name="Dettaglio" component={Dettaglio} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}
```

## React Navigation: aprire una schermata {#rnav-navigate}
sintassi: navigation.navigate('Nome', parametri)
cosa: Ogni schermata riceve `navigation`: `navigate` apre un’altra schermata e passa i parametri, `goBack` torna indietro.
cerca: navigation navigate goBack NativeStackScreenProps schermata aprire react navigation
concetto: web.naviga-codice
livello: medio

```tsx
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { Button } from 'react-native'

type Pila = { Rubrica: undefined; Dettaglio: { id: string } }

export default function Rubrica({ navigation }: NativeStackScreenProps<Pila, 'Rubrica'>) {
  return <Button title="Apri Anna" onPress={() => navigation.navigate('Dettaglio', { id: '1' })} />
}
```

## React Navigation: leggere i parametri {#rnav-parametri}
sintassi: route.params
cosa: La schermata riceve anche `route`: i parametri passati con `navigate` stanno in `route.params`.
cerca: route params parametri leggere useRoute dettaglio react navigation
concetto: web.rotta-parametro
livello: medio

```tsx
import type { NativeStackScreenProps } from '@react-navigation/native-stack'
import { Text } from 'react-native'

type Pila = { Rubrica: undefined; Dettaglio: { id: string } }

export default function Dettaglio({ route }: NativeStackScreenProps<Pila, 'Dettaglio'>) {
  return <Text>Contatto numero {route.params.id}</Text>
}
```
