---
argomento: scorte-qml
titolo: Scorte · PySide6 QML
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py qml. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Caricare Qt Quick da Python {#scorte-avvio}
sintassi: QQmlApplicationEngine
cosa: Conserva il motore per tutta la vita della finestra.
cerca: pyside6 qml python scorte qqmlapplicationengine avvio desktop database inventario gui
livello: medio
prova: esegui

Controlla il tipo della radice prima di collegare i segnali.

```python
if qml:
    self.motore = QQmlApplicationEngine()
    self.motore.load(QUrl.fromLocalFile(str(base/"viste/Scorte.qml")))
    self.root = self.motore.rootObjects()[0]
    if not isinstance(self.root,QQuickWindow):
        raise TypeError("Finestra QML assente")
```

## Cercare con il tasto Invio in QML {#scorte-cerca}
sintassi: TextField.onAccepted
cosa: Usa il testo del campo come bozza.
cerca: pyside6 qml scorte textfield onaccepted cerca desktop database inventario gui
livello: medio
prova: esegui

Solo il segnale di conferma invia il filtro alla sessione.

```qml
TextField {
    objectName: "filtro"; placeholderText: "Cerca un prodotto"
    Accessible.name: placeholderText; Layout.fillWidth: true
    maximumLength: 80
    onAccepted: finestra.comando("cerca",0)
}
```

## Selezionare un delegato di ListView {#scorte-elenco}
sintassi: ItemDelegate
cosa: Ogni delegato legge il prodotto dal modello.
cerca: pyside6 qml scorte itemdelegate elenco desktop database inventario gui
livello: medio
prova: esegui

Il segnale invia il suo ID anche se la ricerca sposta la riga.

```qml
ListView {
    objectName: "elenco"; clip: true
    Layout.fillWidth: true; Layout.fillHeight: true
    ScrollBar.vertical: ScrollBar {}
    delegate: ItemDelegate {
        required property var modelData
        width: ListView.view.width
        text: modelData.nome+"    ·    "+modelData.pezzi+" pz    ·    "+modelData.prezzo+" €"
        background: Rectangle { color: modelData.id===finestra.attivo?"#c5ece0":"white" }
        onClicked: finestra.comando("seleziona",modelData.id)
    }
}
```

## Inserire pezzi e prezzo da tastiera {#scorte-editor}
sintassi: TextField
cosa: Assegna nomi accessibili ai due valori numerici.
cerca: pyside6 qml scorte textfield editor desktop database inventario gui
livello: medio
prova: esegui

Scrivi 1,001 nel prezzo e verifica il ritorno del focus sul campo errato.

```qml
TextField {
    objectName: "pezzi"; placeholderText: "Pezzi"
    Accessible.name: placeholderText; Layout.fillWidth: true
    maximumLength: 15
    onAccepted: finestra.comando("salva",0)
}
TextField {
    objectName: "prezzo"; placeholderText: "Prezzo in euro"
    Accessible.name: placeholderText; Layout.fillWidth: true
    maximumLength: 15
    onAccepted: finestra.comando("salva",0)
}
```

## Salvare e annullare da tastiera in QML {#scorte-azioni}
sintassi: Shortcut
cosa: Usa le scorciatoie della finestra per inviare lo stesso segnale dei pulsanti.
cerca: pyside6 qml scorte shortcut azioni desktop database inventario gui
livello: medio
prova: esegui

La validazione rimane nel modello.

```qml
signal comando(string azione, int codice)
property bool attesa: true
property int attivo: 0
Shortcut { sequence: StandardKey.Save; enabled: !finestra.attesa; onActivated: finestra.comando("salva",0) }
Shortcut { sequence: "Escape"; enabled: !finestra.attesa; onActivated: finestra.comando("annulla",0) }
```

## Disabilitare insieme i controlli QML {#scorte-attesa}
sintassi: enabled
cosa: Lega il layout alla proprietà attesa.
cerca: pyside6 qml scorte enabled attesa desktop database inventario gui
livello: medio
prova: esegui

Quando arriva la risposta il ponte cambia un solo valore e riabilita i figli.

```qml
ColumnLayout {
    anchors.fill: parent; anchors.margins: 18; spacing: 10
    enabled: !finestra.attesa
    Label {
        objectName: "totale"; font.bold: true; font.pixelSize: 24
        color: "#152f4a"; text: "Scorte"
    }
```

## Verificare righe e selezione da Python {#scorte-test}
sintassi: setProperty
cosa: Aggiorna ID e modello prima del controllo della bozza.
cerca: pyside6 qml python scorte setproperty test desktop database inventario gui
livello: medio
prova: esegui

Dopo la ricerca di PEN, il codice scelto deve essere 2.

```python
def mostra(self, stato):
    for k in (*campi,"totale","messaggio"):
        self.scrivi(k,stato[k])
    self.righe = stato["righe"]
    if self.qml:
        self.root.setProperty("attivo",stato["id"])
        self.controllo("elenco").setProperty("model",self.righe)
```
