---
argomento: ricette
titolo: Ricette pronte
intro: Le schermate React Native più cercate, ognuna completa e pronta da incollare.
---

## Schermata con elenco e ricerca {#ricetta-lista-ricerca}
tipo: ricetta
cosa: Una rubrica che si restringe mentre scrivi nel campo di ricerca: `TextInput` più `FlatList`.
cerca: lista ricerca filtro rubrica FlatList TextInput trovare contatti cerca
livello: base
vedi: rn.flatlist-base, rn.input-controllato

### 1. Tenere il testo nello stato
cosa: Il campo è controllato: il testo sta nello stato e l’elenco visibile si calcola da lui.

```tsx
const [testo, setTesto] = useState('')
```

### 2. Filtrare prima di disegnare
cosa: `filter` crea l’elenco da mostrare; `FlatList` ne disegna solo le righe visibili.

```tsx
const visibili = contatti.filter((c) => c.nome.toLowerCase().includes(testo.trim().toLowerCase()))
```

### Completo

```tsx
import { useState } from 'react'
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native'

const contatti = [
  { id: '1', nome: 'Anna Bianchi', telefono: '333 000 0101' },
  { id: '2', nome: 'Marco Conti', telefono: '333 000 0102' },
  { id: '3', nome: 'Giulia Amato', telefono: '333 000 0103' },
  { id: '4', nome: 'Luca Ferri', telefono: '333 000 0104' },
]

export default function Rubrica() {
  const [testo, setTesto] = useState('')
  const visibili = contatti.filter((c) => c.nome.toLowerCase().includes(testo.trim().toLowerCase()))

  return (
    <View style={stili.pagina}>
      <TextInput
        value={testo}
        onChangeText={setTesto}
        placeholder="Cerca un contatto"
        style={stili.ricerca}
      />
      <FlatList
        data={visibili}
        keyExtractor={(c) => c.id}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={stili.vuoto}>Nessun contatto trovato</Text>}
        renderItem={({ item }) => (
          <View style={stili.riga}>
            <Text style={stili.nome}>{item.nome}</Text>
            <Text>{item.telefono}</Text>
          </View>
        )}
      />
    </View>
  )
}

const stili = StyleSheet.create({
  pagina: { flex: 1, padding: 16 },
  ricerca: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 12 },
  riga: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#eee' },
  nome: { fontSize: 16, fontWeight: '600' },
  vuoto: { textAlign: 'center', color: '#888', marginTop: 24 },
})
```

## Form di accesso con controlli {#ricetta-login}
tipo: ricetta
cosa: Email e password con tastiera giusta, passaggio al campo successivo, messaggio d’errore e pulsante che si attiva solo se i dati sono validi.
cerca: login accesso form email password validazione errore tastiera sign in
livello: base
vedi: rn.input-password, rn.input-focus

### 1. Un campo per ogni dato
cosa: Email e password stanno in due stati; i tipi di tastiera e le correzioni automatiche si impostano sul campo.

```tsx
<TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
```

### 2. Calcolare la validità
cosa: Il pulsante dipende da un valore derivato, senza altro stato.

```tsx
const valido = email.includes('@') && password.length >= 8
```

### Completo

```tsx
import { type ComponentRef, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

export default function Accesso() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errore, setErrore] = useState('')
  const campoPassword = useRef<ComponentRef<typeof TextInput>>(null)
  const valido = email.includes('@') && password.length >= 8

  const accedi = () => {
    if (email.trim().toLowerCase() !== 'anna@example.com') {
      setErrore('Credenziali non valide')
      return
    }
    setErrore('')
    console.log('Accesso eseguito')
  }

  return (
    <View style={stili.pagina}>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="next"
        onSubmitEditing={() => campoPassword.current?.focus()}
        style={stili.campo}
      />
      <TextInput
        ref={campoPassword}
        value={password}
        onChangeText={setPassword}
        placeholder="Password (almeno 8 caratteri)"
        secureTextEntry
        returnKeyType="done"
        onSubmitEditing={() => valido && accedi()}
        style={stili.campo}
      />
      {errore !== '' && <Text style={stili.errore}>{errore}</Text>}
      <Pressable
        onPress={accedi}
        disabled={!valido}
        style={[stili.pulsante, !valido && stili.spento]}
      >
        <Text style={stili.testoPulsante}>Accedi</Text>
      </Pressable>
    </View>
  )
}

const stili = StyleSheet.create({
  pagina: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  campo: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 },
  errore: { color: 'crimson' },
  pulsante: { backgroundColor: '#0a7', borderRadius: 8, padding: 14, alignItems: 'center' },
  spento: { opacity: 0.4 },
  testoPulsante: { color: 'white', fontWeight: '600' },
})
```

## Pulsante con feedback e caricamento {#ricetta-pulsante}
tipo: ricetta
cosa: Un pulsante che cambia aspetto quando lo premi, si blocca durante l’operazione e mostra il cerchio di attesa.
cerca: pulsante pressable feedback loading caricamento disabilitato invio salva spinner
livello: base
vedi: rn.pressable-premuto, rn.attivita-indicatore

### 1. Stile in base alla pressione
cosa: `style` come funzione riceve `pressed` e permette di cambiare opacità o colore mentre il dito è sul pulsante.

```tsx
style={({ pressed }) => [stili.pulsante, pressed && stili.premuto]}
```

### 2. Bloccare durante l’attesa
cosa: Con `disabled` il pulsante ignora altri tocchi mentre l’operazione è in corso.

```tsx
<Pressable disabled={invio} onPress={salva}>
```

### Completo

```tsx
import { useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native'

export default function Salva() {
  const [invio, setInvio] = useState(false)
  const [fatto, setFatto] = useState(false)

  const salva = () => {
    setInvio(true)
    setFatto(false)
    setTimeout(() => {
      setInvio(false)
      setFatto(true)
    }, 1200)
  }

  return (
    <Pressable
      onPress={salva}
      disabled={invio}
      style={({ pressed }) => [stili.pulsante, pressed && stili.premuto, invio && stili.attesa]}
    >
      {invio ? (
        <ActivityIndicator color="white" />
      ) : (
        <Text style={stili.testo}>{fatto ? 'Salvato' : 'Salva contatto'}</Text>
      )}
    </Pressable>
  )
}

const stili = StyleSheet.create({
  pulsante: { backgroundColor: '#0a7', borderRadius: 8, padding: 14, minWidth: 160, alignItems: 'center' },
  premuto: { opacity: 0.7, transform: [{ scale: 0.97 }] },
  attesa: { backgroundColor: '#789' },
  testo: { color: 'white', fontWeight: '600' },
})
```

## Scheda contatto con foto e azioni {#ricetta-scheda-contatto}
tipo: ricetta
cosa: Una scheda con avatar rotondo, nome e due pulsanti che aprono Telefono e Posta.
cerca: scheda contatto card avatar immagine foto chiama email linking profilo
livello: base
vedi: rn.immagine-remota, rn.linking-tel

### 1. Avatar rotondo
cosa: L’immagine remota ha dimensioni esplicite; il raggio uguale a metà della larghezza la rende un cerchio.

```tsx
<Image source={{ uri: contatto.foto }} style={{ width: 96, height: 96, borderRadius: 48 }} />
```

### 2. Azioni con Linking
cosa: Gli schemi `tel:` e `mailto:` aprono le app di sistema.

```tsx
Linking.openURL(`tel:${contatto.telefono}`)
```

### Completo

```tsx
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native'

type Contatto = { nome: string; email: string; telefono: string; foto: string }

const anna: Contatto = {
  nome: 'Anna Bianchi',
  email: 'anna@example.com',
  telefono: '3330000101',
  foto: 'https://example.com/foto/anna.jpg',
}

export default function SchedaContatto({ contatto = anna }: { contatto?: Contatto }) {
  return (
    <View style={stili.scheda}>
      <Image source={{ uri: contatto.foto }} style={stili.avatar} />
      <Text style={stili.nome}>{contatto.nome}</Text>
      <Text style={stili.email}>{contatto.email}</Text>
      <View style={stili.azioni}>
        <Pressable style={stili.azione} onPress={() => Linking.openURL(`tel:${contatto.telefono}`)}>
          <Text style={stili.testoAzione}>Chiama</Text>
        </Pressable>
        <Pressable style={stili.azione} onPress={() => Linking.openURL(`mailto:${contatto.email}`)}>
          <Text style={stili.testoAzione}>Scrivi</Text>
        </Pressable>
      </View>
    </View>
  )
}

const stili = StyleSheet.create({
  scheda: { alignItems: 'center', padding: 24, margin: 16, backgroundColor: 'white', borderRadius: 16, elevation: 3 },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#ddd' },
  nome: { fontSize: 20, fontWeight: '700', marginTop: 12 },
  email: { color: '#666', marginBottom: 16 },
  azioni: { flexDirection: 'row', gap: 12 },
  azione: { backgroundColor: '#0a7', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 20 },
  testoAzione: { color: 'white', fontWeight: '600' },
})
```

## Impostazioni che restano salvate {#ricetta-impostazioni}
tipo: ricetta
cosa: Due interruttori che si ricordano la scelta anche dopo aver chiuso l’app, salvati con AsyncStorage.
cerca: impostazioni preferenze settings AsyncStorage switch salvare persistente notifiche
livello: medio
vedi: rn.asyncstorage-json, rn.switch

Serve la libreria `@react-native-async-storage/async-storage`.

### 1. Leggere all’avvio
cosa: Nel primo `useEffect` leggi il JSON salvato e lo metti nello stato.

```tsx
AsyncStorage.getItem('impostazioni').then((t) => t && setImpostazioni(JSON.parse(t)))
```

### 2. Salvare a ogni modifica
cosa: Ogni cambio aggiorna lo stato e riscrive l’intero oggetto.

```tsx
AsyncStorage.setItem('impostazioni', JSON.stringify(nuove))
```

### Completo

```tsx
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useEffect, useState } from 'react'
import { StyleSheet, Switch, Text, View } from 'react-native'

type Impostazioni = { notifiche: boolean; suoni: boolean }

const predefinite: Impostazioni = { notifiche: true, suoni: false }

export default function Preferenze() {
  const [imp, setImp] = useState<Impostazioni>(predefinite)

  useEffect(() => {
    AsyncStorage.getItem('impostazioni').then((testo) => {
      if (testo) setImp(JSON.parse(testo))
    })
  }, [])

  const cambia = (chiave: keyof Impostazioni, valore: boolean) => {
    const nuove = { ...imp, [chiave]: valore }
    setImp(nuove)
    AsyncStorage.setItem('impostazioni', JSON.stringify(nuove))
  }

  return (
    <View style={stili.pagina}>
      <View style={stili.riga}>
        <Text>Notifiche</Text>
        <Switch value={imp.notifiche} onValueChange={(v) => cambia('notifiche', v)} />
      </View>
      <View style={stili.riga}>
        <Text>Suoni</Text>
        <Switch value={imp.suoni} onValueChange={(v) => cambia('suoni', v)} />
      </View>
    </View>
  )
}

const stili = StyleSheet.create({
  pagina: { padding: 16 },
  riga: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
})
```

## Elenco che si aggiorna tirando verso il basso {#ricetta-aggiorna}
tipo: ricetta
cosa: Una lista con il pull to refresh: mentre ricarica mostra il cerchio e alla fine segna l’ora dell’ultimo aggiornamento.
cerca: pull to refresh aggiornare ricaricare lista RefreshControl refreshing onRefresh
livello: base
vedi: rn.flatlist-refresh

### 1. Stato di aggiornamento
cosa: `refreshing` è uno stato booleano che decidi tu.

```tsx
const [aggiorno, setAggiorno] = useState(false)
```

### 2. Collegarlo alla lista
cosa: `onRefresh` parte al gesto: imposta `refreshing`, ricarica i dati e lo rimette a `false`.

```tsx
<FlatList refreshing={aggiorno} onRefresh={ricarica} … />
```

### Completo

```tsx
import { useState } from 'react'
import { FlatList, StyleSheet, Text, View } from 'react-native'

const archivio = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato', 'Luca Ferri']

export default function Aggiornabile() {
  const [nomi, setNomi] = useState(archivio.slice(0, 2))
  const [aggiorno, setAggiorno] = useState(false)
  const [ora, setOra] = useState('mai')

  const ricarica = () => {
    setAggiorno(true)
    setTimeout(() => {
      setNomi(archivio)
      setOra(new Date().toLocaleTimeString('it-IT'))
      setAggiorno(false)
    }, 1000)
  }

  return (
    <View style={stili.pagina}>
      <Text style={stili.ora}>Ultimo aggiornamento: {ora}</Text>
      <FlatList
        data={nomi}
        keyExtractor={(n) => n}
        refreshing={aggiorno}
        onRefresh={ricarica}
        renderItem={({ item }) => <Text style={stili.riga}>{item}</Text>}
      />
    </View>
  )
}

const stili = StyleSheet.create({
  pagina: { flex: 1, padding: 16 },
  ora: { color: '#666', marginBottom: 8 },
  riga: { paddingVertical: 12, fontSize: 16 },
})
```

## Caricare dati con attesa, errore e riprova {#ricetta-carica-dati}
tipo: ricetta
cosa: Una schermata che scarica i contatti, mostra il cerchio di attesa e, se qualcosa va storto, un messaggio con il pulsante per riprovare.
cerca: fetch api caricamento errore riprova loading stato rete json useEffect
livello: base
vedi: rn.fetch-dati, rn.fetch-stati

### 1. Tre stati
cosa: Dati, caricamento ed errore stanno in un solo stato con un nome per ogni fase.

```tsx
type Stato = { fase: 'attesa' } | { fase: 'errore' } | { fase: 'ok'; contatti: Contatto[] }
```

### 2. Una funzione che carica
cosa: La stessa funzione serve all’avvio e al pulsante «Riprova»; controlla `ok` perché `fetch` non fallisce con un 404.

```tsx
const risposta = await fetch(indirizzo)
if (!risposta.ok) throw new Error('Risposta non valida')
```

### Completo

```tsx
import { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, Button, FlatList, Text, View } from 'react-native'

type Contatto = { id: number; nome: string }
type Stato = { fase: 'attesa' } | { fase: 'errore' } | { fase: 'ok'; contatti: Contatto[] }

export default function Rubrica() {
  const [stato, setStato] = useState<Stato>({ fase: 'attesa' })

  const carica = useCallback(async () => {
    setStato({ fase: 'attesa' })
    try {
      const risposta = await fetch('https://example.com/api/contatti')
      if (!risposta.ok) throw new Error('Risposta non valida')
      setStato({ fase: 'ok', contatti: await risposta.json() })
    } catch {
      setStato({ fase: 'errore' })
    }
  }, [])

  useEffect(() => {
    carica()
  }, [carica])

  if (stato.fase === 'attesa') return <ActivityIndicator size="large" style={{ flex: 1 }} />
  if (stato.fase === 'errore') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 }}>
        <Text>Non riesco a caricare i contatti</Text>
        <Button title="Riprova" onPress={carica} />
      </View>
    )
  }
  return (
    <FlatList
      data={stato.contatti}
      keyExtractor={(c) => String(c.id)}
      renderItem={({ item }) => <Text style={{ padding: 12 }}>{item.nome}</Text>}
    />
  )
}
```

## Elenco con aggiunta e rimozione {#ricetta-elenco-crud}
tipo: ricetta
cosa: Aggiungi un contatto scrivendo il nome, eliminalo con una pressione prolungata dopo la conferma.
cerca: aggiungere rimuovere elimina lista crud todo Alert onLongPress array stato
livello: medio
vedi: rn.alert-conferma, rn.flatlist-base

### 1. Aggiungere senza modificare l’array
cosa: Si crea un nuovo array con lo spread e lo si passa al setter dello stato.

```tsx
setContatti((v) => [...v, { id: Date.now(), nome: nome.trim() }])
```

### 2. Eliminare dopo la conferma
cosa: `filter` toglie l’elemento; `Alert` chiede conferma prima.

```tsx
setContatti((v) => v.filter((c) => c.id !== id))
```

### Completo

```tsx
import { useState } from 'react'
import { Alert, Button, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'

type Contatto = { id: number; nome: string }

export default function Rubrica() {
  const [contatti, setContatti] = useState<Contatto[]>([{ id: 1, nome: 'Anna Bianchi' }])
  const [nome, setNome] = useState('')

  const aggiungi = () => {
    if (nome.trim() === '') return
    setContatti((v) => [...v, { id: Date.now(), nome: nome.trim() }])
    setNome('')
  }

  const elimina = (c: Contatto) =>
    Alert.alert('Elimina contatto', `Vuoi eliminare ${c.nome}?`, [
      { text: 'Annulla', style: 'cancel' },
      { text: 'Elimina', style: 'destructive', onPress: () => setContatti((v) => v.filter((x) => x.id !== c.id)) },
    ])

  return (
    <View style={stili.pagina}>
      <View style={stili.nuovo}>
        <TextInput value={nome} onChangeText={setNome} placeholder="Nome" style={stili.campo} />
        <Button title="Aggiungi" onPress={aggiungi} />
      </View>
      <FlatList
        data={contatti}
        keyExtractor={(c) => String(c.id)}
        renderItem={({ item }) => (
          <Pressable onLongPress={() => elimina(item)}>
            <Text style={stili.riga}>{item.nome}</Text>
          </Pressable>
        )}
      />
    </View>
  )
}

const stili = StyleSheet.create({
  pagina: { flex: 1, padding: 16 },
  nuovo: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 12 },
  campo: { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10 },
  riga: { paddingVertical: 12, fontSize: 16 },
})
```

## Tema chiaro e scuro automatico {#ricetta-tema}
tipo: ricetta
cosa: Una palette per ogni tema scelta in base alle impostazioni del telefono, usata da tutta la schermata.
cerca: dark mode tema scuro chiaro useColorScheme palette colori sistema appearance
livello: medio
vedi: rn.tema-scuro, rn.tema-appearance

### 1. Due palette
cosa: Un oggetto per tema con gli stessi nomi di colore: la schermata usa solo i nomi.

```tsx
const temi = { chiaro: { sfondo: '#fff', testo: '#111' }, scuro: { sfondo: '#111', testo: '#eee' } }
```

### 2. Scegliere in base al sistema
cosa: `useColorScheme` può restituire `null`: in quel caso vale il tema chiaro.

```tsx
const colori = temi[useColorScheme() === 'dark' ? 'scuro' : 'chiaro']
```

### Completo

```tsx
import { StatusBar, StyleSheet, Text, useColorScheme, View } from 'react-native'

const temi = {
  chiaro: { sfondo: '#ffffff', testo: '#111111', scheda: '#f1f1f1' },
  scuro: { sfondo: '#111111', testo: '#eeeeee', scheda: '#222222' },
}

export function useColori() {
  return temi[useColorScheme() === 'dark' ? 'scuro' : 'chiaro']
}

export default function Schermata() {
  const colori = useColori()
  const scuro = colori === temi.scuro

  return (
    <View style={[stili.pagina, { backgroundColor: colori.sfondo }]}>
      <StatusBar barStyle={scuro ? 'light-content' : 'dark-content'} />
      <View style={[stili.scheda, { backgroundColor: colori.scheda }]}>
        <Text style={{ color: colori.testo, fontWeight: '600' }}>Anna Bianchi</Text>
        <Text style={{ color: colori.testo }}>anna@example.com</Text>
      </View>
    </View>
  )
}

const stili = StyleSheet.create({
  pagina: { flex: 1, padding: 16 },
  scheda: { padding: 16, borderRadius: 12, gap: 4 },
})
```

## Finestra per aggiungere un contatto {#ricetta-modale-nuovo}
tipo: ricetta
cosa: Un pulsante apre una finestra modale con il modulo; il salvataggio aggiunge il contatto all’elenco sotto.
cerca: modal finestra modulo nuovo contatto aggiungi popup form sovrapposta
livello: medio
vedi: rn.modal, rn.tastiera-evita

### 1. Aprire e chiudere con lo stato
cosa: `visible` dipende da un booleano; `onRequestClose` serve al tasto indietro di Android.

```tsx
<Modal visible={aperto} animationType="slide" onRequestClose={() => setAperto(false)}>
```

### 2. Il modulo evita la tastiera
cosa: Dentro la finestra metti il modulo in un `KeyboardAvoidingView`, altrimenti la tastiera copre il campo.

```tsx
<KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
```

### Completo

```tsx
import { useState } from 'react'
import { Button, KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TextInput, View } from 'react-native'

export default function Rubrica() {
  const [nomi, setNomi] = useState(['Anna Bianchi'])
  const [aperto, setAperto] = useState(false)
  const [nome, setNome] = useState('')

  const salva = () => {
    if (nome.trim() !== '') setNomi((v) => [...v, nome.trim()])
    setNome('')
    setAperto(false)
  }

  return (
    <View style={stili.pagina}>
      <Button title="Nuovo contatto" onPress={() => setAperto(true)} />
      {nomi.map((n) => (
        <Text key={n} style={stili.riga}>{n}</Text>
      ))}
      <Modal visible={aperto} animationType="slide" onRequestClose={() => setAperto(false)}>
        <KeyboardAvoidingView
          style={stili.modale}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TextInput value={nome} onChangeText={setNome} placeholder="Nome" autoFocus style={stili.campo} />
          <Button title="Salva" onPress={salva} />
          <Button title="Annulla" color="#888" onPress={() => setAperto(false)} />
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

const stili = StyleSheet.create({
  pagina: { flex: 1, padding: 16 },
  riga: { paddingVertical: 10, fontSize: 16 },
  modale: { flex: 1, justifyContent: 'center', padding: 24, gap: 12 },
  campo: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 },
})
```

## Rubrica divisa per gruppi {#ricetta-sezioni}
tipo: ricetta
cosa: I contatti raggruppati in Famiglia, Amici e Lavoro, con l’intestazione di ogni gruppo che resta fissa mentre scorri.
cerca: SectionList sezioni gruppi raggruppare rubrica intestazione fissa group by
livello: medio
vedi: rn.sectionlist

### 1. Raggruppare i dati
cosa: Per ogni gruppo costruisci un oggetto con `title` e `data`, filtrando i contatti.

```tsx
const sezioni = ['Famiglia', 'Amici'].map((g) => ({ title: g, data: nomiDelGruppo(g) }))
```

### 2. Disegnare le sezioni
cosa: `renderSectionHeader` disegna il titolo, `stickySectionHeadersEnabled` lo tiene in alto.

```tsx
<SectionList sections={sezioni} stickySectionHeadersEnabled … />
```

### Completo

```tsx
import { SectionList, StyleSheet, Text } from 'react-native'

const contatti = [
  { nome: 'Anna Bianchi', gruppo: 'Famiglia' },
  { nome: 'Luca Ferri', gruppo: 'Famiglia' },
  { nome: 'Sara Bruni', gruppo: 'Amici' },
  { nome: 'Marco Conti', gruppo: 'Lavoro' },
  { nome: 'Elena Costa', gruppo: 'Lavoro' },
]

const sezioni = ['Famiglia', 'Amici', 'Lavoro'].map((gruppo) => ({
  title: gruppo,
  data: contatti.filter((c) => c.gruppo === gruppo).map((c) => c.nome),
}))

export default function Rubrica() {
  return (
    <SectionList
      sections={sezioni}
      keyExtractor={(nome) => nome}
      stickySectionHeadersEnabled
      renderSectionHeader={({ section }) => <Text style={stili.titolo}>{section.title}</Text>}
      renderItem={({ item }) => <Text style={stili.riga}>{item}</Text>}
    />
  )
}

const stili = StyleSheet.create({
  titolo: { backgroundColor: '#eef', padding: 8, fontWeight: '700' },
  riga: { padding: 12, fontSize: 16 },
})
```

## Elenco con schermata di dettaglio (Expo Router) {#ricetta-dettaglio-router}
tipo: ricetta
cosa: La rubrica apre il dettaglio di un contatto con un parametro nell’indirizzo: tre file dentro `app/`.
cerca: expo router dettaglio master detail parametro [id] Link navigazione lista schermata
livello: medio
prova: fermo
vedi: rn.router-parametro-file, rn.router-parametro-passa

Serve Expo Router, già incluso nel modello di `create-expo-app`.

### 1. Il layout
cosa: `app/_layout.tsx` mette una pila con la barra del titolo.

```tsx
export default function Layout() {
  return <Stack />
}
```

### 2. Il parametro nel nome del file
cosa: `app/contatti/[id].tsx` riceve `id` con `useLocalSearchParams`.

```tsx
const { id } = useLocalSearchParams<{ id: string }>()
```

### Completo

```tsx
// app/_layout.tsx
import { Stack } from 'expo-router'

export default function Layout() {
  return <Stack />
}

// app/index.tsx
import { Link } from 'expo-router'
import { FlatList } from 'react-native'

const contatti = [
  { id: '1', nome: 'Anna Bianchi' },
  { id: '2', nome: 'Marco Conti' },
]

export default function Rubrica() {
  return (
    <FlatList
      data={contatti}
      keyExtractor={(c) => c.id}
      renderItem={({ item }) => (
        <Link href={{ pathname: '/contatti/[id]', params: { id: item.id } }} style={{ padding: 16 }}>
          {item.nome}
        </Link>
      )}
    />
  )
}

// app/contatti/[id].tsx
import { useLocalSearchParams } from 'expo-router'
import { Text } from 'react-native'

export default function Dettaglio() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return <Text style={{ padding: 16 }}>Contatto numero {id}</Text>
}
```

## Ricerca che aspetta prima di partire {#ricetta-ricerca-ritardo}
tipo: ricetta
cosa: Il testo cambia a ogni tasto, ma la ricerca parte solo dopo 400 millisecondi senza digitare: meno richieste e meno calcoli.
cerca: debounce ricerca ritardo attesa digitazione setTimeout useEffect cerca server
livello: medio
vedi: rn.input-controllato

### 1. Due stati
cosa: Uno per quello che l’utente digita, uno per il testo con cui si cerca davvero.

```tsx
const [testo, setTesto] = useState('')
const [ricerca, setRicerca] = useState('')
```

### 2. Il ritardo in un effetto
cosa: L’effetto fa partire un timer e lo annulla se il testo cambia prima che scada.

```tsx
useEffect(() => {
  const timer = setTimeout(() => setRicerca(testo), 400)
  return () => clearTimeout(timer)
}, [testo])
```

### Completo

```tsx
import { useEffect, useState } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'

const nomi = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato', 'Luca Ferri', 'Sara Bruni']

export default function Ricerca() {
  const [testo, setTesto] = useState('')
  const [ricerca, setRicerca] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setRicerca(testo), 400)
    return () => clearTimeout(timer)
  }, [testo])

  const trovati = nomi.filter((n) => n.toLowerCase().includes(ricerca.toLowerCase()))

  return (
    <View style={stili.pagina}>
      <TextInput value={testo} onChangeText={setTesto} placeholder="Cerca" style={stili.campo} />
      <Text style={stili.info}>Cerco: «{ricerca}»</Text>
      {trovati.map((n) => (
        <Text key={n} style={stili.riga}>{n}</Text>
      ))}
    </View>
  )
}

const stili = StyleSheet.create({
  pagina: { flex: 1, padding: 16 },
  campo: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10 },
  info: { color: '#666', marginVertical: 8 },
  riga: { paddingVertical: 8, fontSize: 16 },
})
```

## Cronometro con avvia, ferma e azzera {#ricetta-cronometro}
tipo: ricetta
cosa: Un cronometro in decimi di secondo: un timer che si crea all’avvio e si pulisce quando lo fermi o chiudi la schermata.
cerca: cronometro timer setInterval stopwatch tempo avvia ferma azzera useEffect
livello: medio
vedi: rn.app-state

### 1. Il timer dentro un effetto
cosa: Quando `attivo` è vero parte un `setInterval`, e la funzione di pulizia lo ferma.

```tsx
useEffect(() => {
  if (!attivo) return
  const id = setInterval(() => setDecimi((d) => d + 1), 100)
  return () => clearInterval(id)
}, [attivo])
```

### Completo

```tsx
import { useEffect, useState } from 'react'
import { Button, StyleSheet, Text, View } from 'react-native'

export default function Cronometro() {
  const [decimi, setDecimi] = useState(0)
  const [attivo, setAttivo] = useState(false)

  useEffect(() => {
    if (!attivo) return
    const id = setInterval(() => setDecimi((d) => d + 1), 100)
    return () => clearInterval(id)
  }, [attivo])

  const secondi = (decimi / 10).toFixed(1)

  return (
    <View style={stili.pagina}>
      <Text style={stili.tempo}>{secondi} s</Text>
      <View style={stili.pulsanti}>
        <Button title={attivo ? 'Ferma' : 'Avvia'} onPress={() => setAttivo(!attivo)} />
        <Button
          title="Azzera"
          onPress={() => {
            setAttivo(false)
            setDecimi(0)
          }}
        />
      </View>
    </View>
  )
}

const stili = StyleSheet.create({
  pagina: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  tempo: { fontSize: 48, fontVariant: ['tabular-nums'] },
  pulsanti: { flexDirection: 'row', gap: 12 },
})
```

## Contatti preferiti con filtro {#ricetta-preferiti}
tipo: ricetta
cosa: Ogni riga ha una stella per segnare il preferito, e un interruttore mostra solo i preferiti.
cerca: preferiti stella toggle filtro favoriti switch lista selezione like
livello: base
vedi: rn.switch, rn.flatlist-extradata

### 1. Tenere gli id dei preferiti
cosa: Un array di id nello stato è sufficiente: la riga controlla se il suo id c’è.

```tsx
const [preferiti, setPreferiti] = useState<string[]>([])
```

### 2. Aggiungere o togliere
cosa: Se l’id c’è lo togli con `filter`, altrimenti lo aggiungi.

```tsx
setPreferiti((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
```

### Completo

```tsx
import { useState } from 'react'
import { FlatList, Pressable, StyleSheet, Switch, Text, View } from 'react-native'

const contatti = [
  { id: '1', nome: 'Anna Bianchi' },
  { id: '2', nome: 'Marco Conti' },
  { id: '3', nome: 'Giulia Amato' },
]

export default function Rubrica() {
  const [preferiti, setPreferiti] = useState<string[]>([])
  const [soloPreferiti, setSoloPreferiti] = useState(false)

  const alterna = (id: string) =>
    setPreferiti((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  const visibili = soloPreferiti ? contatti.filter((c) => preferiti.includes(c.id)) : contatti

  return (
    <View style={stili.pagina}>
      <View style={stili.filtro}>
        <Text>Solo preferiti</Text>
        <Switch value={soloPreferiti} onValueChange={setSoloPreferiti} />
      </View>
      <FlatList
        data={visibili}
        extraData={preferiti}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => (
          <Pressable onPress={() => alterna(item.id)} style={stili.riga}>
            <Text style={stili.stella}>{preferiti.includes(item.id) ? '★' : '☆'}</Text>
            <Text style={stili.nome}>{item.nome}</Text>
          </Pressable>
        )}
      />
    </View>
  )
}

const stili = StyleSheet.create({
  pagina: { flex: 1, padding: 16 },
  filtro: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  riga: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  stella: { fontSize: 22, color: 'goldenrod' },
  nome: { fontSize: 16 },
})
```
