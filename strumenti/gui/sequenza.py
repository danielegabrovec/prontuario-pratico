"""Esporta nel lettore stati osservati su SQLite, senza percorsi né token."""
import json
from pathlib import Path
import tempfile
import sys

radice = Path(__file__).resolve().parents[2]
base = radice/"strumenti/laboratori-gui"
sys.path.insert(0,str(base/"motore"))
from archivio import Locale
from sessione import gestisci

def traccia(db):
    stato = {}
    for passo in json.loads((base/"prove/casi.json").read_text(encoding="utf8")):
        stato = gestisci(db,{**passo,"stato":{**stato,**passo["campi"]}})
        if any(stato[k]!=v for k,v in passo["atteso"].items()):
            raise ValueError(passo["azione"])
        yield {**{k:stato[k] for k in ("id","nome","pezzi","prezzo","esito","messaggio","totale","righe","applicato")},
               "azione":passo["azione"],"campi":passo["campi"]}


with tempfile.TemporaryDirectory() as area:
    dati = list(traccia(Locale(Path(area)/"dati.sqlite")))
testo = json.dumps(dati,ensure_ascii=False,indent=2)+"\n"
destinazione = radice/"registro/gesti-gui.json"
if "--verifica" in sys.argv:
    if testo!=destinazione.read_text(encoding="utf8"):
        raise SystemExit("Ripeti l’esportazione dei passaggi GUI")
else:
    destinazione.write_text(testo,encoding="utf8")
print(len(dati),"stati verificati")
