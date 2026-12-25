---
argomento: crud-ricerca
titolo: Dati · Ricerca full-text e filtri
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Creare un indice FTS5 su dati esistenti {#crud-fts}
sintassi: FTS5 rebuild
cosa: Collega rowid al codice dell’articolo.
cerca: sqlite sql crud ricerca fts fts5 rebuild
livello: medio
prova: esegui

Il comando rebuild indicizza anche i prodotti inseriti prima della tabella virtuale.

```sql
CREATE VIRTUAL TABLE nomi_fts USING fts5(nome,content='articoli',content_rowid='id',
  tokenize='unicode61 remove_diacritics 2');
INSERT INTO nomi_fts(nomi_fts) VALUES('rebuild');
```

## Sincronizzare inserimenti e cancellazioni {#crud-sincronizza}
sintassi: CREATE TRIGGER
cosa: Mantieni l’indice testuale nella stessa transazione della riga.
cerca: sqlite sql crud ricerca sincronizza create trigger
livello: medio
prova: esegui

Per la cancellazione FTS5 usa il nome precedente.

```sql
CREATE TRIGGER nomi_inseriti AFTER INSERT ON articoli BEGIN
  INSERT INTO nomi_fts(rowid,nome) VALUES(new.id,new.nome);
END;
CREATE TRIGGER nomi_eliminati AFTER DELETE ON articoli BEGIN
  INSERT INTO nomi_fts(nomi_fts,rowid,nome) VALUES('delete',old.id,old.nome);
END;
```

## Aggiornare FTS5 dopo una rinomina {#crud-rinomina}
sintassi: AFTER UPDATE
cosa: Rimuovi i termini del vecchio nome e aggiungi quelli nuovi.
cerca: sqlite sql crud ricerca rinomina after update
livello: medio
prova: esegui

Il test rinomina Penna blu in Caffè nero e verifica entrambe le ricerche.

```sql
CREATE TRIGGER nomi_modificati AFTER UPDATE OF nome ON articoli BEGIN
  INSERT INTO nomi_fts(nomi_fts,rowid,nome) VALUES('delete',old.id,old.nome);
  INSERT INTO nomi_fts(rowid,nome) VALUES(new.id,new.nome);
END;
PRAGMA user_version=2;
COMMIT;
```

## Ordinare per rilevanza con BM25 {#crud-bm25}
sintassi: MATCH bm25
cosa: Ricava termini letterali dal testo e combina i prefissi con AND.
cerca: sqlite python crud ricerca bm25 match
livello: medio
prova: esegui

In FTS5 un valore BM25 più basso si ordina prima. Usa il codice per le parità.

```python
def testo_libero(db, testo, minimo=0, limite=20):
    parole = re.findall(r"[^\W_]+", testo[:100])
    if not parole or not 1 <= limite <= 100:
        raise ValueError("Indica parole e limite valido")
    espressione = " AND ".join('"' + p + '"*' for p in parole)
    return db.execute("""
        SELECT a.id, a.nome, bm25(nomi_fts) AS punteggio
        FROM nomi_fts JOIN articoli a ON a.id=nomi_fts.rowid
        WHERE nomi_fts MATCH ? AND a.pezzi>=?
        ORDER BY punteggio, a.id LIMIT ?
    """, (espressione, minimo, limite)).fetchall()
```

## Combinare filtri SQL dinamici {#crud-dinamica}
sintassi: ORDER BY
cosa: Accetta l’ordinamento solo da una lista definita dal programma.
cerca: sqlite python crud ricerca dinamica order by
livello: medio
prova: esegui

I valori passano tramite parametri e il cursore per codice è ammesso solo con ordinamento coerente.

```python
def dinamica(db, reparto=None, minimo=None, dopo=0, limite=20, ordine="codice"):
    ordinamenti = {"codice":"id", "prezzo":"centesimi, id", "nome":"nome COLLATE NOCASE, id"}
    if ordine not in ordinamenti or not 1 <= limite <= 100 or dopo < 0:
        raise ValueError("Filtro non ammesso")
    if dopo and ordine != "codice":
        raise ValueError("Il cursore numerico richiede ordinamento per codice")
    condizioni, valori = ["id > ?"], [dopo]
    for colonna, dato in [("reparto_id = ?", reparto), ("pezzi >= ?", minimo)]:
        if dato is not None:
            condizioni.append(colonna)
            valori.append(dato)
    query = "SELECT id,nome FROM articoli WHERE " + " AND ".join(condizioni)
    return db.execute(query+" ORDER BY "+ordinamenti[ordine]+" LIMIT ?", [*valori, limite]).fetchall()
```

## Misurare la ricerca con il percentile 95 {#crud-campioni}
sintassi: perf_counter_ns
cosa: Scarta cinque misure di riscaldamento e conserva le successive cinquanta.
cerca: sqlite python crud ricerca campioni perf_counter_ns
livello: medio
prova: esegui

Confronta gli identificativi a ogni esecuzione prima di confrontare i tempi.

```python
def misura(leggi):
    tempi=[]
    for i in range(55):
        inizio=perf_counter_ns()
        ids=[r[0] for r in leggi()]
        ms=(perf_counter_ns()-inizio)/1e6
        if ids!=list(range(19000,19010)):
            raise ValueError("I risultati non coincidono")
        if i>=5:
            tempi.append(ms)
    return {"mediana":round(median(tempi),4),"p95":round(sorted(tempi)[47],4)}
```

## Confrontare LIKE, indice e ricerca FTS5 {#crud-confronto}
sintassi: LIKE NOCASE
cosa: Usa 20.000 nomi sintetici costituiti da una parola.
cerca: sqlite python crud ricerca confronto like nocase
livello: medio
prova: esegui

Su più parole il prefisso del campo e quello di un termine non sono equivalenti.

```python
with db:
    db.execute("DELETE FROM articoli")
    db.executemany("INSERT INTO articoli VALUES (?,?,1,100,1,lower(hex(randomblob(16))))",
                   [(i,f"Merce{i:05}") for i in range(1,20001)])
def prefisso():
    return db.execute("SELECT id FROM articoli WHERE nome LIKE ? ORDER BY id",("Merce1900%",))
senza=misura(prefisso)
db.execute("CREATE INDEX ricerca_nome ON articoli(nome COLLATE NOCASE)")
db.execute("ANALYZE")
con=misura(prefisso)
fts=misura(lambda:testo_libero(db,"Merce1900"))
print(json.dumps({"righe":20000,"scansione":senza,"indice":con,"fts":fts}))
```
