"""Avvio dalla radice estratta, con lo stesso interprete anche per i processi secondari."""
from argparse import ArgumentParser
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import time
from contextlib import contextmanager
import subprocess
import sys

base = Path(__file__).resolve().parent
exe = ".exe" if os.name=="nt" else ""
python = sys.executable
dotnet = {"wpf":("Wpf","Wpf"), "avalonia":("Avalonia","ScorteAvalonia"),
          "winui":("WinUI","ScorteWinUI"), "maui":("Maui","ScorteMaui")}
rust = ["gpui","iced","egui","slint","tauri"]
viste = ["tkinter","pyside","qml","qt","quick",*dotnet,*rust,"electron"]


def comando(nome, prova):
    if nome in ("tkinter","pyside","qml"):
        cmd = [python,"-B","python/tk.py" if nome=="tkinter" else "python/qt.py"]
    elif nome in ("qt","quick"):
        cmd = [base/"build"/("scorte"+exe)]
    elif nome in dotnet:
        progetto, app = ("MauiProva","MauiProva") if prova and nome=="maui" else dotnet[nome]
        lista = list((base/"dotnet"/progetto/"bin/Release").rglob(app+exe))
        if len(lista)!=1:
            raise SystemExit("Compila una sola versione Release di "+progetto+". Vedi AVVIO.md.")
        cmd = [lista[0]]
    elif nome in rust:
        if prova and nome!="tauri":
            manifest = "rust/gpui/Cargo.toml" if nome=="gpui" else "rust/Cargo.toml"
            return ["cargo","test","--locked","--manifest-path",manifest,"-p","scorte-"+nome]
        target = Path(os.getenv("CARGO_TARGET_DIR",base/("rust/gpui/target" if nome=="gpui" else "rust/target")))
        return [target.resolve()/"debug"/("scorte-"+nome+exe)]
    else:
        return [base/"web/node_modules/electron/dist"/("electron"+exe),base/"web"]
    if nome in ("qml","quick"):
        cmd.append("--qml")
    if prova:
        cmd.append("--prova")
    return cmd


@contextmanager
def area_temporanea():
    area = TemporaryDirectory()
    try:
        yield area.name
    finally:
        # WebView2 termina i processi del profilo poco dopo la chiusura della finestra.
        for tentativo in range(40):
            try:
                area.cleanup()
                break
            except PermissionError:
                if tentativo==39:
                    raise
                time.sleep(0.25)


def avvia(args):
    env = dict(os.environ,SCORTE_ROOT=str(base),SCORTE_PYTHON=python)
    env.pop("SCORTE_PROVA",None)
    if not args.http:
        env.pop("ATLANTE_HTTP",None)
        env.pop("ATLANTE_API_KEY",None)
    elif not env.get("ATLANTE_HTTP") or not env.get("ATLANTE_API_KEY"):
        raise SystemExit("Configura la porta e la chiave del laboratorio Dati avanzati.")
    if args.prova and args.vista=="electron":
        raise SystemExit("Per la prova Electron usa Playwright come indicato in AVVIO.md.")
    cmd = comando(args.vista,args.prova)
    with area_temporanea() as cartella:
        if args.prova:
            env.update(SCORTE_FILE=str(Path(cartella)/"prova.sqlite"),SCORTE_PROVA="1",
                       WEBVIEW2_USER_DATA_FOLDER=str(Path(cartella)/"profilo"),
                       QT_QPA_PLATFORM="offscreen",QT_QUICK_BACKEND="software")
        try:
            codice = subprocess.run(cmd,cwd=base,env=env).returncode
            if args.prova and args.vista=="winui" and codice==0:
                risultato = Path(env["SCORTE_FILE"]+".ok")
                if not risultato.exists():
                    raise SystemExit("WinUI non ha completato la prova.")
                print(risultato.read_text(encoding="utf8"))
            return codice
        except FileNotFoundError:
            raise SystemExit(f"Manca {cmd[0]}. Segui AVVIO.md prima di riprovare.")


if __name__=="__main__":
    parser=ArgumentParser(description=__doc__)
    parser.add_argument("vista",choices=viste)
    modo=parser.add_mutually_exclusive_group()
    modo.add_argument("--prova",action="store_true",help="Archivio locale temporaneo")
    modo.add_argument("--http",action="store_true",help="Collega il backend di Dati avanzati")
    sys.exit(avvia(parser.parse_args()))
