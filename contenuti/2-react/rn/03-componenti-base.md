---
argomento: componenti-base
titolo: Componenti di base
intro: I mattoni dell’interfaccia nativa: vista, testo, immagini, pulsanti, finestre e indicatori.
---

## Vista e testo: il primo componente {#vista-testo}
sintassi: <View><Text>…</Text></View>
cosa: `View` è il contenitore (come un `div`), `Text` mostra il testo: ogni scritta deve stare dentro un `Text`.
cerca: view text div p contenitore errore Text strings must be rendered
concetto: web.componente
livello: base

Una stringa scritta direttamente dentro `View` provoca l’errore «Text strings must be rendered within a Text component».

```tsx
import { Text, View } from 'react-native'

export default function Scheda() {
  return (
    <View>
      <Text>Anna Bianchi</Text>
      <Text>anna@example.com</Text>
    </View>
  )
}
```

## Testo annidato con stili diversi {#testo-annidato}
sintassi: <Text>…<Text style={…}>…</Text></Text>
cosa: Un `Text` dentro un altro `Text` eredita lo stile del padre e può cambiarlo: serve per grassetti e colori nella stessa frase.
cerca: nested text span grassetto bold inline stile parte frase
livello: base

```tsx
import { Text } from 'react-native'

export default function Frase() {
  return (
    <Text>
      Chiama <Text style={{ fontWeight: 'bold' }}>Marco Conti</Text> al 333 000 0102
    </Text>
  )
}
```

## Troncare un testo lungo con i puntini {#testo-righe}
sintassi: <Text numberOfLines={n} ellipsizeMode="tail">
cosa: `numberOfLines` limita le righe visibili e aggiunge i puntini di sospensione alla fine.
cerca: numberOfLines ellipsis troncare puntini righe lungo tail
concetto: web.testo-troncato
livello: base

```tsx
import { Text } from 'react-native'

export default function Nota({ testo }: { testo: string }) {
  return (
    <Text numberOfLines={2} ellipsizeMode="tail">
      {testo}
    </Text>
  )
}
```

## Immagine locale con require {#immagine-locale}
sintassi: <Image source={require('./percorso.png')} />
cosa: Un’immagine del progetto si carica con `require` e il percorso del file: React Native ne legge da solo le dimensioni.
cerca: image require asset locale png file progetto
livello: base

Il percorso deve essere scritto per intero: non puoi costruirlo con una variabile.

```tsx
import { Image } from 'react-native'

export default function Logo() {
  return <Image source={require('./logo.png')} />
}
```

## Immagine da internet con uri {#immagine-remota}
sintassi: <Image source={{ uri: 'https://…' }} style={{ width, height }} />
cosa: Un’immagine remota si indica con `uri`, e le dimensioni vanno scritte nello stile, perché non si conoscono in anticipo.
cerca: image uri url remota rete scaricare width height avatar
livello: base

Senza `width` e `height` l’immagine remota non si vede.

```tsx
import { Image } from 'react-native'

export default function Avatar() {
  return (
    <Image
      source={{ uri: 'https://example.com/anna.jpg' }}
      style={{ width: 64, height: 64, borderRadius: 32 }}
    />
  )
}
```

## Adattare l’immagine al riquadro {#immagine-resize}
sintassi: <Image resizeMode="cover" />
cosa: `resizeMode` decide come l’immagine riempie lo spazio: `cover` taglia, `contain` mostra tutto, `stretch` deforma.
cerca: resizeMode cover contain stretch center ridimensionare adattare proporzioni
livello: base

```tsx
import { Image } from 'react-native'

export default function Copertina() {
  return (
    <Image
      source={{ uri: 'https://example.com/copertina.jpg' }}
      style={{ width: 300, height: 150 }}
      resizeMode="cover"
    />
  )
}
```

## Contenuto che scorre con ScrollView {#scrollview}
sintassi: <ScrollView contentContainerStyle={…}>
cosa: Un contenitore che scorre quando il contenuto supera lo schermo; adatto a pochi elementi, per elenchi lunghi usa `FlatList`.
cerca: scroll scrollview scorrere contenuto lungo pagina overflow VirtualizedLists nested
livello: base
vedi: rn.flatlist-base

`ScrollView` disegna tutti i figli subito, anche quelli fuori schermo.

```tsx
import { ScrollView, Text } from 'react-native'

export default function Pagina() {
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Text>Anna Bianchi</Text>
      <Text>Marco Conti</Text>
      <Text>Giulia Amato</Text>
    </ScrollView>
  )
}
```

## Scorrimento orizzontale {#scrollview-orizzontale}
sintassi: <ScrollView horizontal>
cosa: Con `horizontal` il contenuto scorre da lato a lato, utile per fasce di schede o gruppi.
cerca: horizontal orizzontale carosello fascia chip scorrimento laterale
livello: base

```tsx
import { ScrollView, Text } from 'react-native'

const gruppi = ['Famiglia', 'Amici', 'Lavoro']

export default function Gruppi() {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {gruppi.map((g) => (
        <Text key={g} style={{ margin: 8 }}>{g}</Text>
      ))}
    </ScrollView>
  )
}
```

## Tenere il contenuto fuori dalle zone del telefono {#safe-area-view}
sintassi: <SafeAreaView style={{ flex: 1 }}>
cosa: `SafeAreaView` evita notch, barra di stato e indicatore di casa lasciando un margine attorno al contenuto.
cerca: SafeAreaView notch bordo schermo tacca iphone area sicura
livello: base
vedi: rn.safe-area-contesto

Il componente di React Native agisce solo su iOS ed è deprecato: per le app nuove usa `react-native-safe-area-context`.

```tsx
import { SafeAreaView, Text } from 'react-native'

export default function Schermata() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Text>Rubrica</Text>
    </SafeAreaView>
  )
}
```

## Reagire al tocco con Pressable {#pressable}
sintassi: <Pressable onPress={funzione}>
cosa: Rende toccabile qualsiasi contenuto: `onPress` parte al tocco, `onLongPress` alla pressione prolungata.
cerca: pressable onPress tocco tap click pulsante touch long press
concetto: web.evento-click
livello: base

```tsx
import { Pressable, Text } from 'react-native'

export default function Chiama() {
  return (
    <Pressable onPress={() => console.log('Chiamo Anna')}>
      <Text>Chiama Anna</Text>
    </Pressable>
  )
}
```

## Pressable con stato premuto {#pressable-premuto}
sintassi: <Pressable style={({ pressed }) => …}>
cosa: `style` può essere una funzione che riceve `pressed`: cambia l’aspetto mentre il dito è sul pulsante.
cerca: pressed feedback opacità tocco stile funzione stato premuto
livello: base
vedi: rn.stile-condizionale

```tsx
import { Pressable, Text } from 'react-native'

export default function Invia() {
  return (
    <Pressable
      onPress={() => {}}
      style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1, padding: 12 })}
    >
      <Text>Invia</Text>
    </Pressable>
  )
}
```

## Il pulsante semplice Button {#button}
sintassi: <Button title="…" onPress={…} />
cosa: Un pulsante già pronto con l’aspetto della piattaforma; stile e dimensioni si cambiano poco.
cerca: Button title color disabled pulsante nativo standard
livello: base
vedi: rn.pressable

Per un pulsante con il tuo stile usa `Pressable`.

```tsx
import { Button } from 'react-native'

export default function Salva() {
  return <Button title="Salva contatto" onPress={() => console.log('Salvato')} color="#0a7" />
}
```

## Aprire una finestra con Modal {#modal}
sintassi: <Modal visible={aperto} onRequestClose={chiudi}>
cosa: Mostra un contenuto sopra tutto il resto; lo controlli con `visible` e con lo stato.
cerca: modal finestra popup dialogo sovrapposto animationType transparent overlay
concetto: web.finestra
livello: base

Su Android `onRequestClose` serve per far chiudere il modale col tasto indietro.

```tsx
import { useState } from 'react'
import { Button, Modal, Text, View } from 'react-native'

export default function Dettaglio() {
  const [aperto, setAperto] = useState(false)
  return (
    <View>
      <Button title="Apri" onPress={() => setAperto(true)} />
      <Modal visible={aperto} animationType="slide" onRequestClose={() => setAperto(false)}>
        <Text>Giulia Amato</Text>
        <Button title="Chiudi" onPress={() => setAperto(false)} />
      </Modal>
    </View>
  )
}
```

## Mostrare il caricamento con ActivityIndicator {#attivita-indicatore}
sintassi: <ActivityIndicator size="large" />
cosa: Il cerchio che gira, nello stile della piattaforma: `size` è `small` o `large`, `color` ne cambia il colore.
cerca: ActivityIndicator spinner caricamento loading attesa girello
concetto: web.caricamento
livello: base

```tsx
import { ActivityIndicator, View } from 'react-native'

export default function Attesa() {
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <ActivityIndicator size="large" color="#0a7" />
    </View>
  )
}
```

## Interruttore con Switch {#switch}
sintassi: <Switch value={acceso} onValueChange={setAcceso} />
cosa: L’interruttore nativo acceso/spento: è controllato, quindi passi lo stato in `value` e lo aggiorni in `onValueChange`.
cerca: switch toggle interruttore booleano on off checkbox impostazione
livello: base

```tsx
import { useState } from 'react'
import { Switch, Text, View } from 'react-native'

export default function Notifiche() {
  const [acceso, setAcceso] = useState(true)
  return (
    <View>
      <Text>Notifiche</Text>
      <Switch value={acceso} onValueChange={setAcceso} />
    </View>
  )
}
```

## Mostrare un elemento solo se serve {#condizionale}
sintassi: {condizione && <Componente />}
cosa: Come in React, ma attenzione: un numero come `0` scritto fuori da un `Text` in React Native fa andare in errore l’app.
cerca: condizionale && ternario nascondere mostrare zero errore stringa text
concetto: web.condizionale
livello: medio

Confronta sempre: `lista.length > 0 && …`, non `lista.length && …`.

```tsx
import { Text, View } from 'react-native'

export default function Elenco({ nomi }: { nomi: string[] }) {
  return (
    <View>
      {nomi.length > 0 && <Text>Contatti: {nomi.length}</Text>}
      {nomi.length === 0 && <Text>Nessun contatto</Text>}
    </View>
  )
}
```

## Il vecchio pulsante TouchableOpacity {#touchable-opacity}
sintassi: <TouchableOpacity onPress={funzione}>
cosa: Rende toccabile il contenuto abbassandone l’opacità: ancora diffuso nel codice esistente, per il nuovo usa `Pressable`.
cerca: TouchableOpacity touchable highlight vecchio legacy tocco opacità
livello: medio
vedi: rn.pressable

```tsx
import { Text, TouchableOpacity } from 'react-native'

export default function Rubrica() {
  return (
    <TouchableOpacity activeOpacity={0.6} onPress={() => console.log('Apri')}>
      <Text>Apri la rubrica</Text>
    </TouchableOpacity>
  )
}
```

## Immagine di sfondo con ImageBackground {#immagine-sfondo}
sintassi: <ImageBackground source={…} style={…}>
cosa: Una vista con un’immagine dietro: i figli stanno sopra l’immagine.
cerca: ImageBackground sfondo background immagine dietro testo sopra copertina
livello: medio

```tsx
import { ImageBackground, Text } from 'react-native'

export default function Banner() {
  return (
    <ImageBackground
      source={{ uri: 'https://example.com/sfondo.jpg' }}
      style={{ width: '100%', height: 120, justifyContent: 'flex-end' }}
    >
      <Text style={{ color: 'white', padding: 8 }}>Famiglia</Text>
    </ImageBackground>
  )
}
```
