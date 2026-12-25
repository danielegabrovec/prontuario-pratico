import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    id: finestra
    visible: true
    width: 690; height: 610; minimumWidth: 570; minimumHeight: 540
    color: "#f0f5fa"; title: "Atlante · Magazzino con Qt Quick"
    font.pixelSize: 15
    signal comando(string operazione)
    ColumnLayout {
        anchors.fill: parent; anchors.margins: 16; spacing: 9
        Label {
            objectName: "totale"; font.bold: true; font.pixelSize: 22
            color: "#172f49"
        }
        TextField {
            onAccepted: finestra.comando("cerca"); objectName: "ricerca"; placeholderText: "Cerca per nome e usa Apri su un solo risultato"
            Accessible.name: placeholderText; Layout.fillWidth: true
        }
        RowLayout {
            Layout.fillWidth: true
            Azione {
                objectName: "cerca"; text: "Cerca"; Layout.fillWidth: true
                onClicked: finestra.comando(objectName)
            }
            Azione {
                objectName: "apri"; text: "Apri"; Layout.fillWidth: true
                onClicked: finestra.comando(objectName)
            }
            Azione {
                objectName: "esauriti"; text: "Esauriti"; Layout.fillWidth: true
                onClicked: finestra.comando(objectName)
            }
            Azione {
                objectName: "ordina"; text: "Ordina"; Layout.fillWidth: true
                onClicked: finestra.comando(objectName)
            }
            Azione {
                objectName: "tutti"; text: "Tutti"; Layout.fillWidth: true
                onClicked: finestra.comando(objectName)
            }
        }
        ListView {
            objectName: "elenco"; clip: true
            Layout.fillWidth: true; Layout.fillHeight: true
            ScrollBar.vertical: ScrollBar {}
            delegate: ItemDelegate {
                required property string modelData
                text: modelData; width: ListView.view.width
                background: Rectangle { color: "white" }
            }
        }
        Label { text: "Prodotto   /   Nome, pezzi e prezzo unitario"; color: "#172f49" }
        TextField {
            objectName: "nome"; placeholderText: "Nome del prodotto"
            Accessible.name: placeholderText; Layout.fillWidth: true
        }
        TextField {
            objectName: "pezzi"; placeholderText: "Pezzi"
            Accessible.name: placeholderText; Layout.fillWidth: true
        }
        TextField {
            objectName: "prezzo"; placeholderText: "Prezzo unitario in euro, es. 2,50"
            Accessible.name: placeholderText; Layout.fillWidth: true
        }
        RowLayout {
            Layout.fillWidth: true
            Azione {
                objectName: "aggiungi"; text: "Aggiungi"; Layout.fillWidth: true
                onClicked: finestra.comando(objectName)
            }
            Azione {
                objectName: "modifica"; text: "Modifica"; Layout.fillWidth: true
                onClicked: finestra.comando(objectName)
            }
            Azione {
                objectName: "preleva"; text: "Preleva"; Layout.fillWidth: true
                onClicked: finestra.comando(objectName)
            }
            Azione {
                objectName: "elimina"; text: "Elimina"; Layout.fillWidth: true
                onClicked: finestra.comando(objectName)
            }
            Azione {
                objectName: "annulla"; text: "Annulla"; Layout.fillWidth: true
                onClicked: finestra.comando(objectName)
            }
        }
        Label { objectName: "esito"; color: "#124e48" }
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
            color: tasto.down ? "#28618c" : tasto.objectName === "aggiungi" ? "#006755"
                  : tasto.objectName === "elimina" ? "#963045" : "#214663"
            border.width: tasto.visualFocus ? 3 : 0
            border.color: "#e29b19"
        }
    }
}
