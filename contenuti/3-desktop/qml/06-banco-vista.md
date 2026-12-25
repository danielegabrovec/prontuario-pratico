---
argomento: banco-vista
titolo: Magazzino · Finestra e filtri
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Caricare la finestra {#banco-avvio}
sintassi: QQmlApplicationEngine.load
cosa: Apri il progetto e individua dove nasce la vista.
cerca: qml quick cpp magazzino QQmlApplicationEngine load avvio finestra e filtri
livello: medio
prova: compila

Il motore apre la risorsa QML inclusa nel programma. Una radice assente segnala un errore di caricamento.

```cpp
QQmlApplicationEngine engine;
QWidget finestra;
const bool qml=args.contains("--qml");
if(qml) {
    engine.load(QUrl("qrc:/viste/Magazzino.qml"));
    if(engine.rootObjects().isEmpty())return 2;
}
QObject* root=qml?engine.rootObjects().first():&finestra;
Banco banco(root);
if(qml)QObject::connect(root,SIGNAL(comando(QString)),&banco,SLOT(esegui(QString)));
else preparaWidget(finestra,banco);
```

## Collegare un pulsante al filtro {#banco-filtro}
sintassi: QtQuick.Controls.Button
cosa: Cerca penn e verifica il prezzo delle due penne.
cerca: qml quick cpp magazzino QtQuick Controls Button filtro finestra e filtri
livello: medio
prova: compila

Il controllo Azione deriva da Button. onClicked invia il nome del tasto al segnale della finestra, collegato allo slot C++.

```qml
Azione {
    objectName: "cerca"; text: "Cerca"; Layout.fillWidth: true
    onClicked: finestra.comando(objectName)
}
```

## Compilare i campi del prodotto {#banco-apertura}
sintassi: QtQuick.Controls.TextField
cosa: Scrivi PEN nella ricerca e premi Apri.
cerca: qml quick cpp magazzino QtQuick Controls TextField apertura finestra e filtri
livello: medio
prova: compila

La vista QML espone i campi tramite objectName. Il gestore C++ scrive le proprietà text, mentre Accessible.name conserva il nome del campo.

```qml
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
```

## Isolare gli articoli esauriti {#banco-esauriti}
sintassi: QtQuick.Controls.Button
cosa: Premi Esauriti per vedere la gomma con zero pezzi.
cerca: qml quick cpp magazzino QtQuick Controls Button esauriti finestra e filtri
livello: medio
prova: compila

Il tasto passa il comando esauriti al gestore. Cambiare il testo visibile non deve alterare objectName.

```qml
Azione {
    objectName: "esauriti"; text: "Esauriti"; Layout.fillWidth: true
    onClicked: finestra.comando(objectName)
}
```

## Visualizzare la lista ordinata {#banco-ordine}
sintassi: QtQuick.ListView
cosa: Ordina i nomi e verifica che la gomma appaia per prima.
cerca: qml quick cpp magazzino QtQuick ListView ordine finestra e filtri
livello: medio
prova: compila

ListView crea un delegato per ogni riga visibile. modelData contiene il testo preparato dal gestore C++.

```qml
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
```

## Inserire una nuova riga {#banco-nuovo}
sintassi: QtQuick.Controls.Button
cosa: Aggiungi tre agende al prezzo unitario di 1,5 euro.
cerca: qml quick cpp magazzino QtQuick Controls Button nuovo finestra e filtri
livello: medio
prova: compila

La vista invia aggiungi. Il gestore controlla nome, pezzi e prezzo prima di inserire la riga.

```qml
Azione {
    objectName: "aggiungi"; text: "Aggiungi"; Layout.fillWidth: true
    onClicked: finestra.comando(objectName)
}
```
