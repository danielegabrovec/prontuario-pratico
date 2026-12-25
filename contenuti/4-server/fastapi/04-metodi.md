---
argomento: metodi
titolo: Sostituzione, eliminazione e conflitti
intro: Avvia ogni server.py separatamente. I record di esempio vivono in memoria e si ricreano a ogni riavvio.
---

## Sostituire una voce con PUT {#sostituisci}
sintassi: @app.put("/voce/{id}")
cosa: Sostituisci tutto il record con i campi obbligatori del modello e restituisci il nuovo valore.
cerca: fastapi put sostituire voce completa json
livello: medio
prova: esegui

La seconda richiesta omette la città e riceve 422. Per consentire l’omissione dei campi usa una modifica parziale.

```python prepara
r = await client.put("/voce/1", json={"nome":"Ada","citta":"Pisa"})
print(r.json()["citta"])
print((await client.put("/voce/1", json={"nome":"Eva"})).status_code)
```

```python
from fastapi import FastAPI
from pydantic import BaseModel
app = FastAPI()
dati = {}

class Voce(BaseModel):
    nome: str
    citta: str

@app.put("/voce/{id}")
def sostituisci(id: int, voce: Voce):
    dati[id] = voce.model_dump()
    return dati[id]
```

```uscita
Pisa
422
```

## Eliminare un elemento con DELETE {#elimina}
sintassi: @app.delete("/voce/{id}")
cosa: Restituisci 204 senza corpo per una cancellazione riuscita. Se il record manca restituisci 404.
cerca: fastapi delete rimuovere id risposta 204
livello: medio
prova: esegui

Invia due richieste sullo stesso identificatore. Dopo la prima il dizionario è vuoto.

```python prepara
r = await client.delete("/voce/1")
print(r.status_code, len(r.content))
print((await client.delete("/voce/1")).status_code)
```

```python
from fastapi import FastAPI, HTTPException, Response
app = FastAPI()
dati = {1: "Ada"}

@app.delete("/voce/{id}", status_code=204)
def elimina(id: int):
    if dati.pop(id, None) is None:
        raise HTTPException(404, "Assente")
    return Response(status_code=204)
```

```uscita
204 0
404
```

## Rifiutare un codice duplicato {#conflitto}
sintassi: HTTPException(409, …)
cosa: Segnala una richiesta formalmente valida ma incompatibile con uno stato già presente.
cerca: fastapi 409 post duplicato conflitto unique
livello: medio
prova: esegui

La prova è sequenziale. In un database reale controlla l’unicità con un vincolo e gestisci il conflitto nella transazione.

```python prepara
for _ in range(2):
    print((await client.post("/codici/A12")).status_code)
```

```python
from fastapi import FastAPI, HTTPException
app = FastAPI()
codici = set()

@app.post("/codici/{codice}", status_code=201)
async def registra(codice: str):
    if codice in codici:
        raise HTTPException(409, "Codice duplicato")
    codici.add(codice)
    return {"codice": codice}
```

```uscita
201
409
```

## Paginare una raccolta con offset e limite {#pagine}
sintassi: Query(ge=0) e Query(ge=1, le=50)
cosa: Imposta i limiti di lettura e restituisci una lista vuota oltre l’ultimo elemento.
cerca: fastapi paginazione limit offset elenco
livello: medio
prova: esegui

Con cinque nomi la seconda pagina da tre contiene solo due elementi. Un offset negativo è rifiutato.

```python prepara
print((await client.get("/nomi?offset=3")).json())
print((await client.get("/nomi?offset=9")).json())
print((await client.get("/nomi?offset=-1")).status_code)
```

```python
from fastapi import FastAPI, Query
app = FastAPI()

@app.get("/nomi")
def pagina(offset: int = Query(0, ge=0), limite: int = Query(3, ge=1, le=50)):
    dati = ["Ada", "Leo", "Ivo", "Mia", "Eva"]
    return dati[offset:offset + limite]
```

```uscita
['Mia', 'Eva']
[]
422
```
