---
argomento: test
titolo: Test con node:test e node:assert
intro: Il test runner e le asserzioni integrati in Node: test, gruppi, hook, mock, timer finti e comandi per eseguirli.
---

## Scrivere un test {#test-base}
sintassi: test(nome, funzione)
cosa: `test` di `node:test` registra una prova: se la funzione termina senza errori è superata, se un’asserzione fallisce no.
cerca: test node:test unit test prova assert strict runner esempio primo test
concetto: test.crea
livello: base
vedi: node.assert-uguale, node.node-test
ex: pl:javascript/js-test-debug#2
uscita: varia

Metti i test in un file `nome.test.mjs`: `node --test` lo trova da solo. Lanciato con `node file.mjs` esegue i test e stampa il resoconto.

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'

test('la somma di due numeri', () => {
  assert.equal(2 + 3, 5)
})

test('il testo si mette in maiuscolo', () => {
  assert.equal('anna'.toUpperCase(), 'ANNA')
})
```

## Confrontare valori e oggetti {#assert-uguale}
sintassi: assert.equal(ottenuto, atteso) · assert.deepEqual(ottenuto, atteso)
cosa: Con `node:assert/strict` `equal` usa `===` e `deepEqual` confronta oggetti e array campo per campo, senza conversioni di tipo.
cerca: assert equal deepEqual strictEqual uguale confronto oggetti array AssertionError
concetto: test.uguale
livello: base
vedi: node.assert-vero, node.test-base

Importa `node:assert/strict`, non `node:assert`: quest’ultimo ha un `equal` che usa `==` e dice che `'3'` è uguale a `3`.

```js
import assert from 'node:assert/strict'

assert.equal(2 + 2, 4)
assert.deepEqual({ nome: 'Anna', tag: ['famiglia'] }, { nome: 'Anna', tag: ['famiglia'] })

try {
  assert.equal('3', 3)
} catch (errore) {
  console.log(errore.name, errore.code)
}
```

```uscita
AssertionError ERR_ASSERTION
```

## Verificare che una condizione sia vera {#assert-vero}
sintassi: assert.ok(condizione, messaggio)
cosa: `assert.ok` fallisce se il valore è falso e mostra il tuo messaggio: utile per controlli che non sono un confronto.
cerca: assert ok vero truthy condizione messaggio errore includes verifica booleano
concetto: test.vero
livello: base
vedi: node.assert-uguale, js.assert-ok

```js
import assert from 'node:assert/strict'

const contatti = ['Anna', 'Marco']
assert.ok(contatti.includes('Anna'), 'Anna manca')

try {
  assert.ok(contatti.includes('Sara'), 'Sara manca')
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
Sara manca
```

## Verificare che il codice lanci un errore {#assert-lancia}
sintassi: assert.throws(funzione, tipo | { message } | /regex/)
cosa: `assert.throws` chiama la funzione e fallisce se non lancia, o se l’errore non corrisponde al tipo, al messaggio o alla regex indicati.
cerca: assert throws eccezione errore lanciato exception tipo messaggio regex atteso
concetto: test.errore
livello: base
vedi: node.assert-rifiuta

Passa la funzione, non la sua chiamata: `assert.throws(() => dividi(1, 0))`.

```js
import assert from 'node:assert/strict'

function dividi(a, b) {
  if (b === 0) throw new RangeError('divisione per zero')
  return a / b
}

assert.throws(() => dividi(1, 0), RangeError)
assert.throws(() => dividi(1, 0), { message: 'divisione per zero' })
console.log('ok')
```

```uscita
ok
```

## Verificare che una promessa venga rifiutata {#assert-rifiuta}
sintassi: await assert.rejects(promessa, tipo | { message } | /regex/)
cosa: `assert.rejects` è la versione asincrona di `throws`: aspetta la promessa e fallisce se si risolve invece di rifiutarsi.
cerca: assert rejects doesNotReject promessa rifiutata async errore await atteso
livello: medio
vedi: node.assert-lancia, node.test-async

Dimenticare l’`await` fa passare il test anche se l’asserzione fallisce.

```js
import assert from 'node:assert/strict'

async function leggi(id) {
  if (id < 0) throw new Error('id non valido')
  return id
}

await assert.rejects(leggi(-1), /non valido/)
await assert.doesNotReject(leggi(1))
console.log('ok')
```

```uscita
ok
```

## Raggruppare i test con describe {#describe-it}
sintassi: describe(nome, () => { it(nome, funzione) })
cosa: `describe` raccoglie più test sotto un titolo e `it` è un altro nome di `test`: il resoconto li mostra annidati.
cerca: describe it suite gruppo raggruppare annidare bdd test organizzare
concetto: test.raggruppa
livello: base
vedi: node.hooks, node.test-base
uscita: varia

```js
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

describe('testo', () => {
  it('toglie gli spazi ai bordi', () => {
    assert.equal('  anna '.trim(), 'anna')
  })

  it('divide per parole', () => {
    assert.deepEqual('uno due'.split(' '), ['uno', 'due'])
  })
})
```

## Preparare e ripulire con gli hook {#hooks}
sintassi: before(fn) · after(fn) · beforeEach(fn) · afterEach(fn)
cosa: Gli hook girano una volta prima e dopo il gruppo (`before`, `after`) o prima e dopo ogni test (`beforeEach`, `afterEach`).
cerca: before after beforeEach afterEach hook setup teardown preparare ripulire fixture
concetto: test.prima-dopo
livello: medio
vedi: node.describe-it
uscita: varia

Usa `beforeEach` per partire da uno stato nuovo in ogni test: i test non devono dipendere uno dall’altro.

```js
import { describe, it, before, beforeEach, after } from 'node:test'
import assert from 'node:assert/strict'

describe('rubrica', () => {
  let contatti
  before(() => console.log('apro la rubrica'))
  beforeEach(() => { contatti = ['Anna'] })
  after(() => console.log('chiudo la rubrica'))

  it('aggiunge un contatto', () => {
    contatti.push('Marco')
    assert.equal(contatti.length, 2)
  })
  it('parte con un contatto', () => assert.equal(contatti.length, 1))
})
```

## Scrivere un test asincrono {#test-async}
sintassi: test(nome, async () => { await … })
cosa: Se la funzione è `async` il test aspetta la promessa: un `await` rifiutato o un’asserzione fallita lo fa fallire.
cerca: test async await promessa asincrono file lettura attendere callback done
concetto: test.asincrono
livello: base
vedi: node.assert-rifiuta
uscita: varia

Non servono callback `done`: usa `async` oppure restituisci la promessa.

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'

test('legge il file scritto', async () => {
  await writeFile('nota.txt', 'ciao')
  const testo = await readFile('nota.txt', 'utf8')
  assert.equal(testo, 'ciao')
})
```

## Registrare le chiamate con mock.fn {#mock-fn}
sintassi: const finta = mock.fn(implementazione) · finta.mock.calls
cosa: `mock.fn` crea una funzione finta che ricorda come è stata chiamata: numero di chiamate, argomenti e risultati.
cerca: mock fn spy stub finta chiamate callCount calls arguments funzione simulata
concetto: test.finto
livello: medio
vedi: node.mock-method
uscita: varia

L’implementazione è facoltativa: senza, la funzione finta restituisce `undefined`.

```js
import { test, mock } from 'node:test'
import assert from 'node:assert/strict'

test('registra le chiamate', () => {
  const saluta = mock.fn((nome) => `Ciao ${nome}`)
  saluta('Anna')
  saluta('Marco')

  assert.equal(saluta.mock.callCount(), 2)
  assert.deepEqual(saluta.mock.calls[0].arguments, ['Anna'])
})
```

## Sostituire un metodo durante un test {#mock-method}
sintassi: t.mock.method(oggetto, 'metodo', implementazione)
cosa: Sostituisce un metodo esistente con una versione finta e lo rimette a posto da solo alla fine del test.
cerca: mock method sostituire metodo Date.now console.log spy restore finto oggetto
livello: medio
vedi: node.mock-fn, node.mock-timers
uscita: varia

Con `t.mock` il ripristino è automatico; con il `mock` globale devi chiamare `mock.restoreAll()`.

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'

test('fissa l’ora di Date.now', (t) => {
  t.mock.method(Date, 'now', () => 1_000)

  assert.equal(Date.now(), 1_000)
})

test('Date.now è tornato normale', () => {
  assert.ok(Date.now() > 1_000)
})
```

## Far passare il tempo senza aspettare {#mock-timers}
sintassi: t.mock.timers.enable({ apis: ['setTimeout'] }) · t.mock.timers.tick(ms)
cosa: I timer finti non aspettano: `tick(ms)` fa avanzare l’orologio e fa partire subito i timer scaduti.
cerca: mock timers tick setTimeout setInterval orologio finto tempo fake timers Date
concetto: test.simula-tempo
livello: avanzato
vedi: node.mock-method
uscita: varia

Un test su un ritardo di cinque secondi dura così pochi millisecondi.

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'

test('fa scattare un timer lungo', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let fatto = false

  setTimeout(() => { fatto = true }, 5000)
  t.mock.timers.tick(5000)

  assert.equal(fatto, true)
})
```

## Saltare un test o segnarlo da fare {#skip-todo}
sintassi: test(nome, { skip: motivo }, funzione) · test(nome, { todo: motivo }, funzione)
cosa: `skip` non esegue il test e lo conta come saltato; `todo` lo esegue ma un fallimento non fa fallire la corsa.
cerca: skip todo only saltare disabilitare test condizionale piattaforma test-only
concetto: test.salta
livello: medio
vedi: js.test-skip
uscita: varia

`skip` accetta anche un booleano, per esempio `process.platform === 'win32'`. Con `{ only: true }` e `node --test-only` parte solo quel test.

```js
import { test } from 'node:test'

test('esporta in PDF', { todo: 'manca la libreria' }, () => {
  throw new Error('non ancora implementato')
})

test('usa i permessi Unix', { skip: process.platform === 'win32' }, () => {})

test('sempre attivo', () => {})
```

## Provare più casi con un ciclo {#test-parametrici}
sintassi: for (const caso of casi) { test(nome, …) }
cosa: Un ciclo che crea un test per ogni riga di una tabella di casi: stesso codice, dati diversi, un risultato per caso.
cerca: parametrici data driven tabella casi ciclo for each test multipli table driven
concetto: test.parametrici
livello: medio
vedi: node.test-base
uscita: varia

Metti il valore nel nome del test: quando uno fallisce sai subito quale.

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'

const casi = [
  { testo: 'anna', atteso: 'ANNA' },
  { testo: 'Marco', atteso: 'MARCO' },
]

for (const { testo, atteso } of casi) {
  test(`maiuscolo di ${testo}`, () => {
    assert.equal(testo.toUpperCase(), atteso)
  })
}
```

## Eseguire tutti i test del progetto {#node-test}
sintassi: node --test · node --test --watch
cosa: `node --test` cerca i file di test (`*.test.js`, `*.test.mjs`, tutto in `test/`), li esegue e riassume; con `--watch` li rilancia a ogni modifica.
cerca: node --test runner watch rilancia automatico cartella test comando cli esegui tutti
concetto: test.esegui
livello: base
vedi: node.test-nome, node.test-copertura
prova: fermo
ex: pl:javascript/js-test-debug#3

Il codice di uscita è 0 se tutti passano e 1 se qualcuno fallisce: lo usano le pipeline di integrazione continua. Puoi anche indicare un file: `node --test rubrica.test.mjs`.

```bash
node --test
node --test --watch
```

## Eseguire solo alcuni test {#test-nome}
sintassi: node --test --test-name-pattern="testo"
cosa: `--test-name-pattern` esegue solo i test il cui nome corrisponde al testo o alla regex; `--test-skip-pattern` fa il contrario.
cerca: test-name-pattern filtro nome un solo test skip-pattern esegui singolo grep only
concetto: test.esegui-uno
livello: medio
vedi: node.node-test, js.node-test-filtro
prova: fermo

L’opzione si può ripetere per più filtri.

```bash
node --test --test-name-pattern="somma"
node --test --test-skip-pattern="lento"
```

## Misurare la copertura dei test {#test-copertura}
sintassi: node --test --experimental-test-coverage
cosa: Alla fine del resoconto stampa, per ogni file, la percentuale di righe, rami e funzioni eseguite dai test.
cerca: coverage copertura percentuale righe rami funzioni test report experimental c8
concetto: test.copertura
livello: avanzato
vedi: node.node-test, js.node-test-copertura
prova: fermo

Una copertura alta dice che il codice è stato eseguito, non che i test siano buoni.

```bash
node --test --experimental-test-coverage
```
