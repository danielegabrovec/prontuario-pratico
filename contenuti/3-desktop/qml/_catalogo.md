---
catalogo: qml
titolo: QML e Qt Quick
descrizione: Viste dichiarative in QML e logica Python separata con PySide6. Campi, eventi, ricerche, liste e operazioni SQLite.
---

## Scheda

| Voce | Valore |
|---|---|
| Ambiente | Python 3.13 e PySide6 6.12.1 |
| Vista | `vista.qml` descrive la finestra, i layout e i controlli |
| Collegamento | `vista.py` carica la vista e trova i controlli tramite objectName |
| Logica | `logica.py` gestisce gli eventi |
| Avvio | `python avvia.py qml saluto` dalla cartella estratta |

## Fonti

- [Qt Quick Controls](https://doc.qt.io/qt-6/qtquickcontrols-index.html)
- [Caricamento QML da Python](https://doc.qt.io/qtforpython-6/PySide6/QtQml/QQmlApplicationEngine.html)
- [TextField](https://doc.qt.io/qt-6/qml-qtquick-controls-textfield.html)
- [SQLite da Python](https://docs.python.org/3/library/sqlite3.html)
