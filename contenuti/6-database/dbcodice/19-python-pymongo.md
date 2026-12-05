---
argomento: python-pymongo
titolo: Python con MongoDB (PyMongo)
intro: Il driver PyMongo eseguito su un server MongoDB vero: connessione, inserimenti, letture, aggiornamenti, upsert, pagine, aggregazioni, date, errori e oggetti Python.
---

## Collegarsi a MongoDB {#py-mongo-connetti}
sintassi: MongoClient(uri) · client.get_default_database() · client['database']['collezione']
cosa: `MongoClient` gestisce un insieme di connessioni. `get_default_database()` usa il database scritto nell’indirizzo; `admin.command('ping')` verifica che il server risponda.
cerca: pymongo MongoClient connect uri database collezione ping MONGODB_URI collegarsi connettersi get_default_database
concetto: dbcodice.connetti
livello: base
vedi: dbcodice.node-mongo-connetti, dbcodice.py-pg-apri, mongo.pymongo-inserisci

Il client si crea una volta per programma e si riusa: non aprirne uno a ogni richiesta. L’indirizzo, con le credenziali, sta in una variabile d’ambiente.

```python
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
print(client.admin.command('ping')['ok'])
print(type(client.get_default_database()).__name__)
client.close()
```

```uscita
1.0
Database
```

## Inserire un documento {#py-mongo-inserisci}
sintassi: collezione.insert_one(dizionario) · risultato.inserted_id
cosa: `insert_one` salva il dizionario e restituisce un risultato con `inserted_id`, l’`_id` generato (un `ObjectId`). La collezione nasce al primo inserimento.
cerca: insert_one inserted_id ObjectId acknowledged inserire documento scrivere dizionario collezione
concetto: dbcodice.inserisci
livello: base
vedi: mongo.pymongo-inserisci, dbcodice.node-mongo-inserisci, dbcodice.py-pg-inserisci

PyMongo aggiunge la chiave `_id` al dizionario che hai passato: riusandolo per un secondo inserimento ottieni un errore di chiave duplicata.

```python prepara
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
contatti = client.get_default_database()['contatti']
```

```python
risultato = contatti.insert_one({'nome': 'Chiara', 'cognome': 'Neri', 'citta': 'Padova'})
print(type(risultato.inserted_id).__name__, risultato.acknowledged)
client.close()
```

```uscita
ObjectId True
```

## Inserire molti documenti insieme {#py-mongo-blocchi}
sintassi: collezione.insert_many([doc1, doc2, …], ordered=False) · risultato.inserted_ids
cosa: `insert_many` manda tutti i documenti in un solo comando. Con `ordered=False` continua anche se uno fallisce; `inserted_ids` elenca gli `_id` entrati.
cerca: insert_many bulk batch molti documenti ordered inserted_ids importare caricare dati lista
concetto: dbcodice.inserisci-blocchi
livello: medio
vedi: dbcodice.node-mongo-blocchi, dbcodice.py-pg-blocchi

Per file molto grandi dividi la lista in blocchi di qualche migliaio: una lista enorme occupa memoria inutilmente.

```python prepara
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
contatti = client.get_default_database()['contatti']
```

```python
nuovi = [{'nome': 'Marta', 'citta': 'Roma'}, {'nome': 'Nicola', 'citta': 'Milano'}, {'nome': 'Olga', 'citta': 'Torino'}]
risultato = contatti.insert_many(nuovi, ordered=False)
print(len(risultato.inserted_ids), 'documenti inseriti')
client.close()
```

```uscita
3 documenti inseriti
```

## Leggere documenti con un filtro {#py-mongo-leggi}
sintassi: collezione.find(filtro, proiezione).sort('campo').limit(n) · collezione.find_one(filtro)
cosa: `find` restituisce un cursore da scorrere o trasformare in lista; `sort` e `limit` si aggiungono in catena. `find_one` restituisce un solo dizionario oppure `None`.
cerca: find find_one filtro proiezione sort limit cursore leggere documenti None
concetto: dbcodice.interroga
livello: base
vedi: mongo.pymongo-find, dbcodice.node-mongo-leggi, dbcodice.py-pg-tutte

La proiezione `{'_id': 0, 'nome': 1}` sceglie i campi: l’`_id` arriva sempre, se non lo escludi.

```python prepara
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
contatti = client.get_default_database()['contatti']
contatti.insert_many([
    {'nome': 'Anna', 'citta': 'Roma'}, {'nome': 'Marco', 'citta': 'Milano'},
    {'nome': 'Giulia', 'citta': 'Torino'}, {'nome': 'Luca', 'citta': 'Milano'},
])
```

```python
milanesi = contatti.find({'citta': 'Milano'}, {'_id': 0, 'nome': 1}).sort('nome')
print([c['nome'] for c in milanesi])
print(contatti.find_one({'nome': 'Anna'})['citta'], contatti.find_one({'nome': 'Zoe'}))
client.close()
```

```uscita
['Luca', 'Marco']
Roma None
```

## Aggiornare un documento {#py-mongo-aggiorna}
sintassi: collezione.update_one(filtro, {'$set': {…}}) · risultato.matched_count, modified_count
cosa: `update_one` modifica il primo documento trovato. `matched_count` dice quanti ne ha trovati, `modified_count` quanti sono cambiati davvero: un valore identico non conta come modifica.
cerca: update_one update_many $set $inc matched_count modified_count aggiornare modificare documento
concetto: dbcodice.aggiorna
livello: base
vedi: dbcodice.node-mongo-aggiorna, dbcodice.py-pg-aggiorna

Senza un operatore come `$set` PyMongo rifiuta il comando: ti evita di sostituire per sbaglio l’intero documento.

```python prepara
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
contatti = client.get_default_database()['contatti']
contatti.insert_one({'nome': 'Sara', 'citta': None})
```

```python
for _ in range(2):
    esito = contatti.update_one({'nome': 'Sara'}, {'$set': {'citta': 'Napoli'}})
    print(esito.matched_count, esito.modified_count)
client.close()
```

```uscita
1 1
1 0
```

## Eliminare documenti {#py-mongo-elimina}
sintassi: collezione.delete_one(filtro) · collezione.delete_many(filtro) · risultato.deleted_count
cosa: `delete_one` toglie il primo documento che corrisponde, `delete_many` tutti. `deleted_count` dice quanti. Con il filtro vuoto `{}`, `delete_many` svuota la collezione.
cerca: delete_one delete_many deleted_count eliminare cancellare documenti rimuovere filtro
concetto: dbcodice.elimina
livello: base
vedi: dbcodice.node-mongo-elimina, dbcodice.py-pg-elimina

```python prepara
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
contatti = client.get_default_database()['contatti']
contatti.insert_many([
    {'nome': 'Anna', 'citta': 'Roma'}, {'nome': 'Marco', 'citta': 'Milano'},
    {'nome': 'Luca', 'citta': 'Milano'}, {'nome': 'Sara', 'citta': None},
])
```

```python
uno = contatti.delete_one({'nome': 'Sara'})
molti = contatti.delete_many({'citta': 'Milano'})
print(uno.deleted_count, molti.deleted_count, contatti.count_documents({}))
client.close()
```

```uscita
1 2 1
```

## Inserire oppure aggiornare con upsert {#py-mongo-upsert}
sintassi: collezione.update_one(filtro, {'$set': …, '$inc': …}, upsert=True)
cosa: Con `upsert=True`, se nessun documento corrisponde al filtro ne viene creato uno che unisce filtro e modifiche. `upserted_id` vale `None` quando il documento esisteva già.
cerca: upsert update_one upserted_id $inc $setOnInsert inserisci o aggiorna find_one_and_update
concetto: dbcodice.upsert
livello: medio
vedi: mongo.upsert, dbcodice.node-mongo-upsert, dbcodice.py-pg-upsert

`$setOnInsert` imposta un campo solo alla creazione, per esempio la data di iscrizione.

```python prepara
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
iscritti = client.get_default_database()['iscritti']
```

```python
filtro = {'email': 'anna@example.com'}
for _ in range(2):
    esito = iscritti.update_one(filtro, {'$set': {'nome': 'Anna'}, '$inc': {'visite': 1}}, upsert=True)
    print(esito.upserted_id is not None)
print(iscritti.find_one(filtro)['visite'])
client.close()
```

```uscita
True
False
2
```

## Leggere i risultati a pagine {#py-mongo-pagina}
sintassi: collezione.find().sort('_id').skip((pagina - 1) * n).limit(n) · count_documents({})
cosa: `skip` salta i documenti già visti, `limit` prende i successivi, `count_documents` dà il totale per calcolare le pagine. Ordina sempre, altrimenti le pagine possono ripetersi.
cerca: paginazione pagination skip limit count_documents pagina successiva sort ordine
concetto: dbcodice.pagina
livello: base
vedi: mongo.ricetta-paginare, dbcodice.node-mongo-pagina, dbcodice.py-pg-pagina

Con tante pagine `skip` rallenta: ripartire dall’ultimo `_id` letto (`{'_id': {'$gt': ultimo}}`) costa sempre uguale.

```python prepara
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
contatti = client.get_default_database()['contatti']
contatti.insert_many([{'nome': nome} for nome in ['Anna', 'Marco', 'Giulia', 'Luca', 'Sara']])
```

```python
def pagina(numero, grandezza=2):
    documenti = contatti.find().sort('_id').skip((numero - 1) * grandezza).limit(grandezza)
    return [documento['nome'] for documento in documenti]


print(pagina(1), pagina(3), contatti.count_documents({}))
client.close()
```

```uscita
['Anna', 'Marco'] ['Sara'] 5
```

## Raggruppare e contare con aggregate {#py-mongo-aggregazione}
sintassi: collezione.aggregate([{'$match': …}, {'$group': …}, {'$sort': …}])
cosa: `aggregate` esegue una pipeline di fasi nel server: `$match` filtra, `$group` raggruppa e calcola, `$sort` ordina. Arrivano solo i risultati, non tutti i documenti.
cerca: aggregate pipeline $group $match $sort $sum conteggio raggruppare totale statistiche
concetto: dbcodice.aggregazione
livello: medio
vedi: dbcodice.node-mongo-aggregazione, dbcodice.py-pg-conta

Il raggruppamento usa `_id` come chiave del gruppo: per raggruppare su un campo scrivi `'_id': '$citta'`, con il dollaro.

```python prepara
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
contatti = client.get_default_database()['contatti']
contatti.insert_many([
    {'nome': 'Anna', 'citta': 'Roma'}, {'nome': 'Marco', 'citta': 'Milano'}, {'nome': 'Giulia', 'citta': 'Torino'},
    {'nome': 'Luca', 'citta': 'Milano'}, {'nome': 'Sara', 'citta': None},
])
```

```python
righe = contatti.aggregate([
    {'$match': {'citta': {'$ne': None}}},
    {'$group': {'_id': '$citta', 'n': {'$sum': 1}}},
    {'$sort': {'n': -1, '_id': 1}},
])
print([(riga['_id'], riga['n']) for riga in righe])
client.close()
```

```uscita
[('Milano', 2), ('Roma', 1), ('Torino', 1)]
```

## Salvare e cercare per date {#py-mongo-date}
sintassi: {'giorno': datetime(2027, 6, 10)} · find({'giorno': {'$gte': da, '$lt': a}})
cosa: Un `datetime` Python è salvato come data vera (BSON). In lettura PyMongo restituisce `datetime` senza fuso orario, in UTC, a meno che crei il client con `tz_aware=True`.
cerca: datetime date data BSON ISODate intervallo $gte $lt tz_aware fuso giorno
concetto: dbcodice.date
livello: medio
vedi: dbcodice.node-mongo-date, dbcodice.py-sqlite-date, dbcodice.py-pg-tipi

Usa sempre `datetime`, non `date`: PyMongo non salva oggetti `date` puri e lancia `InvalidDocument`.

```python prepara
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
chiamate = client.get_default_database()['chiamate']
```

```python
from datetime import datetime

giorni = [datetime(2027, 5, 3), datetime(2027, 6, 10), datetime(2027, 6, 11), datetime(2027, 7, 1)]
chiamate.insert_many([{'giorno': giorno, 'minuti': 5 + i} for i, giorno in enumerate(giorni)])
giugno = chiamate.find({'giorno': {'$gte': datetime(2027, 6, 1), '$lt': datetime(2027, 7, 1)}}).sort('giorno')
print([documento['giorno'].isoformat() for documento in giugno])
client.close()
```

```uscita
['2027-06-10T00:00:00', '2027-06-11T00:00:00']
```

## Riconoscere il valore duplicato {#py-mongo-vincolo}
sintassi: create_index('campo', unique=True) · except DuplicateKeyError as errore: errore.code
cosa: Un indice `unique` fa rifiutare i valori ripetuti con `DuplicateKeyError`, codice `11000`; `errore.details['keyPattern']` dice su quale campo. È il vincolo `UNIQUE` di MongoDB.
cerca: unique index DuplicateKeyError 11000 E11000 keyPattern details vincolo duplicato pymongo.errors
concetto: dbcodice.vincolo
livello: medio
vedi: mongo.insert-duplicato, dbcodice.node-mongo-vincolo, dbcodice.py-pg-vincolo

Senza indice unico MongoDB accetta qualsiasi duplicato: l’unico vincolo automatico è sull’`_id`.

```python prepara
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
contatti = client.get_default_database()['contatti']
```

```python
from pymongo.errors import DuplicateKeyError

contatti.create_index('email', unique=True)
contatti.insert_one({'nome': 'Anna', 'email': 'anna@example.com'})
try:
    contatti.insert_one({'nome': 'Anna 2', 'email': 'anna@example.com'})
except DuplicateKeyError as errore:
    print(errore.code, list(errore.details['keyPattern']))
client.close()
```

```uscita
11000 ['email']
```

## Gestire un server non raggiungibile {#py-mongo-errore}
sintassi: MongoClient(uri, serverSelectionTimeoutMS=2000) · except ServerSelectionTimeoutError
cosa: Se nessun server risponde, PyMongo riprova per `serverSelectionTimeoutMS` (30 secondi di default) e poi lancia `ServerSelectionTimeoutError`. Abbassa il tempo per accorgertene subito.
cerca: ServerSelectionTimeoutError timeout server non raggiungibile connessione rifiutata errore pymongo.errors
concetto: dbcodice.errore
livello: medio
vedi: dbcodice.node-mongo-errore, dbcodice.py-pg-errore

PyMongo si collega solo quando serve: il `MongoClient(...)` non fallisce mai, l’errore arriva alla prima operazione.

```python
from pymongo import MongoClient
from pymongo.errors import ServerSelectionTimeoutError

client = MongoClient('mongodb://127.0.0.1:1', serverSelectionTimeoutMS=300)
try:
    client.admin.command('ping')
except ServerSelectionTimeoutError as errore:
    print(type(errore).__name__)
```

```uscita
ServerSelectionTimeoutError
```

## Trasformare i documenti in oggetti Python {#py-mongo-oggetti}
sintassi: Contatto(**documento) con find({}, {'_id': 0})
cosa: I documenti arrivano come dizionari, senza tipi e con campi che possono mancare. `Contatto(**documento)` li trasforma in dataclass: un campo assente prende il valore predefinito.
cerca: dataclass mapping dizionario oggetto modello documento campo mancante converti entity
concetto: dbcodice.mappa-oggetti
livello: medio
vedi: dbcodice.node-mongo-tipi, dbcodice.py-sqlite-oggetti

Il filtro `{'_id': 0}` toglie l’`_id`, che la classe non ha: un campo in più nel documento darebbe `TypeError`. Per un controllo più forte dei tipi usa Pydantic.

```python prepara
import os

from pymongo import MongoClient

client = MongoClient(os.environ['MONGODB_URI'])
contatti = client.get_default_database()['contatti']
contatti.insert_many([{'nome': 'Anna', 'citta': 'Roma'}, {'nome': 'Sara'}])
```

```python
from dataclasses import dataclass


@dataclass
class Contatto:
    nome: str
    citta: str | None = None


for documento in contatti.find({}, {'_id': 0}).sort('nome'):
    print(Contatto(**documento))
client.close()
```

```uscita
Contatto(nome='Anna', citta='Roma')
Contatto(nome='Sara', citta=None)
```
