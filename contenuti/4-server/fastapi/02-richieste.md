---
argomento: richieste
titolo: Percorsi e parametri
intro: Salva il codice in server.py. Il blocco della richiesta usa un client HTTPX collegato all’applicazione in memoria.
---

## Restituire una risposta JSON {#stato}
sintassi: @app.get("/stato")
cosa: Registra una rotta di sola lettura e restituisci un dizionario serializzato in JSON.
cerca: fastapi get endpoint stato risposta
livello: base
prova: esegui

Controlla sia il codice di stato sia la proprietà della risposta.

```python prepara
r = await client.get("/stato")
print(r.status_code, r.json()["pronto"])
```

```python
from fastapi import FastAPI
app = FastAPI()

@app.get("/stato")
def stato():
    return {"pronto": True}
```

```uscita
200 True
```

## Filtrare con un parametro di query {#filtro}
sintassi: def cerca(q: str = "")
cosa: Leggi il testo opzionale dopo il punto interrogativo e confrontalo ignorando le maiuscole.
cerca: fastapi query parametro filtro ricerca
livello: base
prova: esegui

La query vuota mostra tutti i nomi. Ripeti con q uguale ad an.

```python prepara
print(len((await client.get("/nomi")).json()))
print((await client.get("/nomi", params={"q": "an"})).json())
```

```python
from fastapi import FastAPI
app = FastAPI()

@app.get("/nomi")
def cerca(q: str = ""):
    nomi = ["Anna", "Leo", "Gianni"]
    return [n for n in nomi if q.casefold() in n.casefold()]
```

```uscita
3
['Anna', 'Gianni']
```

## Imporre un limite di pagina {#limite}
sintassi: Query(ge=1, le=50)
cosa: Convalida un intero tra 1 e 50 prima di chiamare la funzione della rotta.
cerca: fastapi query ge le annotazione validazione
livello: base
prova: esegui

Con 0 il client riceve un errore 422. Senza parametro viene usato 10.

```python prepara
print((await client.get("/pagina")).json()["limite"])
print((await client.get("/pagina?limite=0")).status_code)
```

```python
from fastapi import FastAPI
from typing import Annotated
from fastapi import Query
app = FastAPI()

@app.get("/pagina")
def pagina(limite: Annotated[int, Query(ge=1, le=50)] = 10):
    return {"limite": limite}
```

```uscita
10
422
```

## Validare la chiave nel percorso {#percorso}
sintassi: Path(gt=0)
cosa: Accetta soltanto un identificatore strettamente positivo.
cerca: fastapi path parametro percorso intero positivo
livello: base
prova: esegui

Una chiave nulla o negativa viene rifiutata. Una chiave positiva può comunque non esistere nel database.

```python prepara
for n in (1, 0, -1):
    print((await client.get(f"/contatti/{n}")).status_code)
```

```python
from fastapi import FastAPI
from fastapi import Path
app = FastAPI()

@app.get("/contatti/{id}")
def contatto(id: int = Path(gt=0)):
    return {"id": id}
```

```uscita
200
422
422
```

## Leggere un campo con un trattino {#alias}
sintassi: Query(alias="codice-cliente")
cosa: Associa un nome HTTP con trattino a una variabile Python che usa il carattere di sottolineatura.
cerca: fastapi alias parametro trattino codice
livello: base
prova: esegui

Mantieni il codice come stringa per conservare gli zeri iniziali.

```python prepara
r = await client.get("/cliente", params={"codice-cliente": "0042"})
print(r.json()["codice"])
```

```python
from fastapi import FastAPI
from fastapi import Query
app = FastAPI()

@app.get("/cliente")
def cerca(codice_cliente: str = Query(alias="codice-cliente")):
    return {"codice": codice_cliente}
```

```uscita
0042
```

## Leggere un’intestazione HTTP {#header}
sintassi: Header(default="it")
cosa: Trasforma il parametro x_lingua nell’intestazione X-Lingua.
cerca: fastapi header intestazione HTTP lingua
livello: base
prova: esegui

Il valore di ripiego si applica quando il client non invia la relativa intestazione.

```python prepara
print((await client.get("/lingua")).json())
print((await client.get("/lingua", headers={"X-Lingua": "en"})).json())
```

```python
from fastapi import FastAPI
from fastapi import Header
app = FastAPI()

@app.get("/lingua")
def lingua(x_lingua: str = Header(default="it")):
    return x_lingua
```

```uscita
it
en
```

## Raggruppare le rotte sotto un prefisso {#router}
sintassi: app.include_router(router)
cosa: Crea un gruppo di endpoint e registra una sola volta il prefisso della versione.
cerca: fastapi router prefisso versione api v1
livello: base
prova: esegui

La rotta funziona sotto /v1. Senza il prefisso il percorso richiesto non è definito.

```python prepara
for url in ("/v1/stato", "/stato"):
    print((await client.get(url)).status_code)
```

```python
from fastapi import FastAPI
from fastapi import APIRouter
app = FastAPI()

router = APIRouter(prefix="/v1")

@router.get("/stato")
def stato():
    return "pronto"

app.include_router(router)
```

```uscita
200
404
```
