"""Vista Qt Designer. Il client conosce solo l'API FastAPI di laboratorio."""
import json
import os
from pathlib import Path
import sys
from PySide6.QtCore import QTimer, QUrl, QUrlQuery, Qt
from PySide6.QtNetwork import QNetworkAccessManager, QNetworkRequest, QNetworkReply
from PySide6.QtUiTools import QUiLoader
from PySide6.QtWidgets import QApplication

app = QApplication([])
vista = QUiLoader().load(str(Path(__file__).with_name("ricerca.ui")))
rete = QNetworkAccessManager(vista)
prova = "--verifica" in sys.argv
porta = int(os.getenv("ATLANTE_HTTP", "58530"))
chiave = os.environ["ATLANTE_API_KEY"]


def cerca():
    termine = vista.testo.text().strip()
    if not termine or not vista.cerca.isEnabled():
        return
    url = QUrl(f"http://127.0.0.1:{porta}/ricerca")
    parametri = QUrlQuery()
    parametri.addQueryItem("q", termine)
    url.setQuery(parametri)
    richiesta = QNetworkRequest(url)
    richiesta.setTransferTimeout(5000)
    richiesta.setAttribute(QNetworkRequest.RedirectPolicyAttribute, QNetworkRequest.ManualRedirectPolicy)
    richiesta.setRawHeader(b"X-Laboratorio", chiave.encode())
    vista.cerca.setEnabled(False)
    vista.esito.setText("Lettura in corso")
    risposta = rete.get(richiesta)
    risposta.finished.connect(lambda: mostra(risposta))


def mostra(risposta):
    try:
        stato = risposta.attribute(QNetworkRequest.HttpStatusCodeAttribute)
        if stato != 200 or risposta.error() != QNetworkReply.NoError:
            raise ValueError("Richiesta non riuscita")
        righe = json.loads(bytes(risposta.readAll()))
        if not isinstance(righe, list) or not all(isinstance(p["nome"], str) for p in righe):
            raise ValueError("Elenco non valido")
        vista.elenco.clear()
        vista.elenco.addItems([p["nome"] for p in righe])
        vista.esito.setText(f"Prodotti trovati · {len(righe)}")
    except (ValueError, KeyError, TypeError):
        vista.esito.setText("Lettura fallita. Controlla porta e chiave.")
    finally:
        risposta.deleteLater()
        vista.cerca.setEnabled(True)
    if prova:
        ok = vista.elenco.count() == 1 and vista.elenco.item(0).text() == "Penna"
        app.exit(0 if ok else 1)


vista.cerca.clicked.connect(cerca)
vista.testo.returnPressed.connect(vista.cerca.click)
vista.resize(420, 290)
vista.show()
if prova:
    from PySide6.QtTest import QTest
    QTimer.singleShot(9000, lambda: app.exit(2))
    vista.testo.setText("PEN")
    QTimer.singleShot(0, lambda: QTest.keyClick(vista.testo, Qt.Key_Return))
sys.exit(app.exec())
