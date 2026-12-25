---
argomento: lab-sqlite
titolo: Laboratorio · Archivi SQLite
intro: Dai parametri SQL alle transazioni e alla persistenza su disco.
---

## Inserire un contatto in SQLite {#lab-sql-inserisci}
sintassi: INSERT INTO contatti(nome) VALUES (?)
cosa: Inserisci un nome con un parametro SQL e leggi la chiave generata. Il vincolo UNIQUE impedisce un secondo inserimento identico.
cerca: QML sqlite insert parametro apostrofo duplicato sql QtQuick
livello: medio
concetto: gui.modulo
prova: esegui

Prova due volte D’Angelo e poi Leo. L’apostrofo è un dato e non richiede una concatenazione della query.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Inserire un contatto in SQLite"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Nome" }
        TextField { objectName: "nome"; Layout.fillWidth: true; text: "D'Angelo" }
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
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
```

```python
from vista import esito, nome, azione
from archivio import db, sqlite3
def aggiorna(*_):
    nome_pulito = nome.property('text').strip()
    try:
        with db:
            cur = db.execute("INSERT INTO contatti(nome) VALUES (?)", (nome_pulito,))
        messaggio = f"ID: {cur.lastrowid}"
    except sqlite3.IntegrityError:
        messaggio = "Nome già presente"
    esito.setProperty("text", messaggio)
azione.clicked.connect(aggiorna)
```

```uscita
ID: 1
Nome già presente
ID: 2
```

## Leggere una riga di SQLite per ID {#lab-sql-leggi}
sintassi: SELECT nome FROM contatti WHERE id = ?
cosa: Cerca il contatto in base alla chiave primaria e gestisci il risultato assente.
cerca: QML sqlite select chiave primaria id fetchone QtQuick
livello: medio
concetto: gui.elenco
prova: esegui

Prova 1 e poi 99. fetchone restituisce None quando la selezione non contiene righe.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Leggere una riga di SQLite per ID"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "1" }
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

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, campo, azione
from archivio import db, sqlite3
def aggiorna(*_):
    riga = db.execute("SELECT nome FROM contatti WHERE id = ?", (campo.property('text'),)).fetchone()
    esito.setProperty("text", riga[0] if riga else "Non trovato")
azione.clicked.connect(aggiorna)
```

```uscita
Ada
Non trovato
```

## Modificare un contatto per chiave {#lab-sql-modifica}
sintassi: UPDATE contatti SET nome = ? WHERE id = ?
cosa: Aggiorna il record indicato dal codice. Controlla quante righe corrispondono alla condizione.
cerca: QML sqlite update aggiornare modificare rowcount QtQuick
livello: medio
concetto: gui.modulo
prova: esegui

Prova prima il codice 2 con Nora e poi il codice 9. Infine riprova il codice 2 con Ada, già presente nel database in memoria.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Modificare un contatto per chiave"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Codice" }
        TextField { objectName: "codice"; Layout.fillWidth: true; text: "2" }
        Label { text: "Nome" }
        TextField { objectName: "nome"; Layout.fillWidth: true; text: "Nora" }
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
codice = finestra.findChild(QObject, "codice")
nome = finestra.findChild(QObject, "nome")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, codice, nome, azione
from archivio import db, sqlite3
def aggiorna(*_):
    try:
        with db:
            cur = db.execute("UPDATE contatti SET nome = ? WHERE id = ?",
                         (nome.property('text').strip(), codice.property('text')))
        testo = f"Righe aggiornate: {cur.rowcount}"
    except sqlite3.IntegrityError:
        testo = "Nome già presente"
    esito.setProperty("text", testo)
azione.clicked.connect(aggiorna)
```

```uscita
Righe aggiornate: 1
Righe aggiornate: 0
Nome già presente
```

## Eliminare una riga solo dopo conferma {#lab-sql-elimina}
sintassi: DELETE FROM contatti WHERE id = ?
cosa: Richiedi una spunta prima di rimuovere un singolo record dalla tabella temporanea.
cerca: QML sqlite delete rimozione conferma record chiave QtQuick
livello: medio
concetto: gui.conferma
prova: esegui

Premi Esegui senza spunta, attivala e premi altre due volte. La seconda cancellazione dello stesso ID non trova righe.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Eliminare una riga solo dopo conferma"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Codice" }
        TextField { objectName: "codice"; Layout.fillWidth: true; text: "1" }
        CheckBox { objectName: "spunta"; Layout.fillWidth: true; text: "Confermo la rimozione" }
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
codice = finestra.findChild(QObject, "codice")
spunta = finestra.findChild(QObject, "spunta")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, codice, spunta, azione
from archivio import db, sqlite3
def aggiorna(*_):
    messaggio = "Conferma richiesta"
    if spunta.property('checked'):
        with db:
            cur = db.execute("DELETE FROM contatti WHERE id = ?", (codice.property('text'),))
        messaggio = f"Eliminate: {cur.rowcount}"
    esito.setProperty("text", messaggio)
azione.clicked.connect(aggiorna)
```

```uscita
Conferma richiesta
Eliminate: 1
Eliminate: 0
```

## Caricare una lista ordinata da SQLite {#lab-sql-elenco}
sintassi: SELECT nome FROM contatti ORDER BY nome DESC
cosa: Leggi i nomi dal database in ordine decrescente e aggiorna le righe della lista.
cerca: QML sqlite select order by lista ordinata QtQuick
livello: medio
concetto: gui.elenco
prova: esegui

Il comando Esegui può essere ripetuto senza duplicare righe. L’ordinamento è definito nella query.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Caricare una lista ordinata da SQLite"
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

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, elenco, azione
from archivio import db, sqlite3
def aggiorna(*_):
    query = "SELECT nome FROM contatti ORDER BY nome DESC, id"
    righe = [r[0] for r in db.execute(query)]
    elenco.setProperty("model", righe)
    esito.setProperty("text", ", ".join(righe))
azione.clicked.connect(aggiorna)
```

```uscita
Leo, Ada
```

## Cercare testo letterale in SQLite {#lab-sql-ricerca}
sintassi: instr(lower(nome), lower(?))
cosa: Cerca una sottostringa nel database senza interpretare il carattere % come jolly di LIKE.
cerca: QML sqlite filtro ricerca instr percentuale like QtQuick
livello: medio
concetto: gui.filtro-elenco
prova: esegui

Prova a, %, poi il campo vuoto. La funzione lower standard di SQLite copre le lettere ASCII, non tutte le varianti Unicode.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Cercare testo letterale in SQLite"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "a" }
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

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, campo, elenco, azione
from archivio import db, sqlite3
def aggiorna(*_):
    sql = "SELECT nome FROM contatti WHERE instr(lower(nome), lower(?)) > 0 ORDER BY id"
    righe = [r[0] for r in db.execute(sql, (campo.property('text'),))]
    elenco.setProperty("model", righe)
    esito.setProperty("text", str(len(righe)))
azione.clicked.connect(aggiorna)
```

```uscita
1
0
2
```

## Annullare due inserimenti in caso di errore {#lab-sql-rollback}
sintassi: with db: …
cosa: Tratta due inserimenti come un’unica transazione e verifica il numero di record dopo un conflitto.
cerca: QML sqlite rollback transazione commit vincolo unique QtQuick
livello: medio
concetto: gui.modulo
prova: esegui

Ada è già presente, quindi fallisce anche l’aggiunta di Nora nella stessa transazione. Ripeti con Ivo per salvare entrambe le righe.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Annullare due inserimenti in caso di errore"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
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
nome = finestra.findChild(QObject, "nome")
azione = finestra.findChild(QObject, "azione")
esito = finestra.findChild(QObject, "esito")
```

```python prepara
# file: archivio.py
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE contatti(id INTEGER PRIMARY KEY, nome TEXT UNIQUE NOT NULL)")
db.executemany("INSERT INTO contatti(nome) VALUES (?)", [("Ada",), ("Leo",)])
db.commit()
```

```python
from vista import esito, nome, azione
from archivio import db, sqlite3
def aggiorna(*_):
    try:
        with db:
            db.execute("INSERT INTO contatti(nome) VALUES (?)", ("Nora",))
            db.execute("INSERT INTO contatti(nome) VALUES (?)", (nome.property('text'),))
    except sqlite3.IntegrityError:
        pass  # Il blocco with ha già annullato entrambi gli inserimenti.
    n = db.execute("SELECT count(*) FROM contatti").fetchone()[0]
    esito.setProperty("text", f"Contatti: {n}")
azione.clicked.connect(aggiorna)
```

```uscita
Contatti: 2
Contatti: 4
```

## Salvare e rileggere una nota su disco {#lab-sql-riapri}
sintassi: closing(sqlite3.connect(file))
cosa: Scrivi in note-demo.sqlite, chiudi la connessione e leggi l’ultima nota con una seconda connessione.
cerca: QML sqlite file persistenza riapertura note disco QtQuick
livello: medio
concetto: gui.impostazioni
prova: esegui

Usa Prima nota e Seconda nota. Il file resta accanto a logica.py nella cartella estratta, mentre il collaudo scrive in un percorso temporaneo.

```qml prepara
import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    width: 420; height: 360
    title: "Salvare e rileggere una nota su disco"
    ColumnLayout {
        anchors.fill: parent
        anchors.margins: 16
        spacing: 8
        Label { text: "Campo" }
        TextField { objectName: "campo"; Layout.fillWidth: true; text: "Prima nota" }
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
import os, sqlite3
from pathlib import Path
from contextlib import closing
file = Path(os.getenv("ATLANTE_ARCHIVIO", Path(__file__).parent)) / "note-demo.sqlite"
def aggiorna(*_):
    with closing(sqlite3.connect(file)) as db:
        with db:
            db.execute("CREATE TABLE IF NOT EXISTS note(testo TEXT)")
            db.execute("INSERT INTO note VALUES (?)", (campo.property('text'),))
    with closing(sqlite3.connect(file)) as lettura:
        riga = lettura.execute("SELECT testo FROM note ORDER BY rowid DESC LIMIT 1").fetchone()
    esito.setProperty("text", riga[0])
azione.clicked.connect(aggiorna)
```

```uscita
Prima nota
Seconda nota
```
