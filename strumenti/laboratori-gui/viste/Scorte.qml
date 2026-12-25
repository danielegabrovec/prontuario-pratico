import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    id: finestra
    visible: true; width: 780; height: 560
    minimumWidth: 610; minimumHeight: 470
    color: "#f1f5fa"; title: "Scorte · Qt Quick"
    font.pixelSize: 15
    signal comando(string azione, int codice)
    property bool attesa: true
    property int attivo: 0
    Shortcut { sequence: StandardKey.Save; enabled: !finestra.attesa; onActivated: finestra.comando("salva",0) }
    Shortcut { sequence: "Escape"; enabled: !finestra.attesa; onActivated: finestra.comando("annulla",0) }

    ColumnLayout {
        anchors.fill: parent; anchors.margins: 18; spacing: 10
        enabled: !finestra.attesa
        Label {
            objectName: "totale"; font.bold: true; font.pixelSize: 24
            color: "#152f4a"; text: "Scorte"
        }
        RowLayout {
            Layout.fillWidth: true
            TextField {
                objectName: "filtro"; placeholderText: "Cerca un prodotto"
                Accessible.name: placeholderText; Layout.fillWidth: true
                maximumLength: 80
                onAccepted: finestra.comando("cerca",0)
            }
            Azione {
                objectName: "cerca"; text: "Cerca"
                onClicked: finestra.comando(objectName,0)
                Layout.fillWidth: true
            }
            Azione {
                objectName: "tutti"; text: "Tutti"
                onClicked: finestra.comando(objectName,0)
                Layout.fillWidth: true
            }
        }
        Label { text: "Prodotto     /     Pezzi     /     Prezzo unitario"; color: "#164661" }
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
        RowLayout {
            Layout.fillWidth: true
            Azione {
                objectName: "precedente"; text: "Precedente"
                onClicked: finestra.comando(objectName,0)
                Layout.fillWidth: true
            }
            Azione {
                objectName: "successivo"; text: "Successivo"
                onClicked: finestra.comando(objectName,0)
                Layout.fillWidth: true
            }
        }
        Label { text: "Articolo   /   Nome, pezzi e prezzo unitario"; color: "#164661" }
        RowLayout {
            Layout.fillWidth: true
            TextField {
                objectName: "nome"; placeholderText: "Nome"
                Accessible.name: placeholderText; Layout.fillWidth: true
                maximumLength: 80
                onAccepted: finestra.comando("salva",0)
            }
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
        }
        RowLayout {
            Layout.fillWidth: true
            Azione {
                objectName: "annulla"; text: "Annulla"
                onClicked: finestra.comando(objectName,0)
                Layout.fillWidth: true
            }
            Azione {
                objectName: "rileggi"; text: "Rileggi"
                onClicked: finestra.comando(objectName,0)
                Layout.fillWidth: true
            }
            Azione {
                objectName: "salva"; text: "Salva"
                onClicked: finestra.comando(objectName,0)
                Layout.fillWidth: true
            }
        }
        Label {
            objectName: "messaggio"; color: "#075345"; text: "Caricamento…"
            Layout.fillWidth: true; wrapMode: Text.Wrap
        }
    }
    component Azione: Button {
        id: tasto
        contentItem: Text {
            text: tasto.text; color: "white"; font: tasto.font
            horizontalAlignment: Text.AlignHCenter
            verticalAlignment: Text.AlignVCenter
        }
        background: Rectangle {
            implicitHeight: 40; implicitWidth: 96; radius: 5
            color: tasto.down ? "#28618c" : tasto.objectName === "salva" ? "#006755"
                  : tasto.objectName === "rileggi" ? "#963045" : "#214663"
            border.width: tasto.visualFocus ? 3 : 0
            border.color: "#e29b19"
        }
    }
}
