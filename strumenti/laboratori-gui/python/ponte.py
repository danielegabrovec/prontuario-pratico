"""Esegue il lavoro fuori dal thread grafico. La vista legge il risultato dal proprio ciclo eventi."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import sys
import os

base = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/"motore"))
from archivio import archivio
from sessione import gestisci

campi = ("nome","pezzi","prezzo","filtro")
prove = json.loads((base/"prove/casi.json").read_text(encoding="utf8"))


class Ponte:
    def __init__(self, vista, prova=False, foto=None):
        if prova and os.getenv("SCORTE_PROVA") != "1":
            raise RuntimeError("Usa avvia.py con --prova")
        self.vista = vista
        self.lavoro = ThreadPoolExecutor(max_workers=1)
        self.stato = {}
        self.indice = 0
        self.prova = prova
        self.foto = foto
        self.attivo = False
        vista.collega(self.invia)
        self.invia("avvio")

    def invia(self, azione, codice=0):
        if self.attivo:
            return
        valori = {k:self.vista.leggi(k) for k in campi} if self.stato else {}
        comando = dict(azione=azione,codice=codice,stato={**self.stato,**valori})
        self.attivo = True
        self.vista.attendi(True)
        self.operazione = self.lavoro.submit(lambda: gestisci(archivio(),comando))
        self.vista.dopo(self.controlla)

    def controlla(self):
        if not self.operazione.done():
            self.vista.dopo(self.controlla)
            return
        self.attivo = False
        self.vista.attendi(False)
        try:
            self.stato = self.operazione.result()
        except Exception:
            self.vista.scrivi("messaggio","Risposta mancante. Controlla il servizio e rileggi.")
            if self.prova or self.foto:
                self.vista.fine(1)
            return
        self.vista.mostra(self.stato)
        if self.foto:
            self.vista.dopo(lambda: self.vista.fotografa(self.foto),400)
        elif self.prova:
            self.verifica()

    def verifica(self):
        passo = prove[self.indice]
        for k, v in passo["atteso"].items():
            letto = self.stato[k] if k in ("id","esito") else self.vista.leggi(k)
            if letto != v:
                print(self.indice+1,k,repr(letto),repr(v),file=sys.stderr)
                return self.vista.fine(1)
        self.indice += 1
        if self.indice == len(prove):
            print(self.indice,"gesti OK")
            self.vista.fine(0)
            return
        def prossimo():
            p = prove[self.indice]
            for k, v in p["campi"].items():
                self.vista.scrivi(k,v)
            self.vista.premi(p["azione"],p.get("codice",0))
        self.vista.dopo(prossimo)
