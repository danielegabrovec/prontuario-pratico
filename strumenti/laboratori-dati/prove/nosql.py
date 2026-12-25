from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier
import os
import sys
import time

base = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(base / "algoritmi"), str(base / "python")]
from connessioni import connessione
import cache
import mongo

motore = os.environ["ATLANTE_MOTORE"]
campione = [
    dict(id=1, nome="Quaderno", pezzi=4, centesimi=250, reparto="Carta", extra={"colore": "blu"}),
    dict(id=2, nome="Penna", pezzi=2, centesimi=120, reparto="Scrittura", extra={"colore": "blu"}),
    dict(id=3, nome="Gomma", pezzi=0, centesimi=80, reparto="Scrittura", extra={"colore": "bianco"})
]
barriera = Barrier(2, timeout=10)


def competi(_):
    with connessione(motore) as db:
        barriera.wait()
        if motore == "redis":
            return cache.preleva(db, 1, 3) == 1
        return mongo.preleva(db[os.environ["ATLANTE_DB"]].prodotti, 1, 3) is not None


def gara():
    with ThreadPoolExecutor(2) as pool:
        assert sorted(pool.map(competi, range(2))) == [False, True]


with connessione(motore) as db:
    if motore == "mongo":
        spazio = db[os.environ["ATLANTE_DB"]]
        mongo.crea(spazio)
        c = spazio.prodotti
        mongo.indicizza(c)
        for p in campione:
            mongo.inserisci(c, p)
        assert mongo.cerca(c, 2)["nome"] == "Penna"
        assert mongo.prefisso(c, "PEN")[0]["_id"] == 2 and not mongo.prefisso(c, ".*")
        assert [x["_id"] for x in mongo.intervallo(c, "Scrittura", 1, 10)] == [2]
        assert [x["_id"] for x in mongo.pagina(c, 1)] == [2, 3]
        assert mongo.testo(c, "Penna")[0]["_id"] == 2
        assert [x["_id"] for x in mongo.json(c)] == [1, 2]
        assert mongo.totale(c)["valore"] == 1240
        assert [x["pezzi"] for x in mongo.gruppi(c)] == [4, 2]
        assert [x["posto"] for x in mongo.classifica(c)] == [1, 1, 2]
        assert mongo.esauriti(c)[0]["_id"] == 3
        assert mongo.piano(c)["nReturned"] == 1
        gara()
        assert mongo.totale(c)["valore"] == 490
        c.update_one({"_id": 1}, {"$set": {"pezzi": 4}})
    elif motore == "redis":
        cache.crea(db)
        for p in campione:
            cache.inserisci(db, p)
        assert cache.cerca(db, 2) == ["Penna", "2", "120"]
        assert cache.prefisso(db, "PEN") == ["2"] and cache.prefisso(db, "*") == []
        assert cache.pagina(db, 1) == ["2", "3"]
        assert cache.gruppo(db, "Scrittura") == ["2", "3"]
        assert cache.totale(db) == 1240
        for _ in range(50):
            if cache.testo(db) == [1, "atlante:2"]:
                break
            time.sleep(.05)
        assert cache.testo(db) == [1, "atlante:2"], cache.testo(db)
        assert cache.intervallo(db) == [1, "atlante:2"]
        assert cache.esauriti(db) == [1, "atlante:3"]
        assert cache.memoria(db, 2)[1] in (59, 60)
        assert cache.messaggio(db, 2)[0][1]["prodotto"] == "2"
        assert len(cache.inventario(db)) == 3
        gara()
        assert cache.totale(db) == 490
        db.hset("atlante:1", "pezzi", 4)
    else:
        raise ValueError(motore)
    print(motore, "indici, ricerche, totale, concorrenza 1/2 OK")
