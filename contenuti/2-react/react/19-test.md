---
argomento: test
titolo: Test con Vitest e Testing Library
intro: Provare componenti e hook come li usa una persona: cercare per ruolo, simulare i gesti, aspettare l’asincrono.
---

## Installare Vitest e Testing Library {#test-installa}
sintassi: npm install -D vitest @testing-library/react …
cosa: Vitest esegue i test, `jsdom` simula il browser, Testing Library disegna i componenti e `user-event` simula i gesti dell’utente.
cerca: vitest testing library jsdom user-event jest-dom installare dipendenze sviluppo test
livello: base
prova: fermo

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
```

## Configurare Vitest con jsdom {#test-configura}
sintassi: test: { environment: 'jsdom', setupFiles: [...] }
cosa: Nella configurazione di Vite, la sezione `test` sceglie l’ambiente `jsdom` e il file di preparazione eseguito prima di ogni file di test.
cerca: vitest config vite.config environment jsdom setupFiles configurazione ambiente browser
livello: base

Importa `defineConfig` da `vitest/config`, così TypeScript conosce la sezione `test`.

```js
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './prove/setup.js',
  },
})
```

## Preparare il file di setup con jest-dom {#test-setup}
sintassi: import '@testing-library/jest-dom/vitest'
cosa: Il file di setup aggiunge i confronti come `toBeInTheDocument` e pulisce la pagina dopo ogni test: senza `cleanup` i componenti si accumulano.
cerca: setup jest-dom vitest cleanup afterEach toBeInTheDocument matcher globals pulizia
livello: medio

Con `globals: true` nella configurazione il `cleanup` parte da solo; senza, serve questa riga.

```js
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(cleanup)
```

## Disegnare un componente in un test {#test-render}
sintassi: render(<Componente />); screen.getByText('testo')
cosa: `render` monta il componente in una pagina finta; `screen` cerca gli elementi come li vede l’utente, per testo, ruolo o etichetta.
cerca: render screen getByText expect toBeInTheDocument test componente base vitest
livello: base
vedi: react.test-ruolo

```js prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Saluto.jsx
export default function Saluto({ nome }) {
  return <p>Ciao {nome}</p>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import Saluto from './Saluto'

test('mostra il nome', () => {
  render(<Saluto nome="Anna" />)
  expect(screen.getByText('Ciao Anna')).toBeInTheDocument()
})
```

## Cercare un elemento per ruolo {#test-ruolo}
sintassi: screen.getByRole('button', { name: /salva/i })
cosa: `getByRole` trova pulsanti, campi e titoli per il loro ruolo e nome accessibile: se non lo trova, anche una persona che usa lo screen reader avrebbe problemi.
cerca: getByRole name ruolo accessibile button textbox heading query consigliata aria
livello: base

È la query da preferire: usa `getByTestId` solo quando le altre non bastano.

```js prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Modulo.jsx
export default function Modulo() {
  return <form><input aria-label="Nome" /><button>Salva</button></form>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import Modulo from './Modulo'

test('il pulsante Salva è attivo', () => {
  render(<Modulo />)
  expect(screen.getByRole('button', { name: /salva/i })).toBeEnabled()
})
```

## Verificare che un elemento non ci sia {#test-assenza}
sintassi: screen.queryByRole('alert')  →  null se manca
cosa: `getBy…` lancia un errore se non trova nulla; `queryBy…` restituisce `null`, quindi è la query giusta per controllare un’assenza.
cerca: queryBy getBy assenza non presente not toBeInTheDocument null elemento mancante
livello: medio

```js prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Modulo.jsx
export default function Modulo({ errore = '' }) {
  return <form>{errore && <p role="alert">{errore}</p>}<button>Salva</button></form>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import Modulo from './Modulo'

test('senza errori in partenza', () => {
  render(<Modulo />)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})
```

## Simulare un clic con user-event {#test-clic}
sintassi: const utente = userEvent.setup(); await utente.click(elemento)
cosa: `userEvent` riproduce il gesto vero (pointer, focus, clic): crealo con `setup()` prima del `render` e aspetta ogni azione con `await`.
cerca: userEvent click clic simulare utente setup await fireEvent differenza interazione
livello: base

```js prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Contatore.jsx
import { useState } from 'react'

export default function Contatore() {
  const [n, setN] = useState(0)
  return <button onClick={() => setN(n + 1)}>{n}</button>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import Contatore from './Contatore'

test('il clic aumenta il conteggio', async () => {
  const utente = userEvent.setup()
  render(<Contatore />)
  await utente.click(screen.getByRole('button'))
  expect(screen.getByRole('button')).toHaveTextContent('1')
})
```

## Scrivere in una casella di testo {#test-digita}
sintassi: await utente.type(casella, 'testo')
cosa: `type` preme i tasti uno alla volta, come farebbe l’utente: ogni carattere produce gli eventi veri e il componente controllato si aggiorna.
cerca: user-event type digitare scrivere input casella testo toHaveValue clear tastiera
livello: base

```js prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Cerca.jsx
import { useState } from 'react'

export default function Cerca() {
  const [testo, setTesto] = useState('')
  return <label>Cerca <input value={testo} onChange={(e) => setTesto(e.target.value)} /></label>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import Cerca from './Cerca'

test('scrive nella casella', async () => {
  const utente = userEvent.setup()
  render(<Cerca />)
  const casella = screen.getByRole('textbox', { name: /cerca/i })
  await utente.type(casella, 'Anna')
  expect(casella).toHaveValue('Anna')
})
```

## Aspettare un elemento che compare dopo {#test-findby}
sintassi: await screen.findByText('testo')
cosa: `findBy…` riprova per un po’ finché l’elemento compare: serve per ciò che arriva dopo una richiesta o un timer.
cerca: findBy asincrono await attendere elemento compare dopo caricamento promise testing library
livello: base
vedi: react.test-mock-fetch

```js prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Rubrica.jsx
import { useEffect, useState } from 'react'

export default function Rubrica() {
  const [contatti, setContatti] = useState(null)
  useEffect(() => {
    fetch('/api/contatti').then((r) => r.json()).then(setContatti)
  }, [])
  if (!contatti) return <p>Carico…</p>
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import Rubrica from './Rubrica'

test('mostra i contatti dopo il caricamento', async () => {
  render(<Rubrica />)
  expect(screen.getByText('Carico…')).toBeInTheDocument()
  expect(await screen.findByText('Anna Bianchi')).toBeInTheDocument()
})
```

## Aspettare che un elemento sparisca {#test-sparisce}
sintassi: await waitForElementToBeRemoved(() => screen.queryByText('…'))
cosa: `waitForElementToBeRemoved` aspetta che un elemento, per esempio l’indicatore di caricamento, esca dalla pagina; l’elemento deve esistere già al momento della chiamata.
cerca: waitForElementToBeRemoved waitFor sparire caricamento attesa rimosso scomparire asincrono
livello: medio

Per altre condizioni usa `await waitFor(() => expect(…))`.

```jsx prepara
// file: Rubrica.jsx
import { useEffect, useState } from 'react'

export default function Rubrica() {
  const [contatti, setContatti] = useState(null)
  useEffect(() => {
    fetch('/api/contatti').then((r) => r.json()).then(setContatti)
  }, [])
  if (!contatti) return <p>Carico…</p>
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

```jsx
import { render, screen, waitForElementToBeRemoved } from '@testing-library/react'
import { test } from 'vitest'
import Rubrica from './Rubrica'

test('il caricamento finisce', async () => {
  render(<Rubrica />)
  await waitForElementToBeRemoved(() => screen.queryByText('Carico…'))
})
```

## Sostituire fetch con un finto {#test-mock-fetch}
sintassi: vi.stubGlobal('fetch', vi.fn().mockResolvedValue(…))
cosa: Un test non deve usare la rete: sostituisci `fetch` con una funzione finta che restituisce i dati che vuoi, e ripristinala alla fine.
cerca: mock fetch stubGlobal vi.fn mockResolvedValue finto rete test caricamento dati
livello: medio

Il finto deve avere `ok` e `json`, come la risposta vera.

```js prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Rubrica.jsx
import { useEffect, useState } from 'react'

export default function Rubrica() {
  const [contatti, setContatti] = useState(null)
  useEffect(() => {
    fetch('/api/contatti').then((r) => r.json()).then(setContatti)
  }, [])
  if (!contatti) return <p>Carico…</p>
  return <ul>{contatti.map((c) => <li key={c.id}>{c.nome}</li>)}</ul>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import Rubrica from './Rubrica'

afterEach(() => vi.unstubAllGlobals())

test('mostra i contatti caricati', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [{ id: 1, nome: 'Anna Bianchi' }],
  }))
  render(<Rubrica />)
  expect(await screen.findByText('Anna Bianchi')).toBeInTheDocument()
})
```

## Controllare che una funzione sia stata chiamata {#test-mock-funzione}
sintassi: const f = vi.fn(); expect(f).toHaveBeenCalledWith(…)
cosa: `vi.fn()` crea una funzione spia da passare come prop: dopo il gesto controlli quante volte è stata chiamata e con quali argomenti.
cerca: vi.fn spy mock funzione prop callback toHaveBeenCalledWith toHaveBeenCalledTimes chiamata
livello: medio

```jsx prepara
// file: Modulo.jsx
import { useState } from 'react'

export default function Modulo({ alSalvare }) {
  const [nome, setNome] = useState('')
  return (
    <form onSubmit={(e) => { e.preventDefault(); alSalvare(nome) }}>
      <input value={nome} onChange={(e) => setNome(e.target.value)} />
      <button>Salva</button>
    </form>
  )
}
```

```jsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import Modulo from './Modulo'

test('chiama alSalvare con il nome', async () => {
  const alSalvare = vi.fn()
  const utente = userEvent.setup()
  render(<Modulo alSalvare={alSalvare} />)
  await utente.type(screen.getByRole('textbox'), 'Anna')
  await utente.click(screen.getByRole('button', { name: /salva/i }))
  expect(alSalvare).toHaveBeenCalledWith('Anna')
})
```

## Provare un hook personale {#test-hook}
sintassi: const { result } = renderHook(() => useHook())
cosa: `renderHook` esegue l’hook dentro un componente invisibile: leggi il valore in `result.current` e cambi lo stato dentro `act`.
cerca: renderHook act result.current hook personale test custom hook testing library
livello: medio
vedi: react.hook-estrai

```js prepara
// file: useConteggio.js
import { useState } from 'react'

export function useConteggio(iniziale) {
  const [n, setN] = useState(iniziale)
  return { n, piu: () => setN((x) => x + 1) }
}
```

```jsx
import { act, renderHook } from '@testing-library/react'
import { expect, test } from 'vitest'
import { useConteggio } from './useConteggio'

test('incrementa il conteggio', () => {
  const { result } = renderHook(() => useConteggio(0))
  act(() => result.current.piu())
  expect(result.current.n).toBe(1)
})
```

## Provare un componente che usa il router {#test-router}
sintassi: <MemoryRouter initialEntries={['/percorso']}>
cosa: `MemoryRouter` tiene la cronologia in memoria: con `initialEntries` scegli l’indirizzo da cui parte il test, senza un browser vero.
cerca: MemoryRouter initialEntries test router react-router useParams indirizzo finto pagina
livello: medio
vedi: react.router-params

```js prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Dettaglio.jsx
import { useParams } from 'react-router'

export default function Dettaglio() {
  const { id } = useParams()
  return <p>Contatto numero {id}</p>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { expect, test } from 'vitest'
import Dettaglio from './Dettaglio'

test('mostra il contatto 3', () => {
  render(
    <MemoryRouter initialEntries={['/contatti/3']}>
      <Routes><Route path="/contatti/:id" element={<Dettaglio />} /></Routes>
    </MemoryRouter>,
  )
  expect(screen.getByText('Contatto numero 3')).toBeInTheDocument()
})
```

## Controllare il tempo con i timer finti {#test-timer}
sintassi: vi.useFakeTimers(); vi.advanceTimersByTime(ms)
cosa: I timer finti fanno scorrere il tempo a comando: provi un componente che conta i secondi in pochi millisecondi, dentro `act`.
cerca: useFakeTimers advanceTimersByTime setInterval setTimeout debounce tempo finto act
livello: avanzato
vedi: react.effetto-timer

```js prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Secondi.jsx
import { useEffect, useState } from 'react'

export default function Secondi() {
  const [s, setS] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setS((x) => x + 1), 1000)
    return () => clearInterval(id)
  }, [])
  return <p>Passati {s} secondi</p>
}
```

```jsx
import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import Secondi from './Secondi'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

test('conta i secondi', () => {
  render(<Secondi />)
  act(() => vi.advanceTimersByTime(3000))
  expect(screen.getByText('Passati 3 secondi')).toBeInTheDocument()
})
```

## Provare un reducer senza React {#test-reducer}
sintassi: expect(riduci(stato, azione)).toEqual(atteso)
cosa: Un reducer è una funzione pura: lo provi con una chiamata e un confronto, senza disegnare niente, e controlli che non cambi lo stato di partenza.
cerca: test reducer funzione pura toEqual immutabilità stato azione unit test senza render
livello: base
vedi: react.reducer-funzione

```js prepara
// file: riduci.js
export function riduci(stato, azione) {
  if (azione.tipo === 'aggiungi') return [...stato, azione.nome]
  return stato
}
```

```jsx
import { expect, test } from 'vitest'
import { riduci } from './riduci'

test('aggiungi inserisce il contatto', () => {
  expect(riduci([], { tipo: 'aggiungi', nome: 'Anna' })).toEqual(['Anna'])
})

test('non modifica lo stato di partenza', () => {
  const prima = ['Anna']
  riduci(prima, { tipo: 'aggiungi', nome: 'Marco' })
  expect(prima).toEqual(['Anna'])
})
```

## Eseguire i test {#test-esegui}
sintassi: npm test  ·  npx vitest run
cosa: Con lo script `"test": "vitest"` il comando `npm test` resta in ascolto e rilancia i test a ogni modifica; `npx vitest run` li esegue una volta sola.
cerca: vitest run npm test watch esegui test script package.json ci una volta
livello: base
prova: fermo

Nelle pipeline di integrazione continua usa `vitest run`: la modalità watch non termina.

```json
{
  "scripts": {
    "test": "vitest"
  }
}
```
