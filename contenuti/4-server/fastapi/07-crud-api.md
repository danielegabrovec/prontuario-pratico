---
argomento: crud-api
titolo: Dati · CRUD e concorrenza
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Proteggere le operazioni HTTP {#crud-autorizza}
sintassi: X-Laboratorio
cosa: Invia la chiave temporanea in ogni richiesta.
cerca: fastapi python crud api autorizza x laboratorio
livello: medio
prova: esegui

La dipendenza globale legge X-Laboratorio come header. Non confondere la chiave temporanea con una sessione utente.

```python
chiave = os.environ["ATLANTE_API_KEY"]
if len(chiave) < 32:
    raise ValueError("Chiave locale insufficiente")


def autorizza(x_laboratorio: str = Header(default="")):
    if not compare_digest(x_laboratorio.encode(), chiave.encode()):
        raise HTTPException(401)


app = FastAPI(dependencies=[Depends(autorizza)], docs_url=None, redoc_url=None, openapi_url=None)
```

## Rifiutare i campi non ammessi {#crud-valida}
sintassi: 422
cosa: Rifiuta un campo aggiunto dal chiamante e una quantità negativa.
cerca: fastapi python crud api valida 422
livello: medio
prova: esegui

Pydantic rifiuta i campi extra. Il validatore elimina gli spazi esterni e scarta i nomi vuoti.

```python
class Articolo(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    id: int = Field(gt=0, le=2147483647)
    nome: str
    pezzi: int = Field(ge=0, le=1000000)
    centesimi: int = Field(ge=0, le=100000000)

    @field_validator("nome")
    @classmethod
    def valida(cls, s):
        s = s.strip()
        if not s or len(s) > 80 or not s.isprintable():
            raise ValueError("Nome non valido")
        return s
```

## Creare un prodotto con versione {#crud-crea}
sintassi: POST /articoli
cosa: Crea il prodotto 4 per 333 centesimi.
cerca: fastapi python crud api crea post articoli
livello: medio
prova: esegui

La rotta restituisce 201 al primo salvataggio. Il metodo esegui riconosce il duplicato e lo traduce in 409.

```python
@app.post("/articoli")
def crea(dati: Articolo):
    p = {**dati.model_dump(), "versione": uuid4().hex}
    if not esegui("crea", p):
        raise HTTPException(409)
    return risposta(p, 201)
```

## Leggere la riga con il suo ETag {#crud-leggi}
sintassi: GET /articoli/4
cosa: Recupera la versione corrente prima della modifica.
cerca: fastapi python crud api leggi get articoli 4
livello: medio
prova: esegui

next restituisce il primo elemento con quel codice. In un archivio grande passa il filtro al driver e indicizza il campo.

```python
@app.get("/articoli/{id}")
def leggi(id: Codice):
    p = next((p for p in esegui("lista") if p["id"] == id), None)
    if not p:
        raise HTTPException(404)
    return risposta(p)
```

## Restituire una versione al client {#crud-etag}
sintassi: ETag
cosa: Restituisci la versione fra virgolette nella risposta.
cerca: fastapi python crud api etag
livello: medio
prova: esegui

JSONResponse consente di specificare insieme stato e intestazione. Conserva le virgolette quando riusi la versione.

```python
def risposta(p, stato=200):
    return JSONResponse(p, status_code=stato, headers={"ETag": '"' + p["versione"] + '"'})
```

## Verificare la versione in ingresso {#crud-condizione}
sintassi: If-Match
cosa: Richiedi l’intestazione prima di aggiornare o eliminare.
cerca: fastapi python crud api condizione if match
livello: medio
prova: esegui

L’intestazione assente produce 428. Un token presente con formato errato produce 400.

```python
def condizione(h):
    if not h:
        raise HTTPException(428)
    import re
    if not re.fullmatch('"[a-f0-9]{32}"', h):
        raise HTTPException(400)
    return h[1:-1]
```

## Aggiornare solo la versione letta {#crud-modifica}
sintassi: PUT /articoli/4
cosa: Invia insieme il nuovo contenuto e la versione precedente.
cerca: fastapi python crud api modifica put articoli 4
livello: medio
prova: esegui

FastAPI associa if_match all’header If-Match. Se la condizione non modifica righe risponde 412.

```python
@app.put("/articoli/{id}")
def modifica(id: Codice, dati: Articolo, if_match: str | None = Header(None)):
    if dati.id != id:
        raise HTTPException(400)
    p = {**dati.model_dump(), "versione": uuid4().hex}
    if not esegui("modifica", p, condizione(if_match)):
        raise HTTPException(412)
    return risposta(p)
```

## Eliminare senza cancellare dati nuovi {#crud-elimina}
sintassi: DELETE /articoli/4
cosa: Confronta anche la versione prima di cancellare.
cerca: fastapi python crud api elimina delete articoli 4
livello: medio
prova: esegui

Il gestore passa al deposito solo codice e versione. Una risposta valida è 204 senza corpo.

```python
@app.delete("/articoli/{id}")
def elimina(id: Codice, if_match: str | None = Header(None)):
    if not esegui("elimina", {"id": id}, condizione(if_match)):
        raise HTTPException(412)
    return Response(status_code=204)
```
