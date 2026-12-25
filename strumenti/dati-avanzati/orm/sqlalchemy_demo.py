"""CRUD SQLAlchemy su una copia del database migrato."""
from pathlib import Path
from uuid import uuid4
import os

from sqlalchemy import create_engine, ForeignKey, select, update, delete, event
from sqlalchemy.engine import URL
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session, relationship


class Base(DeclarativeBase):
    pass


class Reparto(Base):
    __tablename__ = "reparti"
    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str]


class Articolo(Base):
    __tablename__ = "articoli"
    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str]
    pezzi: Mapped[int]
    centesimi: Mapped[int]
    versione: Mapped[str]
    reparto_id: Mapped[int] = mapped_column(ForeignKey("reparti.id"))
    reparto: Mapped[Reparto] = relationship()


def esegui(file):
    if not __debug__:
        raise RuntimeError("Avvia il collaudo senza -O")
    db = create_engine(URL.create("sqlite", database=str(Path(file).resolve(strict=True))))
    event.listen(db, "connect", lambda conn, _: conn.execute("PRAGMA foreign_keys=ON"))
    prima, dopo = uuid4().hex, uuid4().hex
    try:
        with Session(db) as s, s.begin():
            s.add(Articolo(id=20, nome="Agenda", pezzi=1, centesimi=125, reparto_id=2, versione=prima))
        with Session(db) as s, s.begin():
            q = select(Articolo).where(Articolo.id == 20)
            p = s.scalars(q).one()
            assert p.nome == "Agenda" and p.reparto.nome == "Carta"
            comando = update(Articolo).where(Articolo.id == 20, Articolo.versione == prima)
            assert s.execute(comando.values(pezzi=3, versione=dopo)).rowcount == 1
            assert s.execute(comando.values(pezzi=8)).rowcount == 0
        with Session(db) as s:
            with s.begin():
                with s.begin_nested() as salva:
                    s.execute(update(Articolo).where(Articolo.id == 20).values(pezzi=99))
                    salva.rollback()
                assert s.get(Articolo, 20).pezzi == 3
                r = s.execute(delete(Articolo).where(Articolo.id == 20, Articolo.versione == dopo))
                assert r.rowcount == 1
        with Session(db) as s:
            assert s.get(Articolo, 20) is None
        print("SQLAlchemy OK")
    finally:
        db.dispose()


if __name__ == "__main__":
    esegui(os.environ["ATLANTE_FILE"])
