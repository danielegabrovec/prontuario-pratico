---
argomento: test-avanzati
titolo: Test: tecniche per i casi difficili
intro: userEvent, waitFor, within, mock di moduli e API del browser, error boundary, Suspense e come leggere gli errori dei test.
---

## Creare un utente con userEvent.setup {#tt-userevent-setup}
sintassi: const utente = userEvent.setup()  ·  await utente.click(elemento)
cosa: `userEvent.setup()` crea una sessione che ricorda tastiera e puntatore tra un gesto e l’altro; è la forma consigliata e ogni gesto va aspettato con `await`.
cerca: userEvent setup await click utente sessione user-event v14 gesti asincroni
livello: base
vedi: react.test-clic

```jsx prepara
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

test('conta i clic', async () => {
  const utente = userEvent.setup()
  render(<Contatore />)
  await utente.click(screen.getByRole('button'))
  expect(screen.getByRole('button')).toHaveTextContent('1')
})
```

## Aspettare una condizione con waitFor {#tt-waitfor}
sintassi: await waitFor(() => expect(…))
cosa: `waitFor` riprova la funzione finché non smette di lanciare errori o scade (un secondo di default): serve per controlli che non sono una semplice ricerca di elemento.
cerca: waitFor asincrono attendere attesa condizione retry timeout testing library findBy alternativa
livello: base
vedi: react.test-findby

Per aspettare un elemento preferisci `findBy…`; usa `waitFor` per altri controlli, con una sola asserzione dentro.

```jsx prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Salva.jsx
import { useState } from 'react'

export default function Salva() {
  const [esito, setEsito] = useState('')
  return <><button onClick={() => setTimeout(() => setEsito('Salvato'), 100)}>Salva</button><p role="status">{esito}</p></>
}
```

```jsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import Salva from './Salva'

test('mostra l’esito', async () => {
  render(<Salva />)
  await userEvent.click(screen.getByRole('button', { name: 'Salva' }))
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Salvato'))
})
```

## Cercare dentro un elemento con within {#tt-within}
sintassi: within(elemento).getByRole(…)
cosa: `within` limita la ricerca a una parte della pagina: serve quando lo stesso testo o pulsante compare in più righe e vuoi quello di una riga precisa.
cerca: within ambito ricerca riga tabella elemento figlio duplicati stesso pulsante testing library
livello: base

```jsx prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Tabella.jsx
export default function Tabella() {
  return (
    <table><tbody>
      {['Anna', 'Marco'].map((nome) => <tr key={nome}><td>{nome}</td><td><button>Elimina</button></td></tr>)}
    </tbody></table>
  )
}
```

```jsx
import { render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import Tabella from './Tabella'

test('la riga di Marco ha il pulsante Elimina', () => {
  render(<Tabella />)
  const riga = screen.getByRole('row', { name: /Marco/ })
  expect(within(riga).getByRole('button', { name: 'Elimina' })).toBeInTheDocument()
})
```

## Contare gli elementi con getAllByRole {#tt-getallby}
sintassi: screen.getAllByRole('listitem')
cosa: `getAllBy…` restituisce un array e fallisce se non trova nessun elemento; per un conteggio usa `toHaveLength`, per un possibile zero usa `queryAllBy…`.
cerca: getAllByRole queryAllByRole lista elementi conteggio toHaveLength array righe multipli
livello: base

```jsx prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Elenco.jsx
export default function Elenco() {
  return <ul>{['Anna', 'Marco', 'Giulia'].map((n) => <li key={n}>{n}</li>)}</ul>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import Elenco from './Elenco'

test('mostra tre contatti', () => {
  render(<Elenco />)
  expect(screen.getAllByRole('listitem')).toHaveLength(3)
})
```

## Cercare un campo dalla sua etichetta {#tt-label}
sintassi: screen.getByLabelText('Email')
cosa: `getByLabelText` trova il campo collegato a una `<label>` (o a `aria-label`): è la query giusta per i moduli e controlla anche che l’etichetta sia collegata davvero.
cerca: getByLabelText label campo modulo input accessibile aria-label testing library form
livello: base

```jsx prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx prepara
// file: Iscrizione.jsx
export default function Iscrizione() {
  return <form><label>Email <input type="email" /></label></form>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import Iscrizione from './Iscrizione'

test('scrive l’email', async () => {
  render(<Iscrizione />)
  await userEvent.type(screen.getByLabelText('Email'), 'anna@example.com')
  expect(screen.getByLabelText('Email')).toHaveValue('anna@example.com')
})
```

## I confronti più utili di jest-dom {#tt-jest-dom}
sintassi: toBeDisabled · toBeChecked · toHaveValue · toHaveAttribute · toHaveClass
cosa: `jest-dom` aggiunge confronti pensati per il DOM: leggono lo stato come lo vede l’utente e danno messaggi d’errore chiari, al posto di controlli su proprietà a mano.
cerca: jest-dom matcher toBeDisabled toBeChecked toHaveValue toHaveAttribute toHaveClass toBeVisible confronti
livello: base

```jsx prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

test('i confronti di jest-dom', () => {
  render(<form><input aria-label="Nome" defaultValue="Anna" /><input type="checkbox" aria-label="Preferito" defaultChecked /><button disabled>Invia</button></form>)
  expect(screen.getByLabelText('Nome')).toHaveValue('Anna')
  expect(screen.getByLabelText('Preferito')).toBeChecked()
  expect(screen.getByRole('button')).toBeDisabled()
  expect(screen.getByRole('button')).toHaveAttribute('disabled')
})
```

## Scegliere una voce da un menu {#tt-select}
sintassi: await utente.selectOptions(menu, 'valore')
cosa: `selectOptions` imposta l’opzione di un `<select>` come farebbe una persona; poi controlli il valore con `toHaveValue`.
cerca: selectOptions select menu a tendina option combobox user-event scegliere voce testing library
livello: medio

```jsx prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

test('sceglie il gruppo', async () => {
  render(<select aria-label="Gruppo"><option>Famiglia</option><option>Amici</option></select>)
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Gruppo' }), 'Amici')
  expect(screen.getByRole('combobox')).toHaveValue('Amici')
})
```

## Provare la tastiera e il focus {#tt-tastiera}
sintassi: await utente.tab()  ·  await utente.keyboard('testo{Enter}')
cosa: `tab` sposta il focus come il tasto Tab; `keyboard` digita testo e tasti speciali tra graffe. Con `toHaveFocus` controlli dove si trova il cursore.
cerca: keyboard tab focus toHaveFocus tastiera Enter Escape accessibilità user-event tasti
livello: medio
vedi: react.test-digita

```jsx prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'

test('Tab porta al primo campo', async () => {
  const utente = userEvent.setup()
  render(<form><input aria-label="Nome" /><button>Invia</button></form>)
  await utente.tab()
  expect(screen.getByLabelText('Nome')).toHaveFocus()
  await utente.keyboard('Anna')
  expect(screen.getByLabelText('Nome')).toHaveValue('Anna')
})
```

## Disegnare con i provider già pronti {#tt-wrapper}
sintassi: render(ui, { wrapper: Provider })
cosa: L’opzione `wrapper` avvolge ogni componente provato in uno o più provider, come tema, router o contesto: scrivi una funzione `disegna` e la usi in tutti i test.
cerca: render wrapper provider contesto custom render test helper tema router utility test
livello: medio

```jsx prepara
// file: Tema.jsx
import { createContext } from 'react'

export const Tema = createContext('chiaro')
export const TemaScuro = ({ children }) => <Tema value="scuro">{children}</Tema>
```

```jsx
import { render } from '@testing-library/react'
import { TemaScuro } from './Tema'

export function disegna(ui, opzioni) {
  return render(ui, { wrapper: TemaScuro, ...opzioni })
}
```

## Cambiare le props con rerender {#tt-rerender}
sintassi: const { rerender } = render(<C a="1" />)  ·  rerender(<C a="2" />)
cosa: `rerender` ridisegna lo stesso componente con props nuove, mantenendo lo stato: serve per provare come reagisce a un cambio di props.
cerca: rerender props cambiano aggiornare componente stato mantenuto render testing library
livello: medio

```jsx prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

const Saluto = ({ nome }) => <p>Ciao {nome}</p>

test('segue la prop', () => {
  const { rerender } = render(<Saluto nome="Anna" />)
  expect(screen.getByText('Ciao Anna')).toBeInTheDocument()
  rerender(<Saluto nome="Marco" />)
  expect(screen.getByText('Ciao Marco')).toBeInTheDocument()
})
```

## Provare più casi con test.each {#tt-each}
sintassi: test.each([[ingresso, atteso], …])('nome %s', (a, b) => …)
cosa: `test.each` ripete lo stesso test per ogni riga di una tabella di dati: aggiungere un caso significa aggiungere una riga.
cerca: test.each it.each tabella casi parametrici vitest ripetere test dati più valori
livello: base

```jsx prepara
// file: formatta.js
export const formatta = (testo) => testo.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())
```

```jsx
import { expect, test } from 'vitest'
import { formatta } from './formatta'

test.each([
  ['anna bianchi', 'Anna Bianchi'],
  ['MARCO CONTI', 'Marco Conti'],
])('formatta «%s»', (ingresso, atteso) => {
  expect(formatta(ingresso)).toBe(atteso)
})
```

## Sostituire un modulo con vi.mock {#tt-mock-modulo}
sintassi: vi.mock('./api', () => ({ funzione: vi.fn() }))
cosa: `vi.mock` rimpiazza un modulo intero per tutto il file di test: il componente usa la versione finta e non fa richieste vere. Viene eseguito prima degli `import`.
cerca: vi.mock modulo finto mock factory mockResolvedValue api componente dipendenza vitest
livello: medio
vedi: react.test-mock-fetch

```jsx prepara
// file: api.js
export const leggiContatti = async () => []
```

```jsx prepara
// file: Elenco.jsx
import { useEffect, useState } from 'react'
import { leggiContatti } from './api'

export default function Elenco() {
  const [nomi, setNomi] = useState([])
  useEffect(() => { leggiContatti().then(setNomi) }, [])
  return <ul>{nomi.map((n) => <li key={n}>{n}</li>)}</ul>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import Elenco from './Elenco'

vi.mock('./api', () => ({ leggiContatti: vi.fn().mockResolvedValue(['Anna', 'Marco']) }))

test('mostra i contatti finti', async () => {
  render(<Elenco />)
  expect(await screen.findByText('Anna')).toBeTruthy()
})
```

## Simulare un’API del browser con vi.stubGlobal {#tt-stub-globale}
sintassi: vi.stubGlobal('matchMedia', funzione)  ·  vi.unstubAllGlobals()
cosa: jsdom non ha `matchMedia`, `IntersectionObserver` e altre API: `stubGlobal` ne mette una versione finta; `unstubAllGlobals` le toglie alla fine.
cerca: stubGlobal matchMedia IntersectionObserver ResizeObserver jsdom mancante finto globale vitest
livello: medio

```jsx
import { afterEach, beforeEach, vi } from 'vitest'

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query) => ({
    matches: true, media: query, addEventListener() {}, removeEventListener() {},
  }))
})

afterEach(() => {
  vi.unstubAllGlobals()
})
```

## Capire cosa c’è nella pagina con debug e logRoles {#tt-debug}
sintassi: screen.debug()  ·  logRoles(container)
cosa: `screen.debug` stampa il DOM corrente; `logRoles` elenca i ruoli accessibili di ogni elemento: così capisci perché una query non trova niente.
cerca: screen.debug logRoles DOM stampa ruoli query non trova Unable to find
livello: base

```jsx
import { logRoles, render, screen } from '@testing-library/react'
import { test } from 'vitest'

test('guardo la pagina', () => {
  const { container } = render(<form><label>Nome <input /></label><button>Invia</button></form>)
  screen.debug()
  logRoles(container)
})
```

## Provare un error boundary {#tt-error-boundary}
sintassi: vi.spyOn(console, 'error').mockImplementation(() => {})
cosa: Un errore nel disegno viene registrato da React in `console.error`: nel test lo silenzi con una spia e controlli che appaia il messaggio di riserva dell’error boundary.
cerca: error boundary test console.error spyOn mockImplementation componente che lancia ErrorBoundary react-error-boundary
livello: medio
vedi: react.errori-libreria

```jsx prepara
// file: setup.js
import '@testing-library/jest-dom/vitest'
```

```jsx
import { render, screen } from '@testing-library/react'
import { ErrorBoundary } from 'react-error-boundary'
import { expect, test, vi } from 'vitest'

const Bomba = () => { throw new Error('Esplosa') }

test('mostra il messaggio di riserva', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  render(<ErrorBoundary fallback={<p role="alert">Errore</p>}><Bomba /></ErrorBoundary>)
  expect(screen.getByRole('alert')).toHaveTextContent('Errore')
})
```

## Il messaggio «not wrapped in act(…)» {#tt-act}
sintassi: await act(async () => { … })
cosa: React avvisa quando lo stato cambia fuori da `act`. Testing Library avvolge già `render`, i gesti di `userEvent` e `findBy…`: l’avviso compare se ti dimentichi un `await`.
cerca: act warning not wrapped in act aggiornamento stato avviso await dimenticato
livello: medio

Se aggiorni lo stato direttamente nel test, per esempio con i timer finti, avvolgi la chiamata in `act`.

```jsx prepara
// file: Orologio.jsx
import { useEffect, useState } from 'react'

export default function Orologio() {
  const [s, setS] = useState(0)
  useEffect(() => { const id = setInterval(() => setS((n) => n + 1), 1000); return () => clearInterval(id) }, [])
  return <p>{s} s</p>
}
```

```jsx
import { act, render, screen } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import Orologio from './Orologio'

test('avanza di un secondo', async () => {
  vi.useFakeTimers()
  render(<Orologio />)
  await act(async () => { vi.advanceTimersByTime(1000) })
  expect(screen.getByText('1 s')).toBeTruthy()
  vi.useRealTimers()
})
```

## Provare un componente che usa Suspense {#tt-suspense}
sintassi: render(<Suspense fallback={…}><Componente /></Suspense>)
cosa: Un componente che sospende va provato dentro un `Suspense`: controlli prima il fallback e poi aspetti il contenuto con `findBy…`.
cerca: Suspense test fallback use promessa findBy componente asincrono lazy vitest
livello: avanzato
vedi: react.suspense-base

```jsx prepara
// file: Lento.jsx
import { use } from 'react'

const promessa = Promise.resolve('Anna Bianchi')
export default function Lento() {
  return <p>{use(promessa)}</p>
}
```

```jsx
import { render, screen } from '@testing-library/react'
import { Suspense } from 'react'
import { expect, test } from 'vitest'
import Lento from './Lento'

test('prima il fallback, poi il nome', async () => {
  render(<Suspense fallback={<p>Carico…</p>}><Lento /></Suspense>)
  expect(screen.getByText('Carico…')).toBeTruthy()
  expect(await screen.findByText('Anna Bianchi')).toBeTruthy()
})
```

## Misurare la copertura dei test {#tt-copertura}
sintassi: npx vitest run --coverage
cosa: Con `@vitest/coverage-v8` Vitest dice quali righe i test hanno eseguito. Una copertura alta non garantisce test buoni, ma le righe mai toccate sono un buon punto di partenza.
cerca: coverage copertura vitest v8 istanbul righe non testate report html percentuale
livello: base
prova: fermo

```bash
npm install -D @vitest/coverage-v8
npx vitest run --coverage
```
