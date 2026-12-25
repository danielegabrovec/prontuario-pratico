---
argomento: net-api
titolo: Magazzino · Contratto HTTP
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Filtrare i prodotti {#net-lista}
sintassi: GET /prodotti?q=PEN&minimo=2
cosa: I segnaposto SQL separano la soglia dal testo della query.
cerca: fastapi python magazzino lista GET prodotti q PEN minimo 2 api
livello: medio
prova: compila

Il filtro del nome opera sui risultati.

```python
@app.get("/prodotti")
def lista(q: str = "", minimo: Annotated[int, Query(le=2**63-1)] = 0):
    with archivio() as db:
        righe = db.execute("SELECT * FROM prodotti WHERE pezzi>=? ORDER BY id", (max(0, minimo),))
        return [dict(r) for r in righe if q.strip().lower() in r["nome"].lower()]
```

## Leggere un solo articolo {#net-cerca}
sintassi: GET /prodotti/2
cosa: Il parametro del percorso arriva alla funzione cerca.
cerca: fastapi python magazzino cerca GET prodotti 2 api
livello: medio
prova: compila

Un identificativo assente genera la risposta 404.

```python
@app.get("/prodotti/{id}")
def dettaglio(id: Id):
    with archivio() as db:
        return cerca(db, id)
```

## Inserire un prodotto {#net-crea}
sintassi: POST /prodotti
cosa: La dipendenza verifica il permesso prima della scrittura.
cerca: fastapi python magazzino crea POST prodotti api
livello: medio
prova: compila

Il codice di successo è dichiarato nel decoratore.

```python
@app.post("/prodotti", status_code=201, dependencies=scrittura)
def crea(p: Prodotto):
    with archivio() as db:
        inserisci(db, p)
    return p
```

## Sostituire un prodotto {#net-modifica}
sintassi: PUT /prodotti/4
cosa: Sostituire un prodotto.
cerca: fastapi python magazzino modifica PUT prodotti 4 api
livello: medio
prova: compila

Controlla rowcount per distinguere una modifica da un codice sconosciuto.

```python
@app.put("/prodotti/{id}", dependencies=scrittura)
def modifica(id: Id, p: Prodotto):
    if id != p.id:
        raise HTTPException(400, "Codici diversi")
    with archivio() as db:
        valori = (p.nome, p.pezzi, p.centesimi, id)
        if not db.execute("UPDATE prodotti SET nome=?, pezzi=?, centesimi=? WHERE id=?", valori).rowcount:
            raise HTTPException(404, "Prodotto assente")
    return p
```

## Eliminare per codice {#net-elimina}
sintassi: DELETE /prodotti/4
cosa: Eliminare per codice.
cerca: fastapi python magazzino elimina DELETE prodotti 4 api
livello: medio
prova: compila

La risposta esplicita con codice 204 evita di inviare un documento JSON vuoto.

```python
@app.delete("/prodotti/{id}", dependencies=scrittura)
def elimina(id: Id):
    with archivio() as db:
        if not db.execute("DELETE FROM prodotti WHERE id=?", (id,)).rowcount:
            raise HTTPException(404, "Prodotto assente")
    return Response(status_code=204)
```

## Prelevare senza perdere aggiornamenti {#net-prelievo}
sintassi: POST /prodotti/1/prelievo
cosa: Il predicato SQL rende atomico il controllo dei pezzi.
cerca: fastapi python magazzino prelievo POST prodotti 1 prelievo api
livello: medio
prova: compila

Due richieste da tre non possono consumarne sei su quattro.

```python
@app.post("/prodotti/{id}/prelievo", dependencies=scrittura)
def preleva(id: Id, richiesta: Prelievo):
    n = richiesta.pezzi
    with archivio() as db:
        effetto = db.execute("UPDATE prodotti SET pezzi=pezzi-? WHERE id=? AND pezzi>=?", (n, id, n))
        p = cerca(db, id)
        if not effetto.rowcount:
            raise HTTPException(409, "Scorta insufficiente")
        return p
```

## Importare più articoli insieme {#net-lotto}
sintassi: POST /importa
cosa: Il contesto dell’archivio racchiude tutti gli inserimenti.
cerca: fastapi python magazzino lotto POST importa api
livello: medio
prova: compila

Un conflitto annulla anche la prima scrittura.

```python
@app.post("/importa", status_code=201, dependencies=scrittura)
def importa(righe: list[Prodotto]):
    if not 1 <= len(righe) <= 100:
        raise HTTPException(400, "Inserisci da 1 a 100 prodotti")
    with archivio() as db:
        for p in righe:
            inserisci(db, p)
    return {"inseriti": len(righe)}
```

## Calcolare il totale del magazzino {#net-riepilogo}
sintassi: GET /riepilogo
cosa: Calcolare il totale del magazzino.
cerca: fastapi python magazzino riepilogo GET riepilogo api
livello: medio
prova: compila

Somma i centesimi con interi e separa le ultime due cifre dal numero di euro.

```python
@app.get("/riepilogo")
def riepilogo():
    dati = lista()
    c = sum(p["pezzi"] * p["centesimi"] for p in dati)
    return {"articoli": len(dati), "pezzi": sum(p["pezzi"] for p in dati),
            "valore": f"{c // 100},{c % 100:02d} EUR"}
```

## Impedire il riuso delle risposte {#net-middleware}
sintassi: Cache-Control
cosa: Impedire il riuso delle risposte.
cerca: fastapi python magazzino middleware Cache Control api
livello: medio
prova: compila

Il middleware riceve la risposta da call_next prima di aggiungere l’intestazione.

```python
@app.middleware("http")
async def niente_cache(request, call_next):
    risposta = await call_next(request)
    risposta.headers["Cache-Control"] = "no-store"
    return risposta
```

## Riconoscere una violazione di unicità {#net-conflitto}
sintassi: POST /prodotti
cosa: Nel piccolo schema SQLite i vincoli di unicità generano IntegrityError.
cerca: fastapi python magazzino conflitto POST prodotti api
livello: medio
prova: compila

Il contesto chiude sempre la connessione.

```python
@contextmanager
def archivio():
    db = sqlite3.connect(file, timeout=5)
    db.row_factory = sqlite3.Row
    try:
        with db:
            yield db
    except sqlite3.IntegrityError as exc:
        raise HTTPException(409, "Codice o nome già presente") from exc
    finally:
        db.close()
```
