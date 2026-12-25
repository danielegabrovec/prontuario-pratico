"""Flask riceve i comandi e apre una Session SQLAlchemy per ciascuna operazione."""
import sys
from flask import Flask, request, jsonify
from sqlalchemy import create_engine, select, update, delete, URL, event
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session
from sqlalchemy.exc import IntegrityError
from regole import archivio, operazione, Rifiuto

app = Flask(__name__,static_folder=None)
app.config.update(MAX_CONTENT_LENGTH=16384,TRUSTED_HOSTS=["127.0.0.1"])
motore = create_engine(URL.create("sqlite",database=str(archivio())),connect_args={"timeout":5})


@event.listens_for(motore,"connect")
def vincoli(connessione,_):
    connessione.execute("PRAGMA foreign_keys=ON")


class Base(DeclarativeBase):
    pass


class Articolo(Base):
    __tablename__ = "articoli"
    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str]
    pezzi: Mapped[int]
    centesimi: Mapped[int]
    versione: Mapped[str]

    def dati(self):
        return {k:getattr(self,k) for k in ("id","nome","pezzi","centesimi","versione")}


def elenco(minimo,massimo,dopo):
    q = select(Articolo).where(Articolo.id>dopo,Articolo.pezzi.between(minimo,massimo)).order_by(Articolo.id)
    with Session(motore) as sessione:
        return [r.dati() for r in sessione.scalars(q)]


def leggi(codice):
    with Session(motore) as sessione:
        p = sessione.get(Articolo,codice)
        return p.dati() if p else None


def crea(p):
    try:
        with Session(motore) as sessione, sessione.begin():
            sessione.add(Articolo(**p))
    except IntegrityError:
        if leggi(p["id"]):
            raise Rifiuto(409)
        raise


def modifica(p,attesa):
    q = update(Articolo).where(Articolo.id==p["id"],Articolo.versione==attesa)
    with Session(motore) as sessione, sessione.begin():
        if sessione.execute(q.values(**{k:v for k,v in p.items() if k!="id"})).rowcount!=1:
            raise Rifiuto(412)


def elimina(codice,attesa):
    q = delete(Articolo).where(Articolo.id==codice,Articolo.versione==attesa)
    with Session(motore) as sessione, sessione.begin():
        if sessione.execute(q).rowcount!=1:
            raise Rifiuto(412)


@app.after_request
def proteggi(r):
    r.headers["Cache-Control"] = "no-store"
    return r


@app.route("/articoli",methods=["GET","POST"])
@app.route("/articoli/<int:codice>",methods=["GET","PUT","DELETE"])
def vista(codice=None):
    try:
        stato,dati = operazione(sys.modules[__name__],request.method,codice,request.headers,
                                request.args,request.get_data)
        if dati is None:
            return "",204
        r = jsonify(dati)
        if isinstance(dati,dict):
            r.set_etag(dati["versione"])
        return r,stato
    except Rifiuto as e:
        return jsonify(errore=e.stato),e.stato
    except Exception:
        return jsonify(errore=503),503
