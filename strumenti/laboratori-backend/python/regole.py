"""Contratto comune ai due servizi Python. I framework gestiscono HTTP e il proprio ORM."""
from hmac import compare_digest
from pathlib import Path
from uuid import uuid4
import json
import os
import re
import sys

base = Path(__file__).resolve().parents[1]
# Nel pacchetto estratto la funzione di ricerca proviene dallo stesso sorgente del laboratorio dati.
sys.path.insert(0,str(base/"comune/python" if (base/"comune").exists() else base.parent/"dati-avanzati/python"))
from ricerche import filtra


class Rifiuto(Exception):
    def __init__(self, stato):
        self.stato = stato


def archivio():
    file = Path(os.environ["ATLANTE_FILE"]).resolve(strict=True)
    if not file.is_file() or len(os.environ.get("ATLANTE_API_KEY","")) < 32:
        raise RuntimeError("Prepara archivio e chiave di laboratorio")
    return file


def autorizza(headers):
    chiave = os.environ["ATLANTE_API_KEY"].encode()
    if not compare_digest(headers.get("X-Laboratorio", "").encode(), chiave):
        raise Rifiuto(401)


def versione(headers):
    valore = headers.get("If-Match")
    if valore is None:
        raise Rifiuto(428)
    if not re.fullmatch('"[a-f0-9]{32}"', valore):
        raise Rifiuto(400)
    return valore[1:-1]


def articolo(raw):
    try:
        p = json.loads(raw.decode("utf8"))
    except (ValueError,RecursionError):
        raise Rifiuto(422)
    if type(p) is not dict or set(p) != {"id","nome","pezzi","centesimi"}:
        raise Rifiuto(422)
    for k, minimo, massimo in [("id",1,2147483647),("pezzi",0,1000000),("centesimi",0,100000000)]:
        if type(p[k]) is not int or not minimo <= p[k] <= massimo:
            raise Rifiuto(422)
    nome = p["nome"]
    if not isinstance(nome,str) or not 1 <= len(nome.strip()) <= 80 or not nome.strip().isprintable():
        raise Rifiuto(422)
    return {**p,"nome":nome.strip(),"versione":uuid4().hex}


def ricerca(parametri, carica):
    def numero(k, predefinito, massimo=1000000):
        s = parametri.get(k,str(predefinito))
        if not re.fullmatch("[0-9]{1,10}",s) or int(s)>massimo:
            raise Rifiuto(422)
        return int(s)
    minimo, massimo = numero("minimo",0), numero("massimo",1000000)
    dopo, limite = numero("dopo",0,2147483647), numero("limite",20,100)
    modo, q = parametri.get("modo","prefisso"), parametri.get("q","")
    if minimo>massimo or not limite or len(q)>80 or modo not in ("prefisso","contiene","simile","parole"):
        raise Rifiuto(422)
    righe = carica(minimo,massimo,dopo)
    return filtra(righe, q, modo, minimo, massimo, dopo, limite)


def operazione(db,metodo,codice,headers,parametri,leggi):
    autorizza(headers)
    if codice is not None and not 1 <= codice <= 2147483647:
        raise Rifiuto(422)
    if metodo=="GET":
        if codice is None:
            return 200,ricerca(parametri,db.elenco)
        p = db.leggi(codice)
        if p is None:
            raise Rifiuto(404)
        return 200,p
    if metodo=="DELETE" and codice is not None:
        db.elimina(codice,versione(headers))
        return 204,None
    if (metodo,codice is None) not in [("POST",True),("PUT",False)]:
        raise Rifiuto(405)
    if headers.get("Content-Type","").split(";")[0].strip().lower()!="application/json":
        raise Rifiuto(415)
    p = articolo(leggi())
    if metodo=="POST":
        db.crea(p)
        return 201,p
    if codice!=p["id"]:
        raise Rifiuto(400)
    db.modifica(p,versione(headers))
    return 200,p
