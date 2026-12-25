---
argomento: qml
titolo: QML con PySide6
intro: Come caricare un’interfaccia QML da Python e farla parlare con il codice Python. Nel catalogo QML e Qt Quick trovi i 40 laboratori eseguibili.
---

## Caricare un file QML da Python {#qml-avvio}
sintassi: QQmlApplicationEngine().load(file)
cosa: Con QML l’interfaccia sta in un file `.qml` e Python si limita ad avviarla: `QGuiApplication` più un motore che carica il file.
cerca: QML QQmlApplicationEngine load QGuiApplication rootObjects Qt Quick avviare module is not installed
livello: medio
prova: compila
vedi: pyside.qml-oggetto

Qui si usa `QGuiApplication` e non `QApplication`, perché Qt Quick non usa i widget. Se `rootObjects()` è vuota, il file QML ha un errore: lo spiega il terminale.

```python
import sys
from pathlib import Path
from PySide6.QtGui import QGuiApplication
from PySide6.QtQml import QQmlApplicationEngine

app = QGuiApplication(sys.argv)
motore = QQmlApplicationEngine()
motore.load(Path(__file__).parent / 'principale.qml')
if not motore.rootObjects():
    sys.exit(-1)
sys.exit(app.exec())
```

## Esporre un oggetto Python a QML {#qml-oggetto}
sintassi: motore.rootContext().setContextProperty(nome, oggetto)
cosa: L’oggetto diventa una variabile globale in QML: i metodi con `@Slot` si chiamano dal file `.qml`, per esempio `rubrica.saluta('Anna')`.
cerca: setContextProperty rootContext esporre oggetto Python QML slot chiamare metodo contesto variabile globale
livello: medio
prova: compila
vedi: pyside.qml-tipo

Imposta la proprietà prima di `load()`, e tieni l’oggetto in una variabile: se Python lo elimina, QML trova `null`.

```python
from PySide6.QtCore import QObject, Slot
from PySide6.QtGui import QGuiApplication
from PySide6.QtQml import QQmlApplicationEngine


class Rubrica(QObject):
    @Slot(str, result=str)
    def saluta(self, nome):
        return f'Ciao {nome}'


app = QGuiApplication([])
rubrica = Rubrica()
motore = QQmlApplicationEngine()
motore.rootContext().setContextProperty('rubrica', rubrica)
```

## Registrare una classe come tipo QML {#qml-tipo}
sintassi: @QmlElement · QML_IMPORT_NAME = 'Nome' · QML_IMPORT_MAJOR_VERSION = 1
cosa: Con `@QmlElement` la classe Python diventa un elemento QML che crei con `Contatto { }` dopo `import Rubrica 1.0`.
cerca: QmlElement QML_IMPORT_NAME tipo registrare classe elemento QML import versione qmlRegisterType Property
livello: avanzato
prova: compila
vedi: pyside.qml-oggetto

Il decoratore funziona solo se la classe è definita in un modulo con le due costanti `QML_IMPORT_NAME` e `QML_IMPORT_MAJOR_VERSION`.

```python
from PySide6.QtCore import QObject, Slot
from PySide6.QtQml import QmlElement

QML_IMPORT_NAME = 'Rubrica'
QML_IMPORT_MAJOR_VERSION = 1


@QmlElement
class Contatto(QObject):
    @Slot(result=str)
    def saluta(self):
        return 'Ciao Anna'
```
