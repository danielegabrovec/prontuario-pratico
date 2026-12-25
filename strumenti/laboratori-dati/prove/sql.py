"""Esegue i blocchi SQL separatamente, con un database vuoto dedicato."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import re
import sys
import os
from threading import Barrier

base = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(base / "python"))
from connessioni import connessione, cerca, segno

motore = os.environ["ATLANTE_MOTORE"]
testo = (base / "algoritmi" / (motore + ".sql")).read_text(encoding="utf-8")
blocchi = dict(re.findall(r"^-- @(\w+)\n(.*?)(?=^-- @|\Z)", testo, re.M | re.S))


def esegui(db, nome, parametri=()):
    cur = db.cursor()
    try:
        if parametri:
            cur.execute(nome, parametri)
        else:
            cur.execute(blocchi[nome].strip())
        righe = [tuple(r) for r in cur.fetchall()] if cur.description else []
        modificate = cur.rowcount
        if motore == "mysql":
            while cur.nextset():
                if cur.description:
                    cur.fetchall()
        return righe, modificate
    finally:
        cur.close()


def verifica(nome, atteso):
    with connessione(motore) as db:
        letti, _ = esegui(db, nome)
        if letti != atteso:
            raise AssertionError((nome, letti, atteso))


if motore == "sqlite":
    verifica("wal", [("wal",)])
    verifica("chiavi", [])
for passo in ["crea", "carica", "indice", "vista", "movimenti", "registra"]:
    verifica(passo, [])
singola = [(2, "Penna")]
esauriti = [(3, "Gomma")]
verifica("cerca", [(2, "Penna", 2, 120)])
verifica("prefisso", singola)
verifica("intervallo", singola)
verifica("esauriti", esauriti)
verifica("pagina", singola + esauriti)
verifica("totale", [(3, 6, 1240)])
verifica("gruppi", [("Carta", 1, 4), ("Scrittura", 2, 2)])
verifica("json", [(1, "Quaderno"), (2, "Penna")])
verifica("classifica", [(1, "Quaderno", 1), (2, "Penna", 1), (3, "Gomma", 2)])
verifica("join", [(1, "Quaderno", 4), (2, "Penna", 2), (3, "Gomma", 0)])
verifica("mancanti", esauriti)
verifica("progressivo", [(1, 1, 5), (1, 2, 4), (2, 3, 2)])
for passo in ["gin", "fts", "popola", "fulltext", "procedura", "funzione", "filtrato"]:
    if passo in blocchi:
        verifica(passo, [])
verifica("testo", singola)
if "richiama" in blocchi:
    verifica("richiama", esauriti)
if motore == "pg":
    verifica("contiene", [(1, "Quaderno"), (2, "Penna")])
if motore == "sqlserver":
    verifica("paginaoffset", [(2, "Penna"), (1, "Quaderno")])
    with connessione(motore) as db:
        assert esegui(db, "output")[0] == [(0, 1)]
        db.rollback()
else:
    with connessione(motore) as db:
        assert esegui(db, "piano")[0]

# Un duplicato invalida anche la prima scrittura.
try:
    with connessione(motore) as db:
        cur = db.cursor()
        cur.execute("INSERT INTO atlante_prodotti SELECT 4,'Agenda',1,200,reparto,extra FROM atlante_prodotti WHERE id=2")
        cur.execute("INSERT INTO atlante_prodotti SELECT * FROM atlante_prodotti WHERE id=2")
        raise AssertionError("Il vincolo univoco non ha funzionato")
except AssertionError:
    raise
except Exception as errore:
    if not any(k in str(errore).lower() for k in ("unique", "duplicate", "duplicat", "violazione", "2627", "1062", "23505")):
        raise
with connessione(motore) as db:
    assert cerca(db, motore, 4) is None
    cur = db.cursor()
    cur.execute("SELECT id FROM scorte_disponibili ORDER BY id")
    assert [r[0] for r in cur.fetchall()] == [1, 2]
    cur.close()

barriera = Barrier(2, timeout=10)
def competi(_):
    with connessione(motore) as db:
        barriera.wait()
        return esegui(db, "preleva")[1]

with ThreadPoolExecutor(2) as pool:
    esiti = sorted(pool.map(competi, range(2)))
    assert esiti == [0, 1], esiti
verifica("totale", [(3, 3, 490)])
verifica("ripristina", [])
verifica("totale", [(3, 6, 1240)])
print(motore, len(blocchi), "blocchi, rollback, concorrenza 1/2, riapertura OK")
