---
argomento: test
titolo: Test di un’app Next.js
intro: Vitest per componenti e route handler, Playwright per le pagine che il browser deve vedere.
---

## Configurare Vitest per Next.js {#test-vitest-config}
sintassi: vitest.config.mts con plugin React e ambiente jsdom
cosa: Vitest è il lanciatore di test più comodo per componenti e funzioni: serve il plugin React per il JSX e `jsdom` per simulare il browser. Poi aggiungi lo script `vitest` in `package.json`.
cerca: vitest configurazione jsdom plugin react vitest.config.mts test unitari setup npm test
livello: medio
prova: compila

Si installano `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react` e `@testing-library/dom`. Con Vitest 5 serve Node 24.15 o più recente.

```ts
// vitest.config.mts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom' },
})
```

## Provare un Client Component {#test-componente}
sintassi: render(<Componente />) · screen.getByRole(…)
cosa: Con React Testing Library disegni il componente, simuli il click come farebbe un utente e controlli il testo. Si cerca per ruolo (`button`, `heading`), non per classe CSS.
cerca: testing library render screen userEvent click test componente getByRole vitest expect
livello: medio
prova: compila

Funziona per Client Component e per Server Component sincroni.

```tsx prepara
// file: Contatore.tsx
'use client'

import { useState } from 'react'

export default function Contatore() {
  const [n, setN] = useState(0)
  return <button onClick={() => setN(n + 1)}>Click: {n}</button>
}
```

```tsx
// app/Contatore.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import Contatore from './Contatore'

test('il contatore aumenta a ogni click', async () => {
  render(<Contatore />)
  await userEvent.click(screen.getByRole('button'))
  expect(screen.getByRole('button').textContent).toBe('Click: 1')
})
```

## Provare un route handler senza server {#test-route-handler}
sintassi: await GET(new Request(url))
cosa: Un route handler è una funzione che riceve una `Request` e restituisce una `Response`: la importi nel test e la chiami direttamente, senza avviare Next.js.
cerca: test route handler GET POST vitest request response api unit funzione endpoint
livello: base
prova: compila

Per i parametri passi un secondo argomento con `params` come Promise.

```ts prepara
// file: route.ts
export async function GET() {
  return Response.json(['Famiglia', 'Amici', 'Lavoro'])
}
```

```ts
// app/api/gruppi/route.test.ts
import { expect, test } from 'vitest'
import { GET } from './route'

test('GET restituisce i gruppi', async () => {
  const risposta = await GET()
  expect(risposta.status).toBe(200)
  expect(await risposta.json()).toEqual(['Famiglia', 'Amici', 'Lavoro'])
})
```

## Provare le pagine nel browser con Playwright {#test-e2e-playwright}
sintassi: defineConfig({ webServer: { command, url } })
cosa: Le pagine con Server Component `async` non si provano con Vitest: Playwright avvia l’app, apre un browser vero e controlla il risultato. `webServer` lancia Next.js prima dei test.
cerca: playwright e2e end to end test browser webServer playwright.config server component async
livello: medio
prova: doc

Per provare la versione di produzione il comando è `npm run build && npm run start`.

```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  webServer: { command: 'npm run dev', url: 'http://localhost:3000', reuseExistingServer: true },
  use: { baseURL: 'http://localhost:3000' },
})
```
