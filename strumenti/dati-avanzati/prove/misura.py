"""Stessa ricerca per prefisso su descrizioni sintetiche a parola singola."""
import json
from pathlib import Path
from statistics import median
import sys
import tempfile
from time import perf_counter_ns

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"python"))
from manutenzione import apri, crea
from ricerche import testo_libero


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


with tempfile.TemporaryDirectory() as cartella:
    file=Path(cartella)/"ricerca.sqlite"
    crea(file)
    db=apri(file)
    try:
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
    finally:
        db.close()
