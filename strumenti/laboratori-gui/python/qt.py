"""Due viste dichiarative, una classe di collegamento con il modello."""
import sys
import os
os.environ.setdefault("QT_QUICK_CONTROLS_STYLE","Basic")
from PySide6.QtCore import QTimer, QUrl, QObject, Qt
from PySide6.QtGui import QFont, QFontDatabase
from PySide6.QtWidgets import QApplication, QHeaderView, QTableWidgetItem, QPushButton
from PySide6.QtUiTools import QUiLoader
from PySide6.QtQml import QQmlApplicationEngine
from PySide6.QtQuick import QQuickWindow
from ponte import Ponte, base, campi


class Vista:
    def __init__(self, qml):
        self.qml = qml
        if qml:
            self.motore = QQmlApplicationEngine()
            self.motore.load(QUrl.fromLocalFile(str(base/"viste/Scorte.qml")))
            self.root = self.motore.rootObjects()[0]
            if not isinstance(self.root,QQuickWindow):
                raise TypeError("Finestra QML assente")
        else:
            self.root = QUiLoader().load(str(base/"viste/Scorte.ui"))
            self.root.resize(790,560)
            self.root.elenco.horizontalHeader().setSectionResizeMode(QHeaderView.Stretch)
            self.root.elenco.verticalHeader().hide()
            self.root.show()

    def collega(self, invia):
        if self.qml:
            self.root.comando.connect(invia)
        else:
            for tasto in self.root.findChildren(QPushButton):
                nome = tasto.objectName()
                if nome:
                    tasto.clicked.connect(lambda attivo=False, k=nome: invia(k))
            self.root.filtro.returnPressed.connect(self.root.cerca.click)
            self.root.elenco.cellClicked.connect(self.seleziona)
            self.root.elenco.cellActivated.connect(self.seleziona)
        self.invia = invia

    def seleziona(self, riga, colonna):
        self.invia("seleziona",self.righe[riga]["id"])

    def controllo(self, k):
        return self.root.findChild(QObject,k)

    def leggi(self, k):
        return self.controllo(k).property("text")

    def scrivi(self, k, v):
        self.controllo(k).setProperty("text",v)

    def mostra(self, stato):
        for k in (*campi,"totale","messaggio"):
            self.scrivi(k,stato[k])
        self.righe = stato["righe"]
        if self.qml:
            self.root.setProperty("attivo",stato["id"])
            self.controllo("elenco").setProperty("model",self.righe)
        else:
            tabella = self.root.elenco
            tabella.setRowCount(len(self.righe))
            tabella.clearSelection()
            for i, p in enumerate(self.righe):
                for j, k in enumerate(("nome","pezzi","prezzo")):
                    tabella.setItem(i,j,QTableWidgetItem(p[k]))
                if p["id"] == stato["id"]:
                    tabella.selectRow(i)
        if stato["campo"]:
            c = self.controllo(stato["campo"])
            c.forceActiveFocus() if self.qml else c.setFocus()

    def attendi(self, valore):
        if self.qml:
            self.root.setProperty("attesa",valore)
        else:
            self.root.setEnabled(not valore)
        if valore:
            self.scrivi("messaggio","Operazione in corso…")

    def premi(self, k, id):
        if k == "seleziona":
            if self.qml:
                self.root.comando.emit(k,id)
            else:
                riga = next(i for i,p in enumerate(self.righe) if p["id"]==id)
                self.root.elenco.cellClicked.emit(riga,0)
        else:
            self.controllo(k).click()

    def fotografa(self, nome):
        foto = self.root.grabWindow() if self.qml else self.root.grab()
        self.fine(0 if foto.save(nome) else 1)

    def dopo(self, fn, ms=12):
        QTimer.singleShot(ms, fn)

    def fine(self, codice):
        app.exit(codice)


app = QApplication([])
if sys.platform=="win32":
    QFontDatabase.addApplicationFont("C:/Windows/Fonts/segoeui.ttf")
    app.setFont(QFont("Segoe UI",10))
vista = Vista("--qml" in sys.argv)
foto = sys.argv[sys.argv.index("--foto")+1] if "--foto" in sys.argv else None
ponte = Ponte(vista, "--prova" in sys.argv, foto)
if ponte.prova or foto:
    QTimer.singleShot(20000,lambda:app.exit(3))
sys.exit(app.exec())
