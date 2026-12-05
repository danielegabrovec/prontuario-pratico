---
argomento: hook-utili
titolo: Hook personali pronti all’uso
intro: Una piccola raccolta di hook che si riscrivono spesso: connessione, finestra, appunti, visibilità, WebSocket, conto alla rovescia.
---

## Sapere se c’è la connessione: useOnline {#hu-online}
sintassi: useSyncExternalStore(iscrivi, () => navigator.onLine, () => true)
cosa: `useSyncExternalStore` legge `navigator.onLine` e si ridisegna quando il browser lancia gli eventi `online` e `offline`; il terzo argomento è il valore usato sul server.
cerca: online offline connessione navigator.onLine rete useSyncExternalStore hook stato rete
livello: base
prova: esegui
vedi: react.hook-store-usa

```jsx
import { useSyncExternalStore } from 'react'

const eventi = ['online', 'offline']
function iscrivi(avvisa) {
  eventi.forEach((e) => window.addEventListener(e, avvisa))
  return () => eventi.forEach((e) => window.removeEventListener(e, avvisa))
}
export function useOnline() {
  return useSyncExternalStore(iscrivi, () => navigator.onLine, () => true)
}
export default function Stato() {
  return <p>{useOnline() ? 'Online' : 'Offline'}</p>
}
```

## Seguire le dimensioni della finestra {#hu-finestra}
sintassi: const { larghezza, altezza } = useDimensioni()
cosa: L’hook ascolta l’evento `resize` e restituisce larghezza e altezza della finestra. Parte da zero perché sul server la finestra non esiste.
cerca: window size resize larghezza altezza finestra innerWidth responsive hook dimensioni
livello: base

```jsx
import { useEffect, useState } from 'react'

export function useDimensioni() {
  const [d, setD] = useState({ larghezza: 0, altezza: 0 })
  useEffect(() => {
    const aggiorna = () => setD({ larghezza: window.innerWidth, altezza: window.innerHeight })
    aggiorna()
    window.addEventListener('resize', aggiorna)
    return () => window.removeEventListener('resize', aggiorna)
  }, [])
  return d
}
```

## Alternare un valore con useToggle {#hu-toggle}
sintassi: const { valore, alterna } = useToggle(iniziale)
cosa: Per un menu o un pannello che si apre e si chiude l’hook tiene il booleano e la funzione che lo inverte; usa la forma funzionale per non dipendere dal valore vecchio.
cerca: useToggle booleano alterna apri chiudi menu pannello interruttore hook switch
livello: base
prova: esegui

```jsx
import { useState } from 'react'

export function useToggle(iniziale = false) {
  const [valore, setValore] = useState(iniziale)
  return { valore, alterna: () => setValore((v) => !v) }
}

export default function Luce() {
  const { valore, alterna } = useToggle()
  return <button onClick={alterna}>{valore ? 'Spegni' : 'Accendi'}</button>
}
```

## Copiare negli appunti {#hu-copia}
sintassi: await navigator.clipboard.writeText(testo)
cosa: L’hook copia un testo e segnala «copiato» per due secondi. L’API richiede una pagina sicura (HTTPS o localhost) e va chiamata da un gesto dell’utente, come un clic.
cerca: clipboard copia appunti writeText copy testo pulsante copiato navigator hook
concetto: web.copia-appunti
vedi: dom.appunti-scrivi
livello: base

```jsx
import { useState } from 'react'

export function useCopia() {
  const [copiato, setCopiato] = useState(false)
  async function copia(testo) {
    await navigator.clipboard.writeText(testo)
    setCopiato(true)
    setTimeout(() => setCopiato(false), 2000)
  }
  return { copiato, copia }
}
```

## Sapere se un elemento è visibile {#hu-in-vista}
sintassi: const { ref, visibile } = useInVista()
cosa: Un `IntersectionObserver` collegato a un ref con pulizia dice se l’elemento è dentro la finestra: per caricamenti pigri, animazioni all’ingresso e scorrimento infinito.
cerca: IntersectionObserver visibile viewport in view lazy load scroll infinito ref callback hook
livello: medio
prova: esegui
vedi: react.ref-pulizia

```jsx
import { useState } from 'react'

export function useInVista() {
  const [visibile, setVisibile] = useState(false)
  const ref = (nodo) => {
    const osservatore = new IntersectionObserver(([voce]) => setVisibile(voce.isIntersecting))
    osservatore.observe(nodo)
    return () => osservatore.disconnect()
  }
  return { ref, visibile }
}
export default function Banner() {
  const { ref, visibile } = useInVista()
  return <div ref={ref}>{visibile ? 'Visibile' : 'Fuori schermo'}</div>
}
```

## Ascoltare un evento senza ripetere il codice {#hu-evento}
sintassi: useEvento('keydown', gestore)
cosa: L’hook aggancia e stacca l’ascoltatore al momento giusto e tiene in un ref l’ultima versione del gestore: il gestore può cambiare a ogni disegno senza riagganciare l’evento.
cerca: addEventListener hook evento window document ref gestore stabile useEventListener ascoltatore
livello: medio

```jsx
import { useEffect, useRef } from 'react'

export function useEvento(nome, gestore, elemento = window) {
  const ultimo = useRef(gestore)
  useEffect(() => { ultimo.current = gestore })
  useEffect(() => {
    const alEvento = (e) => ultimo.current(e)
    elemento.addEventListener(nome, alEvento)
    return () => elemento.removeEventListener(nome, alEvento)
  }, [nome, elemento])
}
```

## Un conto alla rovescia {#hu-conto-rovescia}
sintassi: const rimasti = useConto(secondi)
cosa: Un `setTimeout` ripetuto a ogni disegno è più semplice e preciso di un `setInterval` quando il valore dipende dal precedente; la pulizia ferma il timer se il componente sparisce.
cerca: countdown conto alla rovescia timer secondi setTimeout scadenza hook timer
livello: base
prova: esegui

```jsx
import { useEffect, useState } from 'react'

export function useConto(secondi) {
  const [rimasti, setRimasti] = useState(secondi)
  useEffect(() => {
    if (rimasti <= 0) return
    const id = setTimeout(() => setRimasti(rimasti - 1), 1000)
    return () => clearTimeout(id)
  }, [rimasti])
  return rimasti
}

export default function Conto() {
  return <p>Mancano {useConto(10)} secondi</p>
}
```

## Collegarsi a un WebSocket {#hu-websocket}
sintassi: const { messaggi, invia } = useWebSocket(indirizzo)
cosa: L’effetto apre la connessione e la chiude quando l’indirizzo cambia o il componente sparisce; il socket resta in un ref, così `invia` non cambia a ogni disegno.
cerca: WebSocket ws realtime messaggi socket chat connessione hook onmessage send
livello: medio

```jsx
import { useEffect, useRef, useState } from 'react'

export function useWebSocket(indirizzo) {
  const [messaggi, setMessaggi] = useState([])
  const socket = useRef(null)
  useEffect(() => {
    socket.current = new WebSocket(indirizzo)
    socket.current.onmessage = (e) => setMessaggi((m) => [...m, e.data])
    return () => socket.current.close()
  }, [indirizzo])
  return { messaggi, invia: (testo) => socket.current?.send(testo) }
}
```

## Eseguire una funzione asincrona e il suo stato {#hu-async}
sintassi: const { esegui, attesa, errore, dati } = useAsync(funzione)
cosa: L’hook avvolge una funzione asincrona e tiene in un solo oggetto attesa, errore e risultato: lo usi per azioni chiamate da un pulsante, non per caricare dati al disegno.
cerca: useAsync async await stato attesa errore dati pulsante funzione asincrona hook
livello: medio

```jsx
import { useCallback, useState } from 'react'

export function useAsync(funzione) {
  const [stato, setStato] = useState({ attesa: false, errore: null, dati: null })
  const esegui = useCallback(async (...argomenti) => {
    setStato({ attesa: true, errore: null, dati: null })
    try { setStato({ attesa: false, errore: null, dati: await funzione(...argomenti) }) }
    catch (errore) { setStato({ attesa: false, errore, dati: null }) }
  }, [funzione])
  return { ...stato, esegui }
}
```

## Bloccare lo scorrimento sotto una modale {#hu-blocca-scorrimento}
sintassi: useBloccaScorrimento(aperta)
cosa: Mentre la modale è aperta la pagina sotto non deve scorrere. L’hook imposta `overflow: hidden` sul `body` e ripristina il valore di prima alla pulizia.
cerca: bloccare scroll body overflow hidden modale aperta useLayoutEffect scorrimento pagina
livello: medio
vedi: react.portale-modale

```jsx
import { useLayoutEffect } from 'react'

export function useBloccaScorrimento(attivo) {
  useLayoutEffect(() => {
    if (!attivo) return
    const prima = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prima }
  }, [attivo])
}
```

## Allineare localStorage tra più schede {#hu-storage-schede}
sintassi: useSyncExternalStore(ascolta, () => localStorage.getItem(chiave))
cosa: L’evento `storage` parte quando un’altra scheda cambia `localStorage`: con `useSyncExternalStore` le schede restano allineate. Nella scheda che scrive l’evento non parte.
cerca: storage evento localStorage schede sincronizzare tab useSyncExternalStore tema condiviso
livello: avanzato

```jsx
import { useSyncExternalStore } from 'react'

const ascolta = (avvisa) => {
  window.addEventListener('storage', avvisa)
  return () => window.removeEventListener('storage', avvisa)
}

export function useTemaSalvato() {
  return useSyncExternalStore(ascolta, () => localStorage.getItem('tema') ?? 'chiaro', () => 'chiaro')
}
```

## Sapere se la scheda è in primo piano {#hu-pagina-visibile}
sintassi: document.visibilityState  ·  evento visibilitychange
cosa: La scheda nascosta può fermare animazioni, polling e video. L’hook legge `visibilityState` e si aggiorna a ogni evento `visibilitychange`.
cerca: visibilitychange visibilityState scheda nascosta primo piano pausa polling page visibility hook
livello: medio

```jsx
import { useSyncExternalStore } from 'react'

const ascolta = (avvisa) => {
  document.addEventListener('visibilitychange', avvisa)
  return () => document.removeEventListener('visibilitychange', avvisa)
}

export const usePaginaVisibile = () =>
  useSyncExternalStore(ascolta, () => document.visibilityState === 'visible', () => true)
```

## Saltare il primo disegno in un effetto {#hu-aggiorna-solo}
sintassi: useAggiorna(() => …, [valore])
cosa: Un ref ricorda se l’effetto è già partito una volta: dal secondo giro in poi esegue il codice. In StrictMode, in sviluppo, l’effetto parte comunque due volte al primo disegno.
cerca: useUpdateEffect saltare primo render skip first render effect solo aggiornamenti ref primo
livello: medio
prova: compila
vedi: react.effetto-strict

Quasi sempre meglio un gestore di evento al posto dell’effetto.

```jsx
import { useEffect, useRef } from 'react'

export function useAggiorna(effetto, dipendenze) {
  const primo = useRef(true)
  useEffect(() => {
    if (primo.current) { primo.current = false; return }
    return effetto()
  }, dipendenze)
}
```
