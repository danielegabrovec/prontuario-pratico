---
argomento: child-process
titolo: Processi figli
intro: Eseguire comandi e altri programmi da Node: exec, execFile, spawn, codice di uscita, stdio e fork.
---

## Eseguire un comando di shell {#exec-comando}
sintassi: const { stdout, stderr } = await promisify(exec)(comando)
cosa: `exec` passa il testo alla shell, aspetta la fine e restituisce tutto l’output in memoria.
cerca: exec child_process shell comando terminale eseguire promisify stdout stderr
concetto: processo.cattura-output
livello: base
vedi: node.execfile, node.spawn-stream

Non mettere mai testo dell’utente dentro il comando: la shell lo interpreta e apre la porta all’iniezione. Per i dati variabili usa `execFile`.

```js
import { exec } from 'node:child_process'
import { promisify } from 'node:util'

const esegui = promisify(exec)
const { stdout } = await esegui('echo Ciao dalla shell')
console.log(stdout.trim())
```

```uscita
Ciao dalla shell
```

## Eseguire un programma con i suoi argomenti {#execfile}
sintassi: await promisify(execFile)(programma, [argomenti], opzioni)
cosa: `execFile` avvia il programma senza shell e riceve gli argomenti in una lista: niente apici da proteggere.
cerca: execFile argomenti array sicuro senza shell iniezione programma eseguibile
concetto: processo.esegui-comando
livello: base
vedi: node.exec-comando, node.execpath

Il risultato è un oggetto con `stdout` e `stderr`, entrambi testi.

```js
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const eseguiFile = promisify(execFile)
const { stdout } = await eseguiFile(process.execPath, ['-p', '[1, 2, 3].length'])
console.log(stdout.trim())
```

```uscita
3
```

## Lanciare Node stesso negli esempi {#execpath}
sintassi: process.execPath
cosa: È il percorso completo dell’eseguibile `node` in uso: lanciarlo come figlio funziona uguale su Windows, macOS e Linux.
cerca: execPath node figlio portabile script eseguire un altro file argv stesso programma
livello: base
vedi: node.fork-messaggi

Evita `execFile('node', …)`: dipende dal `PATH`. Gli argomenti dopo il nome del file arrivano in `process.argv`.

```js
import { execFile } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { promisify } from 'node:util'

const eseguiFile = promisify(execFile)
await writeFile('saluta.mjs', `console.log('Ciao da', process.argv[2])`)

const { stdout } = await eseguiFile(process.execPath, ['saluta.mjs', 'Anna'])
console.log(stdout.trim())
```

```uscita
Ciao da Anna
```

## Leggere l’output a pezzi mentre arriva {#spawn-stream}
sintassi: const figlio = spawn(programma, [argomenti]) · figlio.stdout.on('data', …)
cosa: `spawn` avvia il programma e dà subito flussi per stdout e stderr: adatto a output lunghi o continui.
cerca: spawn stream data evento output progressivo chunk figlio tempo reale log
livello: medio
vedi: node.spawn-codice, node.exec-comando

I pezzi sono `Buffer`: con `setEncoding('utf8')` diventano testi. Un pezzo può contenere più righe o mezza riga.

```js
import { spawn } from 'node:child_process'

const figlio = spawn(process.execPath, ['-e', 'console.log("uno"); console.log("due")'])
let testo = ''

figlio.stdout.setEncoding('utf8')
figlio.stdout.on('data', (pezzo) => { testo += pezzo })
figlio.on('close', () => console.log(testo.trim().split('\n')))
```

```uscita
[ 'uno', 'due' ]
```

## Sapere come è finito un processo figlio {#spawn-codice}
sintassi: figlio.on('close', (codice, segnale) => …)
cosa: L’evento `close` arriva a flussi chiusi e dà il codice di uscita (0 = successo) o il segnale che ha ucciso il processo.
cerca: close exit codice uscita segnale status figlio terminato fallito exitCode
livello: base
vedi: node.exec-errore

`exit` scatta alla fine del processo, ma l’output può non essere ancora tutto arrivato: per leggerlo usa `close`.

```js
import { spawn } from 'node:child_process'

const figlio = spawn(process.execPath, ['-e', 'process.exit(3)'])
figlio.on('close', (codice, segnale) => {
  console.log('codice', codice, 'segnale', segnale)
})
```

```uscita
codice 3 segnale null
```

## Gestire un comando che fallisce {#exec-errore}
sintassi: try { await eseguiFile(…) } catch (errore) { errore.code, errore.stderr }
cosa: Con la versione promessa, un codice di uscita diverso da 0 rifiuta la promessa; l’errore porta `code`, `stdout` e `stderr`.
cerca: errore exec execFile fallito exit code stderr ENOENT rejected catch comando
concetto: processo.codice-uscita
livello: medio
vedi: node.spawn-codice

Se il programma non esiste, `code` vale `'ENOENT'` invece di un numero.

```js
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const eseguiFile = promisify(execFile)
try {
  await eseguiFile(process.execPath, ['-e', 'console.error("guasto"); process.exit(2)'])
} catch (errore) {
  console.log(errore.code, errore.stderr.trim())
}
```

```uscita
2 guasto
```

## Mandare dati allo standard input del figlio {#child-stdin}
sintassi: figlio.stdin.write(testo) · figlio.stdin.end(testo)
cosa: `figlio.stdin` è un flusso in scrittura: quello che scrivi arriva al programma come se fosse digitato; `end` lo chiude.
cerca: stdin figlio pipe input scrivere dati programma esterno write end
concetto: processo.invia-input
livello: medio
vedi: node.spawn-stream

Molti programmi aspettano la fine dell’input prima di rispondere: dimenticare `end()` li lascia appesi.

```js
import { spawn } from 'node:child_process'

const figlio = spawn(process.execPath, ['-e', 'process.stdin.pipe(process.stdout)'])
figlio.stdout.setEncoding('utf8')
figlio.stdout.on('data', (pezzo) => console.log('risposta:', pezzo))

figlio.stdin.end('ciao')
```

```uscita
risposta: ciao
```

## Mostrare l’output del figlio sul terminale {#stdio-inherit}
sintassi: spawn(programma, argomenti, { stdio: 'inherit' })
cosa: Con `stdio: 'inherit'` il figlio usa direttamente stdin, stdout e stderr del padre: l’output compare subito, senza passare da Node.
cerca: stdio inherit ereditare output diretto terminale interattivo pipe ignore
livello: medio

Con `'inherit'` il padre non può leggere l’output; con `'ignore'` lo scarta.

```js
import { spawn } from 'node:child_process'

const figlio = spawn(process.execPath, ['-p', '6 * 7'], { stdio: 'inherit' })
figlio.on('close', () => console.log('padre: il figlio ha finito'))
```

```uscita
42
padre: il figlio ha finito
```

## Eseguire un comando e aspettare in modo bloccante {#spawn-sync}
sintassi: spawnSync(programma, [argomenti], { encoding: 'utf8' })
cosa: `spawnSync` blocca il programma finché il figlio non termina e restituisce `stdout`, `stderr` e `status` in un solo oggetto.
cerca: spawnSync execFileSync execSync sincrono bloccante script strumento build status
livello: base
vedi: node.execfile

Va bene negli script da riga di comando; in un server blocca tutte le altre richieste.

```js
import { spawnSync } from 'node:child_process'

const risultato = spawnSync(process.execPath, ['-p', '40 + 2'], { encoding: 'utf8' })
console.log(risultato.stdout.trim(), risultato.status)
```

```uscita
42 0
```

## Passare variabili d’ambiente al figlio {#env-figlio}
sintassi: execFile(programma, argomenti, { env: { ...process.env, NOME: valore } })
cosa: L’opzione `env` sostituisce l’ambiente del figlio: per aggiungere una variabile ricopia anche `process.env`.
cerca: env ambiente figlio variabili spread process.env opzioni configurazione segreto
livello: medio
vedi: node.env-imposta

Senza `...process.env` il figlio perde `PATH` e le altre variabili.

```js
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const eseguiFile = promisify(execFile)
const { stdout } = await eseguiFile(process.execPath, ['-p', 'process.env.TEMA'], {
  env: { ...process.env, TEMA: 'scuro' },
})
console.log(stdout.trim())
```

```uscita
scuro
```

## Avviare il figlio in un’altra cartella {#cwd-figlio}
sintassi: execFile(programma, argomenti, { cwd: cartella })
cosa: L’opzione `cwd` imposta la cartella di lavoro del figlio, da cui partono i suoi percorsi relativi.
cerca: cwd cartella lavoro figlio working directory directory opzioni spawn
livello: base
vedi: node.cwd

```js
import { execFile } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { basename } from 'node:path'
import { promisify } from 'node:util'

const eseguiFile = promisify(execFile)
await mkdir('lavoro')
const { stdout } = await eseguiFile(process.execPath, ['-p', 'process.cwd()'], { cwd: 'lavoro' })
console.log(basename(stdout.trim()))
```

```uscita
lavoro
```

## Fermare un processo che dura troppo {#timeout-figlio}
sintassi: execFile(programma, argomenti, { timeout: millisecondi })
cosa: Con `timeout` Node termina il figlio dopo il tempo indicato e rifiuta la promessa; `errore.killed` vale `true`.
cerca: timeout kill uccidere figlio bloccato signal SIGTERM AbortSignal tempo massimo
concetto: processo.timeout-comando
livello: medio
vedi: node.annulla-abort

Alle opzioni si può dare anche `signal: controller.signal` per annullare a mano.

```js
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const eseguiFile = promisify(execFile)
try {
  await eseguiFile(process.execPath, ['-e', 'setTimeout(() => {}, 60000)'], { timeout: 300 })
} catch (errore) {
  console.log('fermato:', errore.killed)
}
```

```uscita
fermato: true
```

## Scambiare messaggi con un processo Node figlio {#fork-messaggi}
sintassi: const figlio = fork(file) · figlio.send(dati) · figlio.on('message', …)
cosa: `fork` avvia un altro script Node con un canale di messaggi: `send` da una parte, `message` dall’altra, con oggetti normali.
cerca: fork ipc messaggi send message processo figlio comunicazione canale disconnect
livello: avanzato
vedi: node.worker-base, node.execpath

Il figlio risponde con `process.send`; con `process.disconnect()` chiude il canale e può terminare.

```js
import { fork } from 'node:child_process'
import { writeFile } from 'node:fs/promises'

await writeFile('figlio.mjs', `process.on('message', (m) => {
  process.send({ doppio: m.numero * 2 })
  process.disconnect()
})`)

const figlio = fork('figlio.mjs')
figlio.on('message', (risposta) => console.log(risposta))
figlio.send({ numero: 21 })
```

```uscita
{ doppio: 42 }
```
