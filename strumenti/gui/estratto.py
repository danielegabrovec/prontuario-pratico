"""Prove aggiuntive sul progetto distribuito. Non richiedono un server o dati esterni."""
from contextlib import closing
from math import ceil
from pathlib import Path
from statistics import median
from tempfile import TemporaryDirectory
from time import perf_counter
from zipfile import ZipFile
import json
import os
import sqlite3
import subprocess as sp
import sys

radice = Path(__file__).resolve().parents[2]


def misura(funzione, numero=40):
    tempi = []
    for _ in range(numero):
        t = perf_counter()
        funzione()
        tempi.append((perf_counter()-t)*1000)
    return [round(median(tempi),3), round(sorted(tempi)[ceil(numero*.95)-1],3)]


def controlla(base):
    sys.path.insert(0,str(base/"motore"))
    from archivio import Locale, Remoto
    from dominio import prepara
    from sessione import gestisci

    class Interrotto:
        """Simula una lettura fallita dopo la conferma della scrittura."""
        def __init__(self,db):
            self.salva = db.salva
        def elenco(self):
            raise OSError("Disconnessione")

    file = base/"test.sqlite"
    db = Locale(file)
    s = gestisci(db,{"azione":"avvio"})
    parziale = gestisci(Interrotto(db),{"azione":"salva","stato":dict(s,pezzi="27")})
    assert parziale["esito"]=="parziale" and Locale(file).elenco()[0]["pezzi"]==27
    assert gestisci(db,{"azione":"rileggi","stato":parziale})["totale"]=="3 articoli · 69,90 EUR"
    print("Rilettura interrotta dopo la scrittura OK")
    pagina = Remoto(1,"x"*32)
    for n in (1000,1001):
        righe = [{"id":i+1} for i in range(n)]
        def leggi(metodo,indirizzo):
            assert metodo=="GET"
            da = int(indirizzo.split("dopo=")[1])
            return righe[da:da+100]
        pagina.invia = leggi
        try:
            assert pagina.elenco()==righe and n==1000
        except ValueError:
            assert n==1001
    pagina.invia = lambda *_: [{"id":1},{"id":1}]
    try:
        pagina.elenco()
        raise AssertionError("Il cursore ripetuto deve interrompere il caricamento")
    except ValueError:
        pass
    print("Pagine simulate, soglia 1000 e ID ripetuto OK")

    env = {k:v for k,v in os.environ.items() if not k.startswith(("SCORTE_","ATLANTE_"))}
    env.update(SCORTE_FILE=str(file))
    for n in (3,1000):
        if n>3:
            with closing(sqlite3.connect(file)) as conn, conn:
                conn.executemany("INSERT INTO scorte_gui VALUES (?,?,1,250,?)",
                                 [(i,"Prodotto "+str(i),str(i)) for i in range(4,n+1)])
        dati = db.elenco()
        assert len(dati)==n
        ingresso = json.dumps({"azione":"cerca","stato":dict(prepara(dati),filtro="pen")}).encode()
        def comando():
            risposta=sp.check_output([sys.executable,"-B","motore/sessione.py"],input=ingresso,cwd=base,env=env,timeout=8)
            assert json.loads(risposta)["totale"]=="1 articolo · 2,40 EUR"
        print(n,"righe, mediana e p95 ms",{"filtro":misura(lambda:prepara(dati,"pen")),
              "lettura":misura(db.elenco),"processo":misura(comando,20)})
    for nome in ("tkinter","pyside","qml"):
        sp.run([sys.executable,"-B","avvia.py",nome,"--prova"],cwd=base,env=env,check=True,timeout=45)
    assert db.elenco()==dati
    print("Tre viste estratte e separazione del file di prova OK")


if __name__=="__main__":
    if not __debug__:
        raise SystemExit("Disattivare -O")
    with TemporaryDirectory() as cartella:
        with ZipFile(radice/"moduli/laboratori-gui.zip") as z:
            assert z.testzip() is None
            assert all(not Path(k).is_absolute() and ".." not in Path(k).parts for k in z.namelist())
            z.extractall(cartella)
        controlla(Path(cartella))
