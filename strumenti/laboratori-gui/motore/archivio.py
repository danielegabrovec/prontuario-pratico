"""Adattatori SQLite e HTTP. I dati restituiti alla vista non includono la chiave HTTP."""
from contextlib import closing
from pathlib import Path
import http.client
import json
import os
import sqlite3
from uuid import uuid4


class Conflitto(Exception):
    pass


class Locale:
    def __init__(self, file):
        self.file = Path(file)
        self.file.parent.mkdir(parents=True, exist_ok=True)
        with closing(self.apri()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            if not db.execute("SELECT 1 FROM sqlite_schema WHERE name='scorte_gui'").fetchone():
                db.execute("""CREATE TABLE scorte_gui (
                    id INTEGER PRIMARY KEY, nome TEXT NOT NULL, pezzi INTEGER NOT NULL CHECK(pezzi>=0),
                    centesimi INTEGER NOT NULL CHECK(centesimi>=0), versione TEXT NOT NULL)""")
                db.executemany("INSERT INTO scorte_gui VALUES (?,?,?,?,?)",
                               [(1,"Quaderno",4,250,uuid4().hex),
                                (2,"Penna",2,120,uuid4().hex),(3,"Gomma",0,80,uuid4().hex)])

    def apri(self):
        db = sqlite3.connect(self.file, timeout=3)
        db.row_factory = sqlite3.Row
        return db

    def elenco(self):
        with closing(self.apri()) as db:
            return [dict(r) for r in db.execute("SELECT * FROM scorte_gui ORDER BY id")]

    def salva(self, id, versione, dati):
        nuovo = uuid4().hex
        with closing(self.apri()) as db, db:
            r = db.execute("""UPDATE scorte_gui SET nome=?, pezzi=?, centesimi=?, versione=?
                             WHERE id=? AND versione=?""",
                           (dati["nome"], dati["pezzi"], dati["centesimi"], nuovo, id, versione))
            if r.rowcount != 1:
                raise Conflitto()
        return dict(dati, id=id, versione=nuovo)


class Remoto:
    def __init__(self, porta, chiave):
        if not 1 <= porta <= 65535 or len(chiave) < 32:
            raise ValueError("Configurazione HTTP assente")
        self.porta = porta
        self.chiave = chiave

    def invia(self, metodo, percorso, corpo=None, versione=None):
        headers = {"X-Laboratorio": self.chiave, "Content-Type": "application/json"}
        if versione is not None:
            headers["If-Match"] = '"' + versione + '"'
        with closing(http.client.HTTPConnection("127.0.0.1", self.porta, timeout=5)) as rete:
            rete.request(metodo, percorso, json.dumps(corpo) if corpo else None, headers)
            r = rete.getresponse()
            if r.status == 412:
                raise Conflitto()
            if r.status != 200:
                raise OSError("Risposta non valida")
            raw = r.read(1_048_577)
            if len(raw) > 1_048_576:
                raise ValueError("Risposta troppo grande")
            return json.loads(raw)

    def elenco(self):
        # I backend del laboratorio ordinano per codice e accettano al massimo 100 righe per pagina.
        righe = []
        ultimo = 0
        while len(righe) <= 1000:
            pagina = self.invia("GET", f"/articoli?limite=100&dopo={ultimo}")
            if not isinstance(pagina,list) or len(pagina)>100:
                raise ValueError("Pagina non valida")
            for r in pagina:
                if type(r["id"]) is not int or r["id"] <= ultimo:
                    raise ValueError("Elenco non ordinato")
                ultimo = r["id"]
                righe.append(r)
            if len(righe) > 1000:
                break
            if len(pagina) < 100:
                return righe
        raise ValueError("Limite del laboratorio superato")

    def salva(self, id, versione, dati):
        return self.invia("PUT", f"/articoli/{id}", dict(dati,id=id), versione)


def archivio():
    if "ATLANTE_HTTP" in os.environ:
        return Remoto(int(os.environ["ATLANTE_HTTP"]), os.getenv("ATLANTE_API_KEY",""))
    file = os.getenv("SCORTE_FILE", str(Path.home() / ".atlante-scorte" / "inventario.sqlite"))
    return Locale(file)
