---
argomento: modelli
titolo: Modelli, risposte e persistenza
intro: Salva il codice in server.py. Il blocco della richiesta usa un client HTTPX collegato all’applicazione in memoria.
---

## Creare una risorsa con POST {#crea}
sintassi: @app.post("/voci", status_code=201)
cosa: Leggi il corpo JSON attraverso un modello Pydantic e restituisci il codice di creazione.
cerca: fastapi post pydantic json body creare
livello: medio
prova: esegui

Il servizio di prova conferma il dato ricevuto senza salvarlo su disco.

```python prepara
r = await client.post("/voci", json={"nome": " Ada "})
print(r.status_code, r.json()["nome"])
```

```python
from fastapi import FastAPI
from pydantic import BaseModel
app = FastAPI()

class Voce(BaseModel):
    nome: str

@app.post("/voci", status_code=201)
def crea(voce: Voce):
    return {"nome": voce.nome.strip()}
```

```uscita
201 Ada
```

## Rifiutare una quantità negativa {#vincolo}
sintassi: Field(gt=0)
cosa: Imponi al campo quantità un valore maggiore di zero nel corpo della richiesta.
cerca: fastapi post valore negativo errore validare modello
livello: medio
prova: esegui

Ripeti la richiesta con un valore ammesso e con uno negativo. Nel secondo caso la funzione non viene eseguita.

```python prepara
for n in (3, -1):
    print((await client.post("/righe", json={"quantita": n})).status_code)
```

```python
from fastapi import FastAPI
from pydantic import BaseModel, Field
app = FastAPI()

class Riga(BaseModel):
    quantita: int = Field(gt=0)

@app.post("/righe")
def inserisci(riga: Riga):
    return riga
```

```uscita
200
422
```

## Scegliere i campi pubblici della risposta {#output}
sintassi: response_model=Risposta
cosa: Seleziona i soli campi dichiarati nel modello di uscita.
cerca: fastapi response_model schema pydantic uscita json
livello: medio
prova: esegui

La risposta contiene il nome ma esclude il colore di lavoro utilizzato dal programma.

```python prepara
r = await client.get("/anteprima")
print(sorted(r.json()))
```

```python
from fastapi import FastAPI
from pydantic import BaseModel
app = FastAPI()

class Risposta(BaseModel):
    nome: str

@app.get("/anteprima", response_model=Risposta)
def anteprima():
    return {"nome": "Ada", "colore_interno": "blu"}
```

```uscita
['nome']
```

## Segnalare un elemento non trovato {#errore}
sintassi: raise HTTPException(status_code=404, detail=…)
cosa: Restituisci 404 quando una chiave corretta non corrisponde a un record.
cerca: fastapi httpexception 404 assente errore
livello: medio
prova: esegui

Un valore non convertibile in intero provoca invece un errore di validazione 422.

```python prepara
r = await client.get("/nomi/9")
print(r.status_code, r.json()["detail"])
print((await client.get("/nomi/abc")).status_code)
```

```python
from fastapi import FastAPI
from fastapi import HTTPException
app = FastAPI()

@app.get("/nomi/{id}")
def cerca(id: int):
    nomi = {7: "Ada"}
    if id not in nomi:
        raise HTTPException(status_code=404, detail="Nome assente")
    return nomi[id]
```

```uscita
404 Nome assente
422
```

## Riutilizzare una dipendenza {#dipendenza}
sintassi: Depends(normalizza)
cosa: Sposta la pulizia del parametro in una funzione riutilizzabile per più rotte.
cerca: fastapi depends dipendenza funzione riutilizzabile
livello: medio
prova: esegui

Il parametro q arriva dalla richiesta e il valore ripulito viene passato al gestore.

```python prepara
r = await client.get("/cerca", params={"q": "  ANNA "})
print(r.json())
```

```python
from fastapi import FastAPI
from fastapi import Depends
app = FastAPI()

def normalizza(q: str):
    return q.strip().casefold()

@app.get("/cerca")
def cerca(testo: str = Depends(normalizza)):
    return testo
```

```uscita
anna
```

## Modificare solo i campi inviati {#aggiorna}
sintassi: model_dump(exclude_unset=True)
cosa: Applica una modifica parziale usando PATCH e lascia intatti i valori assenti dalla richiesta.
cerca: fastapi patch parziale modificare aggiornamento json
livello: medio
prova: esegui

Un campo omesso è diverso da un campo inviato esplicitamente con valore null.

```python prepara
r = await client.patch("/voce", json={"citta": "Pisa"})
print(r.json()["nome"], r.json()["citta"])
```

```python
from fastapi import FastAPI
from pydantic import BaseModel
app = FastAPI()

class Modifica(BaseModel):
    nome: str | None = None
    citta: str | None = None

@app.patch("/voce")
def aggiorna(cambio: Modifica):
    voce = {"nome": "Ada", "citta": "Roma"}
    voce.update(cambio.model_dump(exclude_unset=True))
    return voce
```

```uscita
Ada Pisa
```

## Leggere una riga SQLite da una rotta {#sqlite}
sintassi: db.execute(sql, (id,)).fetchone()
cosa: Collega una richiesta GET a una query parametrizzata con dati sintetici.
cerca: fastapi sqlite select db sql rubrica
livello: medio
prova: esegui

Ogni chiamata costruisce un database in memoria. Per un archivio condiviso inizializza il file separatamente e apri una connessione per richiesta.

```python prepara
print((await client.get("/rubrica/1")).json()["nome"])
print((await client.get("/rubrica/2")).status_code)
```

```python
from fastapi import FastAPI
import sqlite3
from contextlib import closing
from fastapi import HTTPException
app = FastAPI()

@app.get("/rubrica/{id}")
def leggi(id: int):
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE TABLE persone(id INTEGER PRIMARY KEY, nome TEXT)")
        db.execute("INSERT INTO persone VALUES (1, 'Ada')")
        r = db.execute("SELECT nome FROM persone WHERE id = ?", (id,)).fetchone()
    if not r:
        raise HTTPException(404, "Contatto assente")
    return {"nome": r[0]}
```

```uscita
Ada
404
```

## Verificare il documento OpenAPI {#schema}
sintassi: app.openapi()
cosa: Controlla che la rotta e il relativo metodo siano presenti nella descrizione generata.
cerca: fastapi openapi schema documentazione endpoint
livello: medio
prova: esegui

Il controllo usa il documento JSON esposto su /openapi.json e non richiede una pagina di documentazione esterna.

```python prepara
schema = (await client.get("/openapi.json")).json()
print("get" in schema["paths"]["/versione"])
```

```python
from fastapi import FastAPI
app = FastAPI()

@app.get("/versione")
def versione():
    return {"versione": 1}
```

```uscita
True
```
