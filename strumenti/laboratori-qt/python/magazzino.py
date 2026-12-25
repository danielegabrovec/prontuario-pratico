"""Lo stesso file Designer in PySide6 e PyQt6. Un solo binding per processo."""
import argparse
import json
from pathlib import Path
import sys
from banco import Banco

radice = Path(__file__).resolve().parents[1]
ui = str(radice / "viste" / "Magazzino.ui")
parser = argparse.ArgumentParser()
parser.add_argument("--pyqt", action="store_true")
parser.add_argument("--verifica", action="store_true")
parser.add_argument("--foto")
args = parser.parse_args()
if args.pyqt:
    from PyQt6 import uic
    from PyQt6.QtWidgets import QApplication, QPushButton
    from PyQt6.QtGui import QFont, QFontDatabase

    def finestra():
        return uic.loadUi(ui)
else:
    from PySide6.QtUiTools import QUiLoader
    from PySide6.QtWidgets import QApplication, QPushButton
    from PySide6.QtGui import QFont, QFontDatabase

    def finestra():
        return QUiLoader().load(ui)


def verifica(v):
    # Conserva i collegamenti ai pulsanti e azzera solo i dati tra due prove.
    casi = json.loads((radice / "prove/casi.json").read_text(encoding="utf-8"))
    for caso in casi:
        banco.ripristina()
        for passo in caso["passi"]:
            if isinstance(passo, dict):
                for chiave, valore in passo.items():
                    getattr(v, chiave).setText(valore)
            else:
                getattr(v, passo).click()
        app.processEvents()
        n = v.elenco.count()
        prima = v.elenco.item(0).text().split("   ·   ")[0] if n else ""
        for campo, valore in caso["attesi"].items():
            letto = prima if campo == "prima" else str(n) if campo == "righe" else getattr(v, campo).text()
            if letto != valore:
                raise ValueError((caso["id"], campo, letto, valore))
        print(caso["id"], v.esito.text(), sep="\t")


app = QApplication([])
if sys.platform == "win32":
    QFontDatabase.addApplicationFont("C:/Windows/Fonts/segoeui.ttf")
    app.setFont(QFont("Segoe UI", 10))
vista = finestra()
banco = Banco(vista)
for pulsante in vista.findChildren(QPushButton):
    comando = pulsante.objectName()
    pulsante.clicked.connect(lambda checked=False, op=comando: banco.esegui(op))
vista.ricerca.returnPressed.connect(vista.cerca.click)
vista.resize(690, 610)
vista.show()
app.processEvents()
if args.verifica:
    verifica(vista)
elif args.foto:
    if not vista.grab().save(args.foto):
        raise OSError(args.foto)
else:
    sys.exit(app.exec())
