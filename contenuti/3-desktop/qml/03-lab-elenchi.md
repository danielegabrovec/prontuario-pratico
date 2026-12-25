---
argomento: lab-elenchi
titolo: Laboratorio · Elenchi e ricerca
intro: Filtra e aggiorna le righe senza perdere il dato originale.
---

## Filtrare un elenco mentre si scrive {#lab-filtro}
sintassi: campo.textChanged.connect(aggiorna)
cosa: Aggiorna l’elenco senza perdere i nomi originali e mostra il numero di righe trovate.
cerca: QML filtro ricerca live lista digitazione QtQuick
livello: medio
concetto: gui.filtro-elenco
prova: esegui

Scrivi AN, poi zz e cancella tutto. Il filtro confronta versioni normalizzate dei nomi e mantiene la grafia originale.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Filtrare un elenco mentre si scrive"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "" }
        ListView { objectName: "elenco"; Layout.fillWidth: true; Layout.preferredHeight: 110; clip: true; delegate: Label { required property string modelData; text: modelData } }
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
elenco = finestra.findChild(QObject, "elenco")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, campo, elenco
nomi = ["Anna", "Leo", "Gianni"]
def aggiorna(*_):
    q = campo.property('text').strip().casefold()
    righe = [n for n in nomi if q in n.casefold()]
    elenco.setProperty("model", righe)
    esito.setProperty("text", str(len(righe)))
campo.textChanged.connect(aggiorna)
```

```uscita
2
0
3
```

## Aggiungere un nome senza doppioni {#lab-aggiungi}
sintassi: azione.clicked.connect(aggiorna)
cosa: Aggiungi il nome soltanto se non è vuoto e non compare già nell’elenco.
cerca: QML inserire lista duplicati aggiungere elemento QtQuick
livello: medio
concetto: gui.elenco
prova: esegui

Inserisci Ada, ADA e Leo. Il primo inserimento determina la grafia del nome.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Aggiungere un nome senza doppioni"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "Ada" }
        ListView { objectName: "elenco"; Layout.fillWidth: true; Layout.preferredHeight: 110; clip: true; delegate: Label { required property string modelData; text: modelData } }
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
elenco = finestra.findChild(QObject, "elenco")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, campo, elenco, azione
righe = []
def aggiorna(*_):
    nome = campo.property('text').strip()
    if nome and nome.casefold() not in {x.casefold() for x in righe}:
        righe.append(nome)
    elenco.setProperty("model", righe)
    esito.setProperty("text", ", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
Ada
Ada
Ada, Leo
```

## Togliere l’ultimo elemento {#lab-rimuovi}
sintassi: azione.clicked.connect(aggiorna)
cosa: Rimuovi l’ultima voce e aggiorna il controllo anche quando l’elenco è già vuoto.
cerca: QML eliminare ultimo elemento rimuovere pop QtQuick
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui tre volte. Il controllo della lista prima di pop evita IndexError.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Togliere l’ultimo elemento"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        ListView { objectName: "elenco"; Layout.fillWidth: true; Layout.preferredHeight: 110; clip: true; delegate: Label { required property string modelData; text: modelData } }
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
elenco = finestra.findChild(QObject, "elenco")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, elenco, azione
righe = ["Ada", "Leo"]
def aggiorna(*_):
    if righe:
        righe.pop()
    elenco.setProperty("model", righe)
    esito.setProperty("text", str(len(righe)))
azione.clicked.connect(aggiorna)
```

```uscita
1
0
0
```

## Alternare ordine crescente e decrescente {#lab-ordina}
sintassi: azione.clicked.connect(aggiorna)
cosa: Inverti il criterio a ogni clic conservando la sequenza originale.
cerca: QML ordine alfabetico ordinare lista sort reverse QtQuick
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui due volte. Il flag resta nel modulo e cambia dopo ogni ordinamento.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Alternare ordine crescente e decrescente"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        ListView { objectName: "elenco"; Layout.fillWidth: true; Layout.preferredHeight: 110; clip: true; delegate: Label { required property string modelData; text: modelData } }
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
elenco = finestra.findChild(QObject, "elenco")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, elenco, azione
nomi = ["Leo", "Ugo", "Ada"]
inverso = False
def aggiorna(*_):
    global inverso
    righe = sorted(nomi, key=str.casefold, reverse=inverso)
    inverso = not inverso
    elenco.setProperty("model", righe)
    esito.setProperty("text", ", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
Ada, Leo, Ugo
Ugo, Leo, Ada
```

## Mostrare due risultati alla volta {#lab-pagine}
sintassi: azione.clicked.connect(aggiorna)
cosa: Estrai una pagina con lo slicing e torna all’inizio dopo l’ultima voce.
cerca: QML paginazione elenco pagina successiva slicing QtQuick
livello: medio
concetto: gui.elenco
prova: esegui

Premi tre volte. La seconda pagina ha una sola riga perché i nomi sono tre.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Mostrare due risultati alla volta"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        ListView { objectName: "elenco"; Layout.fillWidth: true; Layout.preferredHeight: 110; clip: true; delegate: Label { required property string modelData; text: modelData } }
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
elenco = finestra.findChild(QObject, "elenco")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, elenco, azione
nomi = ["Ada", "Leo", "Nora"]
inizio = 0
def aggiorna(*_):
    global inizio
    righe = nomi[inizio:inizio + 2]
    inizio = 0 if inizio + 2 >= len(nomi) else inizio + 2
    elenco.setProperty("model", righe)
    esito.setProperty("text", ", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
Ada, Leo
Nora
Ada, Leo
```

## Ricavare etichette uniche {#lab-unici}
sintassi: azione.clicked.connect(aggiorna)
cosa: Separa le etichette alla virgola ed elimina i doppioni mantenendo l’ordine di inserimento.
cerca: QML togliere doppioni lista virgola ordine QtQuick
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui e poi inserisci B, , B, D. Gli elementi vuoti vengono scartati prima di costruire il dizionario.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Ricavare etichette uniche"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "A, B, A, C" }
        ListView { objectName: "elenco"; Layout.fillWidth: true; Layout.preferredHeight: 110; clip: true; delegate: Label { required property string modelData; text: modelData } }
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
elenco = finestra.findChild(QObject, "elenco")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, campo, elenco, azione
def aggiorna(*_):
    valori = [x.strip() for x in campo.property('text').split(",")]
    righe = list(dict.fromkeys(x for x in valori if x))
    elenco.setProperty("model", righe)
    esito.setProperty("text", ", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
A, B, C
B, D
```

## Trovare un elemento tramite codice {#lab-cerca-id}
sintassi: azione.clicked.connect(aggiorna)
cosa: Recupera il valore associato a una chiave testuale senza generare KeyError.
cerca: QML dizionario codice chiave ricerca get QtQuick
livello: medio
concetto: gui.elenco
prova: esegui

Confronta 07 con 7. Il dizionario considera diverse le due stringhe.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Trovare un elemento tramite codice"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "07" }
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
nomi = {"07": "Ada", "09": "Leo"}
def aggiorna(*_):
    codice = campo.property('text').strip()
    esito.setProperty("text", nomi.get(codice, "Non trovato"))
azione.clicked.connect(aggiorna)
```

```uscita
Ada
Non trovato
```

## Contare le righe per categoria {#lab-raggruppa}
sintassi: azione.clicked.connect(aggiorna)
cosa: Conta le ripetizioni delle etichette separate da spazi e mostra il riepilogo ordinato.
cerca: QML gruppi counter contare occorrenze categorie QtQuick
livello: medio
concetto: gui.elenco
prova: esegui

Premi Esegui, poi sostituisci tutto con B B B. A ogni richiesta viene costruito un nuovo conteggio.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Contare le righe per categoria"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "B A A" }
        ListView { objectName: "elenco"; Layout.fillWidth: true; Layout.preferredHeight: 110; clip: true; delegate: Label { required property string modelData; text: modelData } }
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
elenco = finestra.findChild(QObject, "elenco")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, campo, elenco, azione
from collections import Counter
def aggiorna(*_):
    frequenze = Counter(campo.property('text').split())
    righe = [f"{k}: {v}" for k, v in sorted(frequenze.items())]
    elenco.setProperty("model", righe)
    esito.setProperty("text", ", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
A: 2, B: 1
B: 3
```
