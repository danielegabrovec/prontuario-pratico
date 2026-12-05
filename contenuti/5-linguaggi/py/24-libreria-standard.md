---
argomento: libreria-standard
titolo: Libreria standard: sistema, testo e sicurezza
intro: os, argparse, subprocess, re, textwrap, uuid, hashlib, hmac, secrets (token e password), base64, copy, pprint e shlex. Le funzioni avanzate di argparse e re sono nei loro argomenti.
---

## Leggere una variabile d’ambiente {#os-environ-leggi}
sintassi: os.environ.get('NOME', riserva)   /   os.environ['NOME']
cosa: `os.environ` è un dizionario delle variabili d’ambiente: `get` restituisce un valore di riserva se manca, le parentesi quadre sollevano `KeyError`.
cerca: os.environ getenv variabile ambiente env configurazione KeyError riserva
concetto: processo.variabile-ambiente
livello: base
vedi: py.os-environ-imposta

I valori sono sempre testi: converti tu numeri e booleani.

```python
import os

percorso = os.environ.get('RUBRICA_DB', 'rubrica.db')
print(percorso)
try:
    os.environ['RUBRICA_DB']
except KeyError as errore:
    print('manca', errore)
```

```uscita
rubrica.db
manca 'RUBRICA_DB'
```

## Impostare una variabile d’ambiente {#os-environ-imposta}
sintassi: os.environ['NOME'] = 'valore'
cosa: L’assegnazione vale per il programma e per i processi che lancia; non modifica l’ambiente del terminale da cui è partito.
cerca: os.environ putenv impostare variabile ambiente figlio processo subprocess
concetto: processo.imposta-ambiente
livello: base

```python
import os
import subprocess
import sys

os.environ['RUBRICA_DB'] = 'prova.db'
figlio = 'import os; print(os.environ["RUBRICA_DB"])'
esito = subprocess.run([sys.executable, '-c', figlio], capture_output=True, text=True)
print(esito.stdout.strip())
```

```uscita
prova.db
```

## Sapere su che sistema gira il programma {#os-sistema}
sintassi: platform.system()  ·  sys.platform  ·  os.name
cosa: `platform.system()` restituisce `Windows`, `Linux` o `Darwin`; `sys.platform` e `os.name` danno forme più brevi per i controlli nel codice.
cerca: platform sys.platform os.name sistema operativo windows linux macos rilevare
concetto: processo.sistema
livello: base
uscita: varia

```python
import os
import platform
import sys

print(platform.system(), sys.platform, os.name)
```

## Leggere le opzioni con argparse {#argparse-base}
sintassi: parser = argparse.ArgumentParser(); parser.add_argument(…); parser.parse_args()
cosa: `argparse` definisce argomenti posizionali e opzioni (`--citta`, `-v`), li legge da `sys.argv`, e genera da solo `--help` e i messaggi d’errore.
cerca: argparse argomenti riga di comando opzioni flag parse_args ArgumentParser cli getopt
concetto: processo.argomenti-analizza
livello: medio
vedi: py.argparse-tipi, py.argparse-sottocomandi, py.argparse-help, py.argparse-obbligatoria

Qui `parse_args` riceve una lista per mostrare il risultato; nel programma vero lascia vuoto e usa gli argomenti reali.

```python
import argparse

parser = argparse.ArgumentParser(description='Cerca nella rubrica')
parser.add_argument('nome', help='nome da cercare')
parser.add_argument('--citta', default='Roma', help='città del contatto')
parser.add_argument('-v', '--verboso', action='store_true')
argomenti = parser.parse_args(['Anna', '--citta', 'Milano', '-v'])
print(argomenti.nome, argomenti.citta, argomenti.verboso)
```

```uscita
Anna Milano True
```

## Convertire e limitare gli argomenti {#argparse-tipi}
sintassi: add_argument('--minuti', type=int, choices=[…], nargs='*')
cosa: `type` converte il testo (`int`, `float`, `Path`), `choices` limita i valori ammessi, `nargs='*'` raccoglie più valori in una lista.
cerca: argparse type choices nargs int lista argomenti validazione default
livello: medio
vedi: py.argparse-base

Un valore non valido fa terminare il programma con un messaggio di errore e codice 2.

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument('--minuti', type=int, default=0)
parser.add_argument('--gruppo', choices=['Famiglia', 'Amici', 'Lavoro'])
parser.add_argument('file', nargs='*')
a = parser.parse_args(['--minuti', '12', '--gruppo', 'Amici', 'a.txt', 'b.txt'])
print(a.minuti + 1, a.gruppo, a.file)
```

```uscita
13 Amici ['a.txt', 'b.txt']
```

## Eseguire un comando esterno {#subprocess-run}
sintassi: subprocess.run([programma, argomento, …])
cosa: `run` lancia un programma e aspetta che finisca; gli argomenti vanno in una lista, senza passare dalla shell.
cerca: subprocess run eseguire comando esterno programma processo shell lanciare os.system comando shell
concetto: processo.esegui-comando
livello: base
vedi: py.subprocess-output, py.subprocess-esito, py.subprocess-timeout, py.subprocess-popen, py.asyncio-subprocess

Evita `shell=True` con testi che vengono dall’utente: permette di iniettare comandi.

```python
import subprocess
import sys

subprocess.run([sys.executable, '-c', 'print("eseguito dal figlio")'])
print('fine')
```

```uscita
eseguito dal figlio
fine
```

## Catturare l’output di un comando {#subprocess-output}
sintassi: subprocess.run(…, capture_output=True, text=True).stdout
cosa: Con `capture_output=True` l’output non va a video ma nel risultato: `stdout` e `stderr` sono testi se aggiungi `text=True`.
cerca: capture_output stdout stderr catturare output comando subprocess text
concetto: processo.cattura-output
livello: base

```python
import subprocess
import sys

esito = subprocess.run([sys.executable, '-c', 'print("ciao")'], capture_output=True, text=True)
print(esito.stdout.strip(), esito.returncode)
```

```uscita
ciao 0
```

## Controllare il codice di uscita {#subprocess-esito}
sintassi: risultato.returncode   ·   subprocess.run(…, check=True)
cosa: `returncode` vale 0 se il comando è riuscito; con `check=True` un codice diverso da zero solleva `CalledProcessError`.
cerca: returncode check CalledProcessError codice uscita exit status errore comando
concetto: processo.codice-uscita
livello: base

```python
import subprocess
import sys

esito = subprocess.run([sys.executable, '-c', 'raise SystemExit(3)'])
print(esito.returncode)
try:
    subprocess.run([sys.executable, '-c', 'raise SystemExit(1)'], check=True)
except subprocess.CalledProcessError as errore:
    print('fallito con codice', errore.returncode)
```

```uscita
3
fallito con codice 1
```

## Cercare il primo risultato con re.search {#re-search}
sintassi: re.search(modello, testo)
cosa: `search` cerca il modello in qualunque punto del testo e restituisce un oggetto con `group()` e `start()`, oppure `None`.
cerca: re search regex espressione regolare trovare primo match group start
concetto: regex.trova-primo
livello: base
vedi: py.re-match, py.re-finditer

Il modello va in una stringa raw `r'…'`, così le barre rovesciate restano intatte.

```python
import re

testo = 'Chiama Anna al 333 000 0101 oppure Marco al 333 000 0102'
trovato = re.search(r'\d{3} \d{3} \d{4}', testo)
print(trovato.group(), trovato.start())
print(re.search(r'Paolo', testo))
```

```uscita
333 000 0101 15
None
```

## Verificare che tutto il testo corrisponda {#re-fullmatch}
sintassi: re.fullmatch(modello, testo)
cosa: `fullmatch` ha successo solo se l’intero testo rispetta il modello, ed è la forma giusta per validare un input.
cerca: fullmatch match validare input corrisponde intero testo regex verifica
concetto: regex.corrisponde
livello: base

`re.match` controlla solo l’inizio, `re.search` qualunque punto: per una validazione completa usa `fullmatch`.

```python
import re

for valore in ['333 000 0101', '333 000 0101 extra']:
    valido = re.fullmatch(r'\d{3} \d{3} \d{4}', valore) is not None
    print(valore, valido)
```

```uscita
333 000 0101 True
333 000 0101 extra False
```

## Trovare tutte le corrispondenze {#re-findall}
sintassi: re.findall(modello, testo)
cosa: `findall` restituisce la lista di tutte le corrispondenze; se il modello ha gruppi restituisce i gruppi, `finditer` dà gli oggetti completi.
cerca: findall finditer tutte corrispondenze regex lista occorrenze numeri
concetto: regex.trova-tutti
livello: base
vedi: py.re-finditer

```python
import re

testo = 'Chiama Anna al 333 000 0101 oppure Marco al 333 000 0102'
print(re.findall(r'\d{3} \d{3} \d{4}', testo))
print(re.findall(r'[A-Z][a-z]+', testo))
```

```uscita
['333 000 0101', '333 000 0102']
['Chiama', 'Anna', 'Marco']
```

## Estrarre parti con i gruppi {#re-gruppi}
sintassi: re.match(r'(?P<nome>…)', testo).group('nome')
cosa: Le parentesi catturano parti del testo; `(?P<nome>…)` le chiama per nome e `groupdict()` le restituisce come dizionario.
cerca: gruppi cattura group groupdict named group parentesi regex estrarre
concetto: regex.gruppi
livello: medio
vedi: py.re-gruppo-assente

```python
import re

riga = 'Anna Bianchi <anna@example.com>'
m = re.match(r'(?P<nome>\w+) (?P<cognome>\w+) <(?P<email>[^>]+)>', riga)
print(m.group('nome'), m.group(2), m.groupdict()['email'])
print(m.groups())
```

```uscita
Anna Bianchi anna@example.com
('Anna', 'Bianchi', 'anna@example.com')
```

## Sostituire con un’espressione regolare {#re-sub}
sintassi: re.sub(modello, sostituzione, testo)
cosa: `sub` sostituisce ogni corrispondenza; nella sostituzione `\1` richiama un gruppo, oppure puoi passare una funzione che riceve la corrispondenza.
cerca: sub sostituire replace regex funzione gruppo backreference mascherare
concetto: regex.sostituisci
livello: medio
vedi: py.re-sub-nomi, py.re-subn

```python
import re

testo = 'Chiama 333 000 0101 o 333 000 0102'
print(re.sub(r'\d{3} \d{3} (\d{4})', r'XXX XXX \1', testo))
print(re.sub(r'\d+', lambda m: str(int(m.group()) * 2), 'a1 b20'))
```

```uscita
Chiama XXX XXX 0101 o XXX XXX 0102
a2 b40
```

## Preparare un’espressione da riusare {#re-compile}
sintassi: modello = re.compile(r'…', re.IGNORECASE)
cosa: `compile` prepara il modello una volta sola: si riusa con `.search`, `.findall` e `.sub`, e accetta opzioni come `re.IGNORECASE`.
cerca: compile re.compile riusare modello flags IGNORECASE MULTILINE prestazioni
concetto: regex.compila
livello: medio
vedi: py.re-verbose

```python
import re

telefono = re.compile(r'\d{3} \d{3} \d{4}')
for riga in ['Anna 333 000 0101', 'Luca senza telefono']:
    print(bool(telefono.search(riga)))
```

```uscita
True
False
```

## Mandare a capo un testo lungo con textwrap {#textwrap-fill}
sintassi: textwrap.fill(testo, width=n)  ·  textwrap.shorten(testo, width=n)
cosa: `fill` spezza il testo in righe di al massimo `width` caratteri; `shorten` lo accorcia a una riga sola, aggiungendo un segnaposto.
cerca: textwrap fill wrap shorten a capo larghezza righe accorciare dedent
livello: medio
vedi: py.str-accorcia

`textwrap.dedent` toglie l’indentazione comune da un testo su più righe.

```python
import textwrap

testo = 'La rubrica contiene otto contatti divisi in tre gruppi: Famiglia, Amici e Lavoro.'
print(textwrap.fill(testo, width=30))
print(textwrap.shorten(testo, width=30, placeholder='…'))
```

```uscita
La rubrica contiene otto
contatti divisi in tre gruppi:
Famiglia, Amici e Lavoro.
La rubrica contiene otto…
```

## Generare un identificatore unico con uuid {#uuid-base}
sintassi: uuid.uuid4()  ·  uuid.uuid5(spazio_nomi, nome)
cosa: `uuid4` crea un identificatore casuale di 36 caratteri; `uuid5` ne ricava uno sempre uguale a partire da un nome.
cerca: uuid uuid4 uuid5 identificatore unico id casuale guid univoco
concetto: sicurezza.uuid
livello: base
vedi: py.ricetta-uuid, py.secrets-token

```python
import uuid

print(len(str(uuid.uuid4())))
print(uuid.uuid5(uuid.NAMESPACE_DNS, 'example.com'))
```

```uscita
36
cfbff0d1-9375-5685-968c-48ce8b15ae17
```

## Calcolare l’hash di un testo {#hashlib-sha256}
sintassi: hashlib.sha256(byte).hexdigest()
cosa: Un hash è un’impronta di lunghezza fissa: lo stesso contenuto dà sempre lo stesso risultato, e dal risultato non si risale al contenuto.
cerca: hashlib sha256 hash impronta checksum md5 sha1 hexdigest integrità sha1 md5 crittografia
concetto: sicurezza.hash
livello: base
vedi: py.hashlib-password, py.io-hash-file

Il testo va convertito in byte con `.encode()`. `md5` e `sha1` non sono più sicuri per scopi di sicurezza.

```python
import hashlib

print(hashlib.sha256('ciao'.encode()).hexdigest())
```

```uscita
b133a0c0e9bee3be20163d2ad31d6248db292aa6dcb1ee087a2aa50e0fc75ae2
```

## Salvare una password in modo sicuro {#hashlib-password}
sintassi: hashlib.pbkdf2_hmac('sha256', password, sale, iterazioni)
cosa: Una password si salva come hash lento con un sale casuale: `pbkdf2_hmac` (o `scrypt`) rende costosi i tentativi a forza bruta.
cerca: password hash pbkdf2 scrypt sale salt iterazioni autenticazione compare_digest
concetto: sicurezza.hash-password
livello: medio
vedi: py.hashlib-sha256

Salva insieme sale e hash; per confrontare usa `hmac.compare_digest`, non `==`.

```python
import hashlib
import hmac
import secrets

sale = secrets.token_bytes(16)
salvato = hashlib.pbkdf2_hmac('sha256', b'segreto', sale, 600_000)
tentativo = hashlib.pbkdf2_hmac('sha256', b'segreto', sale, 600_000)
print(len(salvato), hmac.compare_digest(salvato, tentativo))
```

```uscita
32 True
```

## Firmare un messaggio con HMAC {#hmac-firma}
sintassi: hmac.new(chiave, messaggio, 'sha256').hexdigest()
cosa: Una firma HMAC prova che il messaggio viene da chi conosce la chiave segreta e che non è stato modificato.
cerca: hmac firma messaggio chiave segreta autenticità webhook compare_digest
concetto: sicurezza.firma-hmac
livello: medio
vedi: py.hashlib-sha256

```python
import hmac

chiave = b'chiave'
firma = hmac.new(chiave, b'messaggio', 'sha256').hexdigest()
nuova = hmac.new(chiave, b'messaggio', 'sha256').hexdigest()
print(firma[:16], hmac.compare_digest(firma, nuova))
```

```uscita
23f56a9904c3db27 True
```

## Generare un token casuale sicuro {#secrets-token}
sintassi: secrets.token_hex(n)  ·  secrets.token_urlsafe(n)
cosa: Il modulo `secrets` usa il generatore casuale del sistema operativo, adatto a token e password; `random` non lo è.
cerca: secrets token_hex token_urlsafe token casuale sicuro sessione reset password api key
concetto: sicurezza.token-casuale
livello: base
vedi: py.secrets-password

Il numero indica i byte casuali: `token_hex(16)` produce 32 caratteri.

```python
import secrets

print(len(secrets.token_hex(16)))
print(len(secrets.token_urlsafe(16)))
```

```uscita
32
22
```

## Codificare in Base64 {#base64-base}
sintassi: base64.b64encode(byte)  ·  base64.b64decode(testo)
cosa: Base64 trasforma dati binari in testo ASCII e viceversa; non è una cifratura, chiunque può decodificarlo.
cerca: base64 b64encode b64decode codifica ascii allegato urlsafe
concetto: sicurezza.base64
livello: base

Per indirizzi e nomi di file usa `urlsafe_b64encode`, che evita `+` e `/`.

```python
import base64

codificato = base64.b64encode('ciao rubrica'.encode()).decode()
print(codificato)
print(base64.b64decode(codificato).decode())
```

```uscita
Y2lhbyBydWJyaWNh
ciao rubrica
```

## Copiare un oggetto cambiando un campo {#copy-replace}
sintassi: copy.replace(oggetto, campo=valore)
cosa: `copy.replace` crea una copia modificando solo i campi indicati; funziona con dataclass, tuple nominate e oggetti di data e ora.
cerca: copy replace copia modificare campo dataclass namedtuple datetime 3.13
livello: medio
da: Python 3.13
vedi: py.dataclass-asdict

`dataclasses.replace` fa lo stesso solo per le dataclass. Per copie di liste e dizionari annidati resta `copy.deepcopy`.

```python
import copy
from dataclasses import dataclass

@dataclass
class Contatto:
    nome: str
    citta: str

anna = Contatto('Anna', 'Roma')
print(copy.replace(anna, citta='Milano'))
print(anna)
```

```uscita
Contatto(nome='Anna', citta='Milano')
Contatto(nome='Anna', citta='Roma')
```

## Stampare strutture annidate in modo leggibile {#pprint-base}
sintassi: pprint.pprint(oggetto, width=80)
cosa: `pprint` stampa dizionari e liste annidati su più righe, con le chiavi ordinate, quando non stanno nella larghezza indicata.
cerca: pprint pretty print stampa leggibile dizionario annidato json indentare width
livello: base

Per ottenere il testo invece di stamparlo c’è `pprint.pformat`.

```python
from pprint import pprint

contatto = {'nome': 'Anna', 'gruppi': ['Famiglia', 'Amici', 'Lavoro'], 'telefono': '333 000 0101'}
pprint(contatto, width=40)
```

```uscita
{'gruppi': ['Famiglia',
            'Amici',
            'Lavoro'],
 'nome': 'Anna',
 'telefono': '333 000 0101'}
```

## Spezzare un comando come farebbe la shell {#shlex-split}
sintassi: shlex.split(testo)  ·  shlex.quote(testo)
cosa: `split` divide una riga di comando rispettando virgolette e spazi; `quote` mette un testo tra apici in modo sicuro per la shell.
cerca: shlex split quote comando shell virgolette argomenti parse riga comando
livello: medio

```python
import shlex

print(shlex.split("cp 'file con spazi.txt' dest"))
print(shlex.quote('file con spazi.txt'))
```

```uscita
['cp', 'file con spazi.txt', 'dest']
'file con spazi.txt'
```

## Generare una password casuale {#secrets-password}
sintassi: ''.join(secrets.choice(alfabeto) for _ in range(n))
cosa: Scegli ogni carattere con `secrets.choice` da un alfabeto (`string.ascii_letters`, `string.digits`, `string.punctuation`): è casuale in modo sicuro, a differenza di `random`.
cerca: password casuale generare secrets choice string ascii_letters digits punctuation
livello: base
vedi: py.secrets-token, py.random-choice

Per avere almeno un carattere di ogni tipo, scegline prima uno per gruppo e completa con il resto.

```python
import secrets
import string

alfabeto = string.ascii_letters + string.digits
password = ''.join(secrets.choice(alfabeto) for _ in range(12))
print(len(password), all(c in alfabeto for c in password))
print(string.digits, string.ascii_lowercase)
```

```uscita
12 True
0123456789 abcdefghijklmnopqrstuvwxyz
```
