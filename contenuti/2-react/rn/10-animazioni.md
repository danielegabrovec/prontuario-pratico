---
argomento: animazioni
titolo: Animazioni
intro: Animated, LayoutAnimation e un cenno a Reanimated.
---

## Apparire con una dissolvenza {#animated-timing}
sintassi: Animated.timing(valore, { toValue, duration, useNativeDriver }).start()
cosa: Un `Animated.Value` cambia nel tempo e lo applichi a uno stile: qui l’opacità passa da 0 a 1 appena il componente compare.
cerca: Animated timing Value opacity fade dissolvenza apparire useRef animazione
livello: base

Il valore si conserva in un `useRef`, così non viene ricreato a ogni disegno. Si anima il componente `Animated.View`, non `View`.

```tsx
import { useEffect, useRef } from 'react'
import { Animated, Text } from 'react-native'

export default function Benvenuto() {
  const opacita = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.timing(opacita, { toValue: 1, duration: 600, useNativeDriver: true }).start()
  }, [opacita])
  return (
    <Animated.View style={{ opacity: opacita }}>
      <Text>Ciao Anna</Text>
    </Animated.View>
  )
}
```

## Movimento con effetto molla {#animated-spring}
sintassi: Animated.spring(valore, { toValue, friction, tension, useNativeDriver })
cosa: `spring` muove il valore con un rimbalzo naturale: `friction` più bassa vuol dire più oscillazioni.
cerca: Animated spring molla rimbalzo friction tension bounce elastico
livello: base

```tsx
import { useRef } from 'react'
import { Animated, Button, View } from 'react-native'

export default function Palla() {
  const x = useRef(new Animated.Value(0)).current
  const sposta = () => Animated.spring(x, { toValue: 150, friction: 4, useNativeDriver: true }).start()
  return (
    <View>
      <Animated.View style={{ width: 40, height: 40, backgroundColor: 'teal', transform: [{ translateX: x }] }} />
      <Button title="Sposta" onPress={sposta} />
    </View>
  )
}
```

## Trasformare un valore in un altro con interpolate {#animated-interpolate}
sintassi: valore.interpolate({ inputRange, outputRange })
cosa: Collega un numero animato a valori di altro tipo, come gradi o colori: da `0..1` a `'0deg'..'360deg'`.
cerca: interpolate inputRange outputRange rotazione gradi colore scala trasformare valore
livello: medio

```tsx
import { useEffect, useRef } from 'react'
import { Animated } from 'react-native'

export default function Girandola() {
  const giro = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.timing(giro, { toValue: 1, duration: 1500, useNativeDriver: true }).start()
  }, [giro])
  const gradi = giro.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })
  return <Animated.Text style={{ transform: [{ rotate: gradi }] }}>Rubrica</Animated.Text>
}
```

## Dare una curva al movimento con Easing {#animated-easing}
sintassi: Animated.timing(valore, { easing: Easing.bounce, … })
cosa: `Easing` cambia l’andamento di un’animazione a tempo: `Easing.ease`, `Easing.bounce`, `Easing.out(Easing.quad)`.
cerca: Easing ease bounce curva accelerazione ease-in ease-out timing andamento
livello: medio

```tsx
import { useEffect, useRef } from 'react'
import { Animated, Easing } from 'react-native'

export default function Caduta() {
  const y = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.timing(y, { toValue: 200, duration: 900, easing: Easing.bounce, useNativeDriver: true }).start()
  }, [y])
  return <Animated.View style={{ width: 30, height: 30, backgroundColor: 'tomato', transform: [{ translateY: y }] }} />
}
```

## Più animazioni insieme o una dopo l’altra {#animated-sequence}
sintassi: Animated.parallel([…]) e Animated.sequence([…])
cosa: `parallel` fa partire le animazioni nello stesso momento, `sequence` le esegue in fila.
cerca: Animated parallel sequence stagger combinare in fila insieme coreografia
livello: medio

```tsx
import { useEffect, useRef } from 'react'
import { Animated } from 'react-native'

export default function Scheda() {
  const opacita = useRef(new Animated.Value(0)).current
  const scala = useRef(new Animated.Value(0.8)).current
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacita, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(scala, { toValue: 1, useNativeDriver: true }),
    ]).start()
  }, [opacita, scala])
  return <Animated.Text style={{ opacity: opacita, transform: [{ scale: scala }] }}>Elena Costa</Animated.Text>
}
```

## Animazione che si ripete {#animated-loop}
sintassi: Animated.loop(animazione).start()
cosa: `loop` ripete un’animazione all’infinito, o per `iterations` volte: tipico per un battito o un caricamento.
cerca: Animated loop ripetere infinito pulsazione battito iterations ciclo
livello: avanzato

Per fermarla chiama `stop()` sull’animazione nella pulizia dell’effetto.

```tsx
import { useEffect, useRef } from 'react'
import { Animated } from 'react-native'

export default function Pulsa() {
  const scala = useRef(new Animated.Value(1)).current
  useEffect(() => {
    const su = Animated.timing(scala, { toValue: 1.3, duration: 500, useNativeDriver: true })
    const giu = Animated.timing(scala, { toValue: 1, duration: 500, useNativeDriver: true })
    const giro = Animated.loop(Animated.sequence([su, giu]))
    giro.start()
    return () => giro.stop()
  }, [scala])
  return <Animated.View style={{ width: 20, height: 20, backgroundColor: 'red', transform: [{ scale: scala }] }} />
}
```

## Reagire alla pressione con una scala {#animated-pressione}
sintassi: onPressIn / onPressOut con Animated.spring
cosa: Rimpicciolisci il pulsante quando il dito lo preme e riportalo alla dimensione normale quando lo lasci.
cerca: onPressIn onPressOut scala feedback pulsante animato tocco press effect
livello: medio

```tsx
import { useRef } from 'react'
import { Animated, Pressable, Text } from 'react-native'

export default function Pulsante() {
  const scala = useRef(new Animated.Value(1)).current
  const vai = (a: number) => Animated.spring(scala, { toValue: a, useNativeDriver: true }).start()
  return (
    <Pressable onPressIn={() => vai(0.92)} onPressOut={() => vai(1)}>
      <Animated.View style={{ transform: [{ scale: scala }], padding: 12, backgroundColor: '#0a7' }}>
        <Text style={{ color: 'white' }}>Salva</Text>
      </Animated.View>
    </Pressable>
  )
}
```

## Scegliere il valore di useNativeDriver {#native-driver}
sintassi: useNativeDriver: true
cosa: Con `true` l’animazione gira sul lato nativo senza passare dal JavaScript: più fluida, ma solo per opacità e trasformazioni.
cerca: useNativeDriver nativo fluido prestazioni 60 fps width height colore errore
livello: avanzato

Con proprietà come `width`, `height` o `backgroundColor` serve `useNativeDriver: false`. Per lo stesso `Animated.Value` usa sempre lo stesso valore: non puoi mescolare le due modalità dopo la prima animazione.

```tsx
import { useRef } from 'react'
import { Animated } from 'react-native'

export default function Barra() {
  const larghezza = useRef(new Animated.Value(0)).current
  Animated.timing(larghezza, { toValue: 200, duration: 800, useNativeDriver: false }).start()
  return <Animated.View style={{ width: larghezza, height: 8, backgroundColor: 'teal' }} />
}
```

## Animare il cambio di layout con LayoutAnimation {#layout-animation}
sintassi: LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)
cosa: Chiamala prima di cambiare lo stato: la prossima modifica di posizioni e dimensioni sarà animata, senza scrivere altro.
cerca: LayoutAnimation configureNext Presets easeInEaseOut animare aggiunta rimozione lista layout
livello: medio

Va bene per aggiungere o togliere elementi. Su Android la vecchia architettura richiede di abilitarla con `UIManager.setLayoutAnimationEnabledExperimental(true)`.

```tsx
import { useState } from 'react'
import { Button, LayoutAnimation, Text } from 'react-native'

export default function Dettagli() {
  const [aperto, setAperto] = useState(false)
  const cambia = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)
    setAperto(!aperto)
  }
  return <>
    <Button title="Dettagli" onPress={cambia} />
    {aperto && <Text>anna@example.com</Text>}
  </>
}
```

## Animazioni avanzate con Reanimated {#reanimated-nota}
sintassi: useSharedValue, useAnimatedStyle, withSpring
cosa: Reanimated è la libreria per animazioni complesse e gesti: i valori vivono sul thread dell’interfaccia, senza passare dal JavaScript.
cerca: reanimated useSharedValue useAnimatedStyle withTiming withSpring gesti worklet libreria
livello: avanzato

Libreria a parte: `npx expo install react-native-reanimated`.

```tsx
import { Button } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

export default function Palla() {
  const x = useSharedValue(0)
  const stile = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }))
  return (
    <>
      <Animated.View style={[{ width: 40, height: 40, backgroundColor: 'teal' }, stile]} />
      <Button title="Sposta" onPress={() => { x.value = withSpring(x.value + 80) }} />
    </>
  )
}
```
