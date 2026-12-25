"""Migrazione, copia e verifica su database distinti. Non sostituisce file preesistenti."""
from argparse import ArgumentParser
from contextlib import closing
from pathlib import Path
import sqlite3

BASE = Path(__file__).resolve().parents[1]
TABELLE = ("articoli", "reparti", "movimenti")


def apri(file, modo="rw"):
    uri = Path(file).resolve().as_uri() + "?mode=" + modo
    db = sqlite3.connect(uri, uri=True, timeout=5)
    db.execute("PRAGMA foreign_keys=ON")
    return db


def migra(db):
    versione = db.execute("PRAGMA user_version").fetchone()[0]
    if versione == 2:
        return
    if versione != 1:
        raise ValueError("Versione di partenza non supportata")
    try:
        db.executescript((BASE/"schema/02-versioni.sql").read_text(encoding="utf8"))
    except sqlite3.Error:
        db.rollback()
        raise


def crea(file):
    Path(file).touch(exist_ok=False)
    with closing(apri(file)) as db:
        db.execute("PRAGMA journal_mode=WAL")
        db.executescript((BASE/"schema/01-base.sql").read_text(encoding="utf8"))
        migra(db)
        verifica(db)


def verifica(db):
    if db.execute("PRAGMA user_version").fetchone()[0] != 2:
        raise ValueError("Versione inattesa")
    if db.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
        raise ValueError("Integrità non confermata")
    if db.execute("PRAGMA foreign_key_check").fetchall():
        raise ValueError("Relazioni non valide")
    db.execute("INSERT INTO nomi_fts(nomi_fts,rank) VALUES('integrity-check',1)")
    db.rollback()


def foto(db):
    return {t: db.execute("SELECT * FROM " + t + " ORDER BY id").fetchall() for t in TABELLE}


def copia(sorgente, destinazione):
    with closing(apri(sorgente, "ro")) as origine:
        Path(destinazione).touch(exist_ok=False)
        with closing(apri(destinazione)) as nuova:
            origine.execute("BEGIN")
            riferimento = foto(origine)
            origine.backup(nuova, pages=64, sleep=0.05)
            verifica(nuova)
            if foto(nuova) != riferimento:
                raise ValueError("La copia non coincide con la lettura iniziale")


def scarica(db, codice, quantita):
    if type(quantita) is not int or quantita <= 0:
        raise ValueError("Richiesta non valida")
    with db:
        cmd = db.execute("UPDATE articoli SET pezzi=pezzi-?,versione=lower(hex(randomblob(16))) "
                         "WHERE id=? AND pezzi>=?", (quantita, codice, quantita))
        if cmd.rowcount != 1:
            raise ValueError("Scorta insufficiente o articolo assente")
        db.execute("INSERT INTO movimenti(articolo_id,delta,causale) VALUES(?,?,'uscita')",
                   (codice, -quantita))


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("azione", choices=["crea", "verifica", "copia", "ripristina", "migra"])
    parser.add_argument("file", type=Path)
    parser.add_argument("destinazione", type=Path, nargs="?")
    args = parser.parse_args()
    if args.azione == "crea":
        crea(args.file)
    elif args.azione in ("copia", "ripristina"):
        if not args.destinazione:
            parser.error("Indica un file di destinazione nuovo")
        copia(args.file, args.destinazione)
    else:
        with closing(apri(args.file)) as conn:
            if args.azione == "migra":
                migra(conn)
            verifica(conn)
    print("Verifica completata ·", args.azione)
