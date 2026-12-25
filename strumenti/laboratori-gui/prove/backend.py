"""Collaudo sui backend adiacenti. Nessuna porta o credenziale di esercizio."""
from pathlib import Path
import tempfile
import subprocess as sp
import sys
import os
import re
import secrets
from queue import Queue
from threading import Thread

base = Path(__file__).resolve().parents[1]
server = base.parent / "dati-avanzati"
win = os.name == "nt"
python = server / (".venv/Scripts/python.exe" if win else ".venv/bin/python")
rust = Path(os.getenv("SCORTE_API_TARGET",server/"rust/target")).resolve()
programmi = {
    "FastAPI":[python, "python/api.py"],
    "Node":[ "node", "node/api.ts"],
    "ASP.NET":["dotnet", "csharp/bin/Release/net10.0/Deposito.dll"],
    "Axum":[rust/"debug"/("atlante-avanzato.exe" if win else "atlante-avanzato")]
}

def leggi(proc, coda):
    for riga in proc.stdout:
        trovato = re.search(rb"http://127\.0\.0\.1:(\d+)",riga)
        if trovato:
            coda.put(trovato[1].decode("ascii"))

def prova(nome, comando, cartella):
    file = cartella / "sintetico.sqlite"
    env = {k:v for k,v in os.environ.items() if not k.startswith(("ATLANTE_","SCORTE_"))}
    env.update(SCORTE_PROVA="1", ATLANTE_FILE=str(file), ATLANTE_MOTORE="sqlite", ATLANTE_HTTP="0",
               ATLANTE_API_KEY=secrets.token_hex(32), PYTHONUNBUFFERED="1",
               QT_QPA_PLATFORM="offscreen", QT_QUICK_BACKEND="software")
    sp.run([python,"-B","python/manutenzione.py","crea",file],cwd=server,env=env,check=True)
    with sp.Popen(comando,cwd=server,env=env,stdout=sp.PIPE,stderr=sp.STDOUT) as proc:
        try:
            porte = Queue()
            Thread(target=leggi,args=(proc,porte),daemon=True).start()
            env["ATLANTE_HTTP"] = porte.get(timeout=20)
            for args in [["prove/modello.py","--api-di-prova"],["python/qt.py","--prova"],
                         ["python/qt.py","--qml","--prova"]]:
                sp.run([sys.executable,"-B",*args],cwd=base,check=True,env=env,timeout=60)
            print(nome,"OK",flush=True)
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except sp.TimeoutExpired:
                proc.kill()


if __name__ == "__main__":
    for nome, comando in programmi.items():
        with tempfile.TemporaryDirectory() as cartella:
            prova(nome, comando, Path(cartella))
