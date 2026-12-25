"""Inizializzazione esplicita, solo su un database nuovo di laboratorio."""
import os
from uuid import uuid4
from connessioni import connessione
from deposito import esegui, motore

if os.getenv("ATLANTE_CAMPIONE") != "nuovo":
    raise ValueError("È necessario un archivio di prova nuovo")

if motore in ("pg", "mysql", "sqlserver"):
    tipo = "NVARCHAR(160)" if motore == "sqlserver" else "VARCHAR(80)"
    with connessione(motore) as db:
        c = db.cursor()
        c.execute(f"""CREATE TABLE articoli(
          id INTEGER PRIMARY KEY CHECK(id>0),
          nome {tipo} NOT NULL,
          pezzi INTEGER NOT NULL CHECK(pezzi BETWEEN 0 AND 1000000),
          centesimi INTEGER NOT NULL CHECK(centesimi BETWEEN 0 AND 100000000),
          versione VARCHAR(32) NOT NULL
        )""")
        c.close()
elif motore == "mongo":
    with connessione(motore) as db:
        db[os.environ["ATLANTE_DB"]].create_collection("articoli")
elif motore == "redis":
    with connessione(motore) as db:
        if db.exists("inventario:v2"):
            raise ValueError("Hash già presente")
elif motore != "supabase":
    raise ValueError("Per SQLite esegui manutenzione.py crea")

if esegui("lista"):
    raise ValueError("Archivio non vuoto")
for codice, nome, pezzi, prezzo in [(1, "Quaderno", 4, 250), (2, "Penna", 2, 120), (3, "Gomma", 0, 80)]:
    p = dict(id=codice, nome=nome, pezzi=pezzi, centesimi=prezzo, versione=uuid4().hex)
    if not esegui("crea", p):
        raise ValueError("Creazione non riuscita")
