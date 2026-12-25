---
argomento: avvio
titolo: Rotte HTTP
intro: Ambiente virtuale con Flask. Salva il modulo come server.py.
---

## Definire una rotta GET {#esempio}
sintassi: @app.get("/stato")
cosa: Registra una rotta di sola lettura per controllare una risposta JSON.
cerca: Flask Definire una rotta GET Rotte HTTP
livello: base
prova: doc

Avvia flask --app server run e visita /stato sul server locale. Una richiesta POST a questa rotta non è ammessa.

```python
from flask import Flask

app = Flask(__name__)

@app.get("/stato")
def stato():
    return {"pronto": True}
```
