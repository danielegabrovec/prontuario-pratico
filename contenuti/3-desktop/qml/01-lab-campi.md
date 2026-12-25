---
argomento: lab-campi
titolo: Laboratorio · Campi e controlli
intro: Leggi i valori dai controlli e modifica il testo in base alle scelte.
---

## Salutare con nome e cognome {#lab-saluto}
sintassi: azione.clicked.connect(aggiorna)
cosa: Leggi due campi al clic, elimina gli spazi esterni e mostra il saluto solo con dati completi.
cerca: QML saluto nome cognome input trim QtQuick
livello: base
concetto: gui.modulo
prova: esegui

Premi Esegui e poi ripeti cancellando il cognome. Un campo di soli spazi va considerato vuoto.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Salutare con nome e cognome"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Nome" }
        TextField { objectName: "nome"; Layout.fillWidth: true; text: " Ada " }
        Label { text: "Cognome" }
        TextField { objectName: "cognome"; Layout.fillWidth: true; text: "Rossi" }
        Button { objectName: "azione"; Layout.fillWidth: true; text: "Esegui" }
        Label { objectName: "esito"; Layout.fillWidth: true; wrapMode: Text.Wrap }
        Item { Layout.fillHeight: true }
    }
}
```

```python prepara
from pathlib import Path
from PySide6.QtCore import QObject, QUrl
from PySide6.QtGui import QGuiApplication
from PySide6.QtQml import QQmlApplicationEngine

app = QGuiApplication.instance() or QGuiApplication([])
motore = QQmlApplicationEngine()
file = Path(__file__).with_name("vista.qml")
motore.load(QUrl.fromLocalFile(str(file)))
if not motore.rootObjects():
    raise RuntimeError("Verifica il file vista.qml")
finestra = motore.rootObjects()[0]
nome = finestra.findChild(QObject, "nome")
cognome = finestra.findChild(QObject, "cognome")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, nome, cognome, azione
def aggiorna(*_):
    n = nome.property('text').strip()
    c = cognome.property('text').strip()
    esito.setProperty("text", f"Ciao {n} {c}" if n and c else "Completa i campi")
azione.clicked.connect(aggiorna)
```

```uscita
Ciao Ada Rossi
Completa i campi
```

## Eliminare gli spazi superflui {#lab-testo}
sintassi: azione.clicked.connect(aggiorna)
cosa: Ricostruisci il nome separando le parole con un solo spazio.
cerca: QML spazi multipli nome trim split QtQuick
livello: base
concetto: gui.campo-testo
prova: esegui

Premi Esegui. Confronta il risultato con strip(), che lascia invariati gli spazi interni.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Eliminare gli spazi superflui"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: " Ada   Maria " }
        Button { objectName: "azione"; Layout.fillWidth: true; text: "Esegui" }
        Label { objectName: "esito"; Layout.fillWidth: true; wrapMode: Text.Wrap }
        Item { Layout.fillHeight: true }
    }
}
```

```python prepara
from pathlib import Path
from PySide6.QtCore import QObject, QUrl
from PySide6.QtGui import QGuiApplication
from PySide6.QtQml import QQmlApplicationEngine

app = QGuiApplication.instance() or QGuiApplication([])
motore = QQmlApplicationEngine()
file = Path(__file__).with_name("vista.qml")
motore.load(QUrl.fromLocalFile(str(file)))
if not motore.rootObjects():
    raise RuntimeError("Verifica il file vista.qml")
finestra = motore.rootObjects()[0]
campo = finestra.findChild(QObject, "campo")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, campo, azione
def aggiorna(*_):
    esito.setProperty("text", " ".join(campo.property('text').split()))
azione.clicked.connect(aggiorna)
```

```uscita
Ada Maria
```

## Contare i caratteri mentre si scrive {#lab-lunghezza}
sintassi: campo.textChanged.connect(aggiorna)
cosa: Aggiorna il contatore a ogni modifica del testo senza usare un pulsante.
cerca: QML digitazione textChanged trace_add lunghezza caratteri QtQuick
livello: base
concetto: gui.campo-testo
prova: esegui

Scrivi Ada e poi cancella tutto. Il conteggio considera i punti di codice Unicode e può differire dal numero di simboli visibili.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Contare i caratteri mentre si scrive"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "" }
        Label { objectName: "esito"; Layout.fillWidth: true; wrapMode: Text.Wrap }
        Item { Layout.fillHeight: true }
    }
}
```

```python prepara
from pathlib import Path
from PySide6.QtCore import QObject, QUrl
from PySide6.QtGui import QGuiApplication
from PySide6.QtQml import QQmlApplicationEngine

app = QGuiApplication.instance() or QGuiApplication([])
motore = QQmlApplicationEngine()
file = Path(__file__).with_name("vista.qml")
motore.load(QUrl.fromLocalFile(str(file)))
if not motore.rootObjects():
    raise RuntimeError("Verifica il file vista.qml")
finestra = motore.rootObjects()[0]
campo = finestra.findChild(QObject, "campo")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, campo
def aggiorna(*_):
    esito.setProperty("text", str(len(campo.property('text'))))
campo.textChanged.connect(aggiorna)
```

```uscita
3
0
```

## Contare le righe non vuote {#lab-multiriga}
sintassi: azione.clicked.connect(aggiorna)
cosa: Elimina dal conteggio le righe vuote o contenenti solo spazi.
cerca: QML text editor multiriga righe QtQuick
livello: base
concetto: gui.area-testo
prova: esegui

Premi Esegui, poi sostituisci tutto con spazi e ripeti. Con Tkinter end-1c esclude il ritorno a capo finale aggiunto dal widget.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Contare le righe non vuote"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        TextArea { objectName: "note"; Layout.fillWidth: true; Layout.preferredHeight: 90; text: "Prima\n\nSeconda" }
        Button { objectName: "azione"; Layout.fillWidth: true; text: "Esegui" }
        Label { objectName: "esito"; Layout.fillWidth: true; wrapMode: Text.Wrap }
        Item { Layout.fillHeight: true }
    }
}
```

```python prepara
from pathlib import Path
from PySide6.QtCore import QObject, QUrl
from PySide6.QtGui import QGuiApplication
from PySide6.QtQml import QQmlApplicationEngine

app = QGuiApplication.instance() or QGuiApplication([])
motore = QQmlApplicationEngine()
file = Path(__file__).with_name("vista.qml")
motore.load(QUrl.fromLocalFile(str(file)))
if not motore.rootObjects():
    raise RuntimeError("Verifica il file vista.qml")
finestra = motore.rootObjects()[0]
note = finestra.findChild(QObject, "note")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, note, azione
def aggiorna(*_):
    righe = note.property('text').splitlines()
    esito.setProperty("text", str(sum(bool(r.strip()) for r in righe)))
azione.clicked.connect(aggiorna)
```

```uscita
2
0
```

## Svuotare il campo e verificare il valore {#lab-svuota}
sintassi: azione.clicked.connect(aggiorna)
cosa: Elimina il contenuto del controllo e leggi la nuova lunghezza.
cerca: QML svuotare cancellare clear entry testo QtQuick
livello: base
concetto: gui.campo-testo
prova: esegui

Premi Esegui. La casella resta disponibile per il prossimo inserimento.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Svuotare il campo e verificare il valore"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "Ada" }
        Button { objectName: "azione"; Layout.fillWidth: true; text: "Esegui" }
        Label { objectName: "esito"; Layout.fillWidth: true; wrapMode: Text.Wrap }
        Item { Layout.fillHeight: true }
    }
}
```

```python prepara
from pathlib import Path
from PySide6.QtCore import QObject, QUrl
from PySide6.QtGui import QGuiApplication
from PySide6.QtQml import QQmlApplicationEngine

app = QGuiApplication.instance() or QGuiApplication([])
motore = QQmlApplicationEngine()
file = Path(__file__).with_name("vista.qml")
motore.load(QUrl.fromLocalFile(str(file)))
if not motore.rootObjects():
    raise RuntimeError("Verifica il file vista.qml")
finestra = motore.rootObjects()[0]
campo = finestra.findChild(QObject, "campo")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, campo, azione
def aggiorna(*_):
    campo.setProperty("text", "")
    esito.setProperty("text", str(len(campo.property('text'))))
azione.clicked.connect(aggiorna)
```

```uscita
0
```

## Verificare la conferma {#lab-spunta}
sintassi: azione.clicked.connect(aggiorna)
cosa: Controlla se è stata selezionata la casella prima di procedere.
cerca: QML checkbox checkbutton booleano conferma QtQuick
livello: base
concetto: gui.casella-spunta
prova: esegui

Premi Esegui, attiva la casella e ripeti. La spunta ha uno stato booleano separato dal testo del controllo.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Verificare la conferma"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        CheckBox { objectName: "spunta"; Layout.fillWidth: true; text: "Ho letto il riepilogo" }
        Button { objectName: "azione"; Layout.fillWidth: true; text: "Esegui" }
        Label { objectName: "esito"; Layout.fillWidth: true; wrapMode: Text.Wrap }
        Item { Layout.fillHeight: true }
    }
}
```

```python prepara
from pathlib import Path
from PySide6.QtCore import QObject, QUrl
from PySide6.QtGui import QGuiApplication
from PySide6.QtQml import QQmlApplicationEngine

app = QGuiApplication.instance() or QGuiApplication([])
motore = QQmlApplicationEngine()
file = Path(__file__).with_name("vista.qml")
motore.load(QUrl.fromLocalFile(str(file)))
if not motore.rootObjects():
    raise RuntimeError("Verifica il file vista.qml")
finestra = motore.rootObjects()[0]
spunta = finestra.findChild(QObject, "spunta")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, spunta, azione
def aggiorna(*_):
    esito.setProperty("text", "Confermato" if spunta.property('checked') else "Conferma richiesta")
azione.clicked.connect(aggiorna)
```

```uscita
Conferma richiesta
Confermato
```

## Leggere la scelta di un menu {#lab-menu}
sintassi: azione.clicked.connect(aggiorna)
cosa: Mostra il testo corrispondente all’opzione selezionata.
cerca: QML combobox qcombobox menu tendina scelta QtQuick
livello: base
concetto: gui.menu-tendina
prova: esegui

Prova il primo e il secondo formato. L’indice parte da zero, mentre la stringa restituita è quella visibile.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Leggere la scelta di un menu"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        ComboBox { objectName: "scelta"; Layout.fillWidth: true; model: ["PDF","CSV","JSON"] }
        Button { objectName: "azione"; Layout.fillWidth: true; text: "Esegui" }
        Label { objectName: "esito"; Layout.fillWidth: true; wrapMode: Text.Wrap }
        Item { Layout.fillHeight: true }
    }
}
```

```python prepara
from pathlib import Path
from PySide6.QtCore import QObject, QUrl
from PySide6.QtGui import QGuiApplication
from PySide6.QtQml import QQmlApplicationEngine

app = QGuiApplication.instance() or QGuiApplication([])
motore = QQmlApplicationEngine()
file = Path(__file__).with_name("vista.qml")
motore.load(QUrl.fromLocalFile(str(file)))
if not motore.rootObjects():
    raise RuntimeError("Verifica il file vista.qml")
finestra = motore.rootObjects()[0]
scelta = finestra.findChild(QObject, "scelta")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, scelta, azione
def aggiorna(*_):
    esito.setProperty("text", "Formato: " + scelta.property('currentText'))
azione.clicked.connect(aggiorna)
```

```uscita
Formato: PDF
Formato: CSV
```

## Mostrare il valore di un cursore {#lab-scala}
sintassi: azione.clicked.connect(aggiorna)
cosa: Leggi una posizione compresa tra zero e cento e aggiungi il simbolo di percentuale.
cerca: QML slider scala scale percentuale QtQuick
livello: base
concetto: gui.cursore
prova: esegui

Sposta il cursore prima a 25 e poi a 100. Per una verifica esatta il laboratorio imposta i valori dal codice.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Mostrare il valore di un cursore"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Slider { objectName: "scala"; Layout.fillWidth: true; from: 0; to: 100; stepSize: 1 }
        Button { objectName: "azione"; Layout.fillWidth: true; text: "Esegui" }
        Label { objectName: "esito"; Layout.fillWidth: true; wrapMode: Text.Wrap }
        Item { Layout.fillHeight: true }
    }
}
```

```python prepara
from pathlib import Path
from PySide6.QtCore import QObject, QUrl
from PySide6.QtGui import QGuiApplication
from PySide6.QtQml import QQmlApplicationEngine

app = QGuiApplication.instance() or QGuiApplication([])
motore = QQmlApplicationEngine()
file = Path(__file__).with_name("vista.qml")
motore.load(QUrl.fromLocalFile(str(file)))
if not motore.rootObjects():
    raise RuntimeError("Verifica il file vista.qml")
finestra = motore.rootObjects()[0]
scala = finestra.findChild(QObject, "scala")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, scala, azione
def aggiorna(*_):
    valore = round(scala.property('value'))
    esito.setProperty("text", f"{valore}%")
azione.clicked.connect(aggiorna)
```

```uscita
25%
100%
```
