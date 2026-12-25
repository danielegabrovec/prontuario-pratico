"""Avvia un esempio oppure verifica le uscite usando controlli reali senza mostrare finestre."""
import argparse
import importlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

BASE = Path(__file__).resolve().parent
CASI = json.loads((BASE / "casi.json").read_text(encoding="utf-8"))

def modifica(motore, vista, nome, valore):
    controllo = getattr(vista, nome)
    if motore == "tkinter":
        if nome == "spunta":
            vista.scelto.set(valore)
        elif nome == "scelta":
            controllo.current(valore)
        elif nome == "scala":
            controllo.set(valore)
        elif nome == "note":
            controllo.delete("1.0", "end")
            controllo.insert("1.0", valore)
        else:
            controllo.delete(0, "end")
            controllo.insert(0, valore)
    elif motore == "qml":
        chiave = {"spunta":"checked", "scelta":"currentIndex", "scala":"value"}.get(nome, "text")
        if not controllo.setProperty(chiave, valore):
            raise ValueError(f"{nome}.{chiave} assente")
    elif nome == "spunta":
        controllo.setChecked(valore)
    elif nome == "scelta":
        controllo.setCurrentIndex(valore)
    elif nome == "scala":
        controllo.setValue(valore)
    elif nome == "note":
        controllo.setPlainText(valore)
    else:
        controllo.setText(valore)

def esegui(motore, caso, verifica):
    cartella = BASE / motore / caso
    sys.path.insert(0, str(cartella))
    try:
        v = importlib.import_module("vista")
        logica = importlib.import_module("logica")
        if not verifica:
            if motore == "tkinter":
                v.finestra.mainloop()
            else:
                v.finestra.show()
                v.app.exec()
            return
        uscite = []
        for passo in CASI[motore][caso]["passi"]:
            for nome, valore in passo.items():
                if nome != "clic":
                    modifica(motore, v, nome, valore)
            if passo.get("clic", True):
                if motore == "tkinter":
                    v.azione.invoke()
                elif motore == "qml":
                    v.azione.clicked.emit()
                else:
                    v.azione.click()
            if motore == "tkinter":
                v.finestra.update_idletasks()
                testo = v.esito.cget("text")
            else:
                v.app.processEvents()
                testo = v.esito.property("text")
            uscite.append(str(testo))
        return "\n".join(uscite)
    finally:
        if 'logica' in locals() and hasattr(logica, "db"):
            logica.db.close()
        if 'v' in locals():
            if motore == "tkinter":
                if verifica:
                    v.finestra.destroy()
            else:
                v.finestra.close()
                if motore == "qml":
                    v.motore.deleteLater()
                else:
                    v.finestra.deleteLater()
                v.app.processEvents()
        sys.path.pop(0)
        sys.modules.pop("vista", None)
        sys.modules.pop("logica", None)
        sys.modules.pop("archivio", None)

def collauda(motore):
    os.environ.update(QT_QPA_PLATFORM="offscreen", QSG_RHI_BACKEND="software",
                      QML_DISABLE_DISK_CACHE="1", ATLANTE_PROVA="1")
    errori = 0
    # Nessun database personale entra nelle prove.
    with tempfile.TemporaryDirectory() as cartella:
        os.environ["ATLANTE_ARCHIVIO"] = cartella
        for nome, dati in CASI[motore].items():
            uscita, errore = "", ""
            try:
                uscita = esegui(motore, nome, True)
                if uscita.strip() != dati["atteso"].strip():
                    errore = f"Atteso {dati['atteso']!r}, ottenuto {uscita!r}"
            except Exception as exc:
                errore = f"{type(exc).__name__}: {exc}"
            errori += int(bool(errore))
            print(json.dumps(dict(id=nome, uscita=uscita, errore=errore)), flush=True)
    return int(errori > 0)

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("motore", nargs="?", choices=list(CASI))
    p.add_argument("caso", nargs="?")
    p.add_argument("--verifica", action="store_true")
    args = p.parse_args()
    if args.verifica and not args.motore:
        # Non caricare due binding Qt nello stesso processo.
        codici = [subprocess.run([sys.executable, "-B", __file__, m, "--verifica"]).returncode for m in CASI]
        sys.exit(int(any(codici)))
    if args.verifica:
        sys.exit(collauda(args.motore))
    if args.caso is None:
        print("Uso: python avvia.py tkinter saluto")
        for caso, dati in CASI[args.motore or next(iter(CASI))].items():
            print(caso, "·", dati["titolo"])
    elif not args.motore or args.caso not in CASI[args.motore]:
        p.error("Scegli un caso dall'elenco di python avvia.py")
    else:
        esegui(args.motore, args.caso, False)
