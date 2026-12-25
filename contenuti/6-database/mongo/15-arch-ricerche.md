---
argomento: arch-ricerche
titolo: Atlante dati · Creazione e ricerche
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Validare i documenti MongoDB {#arch-crea}
sintassi: create_collection
cosa: Applica un validatore alla raccolta nuova.
cerca: mongo database crea create_collection ricerche
livello: medio
prova: esegui

Usa numeri interi per codice e quantità. Il validatore rifiuta valori fuori limite anche quando il client non è il backend del laboratorio.

```python
def crea(db):
    db.create_collection("prodotti", validator={"$jsonSchema": {
        "bsonType": "object",
        "required": ["_id", "nome", "pezzi", "centesimi"],
        "properties": {
            "_id": {"bsonType": "int", "minimum": 1},
            "nome": {"bsonType": "string", "minLength": 1},
            "pezzi": {"bsonType": "int", "minimum": 0, "maximum": 1000000},
            "centesimi": {"bsonType": "int", "minimum": 0, "maximum": 100000000}
        }
    }})
```

## Creare indici per nome, scorta e testo {#arch-indicizza}
sintassi: create_index
cosa: Definisci un vincolo univoco e indici di ricerca distinti.
cerca: mongo database indicizza create_index ricerche
livello: medio
prova: esegui

La chiave normalizzata serve per il prefisso. L’indice di testo in italiano esegue una ricerca linguistica.

```python
def indicizza(c):
    c.create_index("nome", unique=True)
    c.create_index("chiave")
    c.create_index([("reparto", ASCENDING), ("pezzi", ASCENDING), ("_id", ASCENDING)])
    c.create_index([("nome", "text")], default_language="italian")
```

## Creare il documento di un prodotto {#arch-inserisci}
sintassi: insert_one
cosa: Prepara una copia con chiave normalizzata e identificativo numerico.
cerca: mongo database inserisci insert_one ricerche
livello: medio
prova: esegui

Il campo chiave va mantenuto allineato al nome anche nelle modifiche successive. Il documento può includere proprietà annidate.

```python
def inserisci(c, p):
    nuovo = {**p, "_id": p["id"], "chiave": p["nome"].casefold()}
    del nuovo["id"]
    c.insert_one(nuovo)
```

## Trovare il documento per codice {#arch-cerca}
sintassi: find_one
cosa: Usa _id numerico e una proiezione esplicita.
cerca: mongo database cerca find_one ricerche
livello: medio
prova: esegui

Richiedi solo nome e pezzi. Se il documento manca ricevi None. La stringa 2 e il numero 2 sono chiavi diverse.

```python
def cerca(c, codice):
    return c.find_one({"_id": codice}, {"nome": 1, "pezzi": 1})
```

## Cercare un prefisso letterale {#arch-prefisso}
sintassi: re.escape
cosa: Normalizza il prefisso con la stessa regola usata in scrittura.
cerca: mongo database prefisso re escape ricerche
livello: medio
prova: esegui

La funzione escape tratta i simboli del testo come caratteri letterali. L’ancora iniziale limita la ricerca all’inizio della chiave.

```python
def prefisso(c, testo):
    valore = "^" + re.escape(testo.strip().casefold())
    return list(c.find({"chiave": {"$regex": valore}}, {"nome": 1}).sort("_id", 1))
```

## Filtrare reparto e quantità in MongoDB {#arch-intervallo}
sintassi: find
cosa: Combina uguaglianza e intervallo chiuso.
cerca: mongo database intervallo find ricerche
livello: medio
prova: esegui

L’ordine dei campi segue quello dell’indice composto. La chiave primaria rende stabile l’ordine a parità di quantità.

```python
def intervallo(c, reparto, minimo, massimo):
    filtro = {"reparto": reparto, "pezzi": {"$gte": minimo, "$lte": massimo}}
    return list(c.find(filtro).sort([("pezzi", ASCENDING), ("_id", ASCENDING)]))
```

## Paginare con il codice del documento {#arch-pagina}
sintassi: limit
cosa: Riparti dall’ultimo _id letto.
cerca: mongo database pagina limit ricerche
livello: medio
prova: esegui

In questo esempio le chiavi sono numeri progressivi. Se usi ObjectId costruisci il tipo giusto prima della query.

```python
def pagina(c, ultimo):
    return list(c.find({"_id": {"$gt": ultimo}}).sort("_id", ASCENDING).limit(2))
```
