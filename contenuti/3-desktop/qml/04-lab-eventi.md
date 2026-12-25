---
argomento: lab-eventi
titolo: Laboratorio · Eventi e stato
intro: Osserva il comportamento del programma dopo più cambiamenti.
---

## Contare i clic sul pulsante {#lab-contatore}
sintassi: azione.clicked.connect(aggiorna)
cosa: Mantieni il contatore tra un clic e il successivo.
cerca: QML click clic incremento pulsante evento QtQuick
livello: medio
concetto: gui.clic
prova: esegui

Premi due volte Esegui. Se il valore fosse inizializzato nel gestore tornerebbe sempre a uno.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Contare i clic sul pulsante"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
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
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, azione
totale = 0
def aggiorna(*_):
    global totale
    totale += 1
    esito.setProperty("text", f"Totale: {totale}")
azione.clicked.connect(aggiorna)
```

```uscita
Totale: 1
Totale: 2
```

## Alternare due stati {#lab-alterna}
sintassi: azione.clicked.connect(aggiorna)
cosa: Usa un valore booleano per alternare due stati al clic senza leggere il testo dell’etichetta.
cerca: QML stato booleano attiva disattiva pausa QtQuick
livello: medio
concetto: gui.clic
prova: esegui

Premi Esegui due volte. Il testo visualizzato è una conseguenza dello stato e può essere tradotto indipendentemente.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Alternare due stati"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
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
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, azione
attivo = False
def aggiorna(*_):
    global attivo
    attivo = not attivo
    esito.setProperty("text", "Attivo" if attivo else "In pausa")
azione.clicked.connect(aggiorna)
```

```uscita
Attivo
In pausa
```

## Mostrare il valore precedente {#lab-annulla}
sintassi: azione.clicked.connect(aggiorna)
cosa: Conserva una copia del testo precedente e mostrala al clic senza alterare ciò che si sta scrivendo.
cerca: QML stato cronologia valore precedente annulla QtQuick
livello: medio
concetto: gui.campo-testo
prova: esegui

Premi Esegui con Ada, poi con Nora e infine Ugo. La memoria contiene una sola versione precedente.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Mostrare il valore precedente"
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
precedente = "Nessun valore"
def aggiorna(*_):
    global precedente
    attuale = campo.property('text')
    risultato = precedente
    precedente = attuale
    esito.setProperty("text", risultato)
azione.clicked.connect(aggiorna)
```

```uscita
Nessun valore
Ada
Nora
```

## Comporre il riepilogo di un modulo {#lab-riepilogo}
sintassi: azione.clicked.connect(aggiorna)
cosa: Combina una casella di testo, un menu e una spunta in un’unica anteprima.
cerca: QML form riepilogo checkbox scelta esportazione QtQuick
livello: medio
concetto: gui.modulo
prova: esegui

Mantieni il nome iniziale, scegli CSV e attiva la casella. L’esempio mostra soltanto il riepilogo e non genera file.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Comporre il riepilogo di un modulo"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Nome" }
        TextField { objectName: "nome"; Layout.fillWidth: true; text: "Anna" }
        ComboBox { objectName: "scelta"; Layout.fillWidth: true; model: ["PDF","CSV"] }
        CheckBox { objectName: "spunta"; Layout.fillWidth: true; text: "Includi intestazione" }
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
scelta = finestra.findChild(QObject, "scelta")
spunta = finestra.findChild(QObject, "spunta")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, nome, scelta, spunta, azione
def aggiorna(*_):
    extra = "con titolo" if spunta.property('checked') else "senza titolo"
    esito.setProperty("text", f"{nome.property('text').strip()} · {scelta.property('currentText')} · {extra}")
azione.clicked.connect(aggiorna)
```

```uscita
Anna · PDF · senza titolo
Anna · CSV · con titolo
```

## Ripetere un testo un numero di volte {#lab-ripeti}
sintassi: azione.clicked.connect(aggiorna)
cosa: Usa una scelta limitata per stabilire il numero di ripetizioni del testo.
cerca: QML ripetizioni menu testo opzione QtQuick
livello: medio
concetto: gui.menu-tendina
prova: esegui

Scegli 2, poi 3 e premi Esegui dopo ogni scelta. Le alternative del menu sono stringhe numeriche predefinite.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Ripetere un testo un numero di volte"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "Ciao" }
        ComboBox { objectName: "scelta"; Layout.fillWidth: true; model: ["1","2","3"] }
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
scelta = finestra.findChild(QObject, "scelta")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, campo, scelta, azione
def aggiorna(*_):
    volte = int(scelta.property('currentText'))
    esito.setProperty("text", " · ".join([campo.property('text')] * volte))
azione.clicked.connect(aggiorna)
```

```uscita
Ciao · Ciao
Ciao · Ciao · Ciao
```

## Calcolare lo sconto da un cursore {#lab-percentuale}
sintassi: azione.clicked.connect(aggiorna)
cosa: Applica una percentuale scelta con il cursore a un prezzo dimostrativo di 80.
cerca: QML sconto percentuale scala cursore slider QtQuick
livello: medio
concetto: gui.cursore
prova: esegui

Imposta 25 e poi 50. Per il calcolo contabile usa Decimal e definisci la regola di arrotondamento.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Calcolare lo sconto da un cursore"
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
    sconto = round(scala.property('value'))
    netto = 80 * (100 - sconto) / 100
    esito.setProperty("text", f"{netto:.2f}".replace(".", ","))
azione.clicked.connect(aggiorna)
```

```uscita
60,00
40,00
```

## Mostrare il numero di parole in tempo reale {#lab-parole}
sintassi: campo.textChanged.connect(aggiorna)
cosa: Aggiorna il numero di parole quando varia il contenuto del campo.
cerca: QML contare parole modifica evento digitazione QtQuick
livello: medio
concetto: gui.campo-testo
prova: esegui

Scrivi Una prova separando le parole con più spazi, poi cancella. split senza argomenti non crea parole vuote.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Mostrare il numero di parole in tempo reale"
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
    esito.setProperty("text", str(len(campo.property('text').split())))
campo.textChanged.connect(aggiorna)
```

```uscita
2
0
```

## Mostrare un’etichetta in base alla scelta {#lab-identita}
sintassi: azione.clicked.connect(aggiorna)
cosa: Cambia il saluto in base alla lingua scelta nel menu mantenendo invariato il nome.
cerca: QML lingua etichetta saluto scelta menu QtQuick
livello: medio
concetto: gui.menu-tendina
prova: esegui

Premi Esegui in italiano e poi in inglese. Aggiungi un dizionario di traduzioni quando servono più lingue.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Mostrare un’etichetta in base alla scelta"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        ComboBox { objectName: "scelta"; Layout.fillWidth: true; model: ["Italiano","English"] }
        Label { text: "Nome" }
        TextField { objectName: "nome"; Layout.fillWidth: true; text: "Ada" }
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
nome = finestra.findChild(QObject, "nome")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, scelta, nome, azione
def aggiorna(*_):
    saluto = "Ciao" if scelta.property('currentText') == "Italiano" else "Hello"
    esito.setProperty("text", f"{saluto}, {nome.property('text').strip()}!")
azione.clicked.connect(aggiorna)
```

```uscita
Ciao, Ada!
Hello, Ada!
```
