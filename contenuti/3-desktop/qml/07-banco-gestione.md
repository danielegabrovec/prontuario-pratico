---
argomento: banco-gestione
titolo: Magazzino · Operazioni sui prodotti
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Aggiornare la quantità {#banco-modifica}
sintassi: QtQuick.Controls.Button
cosa: Apri Penna, scrivi 5 nel campo Pezzi e premi Modifica.
cerca: qml quick cpp magazzino QtQuick Controls Button modifica operazioni sui prodotti
livello: medio
prova: compila

Il pulsante invia modifica alla finestra. La selezione corrente è custodita dal gestore C++.

```qml
Azione {
    objectName: "modifica"; text: "Modifica"; Layout.fillWidth: true
    onClicked: finestra.comando(objectName)
}
```

## Registrare un prelievo {#banco-preleva}
sintassi: QtQuick.Controls.Button
cosa: Apri Penna e preleva un pezzo.
cerca: qml quick cpp magazzino QtQuick Controls Button preleva operazioni sui prodotti
livello: medio
prova: compila

Il comando preleva usa il campo Pezzi come quantità da sottrarre. La validazione avviene nel gestore C++.

```qml
Azione {
    objectName: "preleva"; text: "Preleva"; Layout.fillWidth: true
    onClicked: finestra.comando(objectName)
}
```

## Confermare la cancellazione {#banco-elimina}
sintassi: QtQuick.Controls.Button
cosa: Premi due volte Elimina dopo aver aperto la penna.
cerca: qml quick cpp magazzino QtQuick Controls Button elimina operazioni sui prodotti
livello: medio
prova: compila

Ogni pressione genera un singolo comando elimina. Il gestore ricorda se ha già chiesto conferma.

```qml
Azione {
    objectName: "elimina"; text: "Elimina"; Layout.fillWidth: true
    onClicked: finestra.comando(objectName)
}
```

## Annullare l’ultima modifica {#banco-ripristina}
sintassi: QtQuick.Controls.Button
cosa: Elimina la penna e premi Annulla.
cerca: qml quick cpp magazzino QtQuick Controls Button ripristina operazioni sui prodotti
livello: medio
prova: compila

Annulla invia il nome dell’azione. La copia precedente è nel gestore e rimane indipendente dal delegato QML.

```qml
Azione {
    objectName: "annulla"; text: "Annulla"; Layout.fillWidth: true
    onClicked: finestra.comando(objectName)
}
```

## Ripristinare la vista completa {#banco-tutti}
sintassi: QtQuick.Controls.Button
cosa: Apri un prodotto e poi torna alla lista con Tutti.
cerca: qml quick cpp magazzino QtQuick Controls Button tutti operazioni sui prodotti
livello: medio
prova: compila

Il pulsante Tutti ripristina la vista completa tramite un segnale. La selezione viene azzerata in C++.

```qml
Azione {
    objectName: "tutti"; text: "Tutti"; Layout.fillWidth: true
    onClicked: finestra.comando(objectName)
}
```

## Provare un filtro senza risultati {#banco-vuoto}
sintassi: QtQuick.Controls.TextField
cosa: Cerca xyz e verifica il messaggio di stato.
cerca: qml quick cpp magazzino QtQuick Controls TextField vuoto operazioni sui prodotti
livello: medio
prova: compila

Premi Invio nel campo di ricerca per eseguire cerca. Il controllo conserva un nome accessibile anche dopo la digitazione.

```qml
TextField {
    onAccepted: finestra.comando("cerca"); objectName: "ricerca"; placeholderText: "Cerca per nome e usa Apri su un solo risultato"
    Accessible.name: placeholderText; Layout.fillWidth: true
}
```
