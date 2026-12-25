---
argomento: lab-validazione
titolo: Laboratorio · Validazione dei dati
intro: Verifica numeri, date e campi vuoti prima di procedere.
---

## Accettare solo quantità positive {#lab-intero}
sintassi: azione.clicked.connect(aggiorna)
cosa: Distingui un intero valido, un valore fuori intervallo e un testo non convertibile.
cerca: QML quantità positiva intero conversione errore QtQuick
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova 12, 0 e xyz. Cattura solo ValueError per non nascondere altri errori.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Accettare solo quantità positive"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "12" }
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
    try:
        n = int(campo.property('text'))
        testo = str(n) if n > 0 else "Non positiva"
    except ValueError:
        testo = "Non numerica"
    esito.setProperty("text", testo)
azione.clicked.connect(aggiorna)
```

```uscita
12
Non positiva
Non numerica
```

## Leggere un prezzo con la virgola {#lab-decimale}
sintassi: azione.clicked.connect(aggiorna)
cosa: Accetta prezzi positivi o nulli senza separatore delle migliaia e con al massimo due decimali.
cerca: QML importi euro decimale prezzo formato italiano QtQuick
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova 12,50, poi 12.50 e infine 7. Decimal conserva i valori decimali senza passare per float.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Leggere un prezzo con la virgola"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "12,50" }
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
import re
from decimal import Decimal
def aggiorna(*_):
    s = campo.property('text').strip()
    if re.fullmatch(r"[0-9]+(?:,[0-9]{1,2})?", s):
        n = Decimal(s.replace(",", "."))
        testo = f"{n:.2f}".replace(".", ",")
    else:
        testo = "Formato errato"
    esito.setProperty("text", testo)
azione.clicked.connect(aggiorna)
```

```uscita
12,50
Formato errato
7,00
```

## Controllare una data italiana {#lab-data}
sintassi: azione.clicked.connect(aggiorna)
cosa: Controlla se il giorno inserito esiste nel calendario e trasformalo in una data ISO.
cerca: QML data calendario validare anno bisestile giorno QtQuick
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova il 29 febbraio del 2024 e quello del 2025. La conversione controlla anche gli anni bisestili.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Controllare una data italiana"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "29/02/2024" }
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
from datetime import datetime
def aggiorna(*_):
    s = campo.property('text').strip()
    try:
        giorno = datetime.strptime(s, "%d/%m/%Y")
        testo = giorno.date().isoformat()
    except ValueError:
        testo = "Data non valida"
    esito.setProperty("text", testo)
azione.clicked.connect(aggiorna)
```

```uscita
2024-02-29
Data non valida
```

## Trasformare un orario in minuti {#lab-ora}
sintassi: azione.clicked.connect(aggiorna)
cosa: Calcola il numero di minuti trascorsi dalla mezzanotte.
cerca: QML ore minuti orario validazione tempo QtQuick
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova 09:30 e poi 24:00. In questo formato la nuova giornata inizia alle 00:00.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Trasformare un orario in minuti"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "09:30" }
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
from datetime import datetime
def aggiorna(*_):
    try:
        ora = datetime.strptime(campo.property('text').strip(), "%H:%M")
        testo = str(ora.hour * 60 + ora.minute)
    except ValueError:
        testo = "Ora non valida"
    esito.setProperty("text", testo)
azione.clicked.connect(aggiorna)
```

```uscita
570
Ora non valida
```

## Conservare gli zeri iniziali {#lab-codice}
sintassi: azione.clicked.connect(aggiorna)
cosa: Convalida un identificatore testuale di quattro cifre ASCII senza convertirlo in un numero.
cerca: QML codice numerico cifre zeri iniziali QtQuick
livello: medio
concetto: gui.validazione-campo
prova: esegui

Inserisci 0042, 42 e 00A2. La conversione in int farebbe perdere gli zeri iniziali.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Conservare gli zeri iniziali"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "0042" }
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
    codice = campo.property('text').strip()
    valido = len(codice) == 4 and codice.isascii() and codice.isdigit()
    esito.setProperty("text", codice if valido else "Servono quattro cifre")
azione.clicked.connect(aggiorna)
```

```uscita
0042
Servono quattro cifre
Servono quattro cifre
```

## Limitare un numero tra minimo e massimo {#lab-intervallo}
sintassi: azione.clicked.connect(aggiorna)
cosa: Riporta un intero nell’intervallo da 1 a 10 e mostra il valore adottato.
cerca: QML range limite massimo minimo numero QtQuick
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova -2, 4 e 15. Il campo mantiene il dato originale per rendere evidente la correzione.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Limitare un numero tra minimo e massimo"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "-2" }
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
    try:
        valore = min(10, max(1, int(campo.property('text'))))
        testo = str(valore)
    except ValueError:
        testo = "Numero richiesto"
    esito.setProperty("text", testo)
azione.clicked.connect(aggiorna)
```

```uscita
1
4
10
```

## Segnalare quali campi mancano {#lab-obbligatori}
sintassi: azione.clicked.connect(aggiorna)
cosa: Raccogli in un solo messaggio tutti i dati obbligatori ancora da compilare.
cerca: QML campi obbligatori errori form modulo QtQuick
livello: medio
concetto: gui.validazione-campo
prova: esegui

Premi Esegui prima senza dati, poi con Leo e infine aggiungi Pisa. Ogni pressione ricostruisce l’elenco.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Segnalare quali campi mancano"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Nome" }
        TextField { objectName: "nome"; Layout.fillWidth: true; text: "" }
        Label { text: "Citta" }
        TextField { objectName: "citta"; Layout.fillWidth: true; text: "" }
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
citta = finestra.findChild(QObject, "citta")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python
from vista import esito, nome, citta, azione
def aggiorna(*_):
    valori = {"nome": nome.property('text'), "città": citta.property('text')}
    mancanti = [k for k, v in valori.items() if not v.strip()]
    esito.setProperty("text", ", ".join(mancanti) if mancanti else "Completo")
azione.clicked.connect(aggiorna)
```

```uscita
nome, città
città
Completo
```

## Controllare la lunghezza minima {#lab-soglia}
sintassi: azione.clicked.connect(aggiorna)
cosa: Indica quanti caratteri servono ancora per raggiungere il minimo richiesto.
cerca: QML minimo lunghezza caratteri validare QtQuick
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova ab, Ada e infine svuota la casella. Gli spazi alle estremità non contribuiscono alla lunghezza.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Controllare la lunghezza minima"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "ab" }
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
    mancanti = max(0, 3 - len(campo.property('text').strip()))
    esito.setProperty("text", f"Mancano: {mancanti}" if mancanti else "Valido")
azione.clicked.connect(aggiorna)
```

```uscita
Mancano: 1
Valido
Mancano: 3
```
