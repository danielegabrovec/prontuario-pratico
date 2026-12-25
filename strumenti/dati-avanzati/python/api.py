from hmac import compare_digest
import os
from typing import Annotated, Literal
from uuid import uuid4

from fastapi import Depends, FastAPI, Header, HTTPException, Path, Query, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field, field_validator
import uvicorn
from deposito import esegui
from ricerche import filtra

chiave = os.environ["ATLANTE_API_KEY"]
if len(chiave) < 32:
    raise ValueError("Chiave locale insufficiente")


def autorizza(x_laboratorio: str = Header(default="")):
    if not compare_digest(x_laboratorio.encode(), chiave.encode()):
        raise HTTPException(401)


app = FastAPI(dependencies=[Depends(autorizza)], docs_url=None, redoc_url=None, openapi_url=None)
Codice = Annotated[int, Path(gt=0, le=2147483647)]


class Articolo(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    id: int = Field(gt=0, le=2147483647)
    nome: str
    pezzi: int = Field(ge=0, le=1000000)
    centesimi: int = Field(ge=0, le=100000000)

    @field_validator("nome")
    @classmethod
    def valida(cls, s):
        s = s.strip()
        if not s or len(s) > 80 or not s.isprintable():
            raise ValueError("Nome non valido")
        return s


@app.middleware("http")
async def proteggi(request, prossimo):
    try:
        risultato = await prossimo(request)
    except Exception:
        risultato = JSONResponse({"errore": "Archivio non disponibile"}, status_code=503)
    risultato.headers["Cache-Control"] = "no-store"
    return risultato


def condizione(h):
    if not h:
        raise HTTPException(428)
    import re
    if not re.fullmatch('"[a-f0-9]{32}"', h):
        raise HTTPException(400)
    return h[1:-1]


def risposta(p, stato=200):
    return JSONResponse(p, status_code=stato, headers={"ETag": '"' + p["versione"] + '"'})


@app.get("/articoli")
def elenco(q: str = Query("", max_length=80),
           modo: Literal["prefisso", "contiene", "simile", "parole"] = "prefisso",
           minimo: int = Query(0, ge=0), massimo: int = Query(1000000, le=1000000),
           dopo: int = Query(0, ge=0, le=2147483647), limite: int = Query(20, ge=1, le=100)):
    if minimo > massimo:
        raise HTTPException(422)
    return filtra(esegui("lista"), q, modo, minimo, massimo, dopo, limite)


@app.get("/articoli/{id}")
def leggi(id: Codice):
    p = next((p for p in esegui("lista") if p["id"] == id), None)
    if not p:
        raise HTTPException(404)
    return risposta(p)


@app.post("/articoli")
def crea(dati: Articolo):
    p = {**dati.model_dump(), "versione": uuid4().hex}
    if not esegui("crea", p):
        raise HTTPException(409)
    return risposta(p, 201)


@app.put("/articoli/{id}")
def modifica(id: Codice, dati: Articolo, if_match: str | None = Header(None)):
    if dati.id != id:
        raise HTTPException(400)
    p = {**dati.model_dump(), "versione": uuid4().hex}
    if not esegui("modifica", p, condizione(if_match)):
        raise HTTPException(412)
    return risposta(p)


@app.delete("/articoli/{id}")
def elimina(id: Codice, if_match: str | None = Header(None)):
    if not esegui("elimina", {"id": id}, condizione(if_match)):
        raise HTTPException(412)
    return Response(status_code=204)


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=int(os.getenv("ATLANTE_HTTP", "58610")), access_log=False)
