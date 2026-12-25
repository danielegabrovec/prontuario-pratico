"""Snapshot logico v1 dei soli articoli. Nessuna credenziale, solo file di destinazione nuovi."""
import json
from pathlib import Path
from contextlib import closing
import sys
import tempfile
from uuid import uuid4

from manutenzione import apri, crea, verifica

CAMPI = ("id", "nome", "pezzi", "centesimi")


def esporta(file):
    from deposito import esegui
    righe = sorted(esegui("lista"), key=lambda p: p["id"])
    dati = [{k: p[k] for k in CAMPI} for p in righe]
    convalida(dati)
    with Path(file).open("x", encoding="utf8") as f:
        json.dump({"formato": 1, "articoli": dati}, f, ensure_ascii=False, indent=2)
    return dati


def convalida(righe):
    if not isinstance(righe, list) or len(righe) > 5000:
        raise ValueError("Elenco non valido")
    visti = set()
    for p in righe:
        if not isinstance(p, dict) or set(p) != set(CAMPI):
            raise ValueError("Campi inattesi")
        if not isinstance(p["nome"], str) or not 1 <= len(p["nome"].strip()) <= 80:
            raise ValueError("Nome non valido")
        for k, minimo, massimo in [("id",1,2147483647),("pezzi",0,1000000),("centesimi",0,100000000)]:
            if type(p[k]) is not int or not minimo <= p[k] <= massimo:
                raise ValueError(k)
        if p["id"] in visti:
            raise ValueError("Codice duplicato")
        visti.add(p["id"])


def importa(file, destinazione):
    if Path(file).stat().st_size > 8_000_000:
        raise ValueError("File troppo grande")
    dati = json.loads(Path(file).read_text(encoding="utf8"))
    if not isinstance(dati, dict) or type(dati.get("formato")) is not int or dati["formato"] != 1:
        raise ValueError("Versione sconosciuta")
    righe = dati.get("articoli")
    convalida(righe)
    crea(destinazione)
    with closing(apri(destinazione)) as db:
        with db:
            db.execute("DELETE FROM articoli")
            db.executemany("INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES(?,?,?,?,?)",
                           [(*(p[k] for k in CAMPI), uuid4().hex) for p in righe])
        verifica(db)
        lette = db.execute("SELECT id,nome,pezzi,centesimi FROM articoli ORDER BY id").fetchall()
        if lette != sorted(tuple(p[k] for k in CAMPI) for p in righe):
            raise ValueError("Il ripristino non coincide con la copia")
    return len(righe)


if __name__ == "__main__":
    if sys.argv[1:] == ["prova"]:
        with tempfile.TemporaryDirectory() as cartella:
            file = Path(cartella)/"prodotti.json"
            righe = esporta(file)
            if importa(file, Path(cartella)/"riletto.sqlite") != 3:
                raise ValueError("Controllare il campione")
            if sum(p["pezzi"]*p["centesimi"] for p in righe) != 1240:
                raise ValueError("Totale inatteso")
            print("Ripristino 1240 OK")
    elif len(sys.argv) == 3 and sys.argv[1] == "esporta":
        print(len(esporta(sys.argv[2])), "righe esportate")
    elif len(sys.argv) == 4 and sys.argv[1] == "importa":
        print(importa(sys.argv[2], sys.argv[3]), "righe ripristinate")
    else:
        raise SystemExit("Usa esporta FILE.json oppure importa FILE.json NUOVO.sqlite")
