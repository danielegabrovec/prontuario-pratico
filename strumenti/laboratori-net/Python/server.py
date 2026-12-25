"""Servizio di confronto con dati sintetici e scritture locali su SQLite."""
import os
import sqlite3
from contextlib import contextmanager
from hmac import compare_digest
from unicodedata import category

import uvicorn
from typing import Annotated
from fastapi import Path, Query, Depends, FastAPI, Header, HTTPException, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, field_validator

app = FastAPI(title="Magazzino locale")
file = "magazzino-python.sqlite"
Id = Annotated[int, Path(ge=-(2**63), le=2**63-1)]


class Prodotto(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    id: int = Field(gt=0, le=2**63 - 1)
    nome: str
    pezzi: int = Field(ge=0, le=1_000_000)
    centesimi: int = Field(ge=0, le=100_000_000)

    @field_validator("nome")
    @classmethod
    def normalizza(cls, nome):
        nome = nome.strip()
        if not 1 <= len(nome) <= 48 or any(category(c) == "Cc" for c in nome):
            raise ValueError("Nome non valido")
        return nome


class Prelievo(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    pezzi: int = Field(gt=0, le=2**63 - 1)


def autorizza(x_laboratorio: str = Header(default="")):
    for ruolo in ("lettore", "gestore"):
        attesa = os.getenv("Chiavi__" + ruolo, "")
        if len(attesa) >= 32 and compare_digest(attesa.encode(), x_laboratorio.encode()):
            if ruolo == "gestore":
                return
            raise HTTPException(403, "Operazione riservata")
    raise HTTPException(401, "Accesso richiesto")


scrittura = [Depends(autorizza)]


@app.middleware("http")
async def niente_cache(request, call_next):
    risposta = await call_next(request)
    risposta.headers["Cache-Control"] = "no-store"
    return risposta


@app.exception_handler(HTTPException)
async def errore(request, exc):
    return JSONResponse({"errore": exc.detail}, status_code=exc.status_code)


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


def inserisci(db, p):
    db.execute("INSERT INTO prodotti VALUES (:id,:nome,:pezzi,:centesimi)", p.model_dump())


def inizializza():
    with archivio() as db:
        db.execute("BEGIN IMMEDIATE")
        if not db.execute("SELECT 1 FROM sqlite_master WHERE name='prodotti'").fetchone():
            db.execute("CREATE TABLE prodotti(id INTEGER PRIMARY KEY,nome TEXT UNIQUE,pezzi INT,centesimi INT)")
            db.executemany("INSERT INTO prodotti VALUES(?,?,?,?)",
                           [(1, "Quaderno", 4, 250), (2, "Penna", 2, 120), (3, "Gomma", 0, 80)])


def cerca(db, id):
    riga = db.execute("SELECT * FROM prodotti WHERE id=?", (id,)).fetchone()
    if not riga:
        raise HTTPException(404, "Prodotto assente")
    return dict(riga)


@app.get("/stato")
def stato():
    return {"pronto": True}


@app.get("/prodotti")
def lista(q: str = "", minimo: Annotated[int, Query(le=2**63-1)] = 0):
    with archivio() as db:
        righe = db.execute("SELECT * FROM prodotti WHERE pezzi>=? ORDER BY id", (max(0, minimo),))
        return [dict(r) for r in righe if q.strip().lower() in r["nome"].lower()]


@app.get("/prodotti/{id}")
def dettaglio(id: Id):
    with archivio() as db:
        return cerca(db, id)


@app.post("/prodotti", status_code=201, dependencies=scrittura)
def crea(p: Prodotto):
    with archivio() as db:
        inserisci(db, p)
    return p


@app.put("/prodotti/{id}", dependencies=scrittura)
def modifica(id: Id, p: Prodotto):
    if id != p.id:
        raise HTTPException(400, "Codici diversi")
    with archivio() as db:
        valori = (p.nome, p.pezzi, p.centesimi, id)
        if not db.execute("UPDATE prodotti SET nome=?, pezzi=?, centesimi=? WHERE id=?", valori).rowcount:
            raise HTTPException(404, "Prodotto assente")
    return p


@app.delete("/prodotti/{id}", dependencies=scrittura)
def elimina(id: Id):
    with archivio() as db:
        if not db.execute("DELETE FROM prodotti WHERE id=?", (id,)).rowcount:
            raise HTTPException(404, "Prodotto assente")
    return Response(status_code=204)


@app.post("/prodotti/{id}/prelievo", dependencies=scrittura)
def preleva(id: Id, richiesta: Prelievo):
    n = richiesta.pezzi
    with archivio() as db:
        effetto = db.execute("UPDATE prodotti SET pezzi=pezzi-? WHERE id=? AND pezzi>=?", (n, id, n))
        p = cerca(db, id)
        if not effetto.rowcount:
            raise HTTPException(409, "Scorta insufficiente")
        return p


@app.post("/importa", status_code=201, dependencies=scrittura)
def importa(righe: list[Prodotto]):
    if not 1 <= len(righe) <= 100:
        raise HTTPException(400, "Inserisci da 1 a 100 prodotti")
    with archivio() as db:
        for p in righe:
            inserisci(db, p)
    return {"inseriti": len(righe)}


@app.get("/riepilogo")
def riepilogo():
    dati = lista()
    c = sum(p["pezzi"] * p["centesimi"] for p in dati)
    return {"articoli": len(dati), "pezzi": sum(p["pezzi"] for p in dati),
            "valore": f"{c // 100},{c % 100:02d} EUR"}


if __name__ == "__main__":
    inizializza()
    uvicorn.run(app, host="127.0.0.1", port=int(os.getenv("Porta", "5189")))
