---
argomento: arch-servizio
titolo: Atlante dati · Dal driver al backend
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Chiudere le connessioni anche dopo un errore {#arch-contesto}
sintassi: contextmanager
cosa: Raggruppa commit, rollback e chiusura in un gestore.
cerca: dbcodice database contesto contextmanager servizio backend fastapi python
livello: medio
prova: esegui

Il blocco finally chiude ogni driver. Per gli archivi non relazionali la gestione della transazione varia con il motore.

```python
@contextmanager
def connessione(motore):
    db = driver[motore]()
    try:
        yield db
        if motore in sql:
            db.commit()
    except Exception:
        if motore in sql:
            db.rollback()
        raise
    finally:
        db.close()
```

## Cercare in MongoDB, Redis e Supabase {#arch-parametri}
sintassi: find_one HGET REST
cosa: Recupera un singolo valore da tre tipi di archivio.
cerca: dbcodice database parametri find_one hget rest servizio backend fastapi python
livello: medio
prova: esegui

Usa un documento filtro, un campo hash o i parametri della Data API. Restituisci None quando manca la riga.

```python
def cerca(db, motore, codice):
    if motore == "mongo":
        p = db[env["ATLANTE_DB"]].prodotti.find_one({"_id": codice}, {"nome": 1})
        return p["nome"] if p else None
    if motore == "redis":
        return db.hget(f"atlante:{codice}", "nome")
    if motore == "supabase":
        r = db.get("scorte_atlante", params={"select": "nome", "id": f"eq.{codice}"})
        r.raise_for_status()
        righe = r.json()
        return righe[0]["nome"] if righe else None
```

## Leggere la riga con un parametro SQL {#arch-sql}
sintassi: cursor.execute
cosa: Usa il segnaposto previsto dal driver e passa il dato a parte.
cerca: dbcodice database sql cursor execute servizio backend fastapi python
livello: medio
prova: esegui

Solo il segnaposto proviene dalla configurazione del motore. Il codice non viene inserito nel testo SQL.

```python
cursore = db.cursor()
try:
    cursore.execute("SELECT nome FROM atlante_prodotti WHERE id = " + segno(motore), (codice,))
    riga = cursore.fetchone()
    return riga[0] if riga else None
finally:
    cursore.close()
```

## Proteggere il backend FastAPI locale {#arch-chiave}
sintassi: Depends
cosa: Richiedi la chiave su tutte le operazioni del laboratorio.
cerca: dbcodice database chiave depends servizio backend fastapi python
livello: medio
prova: esegui

La configurazione del motore arriva dal processo. La chiave temporanea non è una gestione multiutente delle identità.

```python
motore = os.environ["ATLANTE_MOTORE"]
chiave = os.environ["ATLANTE_API_KEY"]
if len(chiave) < 32:
    raise ValueError("Impostare una chiave locale temporanea")


def autorizza(x_laboratorio: str = Header(default="")):
    if not compare_digest(x_laboratorio.encode(), chiave.encode()):
        raise HTTPException(401, "Accesso richiesto")


app = FastAPI(dependencies=[Depends(autorizza)], title="Inventario locale")
```

## Convalidare un articolo prima di scrivere {#arch-modello}
sintassi: BaseModel
cosa: Controlla tipo, limiti, campi ammessi e nome.
cerca: dbcodice database modello basemodel servizio backend fastapi python
livello: medio
prova: esegui

I limiti comuni permettono il confronto dei driver. Il costo è in centesimi interi e il codice entra in un intero con segno a 32 bit.

```python
class Prodotto(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    id: int = Field(gt=0, le=2147483647)
    nome: str
    pezzi: int = Field(ge=0, le=1000000)
    centesimi: int = Field(ge=0, le=100000000)

    @field_validator("nome")
    @classmethod
    def normalizza(cls, nome):
        nome = nome.strip()
        if not 1 <= len(nome.encode("utf-16-le")) // 2 <= 80 or any(category(c) == "Cc" for c in nome):
            raise ValueError("Nome non valido")
        return nome
```

## Gestire un archivio non disponibile {#arch-middleware}
sintassi: middleware
cosa: Evita di inoltrare dettagli del driver nella risposta HTTP.
cerca: dbcodice database middleware servizio backend fastapi python
livello: medio
prova: esegui

Lo stato 503 segnala l’impossibilità di completare la lettura. In un servizio reale registra il contesto senza credenziali.

```python
@app.middleware("http")
async def controllo(request, successivo):
    try:
        r = await successivo(request)
    except Exception:
        r = JSONResponse({"errore": "Archivio non disponibile"}, status_code=503)
    r.headers["Cache-Control"] = "no-store"
    return r
```

## Esporre la lettura in FastAPI {#arch-lettura}
sintassi: GET /prodotti
cosa: Apri la connessione per la durata della richiesta.
cerca: dbcodice database lettura get prodotti servizio backend fastapi python
livello: medio
prova: esegui

Un prodotto non trovato restituisce 404. La funzione sincrona usa i driver Python nel pool di thread di FastAPI.

```python
@app.get("/prodotti/{id}")
def prodotto(id: Annotated[int, Path(gt=0, le=2147483647)]):
    with connessione(motore) as db:
        nome = cerca(db, motore, id)
        if nome is None:
            raise HTTPException(404, "Prodotto assente")
        return {"id": id, "nome": nome}
```

## Esporre la ricerca per prefisso {#arch-prefisso}
sintassi: GET /ricerca
cosa: Convalida il filtro prima di passarlo al motore.
cerca: dbcodice database prefisso get ricerca servizio backend fastapi python
livello: medio
prova: esegui

Il server rifiuta input vuoti e caratteri di controllo. La ricerca è limitata a cinquanta risultati.

```python
@app.get("/ricerca")
def ricerca(q: Annotated[str, Query(min_length=1, max_length=80)]):
    if not q.strip() or any(category(c) == "Cc" for c in q):
        raise HTTPException(422, "Prefisso non valido")
    with connessione(motore) as db:
        return prefisso(db, motore, q.strip())
```
