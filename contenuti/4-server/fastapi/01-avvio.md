---
argomento: avvio
titolo: Rotte e parametri
intro: Ambiente Python con FastAPI e Uvicorn. Salva in server.py.
---

## Validare un parametro intero {#esempio}
sintassi: @app.get("/articoli/{numero}")
cosa: Richiedi un parametro intero nel percorso e restituiscilo in JSON.
cerca: FastAPI Validare un parametro intero Rotte e parametri
livello: base

Avvia uvicorn server:app. Con /articoli/7 ottieni numero uguale a 7. Con /articoli/abc la validazione predefinita rifiuta il valore.

```python prepara
print((await client.get("/articoli/7")).json()["numero"])
print((await client.get("/articoli/abc")).status_code)
```

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/articoli/{numero}")
def articolo(numero: int):
    return {"numero": numero}
```

```uscita
7
422
```
