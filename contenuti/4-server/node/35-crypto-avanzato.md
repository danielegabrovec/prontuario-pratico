---
argomento: crypto-avanzato
titolo: Crittografia: chiavi, firme e codici
intro: Derivare chiavi da password, firmare con chiavi asimmetriche, verificare webhook, codici monouso TOTP e base64url.
---

## Derivare una chiave da una password con PBKDF2 {#crypto-pbkdf2}
sintassi: crypto.pbkdf2Sync(password, sale, iterazioni, lunghezza, 'sha256')
cosa: PBKDF2 trasforma una password in una chiave di lunghezza fissa ripetendo l’hash molte volte; con lo stesso sale e le stesse iterazioni dà sempre lo stesso risultato.
cerca: pbkdf2 derivare chiave password kdf sale iterazioni hash lento chiave di cifratura
concetto: sicurezza.deriva-chiave
livello: medio
vedi: node.scrypt-password

Per salvare password di utenti preferisci `scrypt`. PBKDF2 serve quando devi derivare una chiave di cifratura o rispettare uno standard.

```js
import { pbkdf2Sync, randomBytes } from 'node:crypto'

const sale = randomBytes(16)
const chiave = pbkdf2Sync('segreto di Anna', sale, 600_000, 32, 'sha256')
const stessa = pbkdf2Sync('segreto di Anna', sale, 600_000, 32, 'sha256')

console.log(chiave.length, chiave.equals(stessa))
```

```uscita
32 true
```

## Firmare e verificare con una coppia di chiavi {#crypto-firma-chiavi}
sintassi: generateKeyPairSync('ed25519') · sign(null, dati, privata) · verify(null, dati, pubblica, firma)
cosa: Con una coppia di chiavi firmi con la privata e chiunque verifica con la pubblica: la firma prova chi ha scritto il messaggio e che non è stato modificato.
cerca: ed25519 rsa firma digitale sign verify chiave pubblica privata generateKeyPair pem asimmetrica
concetto: sicurezza.firma-asimmetrica
livello: avanzato
vedi: node.hmac

Ed25519 è moderno, veloce e con chiavi piccole. `publicKey.export({ type: 'spki', format: 'pem' })` dà il testo da salvare o spedire.

```js
import { generateKeyPairSync, sign, verify } from 'node:crypto'

const { publicKey, privateKey } = generateKeyPairSync('ed25519')
const messaggio = Buffer.from('ordine n. 481')
const firma = sign(null, messaggio, privateKey)

console.log(verify(null, messaggio, publicKey, firma))
console.log(verify(null, Buffer.from('ordine n. 482'), publicKey, firma))
console.log(publicKey.export({ type: 'spki', format: 'pem' }).split('\n')[0])
```

```uscita
true
false
-----BEGIN PUBLIC KEY-----
```

## Verificare la firma di un webhook {#crypto-webhook}
sintassi: HMAC-SHA256 del corpo grezzo + timingSafeEqual con l’intestazione ricevuta
cosa: Un servizio che ti chiama (pagamenti, git, chat) firma il corpo con un segreto condiviso: ricalcola l’HMAC sul corpo esatto che hai ricevuto e confrontalo a tempo costante.
cerca: webhook firma hmac signature verifica stripe github sha256 timingSafeEqual corpo grezzo raw
concetto: servizio.webhook
livello: medio
vedi: node.hmac, node.timing-safe-equal

Calcola l’HMAC sul testo grezzo, prima di fare `JSON.parse`: anche uno spazio in più cambia la firma.

```js
import { createHmac, timingSafeEqual } from 'node:crypto'

const segreto = 'whsec_di_prova'
const corpo = '{"evento":"contatto.creato","id":481}'

const firmaDi = (testo) => createHmac('sha256', segreto).update(testo).digest('hex')
const valida = (testo, ricevuta) => {
  const attesa = Buffer.from(firmaDi(testo))
  const arrivata = Buffer.from(ricevuta)
  return attesa.length === arrivata.length && timingSafeEqual(attesa, arrivata)
}

console.log(valida(corpo, firmaDi(corpo)), valida(`${corpo} `, firmaDi(corpo)))
```

```uscita
true false
```

## Generare un codice monouso TOTP {#crypto-totp}
sintassi: HMAC-SHA1(segreto, tempo / 30) → troncamento a 6 cifre
cosa: Il codice delle app di autenticazione (Google Authenticator) è un HMAC del numero di intervalli di 30 secondi: lo stesso segreto, sul server e sul telefono, dà lo stesso codice.
cerca: totp otp hotp 2fa autenticazione due fattori codice monouso rfc 6238 authenticator
concetto: sicurezza.codice-monouso
livello: avanzato
vedi: node.hmac

Il valore di prova è quello pubblicato nello standard RFC 6238: all’istante 59 s il codice a 6 cifre è 287082.

```js
import { createHmac } from 'node:crypto'

function totp(segreto, millisecondi = Date.now()) {
  const contatore = Buffer.alloc(8)
  contatore.writeBigUInt64BE(BigInt(Math.floor(millisecondi / 30_000)))
  const hash = createHmac('sha1', segreto).update(contatore).digest()
  const scarto = hash[hash.length - 1] & 0x0f
  return String((hash.readUInt32BE(scarto) & 0x7fffffff) % 1_000_000).padStart(6, '0')
}

console.log(totp('12345678901234567890', 59_000))
```

```uscita
287082
```

## Codificare in base64url {#crypto-base64url}
sintassi: buffer.toString('base64url') · Buffer.from(testo, 'base64url')
cosa: Il base64url usa `-` e `_` al posto di `+` e `/` e non ha il riempimento `=`: è sicuro dentro indirizzi web, nomi di file e token JWT.
cerca: base64url base64 url safe jwt token codifica buffer toString padding = indirizzo
concetto: sicurezza.base64-url
livello: base
vedi: node.buffer-base64, node.token-url

```js
const dati = Buffer.from([251, 255, 254, 250])

console.log(dati.toString('base64'))
console.log(dati.toString('base64url'))
console.log(Buffer.from('-__--g', 'base64url'))
```

```uscita
+//++g==
-__--g
<Buffer fb ff fe fa>
```
