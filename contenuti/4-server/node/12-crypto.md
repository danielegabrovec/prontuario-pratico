---
argomento: crypto
titolo: Crittografia e numeri casuali
intro: Identificatori e numeri sicuri, hash, HMAC, password con scrypt, cifratura AES-GCM e cenni di Web Crypto.
---

## Generare un identificatore univoco {#uuid}
sintassi: randomUUID()
cosa: `randomUUID` di `node:crypto` restituisce un UUID versione 4, casuale e adatto come id di una riga o di un file.
cerca: uuid guid identificatore univoco id casuale v4 randomUUID unico
concetto: sicurezza.uuid
livello: base
vedi: node.random-bytes

Esiste anche come `crypto.randomUUID()` senza import, perché `crypto` è globale.

```js
import { randomUUID } from 'node:crypto'

const id = randomUUID()
console.log(id.length, /^[0-9a-f-]{36}$/.test(id))
```

```uscita
36 true
```

## Generare byte casuali sicuri {#random-bytes}
sintassi: randomBytes(numero).toString('hex')
cosa: `randomBytes` dà byte da un generatore adatto alla sicurezza; in esadecimale ogni byte diventa due caratteri.
cerca: randomBytes token casuale sicuro sessione chiave segreto hex generatore crypto
concetto: sicurezza.token-casuale
livello: base
vedi: node.token-url, node.uuid

Non usare `Math.random()` per token e password: è prevedibile.

```js
import { randomBytes } from 'node:crypto'

const token = randomBytes(16).toString('hex')
console.log(token.length)
```

```uscita
32
```

## Creare un token adatto agli indirizzi web {#token-url}
sintassi: randomBytes(numero).toString('base64url')
cosa: La codifica `base64url` usa solo lettere, cifre, `-` e `_`: il token si può mettere in un indirizzo o in un nome di file.
cerca: token url base64url link reset password invito sicuro casuale codifica
livello: medio
vedi: node.random-bytes

Con 32 byte il testo è lungo 43 caratteri, senza il riempimento `=`.

```js
import { randomBytes } from 'node:crypto'

const token = randomBytes(32).toString('base64url')
console.log(token.length, /^[A-Za-z0-9_-]+$/.test(token))
```

```uscita
43 true
```

## Estrarre un intero casuale sicuro {#random-int}
sintassi: randomInt(minimo, massimoEscluso)
cosa: `randomInt(1, 7)` restituisce un intero da 1 a 6, con distribuzione uniforme; con un solo argomento parte da 0.
cerca: randomInt numero casuale intero intervallo dado codice otp sicuro estrazione
livello: medio
vedi: node.random-bytes

Il massimo è escluso. Per un codice a 6 cifre: `String(randomInt(1_000_000)).padStart(6, '0')`.

```js
import { randomInt } from 'node:crypto'

const dado = randomInt(1, 7)
const codice = String(randomInt(1_000_000)).padStart(6, '0')
console.log(dado >= 1 && dado <= 6, codice.length)
```

```uscita
true 6
```

## Calcolare l’hash di un testo {#hash-sha256}
sintassi: createHash('sha256').update(testo).digest('hex')
cosa: Un hash è un’impronta di lunghezza fissa: lo stesso testo dà sempre lo stesso risultato, ma non si risale al testo.
cerca: hash sha256 sha1 md5 impronta digest checksum createHash integrità
concetto: sicurezza.hash
livello: base
vedi: node.hmac, node.scrypt-password

Va bene per checksum e identificare contenuti, non per salvare password: usa `scrypt`.

```js
import { createHash } from 'node:crypto'

const impronta = createHash('sha256').update('ciao').digest('hex')
console.log(impronta)
```

```uscita
b133a0c0e9bee3be20163d2ad31d6248db292aa6dcb1ee087a2aa50e0fc75ae2
```

## Calcolare l’hash di un file grande {#hash-file}
sintassi: for await (const pezzo of createReadStream(file)) hash.update(pezzo)
cosa: L’hash si alimenta a pezzi con `update`: il file viene letto a flusso, senza caricarlo tutto in memoria.
cerca: hash file checksum stream sha256 integrità download createReadStream update digest
concetto: file.hash
livello: medio
vedi: node.hash-sha256, node.stream-file-lettura

```js
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { writeFile } from 'node:fs/promises'

await writeFile('rubrica.txt', 'Anna Bianchi\nMarco Conti\n')

const hash = createHash('sha256')
for await (const pezzo of createReadStream('rubrica.txt')) hash.update(pezzo)
console.log(hash.digest('hex').slice(0, 16))
```

```uscita
ef0f0658e95da45a
```

## Firmare un messaggio con HMAC {#hmac}
sintassi: createHmac('sha256', segreto).update(messaggio).digest('hex')
cosa: L’HMAC è un hash che dipende da una chiave segreta: chi non la conosce non può produrre o falsificare la firma.
cerca: hmac firma signature chiave segreta webhook autenticità messaggio createHmac token
concetto: sicurezza.firma-hmac
livello: medio
vedi: node.timing-safe-equal, node.hash-sha256

Si usa per verificare webhook e cookie firmati. Confronta le firme con `timingSafeEqual`.

```js
import { createHmac } from 'node:crypto'

const firma = createHmac('sha256', 'chiave-segreta')
  .update('anna@example.com')
  .digest('hex')
console.log(firma)
```

```uscita
2b9c696e918d90adae173983e0c435acc6b4d6640de6a28612775f0521fb0a56
```

## Salvare una password con scrypt {#scrypt-password}
sintassi: await promisify(scrypt)(password, sale, lunghezza)
cosa: `scrypt` è lento di proposito: con un sale casuale per ogni utente rende costoso indovinare le password da un database rubato.
cerca: password hash scrypt sale salt derivazione chiave kdf login registrazione bcrypt argon
concetto: sicurezza.hash-password
livello: medio
vedi: node.verifica-password

Salva insieme sale e hash (qui in esadecimale, separati da `:`): il sale non è segreto.

```js
import { randomBytes, scrypt } from 'node:crypto'
import { promisify } from 'node:util'

const deriva = promisify(scrypt)

async function creaHash(password) {
  const sale = randomBytes(16)
  const chiave = await deriva(password, sale, 64)
  return `${sale.toString('hex')}:${chiave.toString('hex')}`
}

console.log((await creaHash('segreta123')).length)
```

```uscita
161
```

## Verificare una password {#verifica-password}
sintassi: timingSafeEqual(hashCalcolato, hashSalvato)
cosa: Ricalcoli l’hash della password proposta con lo stesso sale e lo confronti con quello salvato, a tempo costante.
cerca: verifica password login confronto hash scrypt timingSafeEqual autenticazione corretta
concetto: sicurezza.verifica-password
livello: medio
vedi: node.scrypt-password, node.timing-safe-equal

Mai confrontare gli hash con `===`: il tempo di risposta rivela quanti caratteri coincidono.

```js
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const deriva = promisify(scrypt)
const sale = randomBytes(16)
const salvato = await deriva('segreta123', sale, 64)

async function verifica(password) {
  return timingSafeEqual(await deriva(password, sale, 64), salvato)
}

console.log(await verifica('segreta123'), await verifica('sbagliata'))
```

```uscita
true false
```

## Confrontare due segreti senza rivelare indizi {#timing-safe-equal}
sintassi: timingSafeEqual(bufferA, bufferB)
cosa: Confronta due `Buffer` in un tempo che non dipende da dove differiscono, così non si può indovinare il valore a tentativi.
cerca: timingSafeEqual confronto costante timing attack firma token buffer uguali sicurezza
concetto: sicurezza.confronto-sicuro
livello: avanzato
vedi: node.hmac

I due buffer devono avere la stessa lunghezza, altrimenti lancia un `RangeError`: controlla prima la lunghezza.

```js
import { createHmac, timingSafeEqual } from 'node:crypto'

const firma = (dati) => createHmac('sha256', 'chiave').update(dati).digest()
const ricevuta = firma('ordine-42')

console.log(timingSafeEqual(ricevuta, firma('ordine-42')))
console.log(timingSafeEqual(ricevuta, firma('ordine-43')))
```

```uscita
true
false
```

## Cifrare un testo con AES-GCM {#aes-gcm-cifra}
sintassi: createCipheriv('aes-256-gcm', chiave, iv) · cifratore.getAuthTag()
cosa: AES-256-GCM cifra e firma insieme: servono una chiave di 32 byte, un `iv` di 12 byte mai riusato con la stessa chiave e il tag finale.
cerca: aes gcm cifrare encrypt createCipheriv iv chiave authTag cifratura simmetrica
concetto: sicurezza.cifra-simmetrica
livello: avanzato
vedi: node.aes-gcm-decifra

Conserva insieme `iv`, testo cifrato e tag; la chiave resta segreta e separata.

```js
import { createCipheriv, randomBytes } from 'node:crypto'

const chiave = randomBytes(32)
const iv = randomBytes(12)

const cifratore = createCipheriv('aes-256-gcm', chiave, iv)
const cifrato = Buffer.concat([cifratore.update('Pin: 4821', 'utf8'), cifratore.final()])
const tag = cifratore.getAuthTag()

console.log(cifrato.length, tag.length)
```

```uscita
9 16
```

## Decifrare un testo con AES-GCM {#aes-gcm-decifra}
sintassi: createDecipheriv('aes-256-gcm', chiave, iv) · decifratore.setAuthTag(tag)
cosa: Per decifrare servono gli stessi chiave e `iv`, più il tag impostato prima di `final()`; se i dati sono alterati `final` lancia un errore.
cerca: aes gcm decifrare decrypt createDecipheriv setAuthTag final autenticazione errore
concetto: sicurezza.cifra-simmetrica
livello: avanzato
vedi: node.aes-gcm-cifra

Se cambi anche un solo byte del testo cifrato, `final()` fallisce con «Unsupported state or unable to authenticate data».

```js
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

const chiave = randomBytes(32)
const iv = randomBytes(12)
const c = createCipheriv('aes-256-gcm', chiave, iv)
const cifrato = Buffer.concat([c.update('Pin: 4821'), c.final()])
const tag = c.getAuthTag()

const d = createDecipheriv('aes-256-gcm', chiave, iv)
d.setAuthTag(tag)
console.log(Buffer.concat([d.update(cifrato), d.final()]).toString())
```

```uscita
Pin: 4821
```

## Calcolare un hash con Web Crypto {#subtle-digest}
sintassi: await crypto.subtle.digest('SHA-256', byte)
cosa: `crypto.subtle` è la stessa API del browser, disponibile in Node come globale: lavora con byte e restituisce un `ArrayBuffer`.
cerca: webcrypto subtle digest sha-256 browser globale crypto ArrayBuffer TextEncoder
livello: medio
vedi: node.hash-sha256

Va bene se il codice deve girare identico in Node e nel browser.

```js
const byte = new TextEncoder().encode('ciao')
const hash = await crypto.subtle.digest('SHA-256', byte)

console.log(Buffer.from(hash).toString('hex'))
```

```uscita
b133a0c0e9bee3be20163d2ad31d6248db292aa6dcb1ee087a2aa50e0fc75ae2
```

## Firmare e verificare con Web Crypto {#subtle-hmac}
sintassi: await crypto.subtle.sign('HMAC', chiave, dati) · await crypto.subtle.verify(…)
cosa: Con `generateKey` crei una chiave HMAC, con `sign` produci la firma e con `verify` controlli che i dati non siano cambiati.
cerca: webcrypto subtle sign verify hmac generateKey firma chiave CryptoKey
concetto: sicurezza.firma-hmac
livello: avanzato
vedi: node.hmac

```js
const dati = new TextEncoder().encode('ciao')
const chiave = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, true, ['sign', 'verify'])
const firma = await crypto.subtle.sign('HMAC', chiave, dati)

console.log(await crypto.subtle.verify('HMAC', chiave, firma, dati), firma.byteLength)
```

```uscita
true 32
```

## Riempire un array di numeri casuali {#get-random-values}
sintassi: crypto.getRandomValues(new Uint8Array(n))
cosa: Riempie un array tipizzato con byte casuali sicuri e lo restituisce: è la versione di Web Crypto di `randomBytes`.
cerca: getRandomValues Uint8Array casuale browser globale crypto byte array tipizzato
livello: medio
vedi: node.random-bytes, js.bin-random-bytes

```js
const byte = crypto.getRandomValues(new Uint8Array(8))
console.log(byte.length, byte instanceof Uint8Array)
```

```uscita
8 true
```
