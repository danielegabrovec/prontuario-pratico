---
argomento: arch-operazioni
titolo: Atlante dati · Aggregazioni e scritture
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Cercare e ordinare per rilevanza {#arch-testo}
sintassi: textScore
cosa: Interroga l’indice testuale e ordina i documenti per punteggio.
cerca: mongo database testo textscore operazioni
livello: medio
prova: esegui

Questa ricerca usa termini e lingua dell’indice. Per la parte iniziale del nome usa il confronto sulla chiave normalizzata.

```python
def testo(c, termine):
    return list(c.find({"$text": {"$search": termine}},
                       {"nome": 1, "punteggio": {"$meta": "textScore"}})
                .sort([("punteggio", {"$meta": "textScore"}), ("_id", ASCENDING)]))
```

## Filtrare una proprietà annidata {#arch-json}
sintassi: find
cosa: Leggi il colore del prodotto senza estrarre tutto il documento.
cerca: mongo database json find operazioni
livello: medio
prova: esegui

Il punto identifica il percorso nella struttura extra. La proiezione limita i campi restituiti.

```python
def json(c):
    return list(c.find({"extra.colore": "blu"}, {"nome": 1}).sort("_id", ASCENDING))
```

## Aggregare il valore dell’inventario {#arch-totale}
sintassi: aggregate
cosa: Calcola i centesimi direttamente nella pipeline.
cerca: mongo database totale aggregate operazioni
livello: medio
prova: esegui

La conversione a intero lungo precede la moltiplicazione. Il valore predefinito gestisce il caso di raccolta vuota.

```python
def totale(c):
    aggregazione = [{"$group": {
        "_id": None, "pezzi": {"$sum": "$pezzi"},
        "valore": {"$sum": {"$multiply": [{"$toLong": "$pezzi"}, "$centesimi"]}}
    }}]
    return next(c.aggregate(aggregazione), {"pezzi": 0, "valore": 0})
```

## Aggregare le scorte per reparto {#arch-gruppi}
sintassi: aggregate
cosa: Raggruppa i prodotti usando il nome del reparto.
cerca: mongo database gruppi aggregate operazioni
livello: medio
prova: esegui

La fase di ordinamento è esplicita. Il raggruppamento non garantisce da solo un ordine di uscita.

```python
def gruppi(c):
    return list(c.aggregate([
        {"$group": {"_id": "$reparto", "pezzi": {"$sum": "$pezzi"}}},
        {"$sort": {"_id": 1}}
    ]))
```

## Eseguire un prelievo atomico {#arch-preleva}
sintassi: find_one_and_update
cosa: Modifica un documento se la giacenza è sufficiente.
cerca: mongo database preleva find_one_and_update operazioni
livello: medio
prova: esegui

Il filtro e il decremento vengono applicati alla stessa riga logica. L’opzione AFTER restituisce il documento aggiornato.

```python
def preleva(c, codice, n):
    if type(n) is not int or n <= 0:
        raise ValueError("Quantità non valida")
    return c.find_one_and_update({"_id": codice, "pezzi": {"$gte": n}},
                                 {"$inc": {"pezzi": -n}},
                                 return_document=ReturnDocument.AFTER)
```

## Leggere le statistiche della ricerca {#arch-piano}
sintassi: explain
cosa: Controlla quante righe sono state lette per un prefisso.
cerca: mongo database piano explain operazioni
livello: medio
prova: esegui

Confronta nReturned con totalDocsExamined e totalKeysExamined. Il piano può variare con la dimensione della raccolta.

```python
def piano(c):
    return c.find({"chiave": {"$regex": "^pen"}}).explain()["executionStats"]
```

## Cercare i documenti con scorta zero {#arch-esauriti}
sintassi: find
cosa: Restituisci solo i nomi degli esauriti e gli identificativi.
cerca: mongo database esauriti find operazioni
livello: medio
prova: esegui

Un campo mancante non equivale a zero. Il validatore impone che la quantità sia sempre presente.

```python
def esauriti(c):
    return list(c.find({"pezzi": 0}, {"nome": 1}).sort("_id", ASCENDING))
```

## Numerare i prodotti per reparto {#arch-classifica}
sintassi: documentNumber
cosa: Calcola la posizione del prodotto nella propria categoria.
cerca: mongo database classifica documentnumber operazioni
livello: medio
prova: esegui

La numerazione richiede un solo campo di ordinamento. Il documento ordine contiene quantità negata e codice per risolvere le parità.

```python
def classifica(c):
    return list(c.aggregate([
        {"$set": {"ordine": {"negativo": {"$multiply": [-1, "$pezzi"]}, "id": "$_id"}}},
        {"$setWindowFields": {"partitionBy": "$reparto",
                              "sortBy": {"ordine": 1},
                              "output": {"posto": {"$documentNumber": {}}}}},
        {"$sort": {"_id": 1}}
    ]))
```
