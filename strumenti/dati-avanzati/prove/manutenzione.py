from contextlib import closing
import json
from pathlib import Path
import sqlite3
import sys
import tempfile

base=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base/"python"))
from manutenzione import apri, copia, foto, migra, scarica, verifica
from ricerche import dinamica, distanza, testo_libero
from portabile import importa

if not __debug__:
    raise RuntimeError("Avvia la prova senza -O")

with tempfile.TemporaryDirectory() as cartella:
    originale,backup,ritorno=[Path(cartella)/(n+".sqlite") for n in ("originale","backup","ritorno")]
    originale.touch()
    with closing(apri(originale)) as db:
        db.execute("PRAGMA journal_mode=WAL")
        db.executescript((base/"schema/01-base.sql").read_text(encoding="utf8"))
        prima=db.execute("SELECT id,nome,pezzi,centesimi,reparto_id FROM articoli ORDER BY id").fetchall()
        migra(db)
        migra(db)
        assert [x[:5] for x in foto(db)["articoli"]]==prima
        verifica(db)
        assert distanza("penna","pena")==1
        assert distanza("","penna")==5
        assert dinamica(db,reparto=3,minimo=1)==[(2,"Penna")]
        assert dinamica(db,dopo=1,limite=1)==[(2,"Penna")]
        try:
            dinamica(db,ordine="campo impossibile")
            raise AssertionError("Ordinamento non respinto")
        except ValueError:
            pass
        assert testo_libero(db,"pen")[0][:2]==(2,"Penna")
        with db:
            db.execute("INSERT INTO articoli VALUES(5,'Penna blu',4,15,1,'prova')")
        assert len(testo_libero(db,"pen blu"))==1
        with db:
            db.execute("UPDATE articoli SET nome='Caffè nero' WHERE id=5")
        assert not testo_libero(db,"pen blu")
        assert testo_libero(db,"caffe")[0][0]==5
        with db:
            db.execute("DELETE FROM articoli WHERE id=5")
        assert not testo_libero(db,"caffe")
        scarica(db,1,3)
        snapshot=foto(db)
        try:
            scarica(db,1,3)
            raise AssertionError("Doppio prelievo")
        except ValueError:
            pass
        assert foto(db)==snapshot
        copia(originale,backup)
        scarica(db,2,1)
        assert foto(db)!=snapshot
    copia(backup,ritorno)
    with closing(apri(ritorno)) as db:
        assert foto(db)==snapshot
        verifica(db)
    try:
        copia(backup,originale)
        raise AssertionError("Sovrascrittura")
    except FileExistsError:
        pass
    corrotto=Path(cartella)/"corrotto.json"
    riga={"id":1,"nome":"Gomma","pezzi":0,"centesimi":80}
    for dati in [{"formato":2},{"formato":1,"articoli":[riga,riga]},
                 {"formato":1,"articoli":[{**riga,"pezzi":-1}]}]:
        corrotto.write_text(json.dumps(dati))
        nuovo=Path(cartella)/"rifiutato.sqlite"
        try:
            importa(corrotto,nuovo)
            raise AssertionError("Formato accettato")
        except ValueError:
            assert not nuovo.exists()
print("Migrazione, FTS5, filtri, backup e ripristino OK")
