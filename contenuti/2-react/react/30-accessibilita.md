---
argomento: accessibilita
titolo: Accessibilità nei componenti
intro: Annunci, focus, pulsanti veri, fisarmoniche e movimento ridotto: le basi per interfacce usabili con tastiera e screen reader.
---

## Annunciare i cambiamenti con aria-live {#ax-annuncio-live}
sintassi: <p role="status" aria-live="polite">{messaggio}</p>
cosa: Una regione `aria-live` fa leggere allo screen reader il testo che cambia, senza spostare il focus. Il contenitore deve esistere già nella pagina quando il testo cambia.
cerca: aria-live status alert screen reader annuncio notifica messaggio dinamico polite assertive
livello: base
prova: esegui

Usa `role="alert"` solo per errori urgenti: interrompe ciò che il lettore sta dicendo.

```jsx
import { useState } from 'react'

export default function Salva() {
  const [messaggio, setMessaggio] = useState('')
  return (
    <>
      <button onClick={() => setMessaggio('Contatto salvato')}>Salva</button>
      <p role="status" aria-live="polite">{messaggio}</p>
    </>
  )
}
```

## Spostare il focus dopo un cambio di pagina {#ax-focus-pagina}
sintassi: titolo.current?.focus()  ·  <h1 tabIndex={-1} ref={titolo}>
cosa: In un’app a pagina singola il cambio rotta non sposta il focus: chi usa la tastiera o lo screen reader resta dov’era. Dai il focus al titolo della pagina nuova.
cerca: focus cambio pagina route titolo h1 tabIndex -1 spa accessibilità navigazione tastiera
livello: base
vedi: react.ref-focus

```jsx
import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

export default function Titolo({ children }) {
  const titolo = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => { titolo.current?.focus() }, [pathname])
  return <h1 ref={titolo} tabIndex={-1}>{children}</h1>
}
```

## Usare un button e non un div con onClick {#ax-pulsante-vero}
sintassi: <button type="button" onClick={…}>
cosa: Un `<button>` ha già focus, tasti Invio e Spazio e il ruolo giusto. Un `<div onClick>` non è raggiungibile con la tastiera e lo screen reader non lo riconosce come pulsante.
cerca: button div onClick accessibilità tastiera ruolo semantica pulsante clic elemento cliccabile
livello: base
prova: esegui

```jsx
export default function Elimina({ nome = 'Anna Bianchi' }) {
  return (
    <button type="button" onClick={() => console.log('Elimino', nome)}>
      Elimina {nome}
    </button>
  )
}
```

## Un link per saltare al contenuto {#ax-salta-contenuto}
sintassi: <a href="#principale">Vai al contenuto</a>
cosa: Il primo elemento della pagina è un link che porta al contenuto principale: chi naviga con Tab evita di attraversare ogni volta tutto il menu. Può restare nascosto finché non prende il focus.
cerca: skip link salta contenuto navigazione tastiera main tab menu accessibilità link nascosto
livello: base
prova: esegui

```jsx
export default function Layout({ children }) {
  return (
    <>
      <a href="#principale" className="salta">Vai al contenuto</a>
      <nav aria-label="Principale"><a href="/">Rubrica</a></nav>
      <main id="principale" tabIndex={-1}>{children}</main>
    </>
  )
}
```

## Una fisarmonica accessibile {#ax-fisarmonica}
sintassi: aria-expanded={aperta}  ·  aria-controls={id}
cosa: Il pulsante dichiara con `aria-expanded` se la sezione è aperta e con `aria-controls` quale elemento comanda: lo screen reader annuncia lo stato a ogni apertura.
cerca: accordion fisarmonica aria-expanded aria-controls apri chiudi sezione pulsante useId accessibile
livello: base
prova: esegui
vedi: react.ricetta-fisarmonica

```jsx
import { useId, useState } from 'react'

export default function Sezione({ titolo = 'Famiglia', children = 'Anna, Marco' }) {
  const id = useId()
  const [aperta, setAperta] = useState(false)
  return (
    <section>
      <h3><button aria-expanded={aperta} aria-controls={id} onClick={() => setAperta(!aperta)}>{titolo}</button></h3>
      <div id={id} hidden={!aperta}>{children}</div>
    </section>
  )
}
```

## Rispettare prefers-reduced-motion {#ax-movimento-ridotto}
sintassi: matchMedia('(prefers-reduced-motion: reduce)')
cosa: Chi soffre di vertigini o disturbi vestibolari attiva «riduci movimento» nel sistema. Un hook legge la preferenza e il componente evita animazioni lunghe quando è attiva.
cerca: prefers-reduced-motion riduci movimento animazioni accessibilità matchMedia vestibolare hook
livello: medio
vedi: react.hook-media-query

```jsx
import { useSyncExternalStore } from 'react'

const media = () => window.matchMedia('(prefers-reduced-motion: reduce)')
const ascolta = (avvisa) => {
  media().addEventListener('change', avvisa)
  return () => media().removeEventListener('change', avvisa)
}

export const useMovimentoRidotto = () =>
  useSyncExternalStore(ascolta, () => media().matches, () => false)
```
