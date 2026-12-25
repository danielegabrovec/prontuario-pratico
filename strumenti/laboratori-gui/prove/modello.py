"""Stessa sequenza sul file e sulle quattro API del laboratorio precedente."""
from pathlib import Path
from tempfile import TemporaryDirectory
import sys
import json
import os

base = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/"motore"))
from archivio import Locale, Remoto
from sessione import gestisci
from dominio import valida, NonValido

def verifica(db):
    stato = {}
    for passo in json.loads((base/"prove/casi.json").read_text(encoding="utf8")):
        stato = gestisci(db, {**passo, "stato": {**stato, **passo["campi"]}})
        for k, v in passo["atteso"].items():
            if stato[k] != v:
                raise AssertionError((passo["azione"], k, v, stato[k]))
    print("24 gesti OK")

    # Due finestre partono dal medesimo token, come due utenti distinti.
    a = gestisci(db, {"azione":"avvio"})
    b = dict(a)
    nuovo = gestisci(db, {"azione":"salva","stato":dict(a,pezzi="8")})
    rifiuto = gestisci(db, {"azione":"salva","stato":dict(b,pezzi="9")})
    assert nuovo["esito"] == "salvato"
    assert rifiuto["esito"] == "conflitto" and rifiuto["pezzi"] == "9"
    corrente = gestisci(db, {"azione":"rileggi","stato":rifiuto})
    assert corrente["pezzi"] == "8"
    assert gestisci(db, {"azione":"salva","stato":dict(corrente,pezzi="4")})["esito"] == "salvato"
    print("Conflitto, recupero e ripristino OK")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Disattivare -O durante le verifiche")
    if "--api-di-prova" in sys.argv:
        verifica(Remoto(int(os.environ["ATLANTE_HTTP"]),os.environ["ATLANTE_API_KEY"]))
    else:
        with TemporaryDirectory() as cartella:
            file = Path(cartella)/"prova.sqlite"
            verifica(Locale(file))
            assert Locale(file).elenco()[0]["pezzi"] == 4
        for campo, valore in [("pezzi","1000001"),("prezzo","1000000,01"),
                              ("prezzo","10e2"),("nome","a"*81),("pezzi","1.5")]:
            try:
                valida({**dict(pezzi="2",nome="Penna",prezzo="1,20"),campo:valore})
                raise AssertionError(campo)
            except NonValido as e:
                assert e.campo == campo
        print("Riapertura e limiti OK")
