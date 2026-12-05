---
argomento: stile
titolo: Stile e layout
intro: Gli stili sono oggetti JavaScript, non CSS: si scrivono con StyleSheet e si dispongono con flexbox.
---

## Creare gli stili con StyleSheet.create {#stylesheet-crea}
sintassi: const stili = StyleSheet.create({ nome: { … } })
cosa: Raccoglie gli stili in un oggetto con nomi: li scrivi una volta e li usi con `style={stili.nome}`.
cerca: StyleSheet create stili css oggetto camelCase nome stile
livello: base

Le proprietà sono in camelCase (`backgroundColor`), i numeri sono senza unità e le stringhe tra apici.

```tsx
import { StyleSheet, Text, View } from 'react-native'

export default function Scheda() {
  return (
    <View style={stili.scheda}>
      <Text style={stili.nome}>Anna Bianchi</Text>
    </View>
  )
}

const stili = StyleSheet.create({
  scheda: { padding: 16, backgroundColor: '#eef' },
  nome: { fontSize: 18, fontWeight: 'bold' },
})
```

## Unire più stili con un array {#stile-array}
sintassi: style={[stile1, stile2]}
cosa: `style` accetta un array: gli stili si sommano e l’ultimo vince se si ripete una proprietà.
cerca: array style merge combinare sovrascrivere override più stili
livello: base

```tsx
import { StyleSheet, Text } from 'react-native'

export default function Titolo() {
  return <Text style={[stili.base, { color: 'crimson' }]}>Rubrica</Text>
}

const stili = StyleSheet.create({
  base: { fontSize: 24, color: 'black' },
})
```

## Cambiare lo stile in base allo stato {#stile-condizionale}
sintassi: style={[stili.base, condizione && stili.attivo]}
cosa: Dentro l’array metti `condizione && stile`: se è falsa non aggiunge niente.
cerca: condizionale stile attivo selezionato toggle array falso classe
concetto: web.stile-condizionale
livello: base

```tsx
import { StyleSheet, Text } from 'react-native'

export default function Voce({ scelta }: { scelta: boolean }) {
  return <Text style={[stili.voce, scelta && stili.scelta]}>Famiglia</Text>
}

const stili = StyleSheet.create({
  voce: { padding: 8 },
  scelta: { backgroundColor: '#cde', fontWeight: 'bold' },
})
```

## La direzione predefinita è la colonna {#flex-direzione}
sintassi: flexDirection: 'row' | 'column'
cosa: Ogni `View` usa già flexbox con i figli in colonna, a differenza del web: per metterli in riga scrivi `flexDirection: 'row'`.
cerca: flexDirection row column riga colonna orizzontale verticale flexbox
livello: base

```tsx
import { Text, View } from 'react-native'

export default function Coppia() {
  return (
    <View style={{ flexDirection: 'row' }}>
      <Text>Anna</Text>
      <Text> e Marco</Text>
    </View>
  )
}
```

## Centrare un elemento {#centra}
sintassi: justifyContent: 'center', alignItems: 'center'
cosa: `justifyContent` dispone lungo l’asse principale, `alignItems` sull’asse trasversale: entrambi `center` centrano.
cerca: centrare centro justifyContent alignItems verticale orizzontale al centro
concetto: web.centra-elemento
livello: base

Con `flex: 1` il contenitore occupa tutto lo schermo.

```tsx
import { Text, View } from 'react-native'

export default function Vuoto() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Nessun contatto</Text>
    </View>
  )
}
```

## Distribuire gli elementi con lo spazio tra loro {#flex-spazio}
sintassi: justifyContent: 'space-between' | 'space-around' | 'space-evenly'
cosa: Spinge i figli ai bordi con lo spazio in mezzo: tipico per una riga con nome a sinistra e azione a destra.
cerca: space-between space-around space-evenly distribuire spazio riga estremi
livello: base

```tsx
import { Text, View } from 'react-native'

export default function Riga() {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 12 }}>
      <Text>Luca Ferri</Text>
      <Text>333 000 0104</Text>
    </View>
  )
}
```

## Dividere lo spazio con flex {#flex-uno}
sintassi: flex: numero
cosa: Un figlio con `flex: 1` prende lo spazio libero; con più figli lo dividono in proporzione al numero.
cerca: flex 1 riempire spazio proporzione colonne uguali larghezza
concetto: web.colonne-uguali
livello: base

```tsx
import { Text, View } from 'react-native'

export default function Colonne() {
  return (
    <View style={{ flexDirection: 'row', height: 60 }}>
      <Text style={{ flex: 1, backgroundColor: '#fdd' }}>Famiglia</Text>
      <Text style={{ flex: 1, backgroundColor: '#dfd' }}>Amici</Text>
      <Text style={{ flex: 2, backgroundColor: '#ddf' }}>Lavoro</Text>
    </View>
  )
}
```

## Dimensioni senza unità e in percentuale {#dimensioni}
sintassi: width: 120 | '50%'
cosa: I numeri sono dimensioni indipendenti dalla densità dello schermo (non pixel); per le percentuali usa una stringa.
cerca: width height px unità percentuale dp dimensioni numero stringa
livello: base

Non scrivere `'120px'`: React Native non capisce le unità del CSS.

```tsx
import { View } from 'react-native'

export default function Barre() {
  return (
    <View>
      <View style={{ width: 120, height: 20, backgroundColor: 'teal' }} />
      <View style={{ width: '50%', height: 20, backgroundColor: 'orange' }} />
    </View>
  )
}
```

## Spazi tra gli elementi con gap {#spazi-gap}
sintassi: gap: numero
cosa: `gap` mette lo spazio tra i figli di un contenitore senza dover aggiungere margini a ciascuno.
cerca: gap rowGap columnGap spazio tra elementi margin distanza
livello: base

```tsx
import { Text, View } from 'react-native'

export default function Elenco() {
  return (
    <View style={{ gap: 8, padding: 16 }}>
      <Text>Anna Bianchi</Text>
      <Text>Marco Conti</Text>
      <Text>Giulia Amato</Text>
    </View>
  )
}
```

## Andare a capo con flexWrap {#flex-wrap}
sintassi: flexWrap: 'wrap'
cosa: In una riga, i figli che non entrano vanno a capo invece di uscire dallo schermo: serve per etichette e gruppi.
cerca: flexWrap wrap capo etichette chip tag riga multipla
livello: medio

```tsx
import { Text, View } from 'react-native'

const gruppi = ['Famiglia', 'Amici', 'Lavoro', 'Palestra', 'Scuola']

export default function Etichette() {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {gruppi.map((g) => (
        <Text key={g} style={{ backgroundColor: '#eee', padding: 6 }}>{g}</Text>
      ))}
    </View>
  )
}
```

## Posizionare un elemento sopra un altro {#posizione-assoluta}
sintassi: position: 'absolute', top, right, bottom, left
cosa: Con `position: 'absolute'` l’elemento esce dal flusso e si colloca rispetto al contenitore padre.
cerca: absolute position top right sovrapporre badge overlay absoluteFill
livello: medio

`StyleSheet.absoluteFill` è la scorciatoia per coprire tutto il padre.

```tsx
import { Text, View } from 'react-native'

export default function Badge() {
  return (
    <View style={{ width: 80, height: 80, backgroundColor: '#ccc' }}>
      <Text style={{ position: 'absolute', top: 0, right: 0, color: 'red' }}>3</Text>
    </View>
  )
}
```

## Bordi e angoli arrotondati {#bordi}
sintassi: borderWidth, borderColor, borderRadius
cosa: Il bordo si scrive con proprietà separate; `borderRadius` arrotonda gli angoli, e metà della larghezza fa un cerchio.
cerca: border borderRadius arrotondare bordo cerchio angoli colore
livello: base

```tsx
import { View } from 'react-native'

export default function Cerchio() {
  return (
    <View
      style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: 'teal' }}
    />
  )
}
```

## Ombre su iOS e su Android {#ombre}
sintassi: shadowColor, shadowOffset, shadowOpacity, shadowRadius, elevation
cosa: iOS usa le proprietà `shadow…`, Android usa solo `elevation`: per un’ombra su entrambi scrivi le due serie.
cerca: shadow ombra elevation box-shadow card scheda profondità android ios
concetto: web.ombra
livello: medio
vedi: rn.ombre-box-shadow

```tsx
import { StyleSheet, View } from 'react-native'

export default function Scheda() {
  return <View style={stili.scheda} />
}

const stili = StyleSheet.create({
  scheda: {
    height: 60, backgroundColor: 'white',
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
})
```

## Ombra con boxShadow {#ombre-box-shadow}
sintassi: boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
cosa: Nelle versioni recenti, con la nuova architettura, `boxShadow` funziona come in CSS sulle due piattaforme.
cerca: boxShadow ombra nuova architettura css stringa multipiattaforma
livello: avanzato
da: React Native 0.76

Su app con la vecchia architettura non ha effetto.

```tsx
import { Text, View } from 'react-native'

export default function Scheda() {
  return (
    <View style={{ padding: 16, backgroundColor: 'white', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}>
      <Text>Paolo Galli</Text>
    </View>
  )
}
```

## Stile del testo {#stile-testo}
sintassi: fontSize, fontWeight, color, textAlign, lineHeight
cosa: Le proprietà del testo si scrivono nello stile di `Text`; gli stili non si ereditano dai `View`, solo dai `Text` annidati.
cerca: fontSize fontWeight color textAlign lineHeight font testo corsivo
livello: base

```tsx
import { Text } from 'react-native'

export default function Titolo() {
  return (
    <Text style={{ fontSize: 20, fontWeight: '600', color: '#333', textAlign: 'center' }}>
      Contatti
    </Text>
  )
}
```

## Rispettare il tema chiaro o scuro del telefono {#tema-scuro}
sintassi: const schema = useColorScheme()
cosa: `useColorScheme` restituisce `'light'` o `'dark'` e fa ridisegnare il componente quando l’utente cambia tema.
cerca: dark mode tema scuro useColorScheme appearance chiaro colori sistema
concetto: web.tema-scuro
livello: medio
vedi: rn.tema-appearance

```tsx
import { Text, useColorScheme, View } from 'react-native'

export default function Schermata() {
  const scuro = useColorScheme() === 'dark'
  return (
    <View style={{ flex: 1, backgroundColor: scuro ? '#111' : '#fff' }}>
      <Text style={{ color: scuro ? '#fff' : '#111' }}>Rubrica</Text>
    </View>
  )
}
```
