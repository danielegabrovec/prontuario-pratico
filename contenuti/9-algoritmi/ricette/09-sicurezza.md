---
argomento: sicurezza
titolo: Sicurezza pratica
intro: Password, token, firme, cifratura, iniezioni e segreti: le ricette di sicurezza che servono in ogni applicazione.
---

## Node: salvare e verificare una password con scrypt {#sicurezza-password-scrypt-node}
tipo: ricetta
cosa: Calcola un hash lento con sale casuale e lo salva in una sola stringa con i parametri; la verifica ricalcola e confronta in tempo costante.
cerca: password hash scrypt sale salt timingSafeEqual crypto login registrazione parametri rehash
livello: medio
vedi: js.import-node, py.str-codifica

### 1. Scegliere un algoritmo lento
cosa: `scrypt` è pensato per rendere costoso ogni tentativo. Mai SHA-256 da solo per le password: è troppo veloce.

```js
const PARAMETRI = { N: 16384, r: 8, p: 1 }
const LUNGHEZZA = 64
```

### 2. Un sale diverso per ogni password
cosa: Il sale è casuale e non è segreto: serve a far uscire hash diversi per password uguali.

```js
const sale = randomBytes(16)
const chiave = await scryptAsync(password.normalize('NFKC'), sale, LUNGHEZZA, PARAMETRI)
```

### 3. Salvare tutto in un campo
cosa: Schema, parametri, sale e hash stanno nella stessa stringa: così si possono cambiare i parametri in futuro senza perdere i vecchi utenti.

```js
return ['scrypt', N, r, p, sale.toString('base64'), chiave.toString('base64')].join('$')
```

### 4. Verificare in tempo costante
cosa: `timingSafeEqual` confronta senza fermarsi alla prima differenza, così non si rivela quanti byte coincidono.

```js
return timingSafeEqual(calcolato, atteso)
```

### 5. Aggiornare i parametri
cosa: Al login riuscito, se i parametri salvati sono più deboli di quelli attuali, si ricalcola e si salva il nuovo hash.

```js
const daAggiornare = Number(N) < PARAMETRI.N
```

### Completo

```js
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify(scrypt)
const PARAMETRI = { N: 16384, r: 8, p: 1 }
const LUNGHEZZA = 64

async function hashPassword(password) {
  const sale = randomBytes(16)
  const chiave = await scryptAsync(password.normalize('NFKC'), sale, LUNGHEZZA, PARAMETRI)
  const { N, r, p } = PARAMETRI
  return ['scrypt', N, r, p, sale.toString('base64'), chiave.toString('base64')].join('$')
}

async function verificaPassword(password, salvato) {
  const [schema, N, r, p, sale, chiave] = salvato.split('$')
  if (schema !== 'scrypt') return false
  const atteso = Buffer.from(chiave, 'base64')
  const calcolato = await scryptAsync(password.normalize('NFKC'), Buffer.from(sale, 'base64'), atteso.length, {
    N: Number(N),
    r: Number(r),
    p: Number(p),
  })
  return timingSafeEqual(calcolato, atteso)
}

function daAggiornare(salvato) {
  return Number(salvato.split('$')[1]) < PARAMETRI.N
}

const salvato = await hashPassword('correggi-cavallo-batteria')
const altro = await hashPassword('correggi-cavallo-batteria')

console.log('formato:', salvato.split('$').slice(0, 4).join('$'), `(${salvato.split('$').length} campi)`)
console.log('stessa password, hash diversi:', salvato !== altro)
console.log('password giusta:', await verificaPassword('correggi-cavallo-batteria', salvato))
console.log('password sbagliata:', await verificaPassword('correggi-cavallo-batteri', salvato))
console.log('da aggiornare:', daAggiornare(salvato), daAggiornare('scrypt$8192$8$1$AA==$AA=='))
```

```uscita
formato: scrypt$16384$8$1 (6 campi)
stessa password, hash diversi: true
password giusta: true
password sbagliata: false
da aggiornare: false true
```

## Python: hash e verifica password con scrypt {#sicurezza-password-scrypt-python}
tipo: ricetta
cosa: Con `hashlib.scrypt` della libreria standard si crea un hash con sale; la verifica usa `hmac.compare_digest` per un confronto in tempo costante.
cerca: password hash hashlib scrypt sale os.urandom compare_digest base64 login rehash parametri
livello: medio
vedi: py.str-codifica

### 1. Parametri e sale
cosa: `n` è il costo in tempo e memoria (potenza di due), `r` e `p` regolano blocchi e parallelismo. Il sale viene da `os.urandom`.

```python
N, R, P = 2**14, 8, 1
sale = os.urandom(16)
```

### 2. Calcolare la chiave
cosa: `hashlib.scrypt` vuole byte: la password si codifica in UTF-8, dopo averla normalizzata.

```python
chiave = hashlib.scrypt(password.encode(), salt=sale, n=N, r=R, p=P, dklen=64)
```

### 3. Un solo campo da salvare
cosa: Il formato `scrypt$N$r$p$sale$hash` porta con sé tutto ciò che serve a verificare.

```python
"$".join(["scrypt", str(N), str(R), str(P), codifica(sale), codifica(chiave)])
```

### 4. Verificare
cosa: Si rilegge il sale e i parametri dal testo salvato, si ricalcola e si confronta con `hmac.compare_digest`.

```python
return hmac.compare_digest(calcolata, attesa)
```

### Completo

```python
import base64
import hashlib
import hmac
import os
import unicodedata

N, R, P = 2**14, 8, 1


def codifica(dati: bytes) -> str:
    return base64.b64encode(dati).decode("ascii")


def password_in_byte(password: str) -> bytes:
    return unicodedata.normalize("NFKC", password).encode("utf-8")


def hash_password(password: str) -> str:
    sale = os.urandom(16)
    chiave = hashlib.scrypt(password_in_byte(password), salt=sale, n=N, r=R, p=P, dklen=64)
    return "$".join(["scrypt", str(N), str(R), str(P), codifica(sale), codifica(chiave)])


def verifica_password(password: str, salvato: str) -> bool:
    schema, n, r, p, sale, chiave = salvato.split("$")
    if schema != "scrypt":
        return False
    attesa = base64.b64decode(chiave)
    calcolata = hashlib.scrypt(
        password_in_byte(password),
        salt=base64.b64decode(sale),
        n=int(n), r=int(r), p=int(p),
        dklen=len(attesa),
    )
    return hmac.compare_digest(calcolata, attesa)


def da_aggiornare(salvato: str) -> bool:
    return int(salvato.split("$")[1]) < N


salvato = hash_password("correggi-cavallo-batteria")
altro = hash_password("correggi-cavallo-batteria")

print("formato:", "$".join(salvato.split("$")[:4]), f"({len(salvato.split('$'))} campi)")
print("stessa password, hash diversi:", salvato != altro)
print("password giusta:", verifica_password("correggi-cavallo-batteria", salvato))
print("password sbagliata:", verifica_password("correggi-cavallo-batteri", salvato))
print("da aggiornare:", da_aggiornare(salvato), da_aggiornare("scrypt$8192$8$1$AA==$AA=="))
```

```uscita
formato: scrypt$16384$8$1 (6 campi)
stessa password, hash diversi: True
password giusta: True
password sbagliata: False
da aggiornare: False True
```

## Python: token casuali sicuri {#sicurezza-token-casuali-python}
tipo: ricetta
cosa: Genera token per link, sessioni e chiavi con il modulo `secrets`, un codice breve leggibile e un PIN numerico; il confronto usa `compare_digest`.
cerca: secrets token_urlsafe token_hex random sessione chiave api codice invito pin compare_digest
livello: base
vedi: py.random-choice, py.ricetta-uuid

### 1. Perché non `random`
cosa: `random` è prevedibile: va bene per un gioco, non per un token. `secrets` usa il generatore sicuro del sistema operativo.

```python
import secrets
```

### 2. Token lunghi per link e sessioni
cosa: `token_urlsafe(32)` produce 32 byte casuali (256 bit) scritti con lettere, cifre, `-` e `_`: adatti agli indirizzi web.

```python
token = secrets.token_urlsafe(32)
chiave = secrets.token_hex(16)
```

### 3. Codici brevi da digitare
cosa: Un alfabeto senza caratteri ambigui (niente 0/O, 1/I) evita errori; `secrets.choice` pesca ogni carattere.

```python
ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
"".join(secrets.choice(ALFABETO) for _ in range(8))
```

### 4. PIN numerico
cosa: `secrets.randbelow(10**6)` dà un numero casuale; `zfill` mantiene gli zeri iniziali. Un PIN breve va sempre accompagnato da un limite di tentativi.

```python
str(secrets.randbelow(10**6)).zfill(6)
```

### 5. Confrontare
cosa: Per confrontare un token ricevuto con quello atteso si usa `secrets.compare_digest`.

```python
secrets.compare_digest(ricevuto, atteso)
```

### Completo

```python
import re
import secrets

ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"


def codice_invito(gruppi: int = 2, lunghezza: int = 4) -> str:
    parti = ("".join(secrets.choice(ALFABETO) for _ in range(lunghezza)) for _ in range(gruppi))
    return "-".join(parti)


def pin(cifre: int = 6) -> str:
    return str(secrets.randbelow(10**cifre)).zfill(cifre)


token = secrets.token_urlsafe(32)
chiave = secrets.token_hex(16)
invito = codice_invito()
codice_pin = pin()

print("token:", len(token), "caratteri, indirizzo-sicuro:", bool(re.fullmatch(r"[A-Za-z0-9_-]+", token)))
print("chiave:", len(chiave), "cifre esadecimali:", bool(re.fullmatch(r"[0-9a-f]+", chiave)))
print("invito:", len(invito), "caratteri, formato giusto:", bool(re.fullmatch(r"[A-Z2-9]{4}-[A-Z2-9]{4}", invito)))
print("pin:", len(codice_pin), "cifre:", codice_pin.isdigit())
print("100 token tutti diversi:", len({secrets.token_urlsafe(16) for _ in range(100)}) == 100)
print("confronto:", secrets.compare_digest(token, token), secrets.compare_digest(token, chiave))
```

```uscita
token: 43 caratteri, indirizzo-sicuro: True
chiave: 32 cifre esadecimali: True
invito: 9 caratteri, formato giusto: True
pin: 6 cifre: True
100 token tutti diversi: True
confronto: True False
```

## Node: token di reimpostazione con scadenza {#sicurezza-token-reset-node}
tipo: ricetta
cosa: Crea un token casuale per il link «password dimenticata», salva solo il suo hash, lo fa scadere dopo 15 minuti e lo rende utilizzabile una volta sola.
cerca: token reset password scadenza monouso randomBytes base64url sha256 hash link email sicurezza
livello: avanzato
vedi: js.id-unico, js.import-node

### 1. Generare il token
cosa: 32 byte casuali scritti in `base64url`: sono 43 caratteri sicuri da mettere in un indirizzo.

```js
const token = randomBytes(32).toString('base64url')
```

### 2. Salvare solo l’hash
cosa: Se il database trapela, nessuno può usare i token: contiene solo i loro hash. Per token lunghi e casuali, SHA-256 è sufficiente.

```js
const hash = (token) => createHash('sha256').update(token).digest('hex')
archivio.set(hash(token), { utente, scade: adesso + DURATA_MS })
```

### 3. Usarlo una volta sola
cosa: Appena trovato, il token viene cancellato: anche se qualcuno intercetta il link dopo, non vale più.

```js
archivio.delete(chiave)
```

### 4. Controllare la scadenza
cosa: Si confronta l’ora corrente con la scadenza salvata. Passare l’ora come argomento rende la funzione facile da provare.

```js
if (adesso > voce.scade) return { ok: false, motivo: 'scaduto' }
```

### Completo

```js
import { createHash, randomBytes } from 'node:crypto'

const DURATA_MS = 15 * 60 * 1000
const archivio = new Map()

const hash = (token) => createHash('sha256').update(token).digest('hex')

function creaToken(utente, adesso = Date.now()) {
  const token = randomBytes(32).toString('base64url')
  archivio.set(hash(token), { utente, scade: adesso + DURATA_MS })
  return token
}

function usaToken(token, adesso = Date.now()) {
  const chiave = hash(token)
  const voce = archivio.get(chiave)
  if (!voce) return { ok: false, motivo: 'sconosciuto' }
  archivio.delete(chiave)
  if (adesso > voce.scade) return { ok: false, motivo: 'scaduto' }
  return { ok: true, utente: voce.utente }
}

const inizio = Date.UTC(2027, 4, 3, 10, 0, 0)
const primo = creaToken('anna@example.com', inizio)
const secondo = creaToken('marco@example.com', inizio)

console.log('lunghezza token:', primo.length)
console.log('nell’archivio c’è il testo del token:', [...archivio.keys()].includes(primo))
console.log('dopo 5 minuti:', usaToken(primo, inizio + 5 * 60 * 1000))
console.log('secondo uso:', usaToken(primo, inizio + 6 * 60 * 1000))
console.log('dopo 16 minuti:', usaToken(secondo, inizio + 16 * 60 * 1000))
console.log('token inventato:', usaToken('abc', inizio))
```

```uscita
lunghezza token: 43
nell’archivio c’è il testo del token: false
dopo 5 minuti: { ok: true, utente: 'anna@example.com' }
secondo uso: { ok: false, motivo: 'sconosciuto' }
dopo 16 minuti: { ok: false, motivo: 'scaduto' }
token inventato: { ok: false, motivo: 'sconosciuto' }
```

## Node: firmare e verificare un messaggio con HMAC {#sicurezza-hmac-node}
tipo: ricetta
cosa: Firma un corpo di richiesta con un segreto condiviso e un timestamp, come fanno i webhook; chi riceve ricalcola la firma, la confronta in tempo costante e rifiuta i messaggi vecchi.
cerca: hmac sha256 firma webhook createHmac timingSafeEqual timestamp replay segreto condiviso verifica
livello: avanzato
vedi: js.import-node, js.json-stringify

### 1. Firmare timestamp e corpo
cosa: Il timestamp entra nella firma: senza, chi intercetta un messaggio potrebbe rimandarlo all’infinito.

```js
createHmac('sha256', segreto).update(`${timestamp}.${corpo}`).digest('hex')
```

### 2. Mettere la firma in un’intestazione
cosa: Un solo campo con tempo e firma, in un formato facile da leggere.

```js
`t=${timestamp},v1=${firma}`
```

### 3. Rifiutare i messaggi vecchi
cosa: Si confronta il timestamp con l’ora attuale entro una tolleranza di pochi minuti.

```js
if (Math.abs(adesso - Number(timestamp)) > tolleranza) return 'scaduto'
```

### 4. Confrontare in tempo costante
cosa: `timingSafeEqual` richiede buffer della stessa lunghezza: la lunghezza si controlla prima.

```js
a.length === b.length && timingSafeEqual(a, b)
```

### Completo

```js
import { createHmac, timingSafeEqual } from 'node:crypto'

function calcolaFirma(corpo, segreto, timestamp) {
  return createHmac('sha256', segreto).update(`${timestamp}.${corpo}`).digest('hex')
}

function firma(corpo, segreto, timestamp = Math.floor(Date.now() / 1000)) {
  return `t=${timestamp},v1=${calcolaFirma(corpo, segreto, timestamp)}`
}

function verifica(corpo, intestazione, segreto, adesso = Math.floor(Date.now() / 1000), tolleranza = 300) {
  const campi = Object.fromEntries(intestazione.split(',').map((parte) => parte.split('=')))
  if (!campi.t || !campi.v1) return 'intestazione non valida'
  if (Math.abs(adesso - Number(campi.t)) > tolleranza) return 'scaduto'
  const atteso = Buffer.from(calcolaFirma(corpo, segreto, campi.t), 'hex')
  const ricevuto = Buffer.from(campi.v1, 'hex')
  const uguali = atteso.length === ricevuto.length && timingSafeEqual(atteso, ricevuto)
  return uguali ? 'valido' : 'firma errata'
}

const segreto = 'segreto-di-prova'
const corpo = JSON.stringify({ evento: 'chiamata.creata', contatto: 'Anna Bianchi', minuti: 12 })
const t = 1809000000
const intestazione = firma(corpo, segreto, t)

console.log('intestazione:', intestazione.slice(0, 22) + '…')
console.log('corpo originale:', verifica(corpo, intestazione, segreto, t + 10))
console.log('corpo modificato:', verifica(corpo.replace('12', '99'), intestazione, segreto, t + 10))
console.log('segreto sbagliato:', verifica(corpo, intestazione, 'altro-segreto', t + 10))
console.log('dopo 10 minuti:', verifica(corpo, intestazione, segreto, t + 600))
console.log('intestazione rovinata:', verifica(corpo, 'xyz', segreto, t))
```

```uscita
intestazione: t=1809000000,v1=b964ff…
corpo originale: valido
corpo modificato: firma errata
segreto sbagliato: firma errata
dopo 10 minuti: scaduto
intestazione rovinata: intestazione non valida
```

## Python: token firmato con HMAC e scadenza {#sicurezza-hmac-python}
tipo: ricetta
cosa: Costruisce un piccolo token `dati.firma` con la libreria standard: i dati sono leggibili ma non modificabili, e il token scade. Utile per link di conferma e cookie semplici.
cerca: hmac sha256 token firmato cookie scadenza base64 urlsafe compare_digest json firma payload
livello: avanzato
vedi: py.str-codifica, py.num-statistics

### 1. Codificare i dati
cosa: Il contenuto è JSON in `base64url`: chiunque può leggerlo, quindi niente segreti dentro.

```python
dati = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip("=")
```

### 2. Calcolare la firma
cosa: La firma HMAC-SHA256 dei dati, con un segreto che solo il server conosce.

```python
hmac.new(segreto, dati.encode(), hashlib.sha256).digest()
```

### 3. Verificare prima di leggere
cosa: Si controlla la firma con `compare_digest`; solo dopo si decodifica il contenuto e si guarda la scadenza.

```python
if not hmac.compare_digest(firma_attesa, firma_ricevuta):
    return None
```

### 4. Scadenza
cosa: Il campo `scade` fa parte dei dati firmati: chi riceve il token non può allungarlo.

```python
if payload["scade"] < adesso:
    return None
```

### Completo

```python
import base64
import hashlib
import hmac
import json


def b64(dati: bytes) -> str:
    return base64.urlsafe_b64encode(dati).decode().rstrip("=")


def da_b64(testo: str) -> bytes:
    return base64.urlsafe_b64decode(testo + "=" * (-len(testo) % 4))


def crea_token(payload: dict, segreto: bytes, adesso: int, durata: int = 900) -> str:
    dati = b64(json.dumps({**payload, "scade": adesso + durata}, separators=(",", ":")).encode())
    return f"{dati}.{b64(hmac.new(segreto, dati.encode(), hashlib.sha256).digest())}"


def leggi_token(token: str, segreto: bytes, adesso: int):
    try:
        dati, firma = token.split(".")
        attesa = hmac.new(segreto, dati.encode(), hashlib.sha256).digest()
        if not hmac.compare_digest(attesa, da_b64(firma)):
            return None
        payload = json.loads(da_b64(dati))
    except (ValueError, TypeError):
        return None
    return payload if payload["scade"] >= adesso else None


SEGRETO = b"segreto-di-prova"
ORA = 1809000000

token = crea_token({"utente": "anna@example.com", "scopo": "conferma"}, SEGRETO, ORA)
dati, firma = token.split(".")

print("token valido:", leggi_token(token, SEGRETO, ORA + 60))
print("scaduto:", leggi_token(token, SEGRETO, ORA + 901))
print("segreto diverso:", leggi_token(token, b"altro", ORA + 60))

modificato = b64(json.dumps({"utente": "marco@example.com", "scopo": "conferma", "scade": ORA + 900}).encode())
print("dati modificati:", leggi_token(f"{modificato}.{firma}", SEGRETO, ORA + 60))
print("rovinato:", leggi_token("non-un-token", SEGRETO, ORA))
```

```uscita
token valido: {'utente': 'anna@example.com', 'scopo': 'conferma', 'scade': 1809000900}
scaduto: None
segreto diverso: None
dati modificati: None
rovinato: None
```

## Node: cifrare e decifrare con AES-GCM {#sicurezza-aes-gcm-node}
tipo: ricetta
cosa: Cifra un testo con AES-256-GCM: un vettore casuale ogni volta, un tag che scopre ogni modifica e un pacchetto unico da salvare. La decifratura fallisce se i dati sono stati toccati.
cerca: aes-256-gcm createCipheriv createDecipheriv iv authTag cifratura simmetrica crypto randomBytes AAD
livello: avanzato
vedi: js.import-node, js.testo-in-byte

### 1. Una chiave da 32 byte
cosa: AES-256 vuole 32 byte casuali. La chiave va tenuta fuori dal codice, ad esempio in una variabile d’ambiente o in un gestore di segreti.

```js
const chiave = randomBytes(32)
```

### 2. Un vettore nuovo ogni volta
cosa: Con GCM non si deve mai riusare lo stesso vettore (`iv`, 12 byte) con la stessa chiave: si genera a caso a ogni cifratura.

```js
const iv = randomBytes(12)
const cifratore = createCipheriv('aes-256-gcm', chiave, iv)
```

### 3. Cifrare e prendere il tag
cosa: Il tag di autenticazione si legge dopo `final()`. I dati aggiuntivi (`setAAD`) non sono cifrati ma sono protetti: qui legano il messaggio al suo contesto.

```js
cifratore.setAAD(Buffer.from(contesto))
const cifrato = Buffer.concat([cifratore.update(testo, 'utf8'), cifratore.final()])
const tag = cifratore.getAuthTag()
```

### 4. Un pacchetto solo
cosa: Vettore, tag e dati cifrati si concatenano e si scrivono in base64: è tutto ciò che serve per decifrare.

```js
Buffer.concat([iv, tag, cifrato]).toString('base64')
```

### 5. Decifrare
cosa: Se il tag non corrisponde, `final()` solleva un errore: dati modificati o chiave sbagliata. Non si usa mai un testo non autenticato.

```js
decifratore.setAuthTag(tag)
Buffer.concat([decifratore.update(dati), decifratore.final()])
```

### Completo

```js
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

function cifra(testo, chiave, contesto = 'rubrica:v1') {
  const iv = randomBytes(12)
  const cifratore = createCipheriv('aes-256-gcm', chiave, iv)
  cifratore.setAAD(Buffer.from(contesto))
  const cifrato = Buffer.concat([cifratore.update(testo, 'utf8'), cifratore.final()])
  return Buffer.concat([iv, cifratore.getAuthTag(), cifrato]).toString('base64')
}

function decifra(pacchetto, chiave, contesto = 'rubrica:v1') {
  const byte = Buffer.from(pacchetto, 'base64')
  const decifratore = createDecipheriv('aes-256-gcm', chiave, byte.subarray(0, 12))
  decifratore.setAAD(Buffer.from(contesto))
  decifratore.setAuthTag(byte.subarray(12, 28))
  return Buffer.concat([decifratore.update(byte.subarray(28)), decifratore.final()]).toString('utf8')
}

function provaA(descrizione, funzione) {
  try {
    console.log(descrizione, funzione())
  } catch {
    console.log(descrizione, 'rifiutato (manomissione o chiave sbagliata)')
  }
}

const chiave = randomBytes(32)
const testo = 'Anna Bianchi, 333 000 0101'
const pacchetto = cifra(testo, chiave)

console.log('uguale all’originale:', decifra(pacchetto, chiave) === testo)
console.log('due cifrature diverse:', pacchetto !== cifra(testo, chiave))

const alterato = Buffer.from(pacchetto, 'base64')
alterato[alterato.length - 1] ^= 1
provaA('dati alterati:', () => decifra(alterato.toString('base64'), chiave))
provaA('chiave sbagliata:', () => decifra(pacchetto, randomBytes(32)))
provaA('contesto diverso:', () => decifra(pacchetto, chiave, 'altro:v1'))
```

```uscita
uguale all’originale: true
due cifrature diverse: true
dati alterati: rifiutato (manomissione o chiave sbagliata)
chiave sbagliata: rifiutato (manomissione o chiave sbagliata)
contesto diverso: rifiutato (manomissione o chiave sbagliata)
```

## Python: evitare la SQL injection, prima e dopo {#sicurezza-sql-injection-python}
tipo: ricetta
cosa: Mostra come una f-string lasci entrare comandi nella query e come i parametri `?` chiudano il varco. I nomi di colonna, che non si parametrizzano, si controllano con una lista.
cerca: sql injection sqlite3 parametri placeholder f-string query sicura where escape input utente
livello: base
vedi: dbcodice.sicurezza-injection, dbcodice.sicurezza-parametri, dbcodice.py-sqlite-inserisci

### 1. Il codice vulnerabile
cosa: Il valore dell’utente diventa parte del comando SQL: se contiene un apice, può cambiarne il significato.

```python
sql = f"SELECT nome FROM contatti WHERE nome = '{nome}'"
```

### 2. L’attacco
cosa: Con `x' OR '1'='1` la condizione diventa sempre vera e la query restituisce tutte le righe, anche quelle riservate.

```python
nome = "x' OR '1'='1"
```

### 3. La correzione: parametri
cosa: Il segnaposto `?` tiene separati comando e dati: il driver passa il valore come dato, non come SQL.

```python
conn.execute("SELECT nome FROM contatti WHERE nome = ?", (nome,))
```

### 4. Segnaposto con nome
cosa: Con molti valori i parametri con nome (`:nome`) sono più leggibili.

```python
conn.execute("SELECT nome FROM contatti WHERE citta = :citta AND preferito = :p", {"citta": "Roma", "p": 1})
```

### 5. Colonne e tabelle dinamiche
cosa: Nomi di colonna e direzione di ordinamento non si possono passare come parametri: si scelgono da una lista di valori ammessi.

```python
COLONNE_ORDINE = {"nome", "citta"}
if colonna not in COLONNE_ORDINE:
    raise ValueError(f"colonna non ammessa: {colonna}")
```

### Completo

```python
import sqlite3

conn = sqlite3.connect(":memory:")
conn.execute("CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT, citta TEXT, riservato INTEGER)")
conn.executemany(
    "INSERT INTO contatti (nome, citta, riservato) VALUES (?, ?, ?)",
    [("Anna", "Roma", 0), ("Marco", "Milano", 0), ("Giulia", "Torino", 1)],
)

COLONNE_ORDINE = {"nome", "citta"}


def cerca_vulnerabile(nome):
    sql = f"SELECT nome FROM contatti WHERE nome = '{nome}' AND riservato = 0"
    return [riga[0] for riga in conn.execute(sql)]


def cerca_sicura(nome):
    sql = "SELECT nome FROM contatti WHERE nome = ? AND riservato = 0"
    return [riga[0] for riga in conn.execute(sql, (nome,))]


def elenca_ordinato(colonna):
    if colonna not in COLONNE_ORDINE:
        raise ValueError(f"colonna non ammessa: {colonna}")
    return [riga[0] for riga in conn.execute(f"SELECT nome FROM contatti ORDER BY {colonna} DESC")]


attacco = "x' OR riservato = 1 OR '1'='1"
print("normale:", cerca_vulnerabile("Anna"))
print("vulnerabile con attacco:", cerca_vulnerabile(attacco))
print("sicura con attacco:", cerca_sicura(attacco))
print("sicura con nome vero:", cerca_sicura("Anna"))
print("ordinamento:", elenca_ordinato("citta"))
try:
    elenca_ordinato("riservato; DROP TABLE contatti")
except ValueError as errore:
    print("rifiutato:", errore)
```

```uscita
normale: ['Anna']
vulnerabile con attacco: ['Anna', 'Marco', 'Giulia']
sicura con attacco: []
sicura con nome vero: ['Anna']
ordinamento: ['Giulia', 'Anna', 'Marco']
rifiutato: colonna non ammessa: riservato; DROP TABLE contatti
```

## JavaScript: evitare l’XSS con l’escape dell’HTML {#sicurezza-xss-escape-html}
tipo: ricetta
cosa: Trasforma i caratteri speciali in entità prima di inserire testo dell’utente in una pagina, con un template tag che lo fa da solo e un controllo sugli indirizzi dei link.
cerca: xss escape html entità innerHTML template tag sanificare input utente script injection
livello: base
vedi: js.escape-testo, electron.xss-innerhtml

### 1. Sostituire cinque caratteri
cosa: `&`, `<`, `>`, `"` e `'` sono quelli che permettono di aprire tag o attributi: con le entità diventano testo innocuo.

```js
const ENTITA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = (valore) => String(valore).replace(/[&<>"']/g, (c) => ENTITA[c])
```

### 2. Un template tag che lo fa da solo
cosa: Con `html` davanti al template, ogni valore inserito passa dall’escape; il testo scritto da te resta com’è.

```js
html`<li>${nome}</li>`
```

### 3. Attributi sempre tra virgolette
cosa: Senza virgolette un valore con uno spazio può aggiungere attributi, come `onerror`.

```js
html`<a href="${url}" title="${titolo}">`
```

### 4. Controllare gli indirizzi
cosa: Un `href` con `javascript:` esegue codice al clic: si accettano solo schemi noti.

```js
const SCHEMI = new Set(['http:', 'https:', 'mailto:'])
```

### 5. Preferire il testo
cosa: Se non serve HTML, in una pagina si imposta `textContent`: il browser non lo interpreta mai come markup.

```js
elemento.textContent = commento
```

### Completo

```js
const ENTITA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const SCHEMI = new Set(['http:', 'https:', 'mailto:'])

const escapeHtml = (valore) => String(valore).replace(/[&<>"']/g, (c) => ENTITA[c])

function html(stringhe, ...valori) {
  return stringhe.reduce((uscita, pezzo, i) => uscita + pezzo + (i < valori.length ? escapeHtml(valori[i]) : ''), '')
}

function indirizzoSicuro(testo) {
  try {
    return SCHEMI.has(new URL(testo).protocol) ? testo : '#'
  } catch {
    return '#'
  }
}

const commento = '<img src=x onerror=x()> Ciao "Anna" & Marco'
const sito = 'javascript:x()'

console.log(html`<p>${commento}</p>`)
console.log(html`<a href="${indirizzoSicuro(sito)}">sito</a>`)
console.log(html`<a href="${indirizzoSicuro('https://example.com/anna?a=1&b=2')}">sito</a>`)
console.log(html`<input value="${'" onfocus="x()'}">`)
```

```uscita
<p>&lt;img src=x onerror=x()&gt; Ciao &quot;Anna&quot; &amp; Marco</p>
<a href="#">sito</a>
<a href="https://example.com/anna?a=1&amp;b=2">sito</a>
<input value="&quot; onfocus=&quot;x()">
```

## Node: leggere i segreti dalle variabili d’ambiente {#sicurezza-segreti-env}
tipo: ricetta
cosa: Carica le impostazioni da variabili d’ambiente o da un file `.env` fuori dal repository, controlla che ci siano tutte e non stampa mai i valori segreti per intero.
cerca: env segreti variabili ambiente dotenv loadEnvFile process.env configurazione chiave api gitignore mascherare
livello: base
vedi: node.dotenv, node.avvio-env-file, node.config-riserva

### 1. Un file .env, mai nel repository
cosa: Il file contiene i segreti locali; va in `.gitignore`. Nel repository si versiona solo un `.env.example` con i nomi e valori finti.

```text
DB_URL=postgres://utente:password@localhost/rubrica
API_CHIAVE=sk_test_xxxxxxxx
PORTA=3000
```

### 2. Caricarlo
cosa: Da Node 20.12 c’è `process.loadEnvFile`; in alternativa si avvia con `node --env-file=.env app.js`.

```js
process.loadEnvFile('.env')
```

### 3. Controllare all’avvio
cosa: Meglio fermarsi subito con un messaggio chiaro che scoprire a metà lavoro che manca una chiave.

```js
const mancanti = OBBLIGATORIE.filter((nome) => !env[nome])
if (mancanti.length) throw new Error(`Variabili mancanti: ${mancanti.join(', ')}`)
```

### 4. Convertire i tipi
cosa: Le variabili sono sempre testo: numeri e booleani si convertono una volta sola, in un posto solo.

```js
porta: Number(env.PORTA ?? 3000),
debug: env.DEBUG === '1',
```

### 5. Non stampare i segreti
cosa: Nei log si scrive solo l’inizio e la fine del valore. Un segreto finito in un log è un segreto da cambiare.

```js
const mascherato = (valore) => (valore.length <= 8 ? '****' : `${valore.slice(0, 4)}…${valore.slice(-2)}`)
```

### Completo

```js
import { writeFileSync } from 'node:fs'

const OBBLIGATORIE = ['DB_URL', 'API_CHIAVE']

function leggiConfigurazione(env = process.env) {
  const mancanti = OBBLIGATORIE.filter((nome) => !env[nome])
  if (mancanti.length) throw new Error(`Variabili mancanti: ${mancanti.join(', ')}`)
  return Object.freeze({
    dbUrl: env.DB_URL,
    apiChiave: env.API_CHIAVE,
    porta: Number(env.PORTA ?? 3000),
    debug: env.DEBUG === '1',
  })
}

const mascherato = (valore) => (valore.length <= 8 ? '****' : `${valore.slice(0, 4)}…${valore.slice(-2)}`)

function descrivi(configurazione) {
  return {
    ...configurazione,
    dbUrl: mascherato(configurazione.dbUrl),
    apiChiave: mascherato(configurazione.apiChiave),
  }
}

try {
  leggiConfigurazione({ PORTA: '8080' })
} catch (errore) {
  console.log(errore.message)
}

// valori finti, solo per la prova
writeFileSync('.env', 'DB_URL=postgres://anna:segreto-di-prova@localhost/rubrica\nAPI_CHIAVE=sk_test_1234567890abcdef\nPORTA=8080\n')
process.loadEnvFile('.env')

const configurazione = leggiConfigurazione()
console.log(descrivi(configurazione))
console.log('porta come numero:', typeof configurazione.porta, configurazione.porta + 1)
```

```uscita
Variabili mancanti: DB_URL, API_CHIAVE
{ dbUrl: 'post…ca', apiChiave: 'sk_t…ef', porta: 8080, debug: false }
porta come numero: number 8081
```
