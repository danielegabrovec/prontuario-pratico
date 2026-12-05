---
argomento: ricette
titolo: Ricette pronte
intro: Le cose che si cercano più spesso in Python, ognuna completa e da copiare.
---

## Leggere un numero in sicurezza {#ricetta-leggi-numero}
sintassi: try: int(testo) except ValueError: …
cosa: Converte un testo in intero e, se non è un numero, restituisce un valore di riserva invece di fermare il programma.
cerca: input utente validare conversione int ValueError parse numero sbagliato tryparse isdigit
concetto: numero.valido
livello: base
vedi: py.variabile-testo-numero, py.eccezione-cattura

`int()` accetta gli spazi ai bordi e il segno, ma rifiuta i decimali come `'3.5'`: per quelli usa `float()`.

```python
def leggi_intero(testo, predefinito=None):
    try:
        return int(testo)
    except ValueError:
        return predefinito

print(leggi_intero(' 42 '), leggi_intero('4x2'), leggi_intero('', 0))
```

```uscita
42 None 0
```

## Contare le parole di un testo {#ricetta-conta-parole}
sintassi: Counter(testo.split()).most_common(n)
cosa: Spezza il testo in parole e conta quante volte compare ognuna, dalla più frequente.
cerca: frequenza word count Counter most_common istogramma occorrenze split
livello: base
vedi: py.conta-occorrenze

```python
from collections import Counter

testo = 'il gatto e il cane e il topo'
conteggio = Counter(testo.split())
for parola, n in conteggio.most_common(3):
    print(parola, n)
```

```uscita
il 3
e 2
gatto 1
```

## Ordinare un dizionario per valore {#ricetta-ordina-dizionario}
sintassi: dict(sorted(d.items(), key=lambda c: c[1], reverse=True))
cosa: Ordina le coppie chiave-valore secondo il valore e ricostruisce un dizionario che mantiene quell’ordine.
cerca: classifica sort dict valore items lambda ordinare per punteggio decrescente
concetto: mappa.ordinata
livello: base

Da Python 3.7 i dizionari ricordano l’ordine di inserimento, quindi il risultato resta ordinato.

```python
punti = {'Anna': 82, 'Marco': 67, 'Giulia': 91}
classifica = dict(sorted(punti.items(), key=lambda coppia: coppia[1], reverse=True))
print(classifica)
```

```uscita
{'Giulia': 91, 'Anna': 82, 'Marco': 67}
```

## Raggruppare gli elementi per chiave {#ricetta-raggruppa}
sintassi: defaultdict(list)
cosa: Mette in una lista, per ogni chiave, tutti gli elementi che la condividono, senza controllare se la chiave esiste.
cerca: group by raggruppare defaultdict chiave categoria dizionario di liste
concetto: lista.raggruppa
livello: medio
vedi: py.itertools-groupby, py.dizionario-defaultdict

`defaultdict` non richiede che gli elementi siano ordinati; `groupby` sì.

```python
from collections import defaultdict

contatti = [('Anna', 'Roma'), ('Marco', 'Milano'), ('Davide', 'Roma')]
per_citta = defaultdict(list)
for nome, citta in contatti:
    per_citta[citta].append(nome)
print(dict(per_citta))
```

```uscita
{'Roma': ['Anna', 'Davide'], 'Milano': ['Marco']}
```

## Togliere gli accenti da un testo {#ricetta-togli-accenti}
sintassi: unicodedata.normalize('NFD', testo)
cosa: Scompone ogni lettera accentata in lettera più accento e scarta gli accenti, lasciando solo le lettere base.
cerca: unicodedata normalize NFD diacritici accenti rimuovere ascii combining
concetto: testo.senza-accenti
livello: medio

```python
import unicodedata

def senza_accenti(testo):
    scomposto = unicodedata.normalize('NFD', testo)
    return ''.join(c for c in scomposto if not unicodedata.combining(c))

print(senza_accenti('Perché è già più città'))
```

```uscita
Perche e gia piu citta
```

## Formattare un importo in euro all’italiana {#ricetta-euro-italiano}
sintassi: f'{importo:,.2f}'
cosa: Formatta con due decimali e scambia i separatori: punto per le migliaia, virgola per i decimali.
cerca: soldi valuta euro prezzo migliaia virgola decimali locale formato italiano
concetto: numero.formatta
livello: medio

Senza `locale.setlocale` il risultato non dipende dalle impostazioni del computer.

```python
def in_euro(importo):
    testo = f'{importo:,.2f}'
    return testo.replace(',', '_').replace('.', ',').replace('_', '.') + ' €'

print(in_euro(1234567.5))
print(in_euro(9.9))
```

```uscita
1.234.567,50 €
9,90 €
```

## Leggere un CSV in una lista di dizionari {#ricetta-csv-dizionari}
sintassi: csv.DictReader(file)
cosa: Legge un CSV usando la prima riga come nomi dei campi e restituisce una riga per volta come dizionario.
cerca: csv DictReader intestazione colonne tabella righe importare anteprima
concetto: formato.csv-leggi
livello: medio
vedi: py.csv-leggi

Con un file vero scrivi `open('rubrica.csv', newline='', encoding='utf-8')` al posto di `io.StringIO`.

```python
import csv
import io

dati = 'nome,citta\nAnna,Roma\nMarco,Milano\nGiulia,Torino\n'
righe = list(csv.DictReader(io.StringIO(dati)))
print(len(righe))
print(righe[:2])
```

```uscita
3
[{'nome': 'Anna', 'citta': 'Roma'}, {'nome': 'Marco', 'citta': 'Milano'}]
```

## Unire due liste in un dizionario {#ricetta-unisci-in-dizionario}
sintassi: dict(zip(chiavi, valori))
cosa: Abbina gli elementi delle due liste per posizione: i primi diventano le chiavi, i secondi i valori.
cerca: zip dict due liste coppie chiavi valori abbinare combinare
livello: base
vedi: py.dizionario-da-coppie, py.ciclo-zip

Se le liste hanno lunghezze diverse, `zip` si ferma alla più corta.

```python
nomi = ['Anna', 'Marco', 'Giulia']
citta = ['Roma', 'Milano', 'Torino']
rubrica = dict(zip(nomi, citta))
print(rubrica)
```

```uscita
{'Anna': 'Roma', 'Marco': 'Milano', 'Giulia': 'Torino'}
```

## Appiattire una lista di liste {#ricetta-appiattisci}
sintassi: list(chain.from_iterable(liste))
cosa: Trasforma una lista di liste in un’unica lista con tutti gli elementi, nell’ordine.
cerca: flatten appiattire annidata chain from_iterable liste di liste unire sottoliste chain.from_iterable
concetto: lista.appiattisci
livello: medio
vedi: py.comprensione-annidata

```python
from itertools import chain

gruppi = [['Anna', 'Marco'], ['Giulia'], ['Luca', 'Sara']]
print(list(chain.from_iterable(gruppi)))
print([nome for gruppo in gruppi for nome in gruppo])
```

```uscita
['Anna', 'Marco', 'Giulia', 'Luca', 'Sara']
['Anna', 'Marco', 'Giulia', 'Luca', 'Sara']
```

## Dividere una lista in blocchi {#ricetta-blocchi}
sintassi: [lista[i:i + n] for i in range(0, len(lista), n)]
cosa: Spezza una lista in sottoliste lunghe al massimo `n` elementi; l’ultima può essere più corta.
cerca: chunk dividere pagine batch gruppi fette paginazione spezzare
concetto: lista.pagina
livello: medio
vedi: py.itertools-batched

Da Python 3.12 esiste anche `itertools.batched(lista, n)`, che restituisce tuple.

```python
def blocchi(elementi, n):
    return [elementi[i:i + n] for i in range(0, len(elementi), n)]

print(blocchi([1, 2, 3, 4, 5, 6, 7], 3))
```

```uscita
[[1, 2, 3], [4, 5, 6], [7]]
```

## Controllare se una frase è un palindromo {#ricetta-palindromo}
sintassi: pulita == pulita[::-1]
cosa: Tiene solo lettere e cifre in minuscolo e confronta il testo con se stesso rovesciato.
cerca: palindroma frase rovesciata isalnum slicing simmetrica
livello: base

```python
def palindromo(frase):
    pulita = ''.join(c.lower() for c in frase if c.isalnum())
    return pulita == pulita[::-1]

print(palindromo('I topi non avevano nipoti'), palindromo('Python'))
```

```uscita
True False
```

## Ordinare dizionari per uno o più campi {#ricetta-ordina-campo}
sintassi: sorted(righe, key=itemgetter('campo1', 'campo2'))
cosa: Ordina una lista di dizionari per un campo e, a parità, per il successivo; `itemgetter` evita la lambda.
cerca: sort itemgetter operator ordinare record campo multiplo chiave composta
concetto: lista.ordina-per
livello: medio

```python
from operator import itemgetter

contatti = [
    {'nome': 'Marco', 'citta': 'Milano'},
    {'nome': 'Anna', 'citta': 'Roma'},
    {'nome': 'Davide', 'citta': 'Roma'},
]
for c in sorted(contatti, key=itemgetter('citta', 'nome')):
    print(c['citta'], c['nome'])
```

```uscita
Milano Marco
Roma Anna
Roma Davide
```

## Scrivere una data con il mese in italiano {#ricetta-data-mesi}
sintassi: f'{giorno.day} {MESI[giorno.month - 1]} {giorno.year}'
cosa: Compone la data con i nomi dei mesi presi da una lista, senza dipendere dalle impostazioni locali del sistema.
cerca: data italiana mese nome strftime locale formattare giorno
livello: base

`strftime('%B')` restituisce il nome del mese nella lingua del sistema, spesso in inglese.

```python
from datetime import date

MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
        'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']

giorno = date(2027, 5, 3)
print(f'{giorno.day} {MESI[giorno.month - 1]} {giorno.year}')
```

```uscita
3 maggio 2027
```

## Misurare quanto ci mette un codice {#ricetta-misura-tempo}
sintassi: time.perf_counter()
cosa: Legge un cronometro ad alta precisione prima e dopo il codice: la differenza sono i secondi trascorsi.
cerca: timer cronometro benchmark durata perf_counter tempo esecuzione lento profilare
concetto: data.misura-tempo
livello: base
uscita: varia

Per confrontare due versioni dello stesso codice, il modulo `timeit` ripete la prova molte volte.

```python
import time

inizio = time.perf_counter()
somma = sum(i * i for i in range(1_000_000))
durata = time.perf_counter() - inizio
print(f'{durata:.3f} secondi')
```

## Creare un identificatore unico {#ricetta-uuid}
sintassi: uuid.uuid4()
cosa: Genera un codice casuale di 36 caratteri con una probabilità di ripetizione praticamente nulla.
cerca: uuid guid id univoco identificatore casuale chiave generare
concetto: sicurezza.uuid
livello: base
vedi: py.uuid-base, py.secrets-token

```python
import uuid

codice = str(uuid.uuid4())
print(len(codice), codice.count('-'))
```

```uscita
36 4
```

## Trovare i valori ripetuti in una lista {#ricetta-doppioni}
sintassi: [x for x, n in Counter(lista).items() if n > 1]
cosa: Conta ogni valore e tiene solo quelli che compaiono più di una volta, nell’ordine della prima comparsa.
cerca: duplicati ripetuti doppioni trovare Counter più volte elementi doppi
livello: medio
vedi: py.togli-doppioni

```python
from collections import Counter

nomi = ['Anna', 'Marco', 'Anna', 'Luca', 'Marco']
doppi = [nome for nome, n in Counter(nomi).items() if n > 1]
print(doppi)
```

```uscita
['Anna', 'Marco']
```

## Trovare il record con il valore più alto {#ricetta-max-campo}
sintassi: max(righe, key=lambda r: r['campo'])
cosa: Restituisce l’intero elemento il cui campo è il più grande, non solo il valore del campo.
cerca: massimo record dizionario campo max key argmax migliore
livello: base

```python
chiamate = [
    {'nome': 'Anna', 'minuti': 12},
    {'nome': 'Giulia', 'minuti': 25},
    {'nome': 'Marco', 'minuti': 4},
]
piu_lunga = max(chiamate, key=lambda c: c['minuti'])
print(piu_lunga['nome'])
```

```uscita
Giulia
```

## Trasformare un titolo in uno slug per un indirizzo {#ricetta-slug}
sintassi: re.sub(r'[^a-z0-9]+', '-', testo).strip('-')
cosa: Toglie gli accenti, passa a minuscolo e sostituisce ogni gruppo di caratteri speciali con un trattino.
cerca: slug url permalink nome file sicuro trattini minuscolo normalizzare
concetto: testo.slug
livello: medio

```python
import re
import unicodedata

def slug(testo):
    base = unicodedata.normalize('NFD', testo.lower())
    base = ''.join(c for c in base if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+', '-', base).strip('-')

print(slug('Città & Perché: Roma 2027!'))
```

```uscita
citta-perche-roma-2027
```
