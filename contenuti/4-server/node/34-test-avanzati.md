---
argomento: test-avanzati
titolo: Test: server, file, sottotest e rapporti
intro: Sottotest, test di un server HTTP e di file temporanei, valori sostituiti per la durata di un test, asserzioni parziali, tempo massimo e rapporti dei risultati.
---

## Raggruppare i passaggi con i sottotest {#test-sottotest}
sintassi: await t.test(nome, funzione)
cosa: Dentro un test, `t.test` crea sottotest che si eseguono in ordine e condividono lo stato del test padre: utile per scenari in più passi.
cerca: sottotest subtest t.test scenario passi test annidati node:test contesto test padre
concetto: test.sottotest
livello: medio
vedi: node.describe-it
uscita: varia

Ricorda `await`: senza, il test padre finisce prima dei sottotest.

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'

test('rubrica', async (t) => {
  const contatti = []

  await t.test('aggiunge un contatto', () => {
    contatti.push('Anna')
    assert.equal(contatti.length, 1)
  })
  await t.test('trova il contatto aggiunto', () => assert.ok(contatti.includes('Anna')))
})
```

## Testare un server HTTP {#test-server-http}
sintassi: before(avvia il server su porta 0) · after(chiudi il server) · fetch nel test
cosa: Per provare un server lo avvii su una porta libera nell’hook `before`, lo interroghi con `fetch` e lo chiudi in `after`: nessun mock, solo richieste vere.
cerca: test server http fetch porta 0 before after integrazione supertest api rotta
concetto: test.server-http
livello: medio
vedi: node.tcp-porta-libera, node.hooks
uscita: varia

```js prepara
import { createServer } from 'node:http'
import { once } from 'node:events'
```

```js
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'

let server, url
before(async () => {
  server = createServer((richiesta, risposta) => risposta.end('rubrica attiva')).listen(0)
  await once(server, 'listening')
  url = `http://127.0.0.1:${server.address().port}`
})
after(() => server.close())

test('GET / risponde', async () => {
  assert.equal(await (await fetch(url)).text(), 'rubrica attiva')
})
```

## Testare codice che usa file {#test-file-temporanei}
sintassi: beforeEach(mkdtemp) · afterEach(rm recursive)
cosa: Ogni test lavora in una cartella temporanea nuova, creata prima e cancellata dopo: i test non si disturbano e non lasciano file in giro.
cerca: test file temporanei mkdtemp tmpdir cartella pulire afterEach rm fixture isolamento fs
concetto: test.file-temporanei
livello: medio
vedi: node.file-temporaneo, node.hooks
uscita: varia

```js prepara
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
```

```js
import { test, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'

let cartella
beforeEach(async () => { cartella = await mkdtemp(join(tmpdir(), 'prova-')) })
afterEach(() => rm(cartella, { recursive: true, force: true }))

test('salva e rilegge un file', async () => {
  const percorso = join(cartella, 'nota.txt')
  await writeFile(percorso, 'ciao')
  assert.equal(await readFile(percorso, 'utf8'), 'ciao')
})
```

## Cambiare un valore solo durante un test {#test-mock-proprieta}
sintassi: t.mock.property(oggetto, 'nome', valore)
cosa: `mock.property` sostituisce un valore di un oggetto esistente e lo ripristina alla fine del test: il valore originale torna da solo, anche se il test fallisce.
cerca: mock property sostituire valore config ripristinare test oggetto proprietà temporaneo stub impostazioni
livello: medio
vedi: node.mock-method
uscita: varia

La proprietà deve già esistere nell’oggetto.

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'

const configurazione = { porta: 3000 }

test('usa la porta di prova', (t) => {
  t.mock.property(configurazione, 'porta', 9000)
  assert.equal(configurazione.porta, 9000)
})

test('la porta è tornata quella di prima', () => assert.equal(configurazione.porta, 3000))
```

## Simulare fetch nei test {#test-fetch-finto}
sintassi: t.mock.method(globalThis, 'fetch', async () => Response.json(dati))
cosa: Sostituendo `fetch` con una funzione che restituisce una `Response` finta, il codice da provare non usa la rete e il test è veloce e ripetibile.
cerca: mock fetch finto test rete api simulare risposta globalThis stub chiamate esterne
concetto: test.finto
livello: medio
vedi: node.fetch-response-a-mano, node.mock-method
uscita: varia

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'

async function nomeContatto(id) {
  const risposta = await fetch(`https://api.example.com/contatti/${id}`)
  return (await risposta.json()).nome
}

test('legge il nome dall’API', async (t) => {
  const finto = t.mock.method(globalThis, 'fetch', async () => Response.json({ nome: 'Anna Bianchi' }))

  assert.equal(await nomeContatto(1), 'Anna Bianchi')
  assert.equal(finto.mock.callCount(), 1)
})
```

## Verificare solo una parte di un oggetto {#test-assert-parziale}
sintassi: assert.partialDeepStrictEqual(effettivo, attesoParziale)
cosa: Controlla che l’oggetto contenga i campi indicati e ignora gli altri: comodo quando l’oggetto ha campi variabili come `id` o la data di creazione.
cerca: partialDeepStrictEqual partial deep equal oggetto parziale subset campi match assert confronto
livello: medio
vedi: node.assert-uguale
uscita: varia

Disponibile in `node:assert/strict` dalle versioni recenti di Node 22.

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'

test('il contatto creato ha nome e città', () => {
  const creato = { id: 481, creato: new Date(), nome: 'Anna', citta: 'Roma' }

  assert.partialDeepStrictEqual(creato, { nome: 'Anna', citta: 'Roma' })
})
```

## Dare un tempo massimo a un test {#test-timeout}
sintassi: test(nome, { timeout: millisecondi }, funzione)
cosa: Con l’opzione `timeout` un test che non finisce entro il tempo indicato viene fatto fallire invece di bloccare tutta la suite.
cerca: test timeout tempo massimo opzione bloccato sospeso hang lento fallire durata node:test
concetto: test.tempo-massimo
livello: base
vedi: node.test-async
uscita: varia

Il tempo massimo vale anche per gli hook e può essere impostato per tutti i test con `--test-timeout=5000`.

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { setTimeout as attendi } from 'node:timers/promises'

test('risponde entro mezzo secondo', { timeout: 500 }, async () => {
  await attendi(20)
  assert.ok(true)
})
```

## Eseguire un solo test con only {#test-solo-uno}
sintassi: test(nome, { only: true }, funzione) · node --test-only
cosa: Con `{ only: true }` e l’opzione `--test-only` Node esegue solo i test marcati: comodo per concentrarsi su uno mentre si scrive.
cerca: only test-only eseguire un solo test focus .only isolare filtro nome node
concetto: test.esegui-uno
livello: base
vedi: node.test-nome, node.skip-todo
uscita: varia

Senza `--test-only` tutti i test girano comunque: ricorda di togliere `only` prima di salvare il lavoro.

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'

test('questo parte sempre', () => assert.ok(true))

test('questo parte da solo con --test-only', { only: true }, () => {
  assert.equal(2 + 2, 4)
})
```

## Scegliere il rapporto dei risultati {#test-reporter}
sintassi: node --test --test-reporter=spec | tap | dot | junit | lcov
cosa: Il `reporter` decide come si presentano i risultati: `spec` è leggibile, `dot` è compatto, `junit` e `lcov` producono file per i sistemi di integrazione continua.
cerca: test reporter spec tap dot junit lcov risultati ci --test-reporter-destination rapporto xml
concetto: test.rapporto
livello: medio
prova: fermo
vedi: node.node-test, node.test-copertura

Puoi usare più rapporti insieme, ognuno con la sua destinazione.

```bash
node --test \
  --test-reporter=spec --test-reporter-destination=stdout \
  --test-reporter=junit --test-reporter-destination=risultati.xml
```
