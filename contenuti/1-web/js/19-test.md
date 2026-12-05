---
argomento: test
titolo: Test con node:test
intro: Il test runner integrato in Node, le asserzioni di node:assert e i mock. Vitest come alternativa.
---

## Scrivere un test {#test-crea}
sintassi: test('descrizione', () => { … })
cosa: `test` del modulo `node:test` registra un test: se la funzione termina senza errori passa, se lancia fallisce. Le verifiche si fanno con `node:assert`.
cerca: test node:test unit test scrivere primo test assert strict runner
concetto: test.crea
livello: base
vedi: js.test-describe, js.node-test-esegui, node.test-base
uscita: varia

L’output del runner contiene tempi che cambiano a ogni esecuzione.

```js
import test from 'node:test'
import assert from 'node:assert/strict'

const somma = (a, b) => a + b

test('somma due numeri', () => {
  assert.equal(somma(2, 3), 5)
})
```

## Raggruppare i test con describe e it {#test-describe}
sintassi: describe('gruppo', () => { it('caso', () => { … }) })
cosa: `describe` raccoglie test collegati, `it` è un alias di `test`. L’output mostra i gruppi annidati come un albero.
cerca: describe it suite gruppo raggruppare annidare test organizzare
concetto: test.raggruppa
livello: base
vedi: js.test-crea, js.test-hooks, node.describe-it
uscita: varia

```js
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

describe('rubrica', () => {
  it('trova un nome presente', () => {
    assert.ok(['Anna', 'Marco'].includes('Anna'))
  })
  it('non trova un nome assente', () => {
    assert.equal(['Anna'].indexOf('Zoe'), -1)
  })
})
```

## Verificare l’uguaglianza con assert.equal {#assert-equal}
sintassi: assert.equal(ottenuto, atteso) · assert.notEqual(a, b)
cosa: Con `node:assert/strict` `equal` è `strictEqual`: niente conversioni, quindi `1` e `'1'` sono diversi. Se fallisce lancia un `AssertionError` con codice `ERR_ASSERTION`.
cerca: assert equal strictEqual uguale confronto verifica AssertionError ERR_ASSERTION
concetto: test.uguale
livello: base
vedi: js.assert-deep-equal, js.assert-ok, node.assert-uguale

```js
import assert from 'node:assert/strict'

assert.equal(1 + 1, 2)
try {
  assert.equal(1, '1')
} catch (errore) {
  console.log(errore.code)
}
```

```uscita
ERR_ASSERTION
```

## Confrontare oggetti e array {#assert-deep-equal}
sintassi: assert.deepEqual(ottenuto, atteso)
cosa: `deepEqual` confronta il contenuto di oggetti e array, in profondità. Importa da `node:assert/strict`: quello senza `/strict` usa un confronto lasco (`2` uguale a `'2'`).
cerca: deepEqual deepStrictEqual confronto oggetti array profondo uguaglianza contenuto
concetto: test.uguale
livello: base
vedi: js.assert-equal

```js
import assert from 'node:assert/strict'

assert.deepEqual({ nome: 'Anna', gruppi: ['Famiglia'] }, { nome: 'Anna', gruppi: ['Famiglia'] })
console.log('uguali')
try {
  assert.deepEqual([1, 2], [1, '2'])
} catch {
  console.log('diversi')
}
```

```uscita
uguali
diversi
```

## Verificare una condizione con assert.ok {#assert-ok}
sintassi: assert.ok(condizione, messaggio)
cosa: Fallisce se il valore è falso (`false`, `0`, `''`, `null`, `undefined`). Il secondo argomento è il messaggio dell’errore: scrivilo quando la condizione da sola non spiega il problema.
cerca: assert ok vero truthy condizione messaggio verificare booleano
concetto: test.vero
livello: base
vedi: js.assert-equal, node.assert-vero

```js
import assert from 'node:assert/strict'

const contatti = []
try {
  assert.ok(contatti.length > 0, 'rubrica vuota')
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
rubrica vuota
```

## Verificare che venga lanciato un errore {#assert-throws}
sintassi: assert.throws(() => funzione(), Tipo | { name, message })
cosa: Passa se la funzione lancia. Il secondo argomento può essere la classe dell’errore, un oggetto con `name` e `message`, o una espressione regolare.
cerca: assert throws lancia errore eccezione verificare tipo messaggio RangeError
concetto: test.errore
livello: base
vedi: js.assert-rejects, js.throw-errore, node.assert-lancia

```js
import assert from 'node:assert/strict'

const dividi = (a, b) => {
  if (b === 0) throw new RangeError('zero')
  return a / b
}
assert.throws(() => dividi(1, 0), RangeError)
assert.throws(() => dividi(1, 0), { name: 'RangeError', message: 'zero' })
console.log('lancia come previsto')
```

```uscita
lancia come previsto
```

## Verificare che una Promise venga rifiutata {#assert-rejects}
sintassi: await assert.rejects(promessa, Tipo | { message })
cosa: È la versione asincrona di `throws`: restituisce una Promise, quindi va usata con `await`. `doesNotReject` verifica il contrario.
cerca: assert rejects promise rifiutata async errore doesNotReject verificare asincrono
concetto: test.errore
livello: medio
vedi: js.assert-throws, js.test-async, node.assert-rifiuta

```js
import assert from 'node:assert/strict'

const carica = async () => { throw new Error('rete') }
await assert.rejects(carica(), { message: 'rete' })
await assert.doesNotReject(Promise.resolve(1))
console.log('ok')
```

```uscita
ok
```

## Testare codice asincrono {#test-async}
sintassi: test('…', async () => { await … })
cosa: Se la funzione del test è `async` il runner aspetta la Promise e considera il test fallito se viene rifiutata. Metti `await` sulle operazioni da verificare.
cerca: test async await asincrono promise node:test attendere funzione
concetto: test.asincrono
livello: base
vedi: js.assert-rejects, node.test-async
uscita: varia

```js
import test from 'node:test'
import assert from 'node:assert/strict'

test('carica un contatto', async () => {
  const contatto = await Promise.resolve({ nome: 'Anna' })
  assert.equal(contatto.nome, 'Anna')
})
```

## Preparare e pulire con gli hook {#test-hooks}
sintassi: before · beforeEach · afterEach · after
cosa: `beforeEach` e `afterEach` girano attorno a ogni test del gruppo, `before` e `after` una volta sola. Servono a creare uno stato nuovo per ogni test.
cerca: before after beforeEach afterEach setup teardown hook preparare pulire fixture
concetto: test.prima-dopo
livello: medio
vedi: js.test-describe, node.hooks
uscita: varia

```js
import { describe, it, before, beforeEach, after } from 'node:test'
import assert from 'node:assert/strict'

describe('carrello', () => {
  let carrello
  before(() => console.log('prima di tutti'))
  beforeEach(() => { carrello = [] })
  after(() => console.log('dopo tutti'))
  it('parte vuoto', () => assert.equal(carrello.length, 0))
  it('aggiunge un prodotto', () => {
    carrello.push('latte')
    assert.equal(carrello.length, 1)
  })
})
```

## Provare più casi di dati {#test-parametrici}
sintassi: for (const caso of casi) { test(…, () => …) }
cosa: Non c’è un costrutto speciale: un ciclo crea un test per ogni riga di dati. Metti i valori nel nome per capire quale caso fallisce.
cerca: test parametrici tabella casi dati ciclo each data-driven più valori
concetto: test.parametrici
livello: medio
vedi: js.test-crea, node.test-parametrici
uscita: varia

```js
import test from 'node:test'
import assert from 'node:assert/strict'

const casi = [[2, 3, 5], [0, 0, 0], [-1, 1, 0]]
for (const [a, b, atteso] of casi) {
  test(`somma ${a} + ${b}`, () => assert.equal(a + b, atteso))
}
```

## Creare sottotest dentro un test {#test-sottotest}
sintassi: await t.test('nome', () => { … })
cosa: Il contesto `t` passato al test permette di creare sottotest, utili per più verifiche sullo stesso oggetto. Ricorda `await` davanti a `t.test`.
cerca: sottotest subtest t.test contesto annidati verifiche gruppo match
concetto: test.sottotest
livello: medio
vedi: js.test-describe, node.test-sottotest
uscita: varia

```js
import test from 'node:test'
import assert from 'node:assert/strict'

test('contatto', async (t) => {
  const contatto = { nome: 'Anna', email: 'anna@example.com' }
  await t.test('ha il nome', () => assert.ok(contatto.nome))
  await t.test('ha una email valida', () => assert.match(contatto.email, /@/))
})
```

## Saltare un test con skip, todo e only {#test-skip}
sintassi: test('…', { skip: 'motivo' }, fn) · { todo: true } · { only: true }
cosa: `skip` salta il test, `todo` lo esegue senza far fallire la suite, `only` (con `node --test-only`) esegue solo quelli marcati. Il motivo compare nel resoconto.
cerca: skip todo only saltare ignorare test disabilitare node --test-only
concetto: test.salta
livello: medio
vedi: js.node-test-filtro, node.skip-todo
uscita: varia

```js
import test from 'node:test'
import assert from 'node:assert/strict'

test('lento', { skip: 'serve il server' }, () => {})
test('da scrivere', { todo: true }, () => {})
test('veloce', () => assert.ok(true))
```

## Creare una funzione finta con mock.fn {#mock-fn}
sintassi: const finta = mock.fn(implementazione)
cosa: Crea una funzione finta che ricorda come è stata chiamata: `mock.callCount()`, `mock.calls[i].arguments` e `.result`. Se non passi l’implementazione restituisce `undefined`.
cerca: mock fn spy finta funzione chiamate callCount arguments registrare simulare
concetto: test.finto
livello: medio
vedi: js.mock-method, node.mock-fn

```js
import { mock } from 'node:test'

const invia = mock.fn((testo) => testo.length)
invia('ciao')
invia('a')
console.log(invia.mock.callCount(), invia.mock.calls[0].arguments, invia.mock.calls[1].result)
```

```uscita
2 [ 'ciao' ] 1
```

## Sostituire un metodo con mock.method {#mock-method}
sintassi: mock.method(oggetto, 'metodo', implementazione)
cosa: Rimpiazza un metodo esistente con una versione finta. `mock.restoreAll()` rimette gli originali: chiamalo alla fine di ogni test.
cerca: mock method stub sostituire metodo oggetto restoreAll finto dipendenza
concetto: test.finto
livello: medio
vedi: js.mock-fn, js.mock-fetch, node.mock-method

```js
import { mock } from 'node:test'

const orologio = { ora: () => 'ora reale' }
mock.method(orologio, 'ora', () => '12:00')
console.log(orologio.ora(), orologio.ora.mock.callCount())
mock.restoreAll()
console.log(orologio.ora())
```

```uscita
12:00 1
ora reale
```

## Simulare fetch senza rete {#mock-fetch}
sintassi: mock.method(globalThis, 'fetch', async () => Response.json(dati))
cosa: Sostituisci `fetch` con una funzione che restituisce una `Response` costruita da te: il test non usa la rete ed è veloce e ripetibile.
cerca: mock fetch rete simulare http risposta finta Response.json test api
concetto: test.finto
livello: avanzato
vedi: js.mock-method, node.test-fetch-finto

```js
import { mock } from 'node:test'

mock.method(globalThis, 'fetch', async () => Response.json({ nome: 'Anna' }))
const risposta = await fetch('https://example.com/api/contatti/1')
console.log(await risposta.json())
mock.restoreAll()
```

```uscita
{ nome: 'Anna' }
```

## Far scorrere il tempo nei test {#mock-timers}
sintassi: mock.timers.enable({ apis: ['setTimeout'] }) · mock.timers.tick(ms)
cosa: I timer finti non aspettano davvero: `tick(ms)` fa avanzare l’orologio e fa scattare le funzioni pianificate. Chiudi sempre con `mock.timers.reset()`.
cerca: mock timers setTimeout tick tempo finto orologio fake timers avanzare attesa
concetto: test.simula-tempo
livello: avanzato
vedi: js.mock-fn, node.mock-timers

```js
import { mock } from 'node:test'

mock.timers.enable({ apis: ['setTimeout'] })
setTimeout(() => console.log('scattato'), 5000)
console.log('prima')
mock.timers.tick(5000)
mock.timers.reset()
```

```uscita
prima
scattato
```

## Confrontare numeri decimali con una tolleranza {#assert-tolleranza}
sintassi: assert.ok(Math.abs(a - b) < tolleranza)
cosa: I numeri decimali in virgola mobile non sono esatti: `0.1 + 0.2` non è `0.3`. Nei test confronta la differenza con una piccola tolleranza.
cerca: decimali virgola mobile tolleranza epsilon confronto float 0.1 0.2 approssimato
livello: medio
vedi: js.assert-equal

```js
import assert from 'node:assert/strict'

const somma = 0.1 + 0.2
console.log(somma === 0.3)
assert.ok(Math.abs(somma - 0.3) < Number.EPSILON)
console.log('uguale con tolleranza')
```

```uscita
false
uguale con tolleranza
```

## Capire l’esito di un test fallito {#test-fallito}
sintassi: assert.equal(ottenuto, atteso)
cosa: Il runner stampa il test fallito con i valori attesi e ottenuti, e il processo esce con codice diverso da 0: così la riga di comando e la CI capiscono che qualcosa non va.
cerca: test fallito errore codice uscita exit code ci differenza atteso ottenuto fail
livello: base
atteso: errore
uscita: varia
vedi: js.test-crea

```js
import test from 'node:test'
import assert from 'node:assert/strict'

test('somma sbagliata', () => {
  assert.equal(2 + 2, 5)
})
```

## Eseguire tutti i test da terminale {#node-test-esegui}
sintassi: node --test [file o cartelle]
cosa: Senza argomenti `node --test` cerca i file `*.test.js`, `*.test.mjs`, `test-*.js` e la cartella `test/`. Con `--watch` riesegue a ogni modifica.
cerca: node --test eseguire tutti terminale runner file test.mjs watch comando
concetto: test.esegui
livello: base
vedi: js.node-test-filtro, js.node-test-copertura, node.node-test
prova: fermo

```bash
node --test
node --test rubrica.test.mjs
node --test --watch
```

## Eseguire solo i test con un certo nome {#node-test-filtro}
sintassi: node --test --test-name-pattern="testo"
cosa: Esegue solo i test il cui nome contiene il testo (o corrisponde alla regex). Con `--test-only` e `{ only: true }` scegli i test direttamente nel codice.
cerca: test-name-pattern filtro un solo test nome pattern only singolo eseguire selezionare
concetto: test.esegui-uno
livello: medio
vedi: js.node-test-esegui, js.test-skip, node.test-nome
prova: fermo

```bash
node --test --test-name-pattern="somma"
node --test --test-only
```

## Misurare la copertura con node --test {#node-test-copertura}
sintassi: node --test --experimental-test-coverage
cosa: Dopo i test stampa per ogni file la percentuale di righe, rami e funzioni eseguite. Una copertura alta non garantisce test buoni, ma una bassa mostra i buchi.
cerca: copertura coverage test percentuale righe rami funzioni experimental-test-coverage
concetto: test.copertura
livello: medio
vedi: js.node-test-esegui, node.test-copertura
prova: fermo

```bash
node --test --experimental-test-coverage
```

## Scrivere test con Vitest e expect {#vitest-nota}
sintassi: import { describe, it, expect } from 'vitest'
cosa: Vitest è un test runner esterno molto usato nei progetti con Vite o TypeScript. Ha `describe`, `it` e `expect(valore).toBe(atteso)`; si installa con npm e si lancia con `npx vitest`.
cerca: vitest expect toBe toEqual jest alternativa runner vite npm installare
livello: medio
vedi: js.test-describe
prova: fermo

```js
import { describe, expect, it } from 'vitest'

describe('somma', () => {
  it('somma due numeri', () => {
    expect(2 + 3).toBe(5)
  })
})
```
