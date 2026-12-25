---
argomento: arch-finestra
titolo: Atlante dati · PySide6 e FastAPI
intro: Avvia FastAPI sul motore scelto e cerca un nome con la finestra Qt Designer. Il client riceve solo la porta e la chiave HTTP temporanea.
---

## Collegare PySide6 a FastAPI per la ricerca {#arch-pyside}
sintassi: QNetworkAccessManager
cosa: Leggi tramite FastAPI da PostgreSQL, MySQL, SQLite, SQL Server, Redis, MongoDB o Supabase.
cerca: pyside6 qt python fastapi database connessione backend ricerca pyside
livello: medio
prova: esegui

La finestra usa la stessa API sui sette motori. Le credenziali del database rimangono nel processo server.

```python
app = QApplication([])
vista = QUiLoader().load(str(Path(__file__).with_name("ricerca.ui")))
rete = QNetworkAccessManager(vista)
prova = "--verifica" in sys.argv
porta = int(os.getenv("ATLANTE_HTTP", "58530"))
chiave = os.environ["ATLANTE_API_KEY"]
```

## Inviare il prefisso senza bloccare la vista {#arch-richiesta}
sintassi: QUrlQuery
cosa: Prepara il filtro PEN e avvia la lettura asincrona.
cerca: pyside6 qt python fastapi database connessione backend ricerca richiesta
livello: medio
prova: esegui

Disabilita il comando finché arriva la risposta. Il timeout impedisce di attendere indefinitamente una lettura senza progressi.

```python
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
```

## Controllare la risposta prima di mostrarla {#arch-mostra}
sintassi: QNetworkReply
cosa: Controlla stato, struttura delle righe e tipo del nome.
cerca: pyside6 qt python fastapi database connessione backend ricerca mostra
livello: medio
prova: esegui

Sostituisci i dati solo dopo il controllo. Il blocco finally rilascia la risposta e riattiva il comando.

```python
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
```

## Provare la ricerca con Invio in PySide6 {#arch-invio}
sintassi: QTest.keyClick
cosa: Collega Invio e il pulsante allo stesso gestore.
cerca: pyside6 qt python fastapi database connessione backend ricerca invio
livello: medio
prova: esegui

Il collaudo usa il controllo reale senza visualizzare la finestra sullo schermo. Controlla la riga Penna restituita da ogni motore.

```python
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
```
