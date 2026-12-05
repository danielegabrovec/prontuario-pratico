---
argomento: configurazione
titolo: Configurazione e variabili d’ambiente
intro: File .env letti dal codice o da Node, precedenza tra le fonti, conversione dei valori, controllo all’avvio e segreti.
---

## Caricare un file .env dal codice {#env-load-env-file}
sintassi: process.loadEnvFile('.env')
cosa: `process.loadEnvFile` legge un file in formato `.env` e aggiunge le variabili a `process.env`, senza pacchetti; le variabili già presenti non vengono sovrascritte.
cerca: loadEnvFile dotenv .env variabili ambiente caricare file process.env configurazione
concetto: processo.dotenv
livello: base
vedi: node.avvio-env-file, node.dotenv

Se il file non esiste lancia un errore `ENOENT`.

```ini prepara
file: .env
PORTA=8080
NOME_APP=Rubrica
```

```js
process.loadEnvFile('.env')

console.log(process.env.NOME_APP, Number(process.env.PORTA))
```

```uscita
Rubrica 8080
```

## Leggere un file .env senza caricarlo {#env-parse-env}
sintassi: util.parseEnv(testo)
cosa: `parseEnv` trasforma il testo di un file `.env` in un oggetto, senza toccare `process.env`: utile per leggere più file o per i test.
cerca: parseEnv util .env parse oggetto variabili testo dotenv analizzare commenti virgolette
livello: base
vedi: node.env-load-env-file

Gestisce commenti con `#` e valori tra virgolette.

```js
import { parseEnv } from 'node:util'

const configurazione = parseEnv(`
# database
DB_HOST=localhost
DB_NOME="rubrica personale"
`)

console.log(configurazione)
```

```uscita
{ DB_HOST: 'localhost', DB_NOME: 'rubrica personale' }
```

## Usare più file .env e quello facoltativo {#env-file-multipli}
sintassi: node --env-file=.env --env-file-if-exists=.env.local app.mjs
cosa: Puoi passare `--env-file` più volte: i file successivi hanno la precedenza. Con `--env-file-if-exists` un file mancante non è un errore.
cerca: env-file env-file-if-exists più file .env.local sovrascrivere precedenza avvio ambiente locale
livello: medio
prova: fermo
vedi: node.avvio-env-file

È la convenzione di molti progetti: `.env` nel repository con i valori comuni, `.env.local` fuori dal repository per i segreti.

```bash
node --env-file=.env --env-file-if-exists=.env.local app.mjs
```

## Decidere quale valore vince {#config-precedenza}
sintassi: { ...predefiniti, ...file, ...process.env, ...opzioni }
cosa: Unendo gli oggetti con lo spread, l’ultimo vince: l’ordine tipico è predefiniti, poi file, poi variabili d’ambiente, poi opzioni da riga di comando.
cerca: precedenza configurazione override predefiniti spread merge cli env file priorità opzioni
concetto: processo.configurazione-precedenza
livello: medio
vedi: node.parseargs, node.config-riserva

```js
const predefiniti = { porta: 3000, lingua: 'it', verboso: false }
const daFile = { porta: 4000, lingua: 'en' }
const daAmbiente = { porta: Number(process.env.PORTA_DI_PROVA ?? 5000) }
const daRigaDiComando = { verboso: true }

const configurazione = { ...predefiniti, ...daFile, ...daAmbiente, ...daRigaDiComando }
console.log(configurazione)
```

```uscita
{ porta: 5000, lingua: 'en', verboso: true }
```

## Convertire le variabili in numeri e booleani {#env-tipi}
sintassi: Number(process.env.X) · process.env.X === 'true'
cosa: Ogni variabile d’ambiente è un testo: `'false'` è vero se lo usi in un `if`, e `Number('')` vale 0. Converti esplicitamente e dai un valore di riserva.
cerca: env tipi numero booleano stringa conversione 'false' truthy parseInt porta
livello: base

```js
process.env.DEBUG = 'false'
process.env.TENTATIVI = '3'

const debug = process.env.DEBUG === 'true'
const tentativi = Number(process.env.TENTATIVI ?? 1)
const porta = Number(process.env.PORTA_NON_IMPOSTATA ?? 3000)

console.log(debug, tentativi, porta, Boolean(process.env.DEBUG))
```

```uscita
false 3 3000 true
```

## Controllare tutta la configurazione all’avvio {#env-validazione}
sintassi: elenco di variabili richieste → errore unico con quelle mancanti
cosa: Verificare le variabili tutte insieme all’avvio, e non una per volta quando servono, fa comparire subito un elenco di ciò che manca.
cerca: validazione configurazione variabili mancanti obbligatorie avvio fail fast errore elenco env controllo
concetto: processo.valida-configurazione
livello: base
vedi: node.env-obbligatoria

Meglio fermarsi all’avvio che scoprire un valore mancante a metà di una richiesta.

```js
function leggiConfigurazione(ambiente, richieste) {
  const mancanti = richieste.filter((nome) => !ambiente[nome])
  if (mancanti.length > 0) throw new Error(`variabili mancanti: ${mancanti.join(', ')}`)
  return Object.fromEntries(richieste.map((nome) => [nome, ambiente[nome]]))
}

try {
  leggiConfigurazione({ DB_HOST: 'localhost' }, ['DB_HOST', 'DB_UTENTE', 'DB_PASSWORD'])
} catch (errore) {
  console.log(errore.message)
}
```

```uscita
variabili mancanti: DB_UTENTE, DB_PASSWORD
```

## Comportarsi diversamente in produzione {#env-node-env}
sintassi: process.env.NODE_ENV === 'production'
cosa: Per convenzione `NODE_ENV` vale `development`, `test` o `production`: Express, React e molte librerie la leggono per attivare o spegnere controlli e log.
cerca: NODE_ENV production development test ambiente sviluppo produzione npm install --omit=dev configurazione
livello: base

`NODE_ENV` non è impostata da Node: la imposti tu (`NODE_ENV=production node app.mjs` in Bash; in PowerShell `$env:NODE_ENV = 'production'`, oppure una riga in un file passato a `--env-file`).

```js
const produzione = process.env.NODE_ENV === 'production'

const configurazione = {
  log: produzione ? 'errori' : 'dettagliato',
  mostraStack: !produzione,
}

console.log(configurazione)
```

```uscita
{ log: 'dettagliato', mostraStack: true }
```

## Nascondere i segreti nei log {#env-maschera-segreti}
sintassi: valore.slice(0, 2) + '***'
cosa: Chiavi e password non vanno mai nei log: stampa solo l’inizio del valore e nascondi il resto, oppure l’intero valore con asterischi.
cerca: segreti log mascherare password token chiave api redact sicurezza stampa variabili asterischi
livello: base
vedi: node.env-validazione, node.env-obbligatoria

```js
function maschera(oggetto) {
  const segreta = /chiave|password|token|segreto/i
  return Object.fromEntries(
    Object.entries(oggetto).map(([nome, valore]) => [nome, segreta.test(nome) ? `${String(valore).slice(0, 2)}***` : valore]),
  )
}

console.log(maschera({ utente: 'anna', password: 'S3greta!', chiaveApi: 'abc123xyz' }))
```

```uscita
{ utente: 'anna', password: 'S3***', chiaveApi: 'ab***' }
```
