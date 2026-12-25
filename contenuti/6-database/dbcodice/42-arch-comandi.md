---
argomento: arch-comandi
titolo: Atlante dati · Inserire e cercare
intro: Segui i passaggi nel laboratorio scaricabile. Esegui le prove soltanto su un archivio locale nuovo con i dati sintetici.
---

## Esporre la creazione in FastAPI {#arch-crea}
sintassi: POST /prodotti
cosa: Scrivi un record usando la configurazione selezionata.
cerca: dbcodice database crea post prodotti comandi backend fastapi python
livello: medio
prova: esegui

Una chiave ripetuta dà 409. Una richiesta con un valore fuori dai limiti viene respinta prima della transazione.

```python
@app.post("/prodotti", status_code=201)
def crea(p: Prodotto):
    try:
        with connessione(motore) as db:
            inserisci(db, motore, p)
    except Conflitto:
        raise HTTPException(409, "Prodotto già presente")
    return p
```

## Costruire una INSERT parametrizzata {#arch-scrivi}
sintassi: INSERT
cosa: Prepara la stessa riga per i quattro motori SQL.
cerca: dbcodice database scrivi insert comandi backend fastapi python
livello: medio
prova: esegui

Il numero dei marcatori dipende dai campi. I valori sono una tupla separata dal testo.

```python
def inserisci_sql(db, motore, p):
    valori = (p.id, p.nome, p.pezzi, p.centesimi, "Varie", "{}")
    parametri = ",".join([segno(motore)] * len(valori))
    cursore = db.cursor()
    try:
        cursore.execute("INSERT INTO atlante_prodotti "
                        "(id,nome,pezzi,centesimi,reparto,extra) VALUES (" + parametri + ")", valori)
```

## Distinguere chiave duplicata e guasto {#arch-duplicato}
sintassi: IntegrityError
cosa: Esamina i codici di unicità dei driver.
cerca: dbcodice database duplicato integrityerror comandi backend fastapi python
livello: medio
prova: esegui

Non tutti gli errori di integrità sono duplicati. Propaga gli errori non riconosciuti per non falsare il risultato.

```python
except (sqlite3.IntegrityError, mysql.connector.IntegrityError,
        pyodbc.IntegrityError, psycopg.errors.UniqueViolation) as e:
    if (getattr(e, "sqlite_errorcode", None) in (1555, 2067)
            or getattr(e, "errno", None) == 1062
            or isinstance(e, psycopg.errors.UniqueViolation)
            or isinstance(e, pyodbc.IntegrityError) and re.search(r"\((2601|2627)\)", str(e))):
        raise Conflitto() from e
    raise
finally:
    cursore.close()
```

## Inserire un hash senza sostituire la chiave {#arch-salvaredis}
sintassi: EVAL
cosa: Verifica l’esistenza e prepara gli indici nella stessa operazione.
cerca: dbcodice database salvaredis eval comandi backend fastapi python
livello: medio
prova: esegui

Lo script richiede le strutture del campione. In Redis il vincolo riguarda il codice e non il nome del prodotto.

```python
def inserisci_redis(db, p):
    # Il controllo di esistenza e l'aggiornamento degli indici sono indivisibili.
    script = """
    if redis.call('EXISTS', KEYS[1]) == 1 then return 0 end
    redis.call('HSET', KEYS[1], 'id', ARGV[1], 'nome', ARGV[2],
               'pezzi', ARGV[3], 'centesimi', ARGV[4], 'reparto', 'Varie', 'extra', '{}')
    redis.call('ZADD', KEYS[2], ARGV[1], ARGV[1])
    redis.call('ZADD', KEYS[3], 0, ARGV[5])
    redis.call('SADD', KEYS[4], ARGV[1])
    return 1
    """
    if not db.eval(script, 4, f"atlante:{p.id}", "indici:codici", "indici:nomi",
                   "reparto:Varie", p.id, p.nome, p.pezzi, p.centesimi, p.nome.casefold()+"\0"+str(p.id)):
        raise Conflitto()
```

## Creare un documento dal modello HTTP {#arch-salvamongo}
sintassi: insert_one
cosa: Mappa l’identificativo del modello sul campo _id.
cerca: dbcodice database salvamongo insert_one comandi backend fastapi python
livello: medio
prova: esegui

Mantieni anche la chiave normalizzata usata dalla ricerca. DuplicateKeyError diventa conflitto.

```python
elif motore == "mongo":
    try:
        db[os.environ["ATLANTE_DB"]].prodotti.insert_one({
            "_id": p.id, "nome": p.nome, "chiave": p.nome.casefold(),
            "pezzi": p.pezzi, "centesimi": p.centesimi, "reparto": "Varie", "extra": {}
        })
    except DuplicateKeyError as e:
        raise Conflitto() from e
```

## Inserire con la Data API di Supabase {#arch-salvasupa}
sintassi: POST REST
cosa: Invia il corpo con la sessione configurata.
cerca: dbcodice database salvasupa post rest comandi backend fastapi python
livello: medio
prova: esegui

Il proprietario viene ricavato da auth.uid nel database. Il client non imposta il proprietario.

```python
elif motore == "supabase":
    r = db.post("scorte_atlante", json=p.model_dump())
    if r.status_code == 409:
        raise Conflitto()
    r.raise_for_status()
```

## Rendere letterali i caratteri di LIKE {#arch-escape}
sintassi: ESCAPE
cosa: Separa la gestione della sintassi SQL da quella dei caratteri jolly.
cerca: dbcodice database escape comandi backend fastapi python
livello: medio
prova: esegui

Il parametro protegge la sintassi. L’escape impedisce che una percentuale cercata nel nome corrisponda a qualsiasi testo.

```python
def prefisso_sql(db, motore, testo):
    # I segnaposto proteggono la sintassi. ESCAPE rende letterali % e _.
    valore = testo.lower().replace("!", "!!").replace("%", "!%").replace("_", "!_")
    if motore == "sqlserver":
        valore = valore.replace("[", "![")
    limite = "TOP (50) " if motore == "sqlserver" else ""
    fine = "" if motore == "sqlserver" else " LIMIT 50"
    query = "SELECT " + limite + "id,nome FROM atlante_prodotti WHERE LOWER(nome) LIKE "
    query += segno(motore) + " ESCAPE '!' ORDER BY id" + fine
    c = db.cursor()
    try:
        c.execute(query, (valore + "%",))
        return [{"id": r[0], "nome": r[1]} for r in c.fetchall()]
    finally:
        c.close()
```

## Cercare lo stesso prefisso in tre motori {#arch-altri}
sintassi: regex ZRANGEBYLEX RPC
cosa: Applica a ogni sistema la sua ricerca letterale.
cerca: dbcodice database altri regex zrangebylex rpc comandi backend fastapi python
livello: medio
prova: esegui

La pagina Redis è estratta in ordine lessicografico e riordinata per codice nel client. Oltre cinquanta risultati può differire dalla pagina SQL.

```python
if motore == "mongo":
    c = db[os.environ["ATLANTE_DB"]].prodotti
    cursore = c.find({"chiave": {"$regex": "^" + re.escape(testo.casefold())}}, {"nome": 1})
    return [{"id": p["_id"], "nome": p["nome"]} for p in cursore.sort("_id", 1).limit(50)]
if motore == "redis":
    inizio = testo.casefold().encode()
    voci = db.zrangebylex("indici:nomi", b"["+inizio, b"["+inizio+b"\xff", start=0, num=50)
    ids = [int(x.rsplit("\0", 1)[1]) for x in voci]
    return [{"id": k, "nome": db.hget(f"atlante:{k}", "nome")} for k in sorted(ids)]
if motore == "supabase":
    r = db.post("rpc/prefisso_atlante", json={"termine": testo})
    r.raise_for_status()
    return r.json()
```
