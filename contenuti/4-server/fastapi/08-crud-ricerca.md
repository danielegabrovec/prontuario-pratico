---
argomento: crud-ricerca
titolo: Dati · Filtri e archivi
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Combinare filtri e paginazione {#crud-filtri}
sintassi: minimo massimo dopo limite
cosa: Filtra per quantità e riprendi dal codice precedente.
cerca: fastapi python crud api filtri minimo massimo dopo limite ricerca
livello: medio
prova: esegui

Query e Literal definiscono limiti e modalità ammesse. Il confronto fra minimo e massimo richiede una verifica aggiuntiva.

```python
@app.get("/articoli")
def elenco(q: str = Query("", max_length=80),
           modo: Literal["prefisso", "contiene", "simile", "parole"] = "prefisso",
           minimo: int = Query(0, ge=0), massimo: int = Query(1000000, le=1000000),
           dopo: int = Query(0, ge=0, le=2147483647), limite: int = Query(20, ge=1, le=100)):
    if minimo > massimo:
        raise HTTPException(422)
    return filtra(esegui("lista"), q, modo, minimo, massimo, dopo, limite)
```

## Cercare anche senza accenti {#crud-normalizza}
sintassi: Unicode NFD
cosa: Cerca CAFFE nel nome Caffè.
cerca: fastapi python crud api normalizza unicode nfd ricerca
livello: medio
prova: esegui

casefold gestisce anche casi che la semplice conversione in minuscolo non copre. Il campione confronta parole italiane.

```python
def normalizza(testo):
    s = unicodedata.normalize("NFD", testo.casefold())
    return "".join(c for c in s if not unicodedata.combining(c))
```

## Calcolare la distanza di Levenshtein {#crud-distanza}
sintassi: Levenshtein
cosa: Confronta pena con penna.
cerca: fastapi python crud api distanza levenshtein ricerca
livello: medio
prova: esegui

A ogni carattere aggiorna i costi per inserimento, cancellazione e sostituzione. Conserva solo la riga precedente.

```python
def distanza(a, b):
    precedente = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        nuova = [i]
        for j, cb in enumerate(b, 1):
            nuova.append(min(nuova[-1]+1, precedente[j]+1, precedente[j-1]+(ca != cb)))
        precedente = nuova
    return precedente[-1]
```

## Selezionare la modalità di ricerca {#crud-cerca}
sintassi: prefisso contiene simile parole
cosa: Scegli una ricerca per prefisso, sottostringa, parole o distanza massima uno.
cerca: fastapi python crud api cerca prefisso contiene simile parole ricerca
livello: medio
prova: esegui

Le parole intere usano split. Per la modalità simile l’intero nome deve trovarsi entro un solo errore.

```python
for p in righe:
    if p["id"] <= dopo or not minimo <= p["pezzi"] <= massimo:
        continue
    nome = normalizza(p["nome"])
    if modo == "prefisso":
        valido = nome.startswith(termine)
    elif modo == "contiene":
        valido = termine in nome
    elif modo == "simile":
        valido = distanza(nome, termine) <= 1
    else:
        valido = all(t in nome.split() for t in termine.split())
    if valido:
        risultati.append(p)
return sorted(risultati, key=lambda p: p["id"])[:limite]
```

## Legare i parametri della scrittura {#crud-sql}
sintassi: UPDATE WHERE versione
cosa: Proteggi ogni modifica con codice e versione nella stessa istruzione SQL.
cerca: fastapi python crud api sql update where versione ricerca
livello: medio
prova: esegui

Sostituisci solo i marcatori nelle istruzioni costanti. Il numero di righe aggiornate indica se la versione era valida.

```python
if op == "crea":
    query = "INSERT INTO articoli (" + campi + ") VALUES (?,?,?,?,?)"
    valori = tuple(p[k] for k in campi.split(","))
elif op == "modifica":
    query = "UPDATE articoli SET nome=?,pezzi=?,centesimi=?,versione=? WHERE id=? AND versione=?"
    valori = (p["nome"], p["pezzi"], p["centesimi"], p["versione"], p["id"], attesa)
else:
    query = "DELETE FROM articoli WHERE id=? AND versione=?"
    valori = (p["id"], attesa)
c.execute(query.replace("?", segno(motore)), valori)
return c.rowcount == 1
```

## Sostituire un documento MongoDB {#crud-mongo}
sintassi: replaceOne
cosa: Usa la versione nel filtro di sostituzione del singolo documento.
cerca: fastapi python crud api mongo replaceone ricerca
livello: medio
prova: esegui

La proiezione esclude _id dalle risposte. Il codice resta presente nell’attributo id usato dal contratto.

```python
def documenti(db, op, p, attesa):
    c = db[os.environ["ATLANTE_DB"]].articoli
    if op == "lista":
        return list(c.find({}, {"_id": 0}))
    if op == "crea":
        try:
            c.insert_one({"_id": p["id"], **p})
            return True
        except DuplicateKeyError:
            return False
    filtro = {"_id": p["id"], "versione": attesa}
    if op == "modifica":
        return c.replace_one(filtro, p).matched_count == 1
    return c.delete_one(filtro).deleted_count == 1
```

## Confrontare e scrivere in Redis {#crud-redis}
sintassi: HSETNX EVAL
cosa: Crea il campo solo se assente e modifica con uno script Lua.
cerca: fastapi python crud api redis hsetnx eval ricerca
livello: medio
prova: esegui

HSETNX impedisce di sostituire un campo già presente. Lo script confronta la versione incorporata nel JSON.

```python
def cache(db, op, p, attesa):
    if op == "lista":
        return [json.loads(r) for r in db.hvals("inventario:v2")]
    if op == "crea":
        return bool(db.hsetnx("inventario:v2", str(p["id"]), json.dumps(p)))
    script = """
    local r = redis.call('HGET', KEYS[1], ARGV[1])
    if not r or cjson.decode(r).versione ~= ARGV[2] then return 0 end
    if ARGV[3]=='elimina' then return redis.call('HDEL',KEYS[1],ARGV[1]) end
    redis.call('HSET',KEYS[1],ARGV[1],ARGV[4])
    return 1
    """
    return bool(db.eval(script, 1, "inventario:v2", str(p["id"]), attesa, op, json.dumps(p)))
```

## Scrivere con la Data API di Supabase {#crud-supabase}
sintassi: PostgREST Prefer
cosa: Applica il filtro per ID e versione alla richiesta.
cerca: fastapi python crud api supabase postgrest prefer ricerca
livello: medio
prova: esegui

Il token del chiamante determina il proprietario leggibile. Una risposta senza righe non autorizza a concludere che la modifica sia riuscita.

```python
def remoto(db, op, p, attesa):
    if op == "lista":
        r = db.get("articoli", params={"select": campi, "order": "id"})
        r.raise_for_status()
        return r.json()
    verbo = {"crea": "POST", "modifica": "PATCH", "elimina": "DELETE"}[op]
    filtro = {} if op == "crea" else {"id": f"eq.{p['id']}", "versione": "eq." + attesa}
    r = db.request(verbo, "articoli", params=filtro, headers={"Prefer": "return=representation"},
                   json=None if op == "elimina" else p)
    if r.status_code == 409 and op == "crea":
        return False
    r.raise_for_status()
    return len(r.json()) == 1
```
