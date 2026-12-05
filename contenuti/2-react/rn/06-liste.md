---
argomento: liste
titolo: Liste
intro: FlatList e SectionList: elenchi lunghi che disegnano solo le righe visibili.
---

## Disegnare un elenco con FlatList {#flatlist-base}
sintassi: <FlatList data={elenco} renderItem={…} keyExtractor={…} />
cosa: `FlatList` disegna solo le righe visibili: `data` è l’elenco, `renderItem` produce una riga, `keyExtractor` dà a ognuna una chiave.
cerca: FlatList data renderItem keyExtractor elenco lista map righe unique key
concetto: web.lista
livello: base
vedi: rn.scrollview

`renderItem` riceve un oggetto con `item` e `index`: non l’elemento direttamente. `FlatList` sostituisce `map` quando l’elenco è lungo.

```tsx
import { FlatList, Text } from 'react-native'

const contatti = [{ id: '1', nome: 'Anna Bianchi' }, { id: '2', nome: 'Marco Conti' }]

export default function Rubrica() {
  return (
    <FlatList
      data={contatti}
      keyExtractor={(c) => c.id}
      renderItem={({ item }) => <Text>{item.nome}</Text>}
    />
  )
}
```

## Riga come componente a parte {#flatlist-riga}
sintassi: renderItem={({ item }) => <Riga contatto={item} />}
cosa: Con la riga in un componente, `renderItem` resta breve e la riga si può ottimizzare con `memo`.
cerca: riga componente renderItem memo separato item props ListRenderItem
livello: medio

```tsx
import { memo } from 'react'
import { FlatList, Text } from 'react-native'

type Contatto = { id: string; nome: string }
const Riga = memo(({ contatto }: { contatto: Contatto }) => <Text>{contatto.nome}</Text>)

export default function Rubrica({ contatti }: { contatti: Contatto[] }) {
  return (
    <FlatList
      data={contatti}
      keyExtractor={(c) => c.id}
      renderItem={({ item }) => <Riga contatto={item} />}
    />
  )
}
```

## Linea tra una riga e l’altra {#flatlist-separatore}
sintassi: ItemSeparatorComponent={Componente}
cosa: Il componente indicato viene disegnato tra le righe, ma non prima della prima né dopo l’ultima.
cerca: ItemSeparatorComponent separatore linea divisore divider righe
livello: base

```tsx
import { FlatList, Text, View } from 'react-native'

const nomi = ['Luca Ferri', 'Sara Bruni', 'Paolo Galli']

export default function Elenco() {
  return (
    <FlatList
      data={nomi}
      keyExtractor={(n) => n}
      renderItem={({ item }) => <Text style={{ padding: 12 }}>{item}</Text>}
      ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: '#ddd' }} />}
    />
  )
}
```

## Intestazione e piede dell’elenco {#flatlist-intestazione}
sintassi: ListHeaderComponent={…} ListFooterComponent={…}
cosa: Mettono un elemento in cima e in fondo che scorre con la lista: titolo, filtri, pulsante «carica altro».
cerca: ListHeaderComponent ListFooterComponent intestazione piede header footer titolo lista
livello: base

```tsx
import { FlatList, Text } from 'react-native'

const nomi = ['Elena Costa', 'Davide Marini']

export default function Elenco() {
  return (
    <FlatList
      data={nomi}
      keyExtractor={(n) => n}
      renderItem={({ item }) => <Text>{item}</Text>}
      ListHeaderComponent={<Text style={{ fontSize: 20 }}>Contatti</Text>}
      ListFooterComponent={<Text>{nomi.length} in totale</Text>}
    />
  )
}
```

## Messaggio per l’elenco vuoto {#flatlist-vuoto}
sintassi: ListEmptyComponent={…}
cosa: Quando `data` è vuoto, `FlatList` mostra questo componente al posto delle righe.
cerca: ListEmptyComponent vuoto nessun risultato empty state lista senza elementi
livello: base

```tsx
import { FlatList, Text } from 'react-native'

export default function Risultati({ nomi }: { nomi: string[] }) {
  return (
    <FlatList
      data={nomi}
      keyExtractor={(n) => n}
      renderItem={({ item }) => <Text>{item}</Text>}
      ListEmptyComponent={<Text>Nessun contatto trovato</Text>}
    />
  )
}
```

## Caricare altri elementi in fondo alla lista {#flatlist-fine}
sintassi: onEndReached={funzione} onEndReachedThreshold={0.5}
cosa: `onEndReached` parte quando manca poco alla fine; la soglia è in multipli dell’altezza visibile.
cerca: onEndReached scroll infinito paginazione carica altro infinite scroll threshold
livello: medio

Evita richieste doppie: usa uno stato che dice se stai già caricando.

```tsx
import { useState } from 'react'
import { FlatList, Text } from 'react-native'

const pagina = (da: number) => Array.from({ length: 20 }, (_, i) => da + i)

export default function Infinito() {
  const [numeri, setNumeri] = useState(pagina(0))
  return (
    <FlatList
      data={numeri} keyExtractor={String} onEndReachedThreshold={0.5}
      renderItem={({ item }) => <Text>Riga {item}</Text>}
      onEndReached={() => setNumeri((n) => [...n, ...pagina(n.length)])}
    />
  )
}
```

## Tirare giù per aggiornare {#flatlist-refresh}
sintassi: <FlatList refreshing={bool} onRefresh={funzione} />
cosa: Con `refreshing` e `onRefresh` la lista mostra il cerchio del pull to refresh quando tiri verso il basso.
cerca: pull to refresh onRefresh refreshing aggiornare tirare giù ricaricare
livello: base
vedi: rn.refresh-control

`refreshing` lo decidi tu: mettilo a `false` quando i dati sono arrivati.

```tsx
import { useState } from 'react'
import { FlatList, Text } from 'react-native'

export default function Aggiorna() {
  const [aggiorno, setAggiorno] = useState(false)
  const ricarica = () => {
    setAggiorno(true)
    setTimeout(() => setAggiorno(false), 1000)
  }
  return (
    <FlatList data={['Anna', 'Marco']} keyExtractor={(n) => n} refreshing={aggiorno} onRefresh={ricarica}
      renderItem={({ item }) => <Text>{item}</Text>} />
  )
}
```

## Tirare per aggiornare in una ScrollView {#refresh-control}
sintassi: <ScrollView refreshControl={<RefreshControl … />}>
cosa: `RefreshControl` aggiunge il pull to refresh a una `ScrollView` o a una lista.
cerca: RefreshControl refreshControl scrollview pull refresh aggiornare
livello: base

```tsx
import { useState } from 'react'
import { RefreshControl, ScrollView, Text } from 'react-native'

export default function Pagina() {
  const [aggiorno, setAggiorno] = useState(false)
  return (
    <ScrollView
      refreshControl={<RefreshControl refreshing={aggiorno} onRefresh={() => setAggiorno(false)} />}
    >
      <Text>Tira verso il basso</Text>
    </ScrollView>
  )
}
```

## Elenco a griglia con più colonne {#flatlist-colonne}
sintassi: <FlatList numColumns={n} />
cosa: `numColumns` dispone le righe in una griglia con `n` colonne; il numero non si può cambiare al volo senza una `key` nuova.
cerca: numColumns griglia colonne grid galleria più colonne foto
livello: base

Se cambi `numColumns` mentre l’app gira, cambia anche la `key` della lista.

```tsx
import { FlatList, Text } from 'react-native'

const gruppi = ['Famiglia', 'Amici', 'Lavoro', 'Palestra']

export default function Griglia() {
  return (
    <FlatList
      data={gruppi}
      keyExtractor={(g) => g}
      numColumns={2}
      renderItem={({ item }) => <Text style={{ flex: 1, padding: 16 }}>{item}</Text>}
    />
  )
}
```

## Elenco orizzontale {#flatlist-orizzontale}
sintassi: <FlatList horizontal />
cosa: Con `horizontal` le righe scorrono da lato a lato: per carosello di schede o storie.
cerca: horizontal carosello orizzontale scorrimento laterale fascia slider
livello: base

```tsx
import { FlatList, Text } from 'react-native'

const gruppi = ['Famiglia', 'Amici', 'Lavoro']

export default function Carosello() {
  return (
    <FlatList
      horizontal
      data={gruppi}
      keyExtractor={(g) => g}
      showsHorizontalScrollIndicator={false}
      renderItem={({ item }) => <Text style={{ margin: 8 }}>{item}</Text>}
    />
  )
}
```

## Elenco diviso in sezioni {#sectionlist}
sintassi: <SectionList sections={…} renderItem={…} renderSectionHeader={…} />
cosa: Ogni sezione ha un `title` e un `data`: la lista mostra le intestazioni, che possono restare fisse mentre scorri.
cerca: SectionList sections renderSectionHeader sezioni gruppi intestazione rubrica alfabeto
livello: medio

```tsx
import { SectionList, Text } from 'react-native'

const sezioni = [{ title: 'Famiglia', data: ['Anna', 'Luca'] }, { title: 'Lavoro', data: ['Marco'] }]

export default function Rubrica() {
  return (
    <SectionList
      sections={sezioni}
      keyExtractor={(nome) => nome}
      renderItem={({ item }) => <Text>{item}</Text>}
      renderSectionHeader={({ section }) => <Text style={{ fontWeight: 'bold' }}>{section.title}</Text>}
    />
  )
}
```

## Ridisegnare le righe quando cambia un altro stato {#flatlist-extradata}
sintassi: <FlatList extraData={valore} />
cosa: `FlatList` si aggiorna solo se cambia `data`: se le righe dipendono da altro (la selezione) passalo in `extraData`.
cerca: extraData selezione riga non si aggiorna ridisegna evidenziata scelta lista
livello: medio

```tsx
import { useState } from 'react'
import { FlatList, Text } from 'react-native'

const nomi = ['Anna', 'Marco', 'Giulia']

export default function Selezione() {
  const [scelto, setScelto] = useState('')
  const riga = (n: string) => (
    <Text onPress={() => setScelto(n)} style={{ fontWeight: n === scelto ? 'bold' : 'normal' }}>{n}</Text>
  )
  return (
    <FlatList data={nomi} extraData={scelto} keyExtractor={(n) => n} renderItem={({ item }) => riga(item)} />
  )
}
```

## Scorrere fino a una riga {#flatlist-scorri}
sintassi: lista.current?.scrollToIndex({ index })
cosa: Con un riferimento alla lista la fai scorrere da codice: a una riga, in cima o in fondo.
cerca: scrollToIndex scrollToEnd scrollToOffset ref lista scorrere in cima in fondo
livello: medio

`scrollToIndex` richiede `getItemLayout` oppure righe già disegnate: altrimenti scrivi `scrollToOffset`.

```tsx
import { useRef } from 'react'
import { Button, FlatList, Text, View } from 'react-native'

export default function Lunga() {
  const lista = useRef<FlatList<string>>(null)
  const dati = Array.from({ length: 50 }, (_, i) => String(i))
  return (
    <View style={{ flex: 1 }}>
      <Button title="In fondo" onPress={() => lista.current?.scrollToEnd()} />
      <FlatList ref={lista} data={dati} keyExtractor={(n) => n} renderItem={({ item }) => <Text>{item}</Text>} />
    </View>
  )
}
```

## Dire in anticipo l’altezza delle righe {#flatlist-prestazioni}
sintassi: getItemLayout={(dati, indice) => ({ length, offset, index })}
cosa: Se le righe hanno altezza fissa, `getItemLayout` evita di misurarle: lo scorrimento è più veloce e `scrollToIndex` funziona.
cerca: getItemLayout prestazioni altezza fissa initialNumToRender windowSize ottimizzare
livello: avanzato

```tsx
import { FlatList, Text } from 'react-native'

const ALTEZZA = 48
const dati = Array.from({ length: 1000 }, (_, i) => `Contatto ${i}`)

export default function Veloce() {
  return (
    <FlatList
      data={dati}
      keyExtractor={(n) => n}
      renderItem={({ item }) => <Text style={{ height: ALTEZZA }}>{item}</Text>}
      getItemLayout={(_, i) => ({ length: ALTEZZA, offset: ALTEZZA * i, index: i })}
    />
  )
}
```
