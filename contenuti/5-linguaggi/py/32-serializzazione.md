---
argomento: serializzazione
titolo: JSON, pickle, shelve, Base64, UUID e Decimal
intro: Trasformare dati in testo o byte e ritorno: json a fondo, pickle, shelve, Base64, confronti sicuri, UUID, fusi orari e Decimal.
---

## Convertire un valore in testo JSON {#json-dumps}
sintassi: json.dumps(valore)
cosa: Trasforma dizionari, liste, numeri, testi, booleani e `None` in una stringa JSON; `True` diventa `true` e `None` diventa `null`.
cerca: json dumps serializzare stringa convertire dizionario testo encode stringify
concetto: json.in-testo
livello: base
vedi: py.json-loads, py.json-file-scrivi

```python
import json

contatto = {'nome': 'Anna', 'preferito': True, 'telefoni': ['333 000 0101'], 'nato': None}
testo = json.dumps(contatto)
print(testo)
print(type(testo).__name__)
```

```uscita
{"nome": "Anna", "preferito": true, "telefoni": ["333 000 0101"], "nato": null}
str
```

## Leggere un JSON da un testo {#json-loads}
sintassi: json.loads(testo)
cosa: Trasforma una stringa JSON in dizionari, liste, numeri, testi, `True`, `False` e `None`; la `s` finale sta per «string».
cerca: json loads parse deserializzare stringa testo dizionario leggere decode parse risposta
concetto: json.da-testo
livello: base
vedi: py.json-dumps, py.json-file-leggi

```python
import json

testo = '{"nome": "Anna", "preferito": true, "minuti": [12, 7]}'
dati = json.loads(testo)
print(dati['nome'], dati['preferito'], sum(dati['minuti']))
print(type(dati).__name__)
```

```uscita
Anna True 19
dict
```

## Scrivere un JSON leggibile {#json-indent}
sintassi: json.dumps(valore, indent=2, sort_keys=True)
cosa: `indent` mette a capo e rientra gli elementi; `sort_keys=True` ordina le chiavi, e rende il risultato sempre uguale.
cerca: json indent pretty print sort_keys formattare leggibile rientro ordinare chiavi
concetto: json.formatta
livello: base

```python
import json

dati = {'nome': 'Anna', 'citta': 'Roma', 'gruppi': ['Famiglia', 'Amici']}
print(json.dumps(dati, indent=2, sort_keys=True))
```

```uscita
{
  "citta": "Roma",
  "gruppi": [
    "Famiglia",
    "Amici"
  ],
  "nome": "Anna"
}
```

## Mantenere le lettere accentate con ensure_ascii {#json-ensure-ascii}
sintassi: json.dumps(valore, ensure_ascii=False)
cosa: Di base `dumps` sostituisce ogni carattere non ASCII con una sequenza `\uXXXX`; con `ensure_ascii=False` le lettere accentate restano leggibili.
cerca: json ensure_ascii accenti unicode utf-8 escape \u caratteri speciali lettere
livello: base

Scrivendo su file usa `encoding='utf-8'` in `open`.

```python
import json

dati = {'citta': 'Città di Castello'}
print(json.dumps(dati))
print(json.dumps(dati, ensure_ascii=False))
```

```uscita
{"citta": "Citt\u00e0 di Castello"}
{"citta": "Città di Castello"}
```

## Gestire un JSON non valido {#json-errore}
sintassi: except json.JSONDecodeError as errore: errore.msg, errore.lineno
cosa: Un testo non valido solleva `JSONDecodeError`, sottoclasse di `ValueError`, con il messaggio e la posizione dell’errore.
cerca: json JSONDecodeError errore non valido apici singoli virgola finale validare lineno colno
concetto: json.valida
livello: base

JSON vuole sempre le virgolette doppie: gli apici singoli sono un errore.

```python
import json

try:
    json.loads("{'nome': 'Anna'}")
except json.JSONDecodeError as errore:
    print(errore.msg, errore.lineno, errore.colno)
```

```uscita
Expecting property name enclosed in double quotes 1 2
```

## Salvare tipi che JSON non conosce con default {#json-default}
sintassi: json.dumps(valore, default=funzione)
cosa: `default` è chiamata per ogni valore che JSON non sa scrivere (date, insiemi, oggetti): restituisce una forma semplice o solleva `TypeError`.
cerca: json default datetime date serializzare oggetto non serializzabile TypeError custom encoder
concetto: json.tipo-personale-scrivi
livello: medio
vedi: py.dataclass-asdict, py.json-object-hook

Per una dataclass restituisci `dataclasses.asdict(valore)`.

```python
import json
from datetime import date

def converti(valore):
    if isinstance(valore, date):
        return valore.isoformat()
    raise TypeError(f'{type(valore).__name__} non serializzabile')

contatto = {'nome': 'Anna', 'nato': date(1990, 5, 12)}
print(json.dumps(contatto, default=converti))
```

```uscita
{"nome": "Anna", "nato": "1990-05-12"}
```

## Ricostruire oggetti leggendo un JSON {#json-object-hook}
sintassi: json.loads(testo, object_hook=funzione)
cosa: `object_hook` riceve ogni dizionario letto, dall’interno verso l’esterno, e restituisce l’oggetto da usare al suo posto: per rifare date o classi.
cerca: json object_hook loads decodifica date oggetti classi ricostruire hook personalizzato
concetto: json.tipo-personale-leggi
livello: avanzato
vedi: py.json-default

```python
import json
from datetime import date

def decodifica(d):
    if 'nato' in d:
        d['nato'] = date.fromisoformat(d['nato'])
    return d

testo = '{"nome": "Anna", "nato": "1990-05-12"}'
dati = json.loads(testo, object_hook=decodifica)
print(dati['nato'].year, type(dati['nato']).__name__)
```

```uscita
1990 date
```

## Sapere come cambiano i tipi passando da JSON {#json-tipi}
sintassi: json.loads(json.dumps(valore))
cosa: JSON non ha tuple, insiemi né chiavi numeriche: le tuple tornano liste e le chiavi numeriche diventano testi.
cerca: json tipi tuple lista chiavi numeriche testo round trip perdita conversione differenze
livello: medio

```python
import json

dati = {'x': (1, 2), 3: 'tre', 'v': None, 'vero': True}
print(json.loads(json.dumps(dati)))
```

```uscita
{'x': [1, 2], '3': 'tre', 'v': None, 'vero': True}
```

## Scrivere un JSON compatto {#json-compatto}
sintassi: json.dumps(valore, separators=(',', ':'))
cosa: Con `separators` tolti gli spazi dopo `,` e `:` il testo è più corto: va bene per messaggi di rete e URL.
cerca: json separators compatto minificare spazi dimensione ridurre risposta api
concetto: json.compatto
livello: medio

```python
import json

dati = {'a': 1, 'b': [1, 2]}
print(json.dumps(dati))
print(json.dumps(dati, separators=(',', ':')))
```

```uscita
{"a": 1, "b": [1, 2]}
{"a":1,"b":[1,2]}
```

## Leggere e scrivere JSON Lines {#json-lines}
sintassi: f.write(json.dumps(riga) + '\n')  ·  json.loads(riga)
cosa: Il formato JSON Lines mette un JSON per riga: si scrive e si legge un record alla volta, senza caricare tutto il file; adatto a log e grandi quantità di dati.
cerca: jsonl ndjson json lines riga per riga log streaming grandi record append
concetto: json.righe
livello: medio

```python
import json

contatti = [{'nome': 'Anna'}, {'nome': 'Marco'}]
with open('contatti.jsonl', 'w', encoding='utf-8') as f:
    for c in contatti:
        f.write(json.dumps(c) + '\n')
with open('contatti.jsonl', encoding='utf-8') as f:
    print([json.loads(riga)['nome'] for riga in f])
```

```uscita
['Anna', 'Marco']
```

## Formattare un JSON da terminale {#json-tool}
sintassi: python -m json.tool file.json
cosa: Il modulo `json.tool` legge un JSON da file o da standard input e lo stampa rientrato: controlla anche che sia valido.
cerca: json.tool terminale formattare validare pretty print riga di comando pipe jq
livello: medio
prova: sintassi

Con `--indent 2` scegli il rientro e con `--sort-keys` ordini le chiavi.

```bash
echo '{"nome":"Anna","citta":"Roma"}' | python -m json.tool
```

## Leggere i decimali di un JSON come Decimal {#json-parse-float}
sintassi: json.loads(testo, parse_float=Decimal)
cosa: Con `parse_float=Decimal` i numeri con la virgola diventano `Decimal` invece di `float`: indispensabile per importi di denaro.
cerca: json parse_float Decimal importi soldi decimali precisione float json loads
livello: avanzato
vedi: py.num-decimal

```python
import json
from decimal import Decimal

testo = '{"prezzo": 19.90}'
dati = json.loads(testo, parse_float=Decimal)
print(dati['prezzo'], type(dati['prezzo']).__name__)
print(json.loads(testo)['prezzo'])
```

```uscita
19.90 Decimal
19.9
```

## Salvare un oggetto Python con pickle {#pickle-file}
sintassi: pickle.dump(oggetto, file)  ·  pickle.load(file)
cosa: `pickle` salva quasi qualunque oggetto Python (insiemi, tuple, classi) in un file binario e lo ricostruisce identico.
cerca: pickle dump load serializzare oggetto binario salvare stato pkl dumps loads
concetto: file.salva-oggetto
livello: medio
vedi: py.json-dumps

Non caricare mai un file pickle di cui non ti fidi: può eseguire codice. Per dati da scambiare usa JSON.

```python
import pickle

contatto = {'nome': 'Anna', 'gruppi': {'Famiglia', 'Amici'}, 'minuti': (12, 7)}
with open('contatto.pkl', 'wb') as f:
    pickle.dump(contatto, f)
with open('contatto.pkl', 'rb') as f:
    letto = pickle.load(f)
print(letto == contatto, type(letto['minuti']).__name__)
```

```uscita
True tuple
```

## Salvare dati per chiave in un file con shelve {#shelve-base}
sintassi: with shelve.open('nome') as db: db['chiave'] = valore
cosa: `shelve` è un dizionario salvato su disco: si usa come un `dict`, e i valori possono essere oggetti Python qualsiasi.
cerca: shelve dizionario persistente file chiave valore dbm database semplice salvare
concetto: file.chiave-valore
livello: medio
vedi: py.pickle-file

Modificare un valore annidato non lo salva: riassegna la chiave, oppure apri con `writeback=True`.

```python
import shelve

with shelve.open('rubrica') as db:
    db['anna'] = {'citta': 'Roma'}
    db['marco'] = {'citta': 'Milano'}
with shelve.open('rubrica') as db:
    print(sorted(db), db['anna']['citta'])
```

```uscita
['anna', 'marco'] Roma
```

## Codificare in Base64 adatto agli indirizzi {#base64-urlsafe}
sintassi: base64.urlsafe_b64encode(byte)  ·  base64.urlsafe_b64decode(byte)
cosa: La variante «urlsafe» usa `-` e `_` al posto di `+` e `/`, che hanno un significato speciale negli indirizzi web e nei nomi di file.
cerca: base64 urlsafe url sicuro token jwt nome file + / sostituire alfabeto
concetto: sicurezza.base64-url
livello: medio
vedi: py.base64-base

```python
import base64

dati = bytes([251, 255, 254])
print(base64.b64encode(dati))
print(base64.urlsafe_b64encode(dati))
print(base64.urlsafe_b64decode(b'-__-'))
```

```uscita
b'+//+'
b'-__-'
b'\xfb\xff\xfe'
```

## Creare un data URI da un file {#base64-data-uri}
sintassi: f'data:{tipo};base64,{codificato}'
cosa: Un data URI mette un file piccolo direttamente in un indirizzo, codificato in Base64: si usa per incorporare immagini in HTML e CSS.
cerca: data uri base64 immagine incorporare html css mimetypes guess_type inline file
concetto: sicurezza.data-uri
livello: medio

```python
import base64
import mimetypes
from pathlib import Path

Path('nota.txt').write_text('ciao', encoding='utf-8')
tipo, _ = mimetypes.guess_type('nota.txt')
dati = base64.b64encode(Path('nota.txt').read_bytes()).decode()
print(f'data:{tipo};base64,{dati}')
```

```uscita
data:text/plain;base64,Y2lhbw==
```

## Confrontare due segreti senza rivelarli {#hmac-compare-digest}
sintassi: hmac.compare_digest(a, b)
cosa: Confronta due testi o due byte in tempo costante: `==` si ferma al primo carattere diverso e, misurando i tempi, rivela quanti ne sono giusti.
cerca: compare_digest hmac confronto tempo costante timing attack token password firma sicuro
concetto: sicurezza.confronto-sicuro
livello: medio
vedi: py.hmac-firma

Con i testi accetta solo caratteri ASCII: altrimenti converti in byte con `.encode()`.

```python
import hmac

atteso = 'a1b2c3'
print(hmac.compare_digest(atteso, 'a1b2c3'), hmac.compare_digest(atteso, 'a1b2c4'))
print(hmac.compare_digest(b'ciao', b'ciao'))
```

```uscita
True False
True
```

## Leggere e convertire un UUID {#uuid-converti}
sintassi: uuid.UUID(testo)  ·  codice.hex  ·  codice.int  ·  codice.version
cosa: `UUID(testo)` ricostruisce un identificatore da un testo; `hex` lo scrive senza trattini, `int` come numero, `version` dice come è stato generato.
cerca: uuid UUID hex int version converti parse stringa trattini confronto identificatore
livello: avanzato
vedi: py.uuid-base

```python
import uuid

codice = uuid.UUID('cfbff0d1-9375-5685-968c-48ce8b15ae17')
print(codice.hex)
print(codice.version, codice.int > 0)
print(uuid.UUID(codice.hex) == codice)
```

```uscita
cfbff0d193755685968c48ce8b15ae17
5 True
True
```

## Salvare le date in UTC e mostrarle in ora locale {#zoneinfo-utc}
sintassi: dt.astimezone(timezone.utc)  ·  dt.astimezone(ZoneInfo('Europe/Rome'))
cosa: Conserva le date in UTC, uguale per tutti, e convertile nel fuso dell’utente solo quando le mostri: così l’ora legale non crea ambiguità.
cerca: utc zoneinfo astimezone fuso orario ora locale salvare database timezone conversione isoformat
concetto: data.utc-locale
livello: medio
vedi: py.data-zoneinfo

```python
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

locale = datetime(2027, 7, 1, 14, 30, tzinfo=ZoneInfo('Europe/Rome'))
utc = locale.astimezone(timezone.utc)
print(utc.isoformat())
print(utc.astimezone(ZoneInfo('Europe/Rome')).isoformat())
```

```uscita
2027-07-01T12:30:00+00:00
2027-07-01T14:30:00+02:00
```

## Cambiare la precisione di Decimal {#decimal-precisione}
sintassi: with decimal.localcontext() as ctx: ctx.prec = n
cosa: `prec` fissa quante cifre significative usano i calcoli; `localcontext` la cambia solo dentro il blocco `with`.
cerca: decimal precisione prec context localcontext getcontext cifre significative divisione
concetto: numero.precisione-decimali
livello: avanzato
vedi: py.num-decimal

```python
from decimal import Decimal, localcontext

with localcontext() as ctx:
    ctx.prec = 4
    print(Decimal(1) / Decimal(3))
print(Decimal(1) / Decimal(3))
```

```uscita
0.3333
0.3333333333333333333333333333
```

## Calcolare l’IVA con Decimal {#decimal-iva}
sintassi: (prezzo * (1 + aliquota)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
cosa: Per gli importi usa `Decimal` partendo da testi e arrotonda alla fine con `quantize` a due decimali, scegliendo il metodo di arrotondamento.
cerca: iva decimal quantize arrotondare importo prezzo aliquota fattura soldi centesimi ROUND_HALF_UP
concetto: numero.importo-arrotondato
livello: medio
vedi: py.num-decimal

```python
from decimal import Decimal, ROUND_HALF_UP

prezzo = Decimal('1999.99')
aliquota = Decimal('0.22')
totale = (prezzo * (1 + aliquota)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
print(totale, f'{totale:,.2f}')
```

```uscita
2439.99 2,439.99
```
