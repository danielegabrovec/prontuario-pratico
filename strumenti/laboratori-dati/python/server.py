"""Backend locale a utente singolo. Ogni richiesta usa una connessione con durata limitata."""
import os
from hmac import compare_digest
from unicodedata import category
from typing import Annotated
import uvicorn
from fastapi import Depends, FastAPI, Header, HTTPException, Path, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, field_validator
from connessioni import cerca, connessione
from scrittura import Conflitto, inserisci, prefisso

motore = os.environ["ATLANTE_MOTORE"]
chiave = os.environ["ATLANTE_API_KEY"]
if len(chiave) < 32:
    raise ValueError("Impostare una chiave locale temporanea")


def autorizza(x_laboratorio: str = Header(default="")):
    if not compare_digest(x_laboratorio.encode(), chiave.encode()):
        raise HTTPException(401, "Accesso richiesto")


app = FastAPI(dependencies=[Depends(autorizza)], title="Inventario locale")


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


@app.middleware("http")
async def controllo(request, successivo):
    try:
        r = await successivo(request)
    except Exception:
        r = JSONResponse({"errore": "Archivio non disponibile"}, status_code=503)
    r.headers["Cache-Control"] = "no-store"
    return r


@app.get("/prodotti/{id}")
def prodotto(id: Annotated[int, Path(gt=0, le=2147483647)]):
    with connessione(motore) as db:
        nome = cerca(db, motore, id)
        if nome is None:
            raise HTTPException(404, "Prodotto assente")
        return {"id": id, "nome": nome}


@app.get("/ricerca")
def ricerca(q: Annotated[str, Query(min_length=1, max_length=80)]):
    if not q.strip() or any(category(c) == "Cc" for c in q):
        raise HTTPException(422, "Prefisso non valido")
    with connessione(motore) as db:
        return prefisso(db, motore, q.strip())


@app.post("/prodotti", status_code=201)
def crea(p: Prodotto):
    try:
        with connessione(motore) as db:
            inserisci(db, motore, p)
    except Conflitto:
        raise HTTPException(409, "Prodotto già presente")
    return p


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=int(os.getenv("ATLANTE_HTTP", "58530")), access_log=False)
