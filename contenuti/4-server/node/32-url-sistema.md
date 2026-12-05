---
argomento: url-sistema
titolo: Indirizzi URL e piccole utilità di sistema
intro: Query e indirizzi con URL e URLPattern, il PATH, l’utente corrente, pause bloccanti, contesti isolati con vm e apertura di file con il programma predefinito.
---

## Leggere e modificare la query con URLSearchParams {#url-searchparams}
sintassi: query.get · getAll · append · set · delete · has · toString()
cosa: `URLSearchParams` gestisce i parametri di un indirizzo: li legge, li aggiunge o li toglie e li riscrive già codificati.
cerca: URLSearchParams query string parametri get getAll append set delete toString fromEntries
concetto: rete.parametri-query
livello: base
vedi: node.fetch-query, node.url-analizza

`append` aggiunge un valore, `set` sostituisce tutti quelli con lo stesso nome. Con `Object.fromEntries` ottieni un oggetto, ma i nomi ripetuti si riducono all’ultimo.

```js
const query = new URLSearchParams('citta=Roma&tag=a&tag=b')

query.append('tag', 'c')
query.set('citta', 'Milano')
query.delete('tag', 'a')

console.log(query.getAll('tag'), query.get('citta'), query.toString())
console.log(Object.fromEntries(query))
```

```uscita
[ 'b', 'c' ] Milano citta=Milano&tag=b&tag=c
{ citta: 'Milano', tag: 'c' }
```

## Controllare se un testo è un indirizzo valido {#url-canparse}
sintassi: URL.canParse(testo) · new URL(testo).protocol
cosa: `URL.canParse` risponde `true` o `false` senza lanciare errori; poi controlla il protocollo, perché anche `javascript:` e `file:` sono URL validi.
cerca: URL.canParse validare url indirizzo valido protocollo http https controllo link input sicurezza
concetto: rete.url-valido
livello: base
vedi: node.url-analizza

```js
const sicuro = (testo) =>
  URL.canParse(testo) && ['http:', 'https:'].includes(new URL(testo).protocol)

console.log(sicuro('https://example.com/pagina'))
console.log(sicuro('example.com'))
console.log(sicuro('javascript:alert(1)'))
```

```uscita
true
false
false
```

## Costruire un indirizzo a partire da una base {#url-relativo}
sintassi: new URL(percorso, base)
cosa: Con due argomenti `URL` risolve un percorso relativo come farebbe un browser: `../` risale, un percorso con `/` iniziale riparte dalla radice del sito.
cerca: URL base relativo href risolvere percorso link relativo assoluto new URL secondo
concetto: rete.url-relativo
livello: base
vedi: node.percorso-file-url

```js
const base = 'https://example.com/api/utenti/'

console.log(new URL('7', base).href)
console.log(new URL('../contatti/7', base).href)
console.log(new URL('/home', base).href)
```

```uscita
https://example.com/api/utenti/7
https://example.com/api/contatti/7
https://example.com/home
```

## Riconoscere un indirizzo con URLPattern {#url-pattern}
sintassi: new URLPattern({ pathname: '/contatti/:id' }) · modello.exec(indirizzo)
cosa: `URLPattern` confronta un indirizzo con un modello con parametri (`:id`) e restituisce i valori trovati: è un router in miniatura, senza librerie.
cerca: URLPattern routing pattern percorso parametri exec test pathname groups router modello indirizzo
livello: medio
vedi: node.server-parametro

`URLPattern` è un oggetto globale; funziona anche nei browser recenti.

```js
const modello = new URLPattern({ pathname: '/contatti/:id' })

console.log(modello.test('http://localhost/contatti/7'))
console.log(modello.exec('http://localhost/contatti/7').pathname.groups)
console.log(modello.test('http://localhost/gruppi/7'))
```

```uscita
true
{ id: '7' }
false
```

## Elencare le cartelle del PATH {#path-delimiter}
sintassi: process.env.PATH.split(path.delimiter)
cosa: `PATH` è la lista delle cartelle in cui il sistema cerca i programmi; il separatore è `:` su Linux e macOS, `;` su Windows: `path.delimiter` lo sceglie da solo.
cerca: PATH variabile ambiente delimiter separatore cartelle programmi eseguibili which trovare comando
livello: base
vedi: node.env-leggi

```js
import { delimiter } from 'node:path'

const cartelle = (process.env.PATH ?? '').split(delimiter).filter(Boolean)

console.log(cartelle.length > 0, delimiter.length)
```

```uscita
true 1
```

## Sapere quale utente esegue il programma {#os-user-info}
sintassi: os.userInfo() · os.hostname()
cosa: `userInfo()` restituisce nome utente e cartella personale di chi ha avviato il programma; `hostname()` il nome del computer.
cerca: userInfo username utente corrente hostname nome computer os homedir shell uid
livello: base
vedi: node.os-homedir, node.info-sistema

```js
import { hostname, userInfo } from 'node:os'

const { username, homedir } = userInfo()

console.log(typeof username, typeof homedir, hostname().length > 0)
```

```uscita
string string true
```

## Andare a capo come il sistema operativo {#os-eol}
sintassi: os.EOL
cosa: `os.EOL` vale `\r\n` su Windows e `\n` altrove: serve quando scrivi file di testo che devono seguire lo stile del sistema.
cerca: EOL fine riga a capo newline crlf lf windows linux terminatore riga
livello: base
uscita: varia

Per i formati che lo definiscono (CSV, JSON, Markdown) scegli tu un solo stile, `\n`, e mantienilo.

```js
import { EOL } from 'node:os'

const righe = ['Anna Bianchi', 'Marco Conti']
console.log(JSON.stringify(righe.join(EOL)))
console.log(EOL === '\r\n' ? 'stile Windows' : 'stile Unix')
```

## Fare una pausa che blocca il programma {#pausa-bloccante}
sintassi: Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, millisecondi)
cosa: Per uno script semplice che deve aspettare senza `async`, `Atomics.wait` ferma il thread per il tempo dato; nei server usa invece `await setTimeout` di `timers/promises`.
cerca: sleep pausa bloccante sincrono Atomics.wait attesa script sync dormire busy wait
concetto: processo.pausa-bloccante
livello: avanzato
vedi: node.attesa-promessa

Blocca tutto, anche i timer e le richieste: non usarlo in un server.

```js
function dormi(millisecondi) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, millisecondi)
}

const inizio = Date.now()
dormi(100)

console.log(Date.now() - inizio >= 95)
```

```uscita
true
```

## Eseguire codice in un contesto separato con vm {#vm-contesto}
sintassi: vm.createContext(oggetto) · vm.runInContext(codice, contesto)
cosa: `node:vm` esegue codice con un oggetto globale proprio: non vede `process` né `require`, ma non è una vera protezione contro codice ostile.
cerca: vm runInContext runInNewContext createContext sandbox eval isolare codice globale contesto script
livello: avanzato
vedi: node.sec-permission-errore

Per codice di cui non ti fidi usa un processo separato con `--permission`, non `vm`.

```js
import vm from 'node:vm'

const contesto = vm.createContext({ x: 6, risultato: 0 })
vm.runInContext('risultato = x * 7', contesto)

console.log(contesto.risultato)
console.log(vm.runInNewContext('typeof process'))
```

```uscita
42
undefined
```

## Aprire un file o un sito con il programma standard {#apri-predefinito}
sintassi: spawn('start' | 'open' | 'xdg-open', [percorso o url])
cosa: Node non ha una funzione per aprire un file con l’applicazione associata: si lancia il comando del sistema (`start` su Windows, `open` su macOS, `xdg-open` su Linux).
cerca: aprire browser url file predefinito start open xdg-open lanciare applicazione associata open
concetto: processo.apri-predefinito
livello: medio
prova: fermo
vedi: node.spawn-codice

Il pacchetto `open` nasconde queste differenze.

```js
import { spawn } from 'node:child_process'

const comandi = {
  win32: ['cmd', ['/c', 'start', '']],
  darwin: ['open', []],
  linux: ['xdg-open', []],
}
const [programma, argomenti] = comandi[process.platform]

spawn(programma, [...argomenti, 'https://example.com'], { detached: true, stdio: 'ignore' }).unref()
```

## Trovare l’indirizzo IP del computer {#os-indirizzo-ip}
sintassi: os.networkInterfaces()
cosa: Restituisce le schede di rete con i loro indirizzi: filtrando `family` e `internal` ottieni l’IP con cui gli altri computer raggiungono il tuo.
cerca: ip locale lan networkInterfaces scheda rete wifi ethernet ipv4 192.168
livello: medio
uscita: varia
vedi: node.os-user-info, node.tcp-indirizzo-client

Il risultato dipende dal computer. `127.0.0.1` (il computer stesso) ha `internal: true` e viene scartato dal filtro.

```js
import { networkInterfaces } from 'node:os'

const schede = Object.values(networkInterfaces()).flat()
const esterni = schede.filter((scheda) => scheda?.family === 'IPv4' && !scheda.internal)

console.log(schede.some((scheda) => scheda?.address === '127.0.0.1'))
console.log(esterni.map((scheda) => scheda.address))
```
