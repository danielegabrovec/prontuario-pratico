---
argomento: input
titolo: Campi di testo e tastiera
intro: TextInput e tastiera: valore controllato, tipi di tastiera, password, focus e spazio per la tastiera.
---

## Campo di testo collegato allo stato {#input-controllato}
sintassi: <TextInput value={testo} onChangeText={setTesto} />
cosa: `TextInput` è controllato come in React: passi `value` e aggiorni lo stato in `onChangeText`, che riceve direttamente la stringa.
cerca: TextInput value onChangeText input campo testo controllato stato
concetto: web.input-controllato
livello: base

A differenza del web, `onChangeText` riceve il testo e non un evento.

```tsx
import { useState } from 'react'
import { Text, TextInput, View } from 'react-native'

export default function Nome() {
  const [nome, setNome] = useState('')
  return (
    <View>
      <TextInput value={nome} onChangeText={setNome} style={{ borderWidth: 1, padding: 8 }} />
      <Text>Ciao {nome}</Text>
    </View>
  )
}
```

## Suggerimento dentro il campo {#input-placeholder}
sintassi: <TextInput placeholder="…" placeholderTextColor="…" />
cosa: `placeholder` mostra un testo grigio finché il campo è vuoto; `placeholderTextColor` ne cambia il colore.
cerca: placeholder segnaposto suggerimento hint colore campo vuoto
livello: base

```tsx
import { TextInput } from 'react-native'

export default function Cerca() {
  return <TextInput placeholder="Cerca un contatto" placeholderTextColor="#888" />
}
```

## Scegliere il tipo di tastiera {#input-tastiera}
sintassi: <TextInput keyboardType="email-address" />
cosa: `keyboardType` apre la tastiera adatta: `email-address`, `phone-pad`, `numeric`, `decimal-pad`, `url`.
cerca: keyboardType email phone-pad numeric decimal tastiera numeri telefono
livello: base

Con `numeric` il testo resta una stringa: converti tu in numero.

```tsx
import { TextInput, View } from 'react-native'

export default function Recapiti() {
  return (
    <View>
      <TextInput placeholder="Email" keyboardType="email-address" />
      <TextInput placeholder="Telefono" keyboardType="phone-pad" />
    </View>
  )
}
```

## Campo password {#input-password}
sintassi: <TextInput secureTextEntry />
cosa: `secureTextEntry` nasconde i caratteri con dei pallini, come un campo password.
cerca: password secureTextEntry nascondere pallini credenziali accesso
livello: base

Per mostrare o nascondere la password collega `secureTextEntry` a uno stato booleano.

```tsx
import { useState } from 'react'
import { TextInput } from 'react-native'

export default function Password() {
  const [valore, setValore] = useState('')
  return <TextInput value={valore} onChangeText={setValore} secureTextEntry placeholder="Password" />
}
```

## Togliere maiuscole e correzioni automatiche {#input-autocapitalize}
sintassi: <TextInput autoCapitalize="none" autoCorrect={false} />
cosa: Sui campi di email e nomi utente la tastiera non deve correggere né mettere maiuscole: spegni le due funzioni.
cerca: autoCapitalize autoCorrect none maiuscole correzione automatica email username
livello: base

```tsx
import { TextInput } from 'react-native'

export default function Utente() {
  return <TextInput placeholder="Utente" autoCapitalize="none" autoCorrect={false} />
}
```

## Testo su più righe {#input-multilinea}
sintassi: <TextInput multiline numberOfLines={n} />
cosa: `multiline` permette di andare a capo; l’altezza si fissa nello stile, perché `numberOfLines` conta solo su Android.
cerca: multiline textarea più righe note commento numberOfLines altezza
livello: base

```tsx
import { TextInput } from 'react-native'

export default function Note() {
  return (
    <TextInput
      multiline
      placeholder="Note sul contatto"
      style={{ height: 100, textAlignVertical: 'top', borderWidth: 1, padding: 8 }}
    />
  )
}
```

## Limitare la lunghezza {#input-maxlength}
sintassi: <TextInput maxLength={n} />
cosa: `maxLength` impedisce di scrivere più di `n` caratteri.
cerca: maxLength limite caratteri lunghezza massima cap codice
livello: base

```tsx
import { TextInput } from 'react-native'

export default function Cap() {
  return <TextInput placeholder="CAP" keyboardType="numeric" maxLength={5} />
}
```

## Reagire al tasto invio della tastiera {#input-invio}
sintassi: <TextInput returnKeyType="search" onSubmitEditing={funzione} />
cosa: `onSubmitEditing` parte quando l’utente preme il tasto di invio; `returnKeyType` ne cambia l’etichetta.
cerca: onSubmitEditing returnKeyType invio enter search done tastiera cerca
concetto: web.invio-form
livello: base

```tsx
import { useState } from 'react'
import { TextInput } from 'react-native'

export default function Ricerca() {
  const [testo, setTesto] = useState('')
  return (
    <TextInput
      value={testo}
      onChangeText={setTesto}
      returnKeyType="search"
      onSubmitEditing={() => console.log('Cerco', testo)}
    />
  )
}
```

## Spostare il cursore su un campo {#input-focus}
sintassi: riferimento.current?.focus()
cosa: Con un riferimento al `TextInput` puoi dare il focus da codice, ad esempio passando al campo successivo.
cerca: focus ref useRef campo successivo cursore blur programmatico
concetto: web.ref-elemento
livello: medio

Nelle versioni più vecchie si scrive `useRef<TextInput>(null)`.

```tsx
import { type ComponentRef, useRef } from 'react'
import { TextInput } from 'react-native'

export default function Accesso() {
  const password = useRef<ComponentRef<typeof TextInput>>(null)
  return (
    <>
      <TextInput placeholder="Email" onSubmitEditing={() => password.current?.focus()} />
      <TextInput ref={password} placeholder="Password" secureTextEntry />
    </>
  )
}
```

## Nascondere la tastiera {#tastiera-nascondi}
sintassi: Keyboard.dismiss()
cosa: Chiude la tastiera da codice: utile dopo l’invio di un form o al tocco di un pulsante.
cerca: Keyboard dismiss chiudere nascondere tastiera invio
livello: base

```tsx
import { Button, Keyboard, TextInput, View } from 'react-native'

export default function Invio() {
  return (
    <View>
      <TextInput placeholder="Messaggio" />
      <Button title="Invia" onPress={() => Keyboard.dismiss()} />
    </View>
  )
}
```

## Evitare che la tastiera copra i campi {#tastiera-evita}
sintassi: <KeyboardAvoidingView behavior="padding">
cosa: Sposta il contenuto verso l’alto quando compare la tastiera; `behavior` è `padding` su iOS e spesso `height` su Android.
cerca: KeyboardAvoidingView tastiera copre campo spostare behavior padding offset
livello: base

```tsx
import { KeyboardAvoidingView, Platform, TextInput } from 'react-native'

export default function Chat() {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, justifyContent: 'flex-end' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TextInput placeholder="Scrivi un messaggio" style={{ borderWidth: 1, margin: 8 }} />
    </KeyboardAvoidingView>
  )
}
```

## Permettere i tocchi mentre la tastiera è aperta {#tastiera-persisti}
sintassi: <ScrollView keyboardShouldPersistTaps="handled">
cosa: Dentro una `ScrollView` il primo tocco chiude la tastiera e si perde: con `handled` i pulsanti rispondono subito.
cerca: keyboardShouldPersistTaps handled tocco pulsante ignorato tastiera scrollview
livello: medio

```tsx
import { Button, ScrollView, TextInput } from 'react-native'

export default function Modulo() {
  return (
    <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <TextInput placeholder="Nome" />
      <Button title="Salva" onPress={() => console.log('Salvato')} />
    </ScrollView>
  )
}
```

## Ascoltare l’apertura della tastiera {#tastiera-eventi}
sintassi: Keyboard.addListener('keyboardDidShow', funzione)
cosa: Si registra un ascoltatore e lo si toglie nella pulizia dell’effetto; l’evento dà l’altezza della tastiera.
cerca: Keyboard addListener keyboardDidShow keyboardDidHide altezza tastiera evento
livello: avanzato

```tsx
import { useEffect, useState } from 'react'
import { Keyboard, Text } from 'react-native'

export default function Altezza() {
  const [altezza, setAltezza] = useState(0)
  useEffect(() => {
    const aperta = Keyboard.addListener('keyboardDidShow', (e) => setAltezza(e.endCoordinates.height))
    const chiusa = Keyboard.addListener('keyboardDidHide', () => setAltezza(0))
    return () => { aperta.remove(); chiusa.remove() }
  }, [])
  return <Text>Tastiera: {altezza}</Text>
}
```
