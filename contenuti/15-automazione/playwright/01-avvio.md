---
argomento: avvio
titolo: Automazione del browser
intro: Modulo .mjs con playwright e Chromium installati.
---

## Fare clic per nome accessibile {#esempio}
sintassi: page.getByRole("button", { name }).click()
cosa: Individua un pulsante per ruolo e nome accessibile in una pagina locale di prova.
cerca: Playwright Fare clic per nome accessibile Automazione del browser
livello: base

L’uscita è true. La chiusura nel blocco finally libera il browser anche se il selettore fallisce.

```js
import { chromium } from "playwright"

const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  await page.setContent('<button onclick="this.disabled=true">Salva</button>')
  const b = page.getByRole("button", { name: "Salva" })
  await b.click()
  console.log(await b.isDisabled())
} finally { await browser.close() }
```
