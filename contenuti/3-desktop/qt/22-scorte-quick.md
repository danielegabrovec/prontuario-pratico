---
argomento: scorte-quick
titolo: Scorte · C++ Qt Quick
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py quick. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Caricare il file QML da C++ {#scorte-quick-avvio}
sintassi: QQmlApplicationEngine::load
cosa: Seleziona lo stile prima del caricamento.
cerca: c++ qt quick cpp scorte qqmlapplicationengine load avvio desktop database inventario gui
livello: medio
prova: esegui

Controlla che il motore abbia creato almeno una radice.

```cpp
bool qml=args.contains("--qml");
QQmlApplicationEngine engine;
QWidget finestra;
if(qml){
    qputenv("QT_QUICK_CONTROLS_STYLE","Basic");
    engine.load(QUrl::fromLocalFile(QDir::current().filePath("viste/Scorte.qml")));
    if(engine.rootObjects().isEmpty())return 2;
}
```

## Applicare e azzerare il filtro Qt Quick {#scorte-quick-cerca}
sintassi: Azione.onClicked
cosa: Cerca usa il testo corrente e Tutti ripristina la lista.
cerca: c++ qt quick qml scorte azione onclicked cerca desktop database inventario gui
livello: medio
prova: esegui

Sono due comandi distinti sullo stesso segnale QML.

```qml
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
```

## Passare la lista da C++ a Qt Quick {#scorte-quick-elenco}
sintassi: QObject::setProperty
cosa: Aggiorna il modello del controllo elenco e il codice attivo.
cerca: c++ qt quick cpp scorte qobject setproperty elenco desktop database inventario gui
livello: medio
prova: esegui

Il delegato decide quale riga evidenziare.

```cpp
void Finestra::mostra(){
    for(const auto* k:{"nome","pezzi","prezzo","filtro","totale","messaggio"})
        scrivi(k,stato[k].toString());
    const auto righe=stato["righe"].toArray();
    const int id=stato["id"].toInt();
    if(quick){
        root->setProperty("attivo",id);
        campo("elenco")->setProperty("model",righe.toVariantList());
```

## Trovare e aggiornare un campo QML da C++ {#scorte-quick-editor}
sintassi: QObject::findChild
cosa: Cerca il controllo per objectName.
cerca: c++ qt quick cpp scorte qobject findchild editor desktop database inventario gui
livello: medio
prova: esegui

Un nome errato nel file QML emerge subito quando viene aggiornato il campo.

```cpp
QObject* Finestra::campo(const QString& nome) const {
    auto* c=root->findChild<QObject*>(nome);
    if(!c)qFatal("Controllo assente");
    return c;
}
void Finestra::scrivi(const QString& nome,const QString& valore){
    campo(nome)->setProperty("text",valore);
}
```

## Distinguere Annulla, Rileggi e Salva {#scorte-quick-azioni}
sintassi: comando
cosa: Annulla recupera l’ultima copia conosciuta e Rileggi interroga l’archivio.
cerca: c++ qt quick qml scorte comando azioni desktop database inventario gui
livello: medio
prova: esegui

Dopo un conflitto scegli Rileggi per vedere la nuova versione.

```qml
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
```

## Ripristinare la vista se il processo fallisce {#scorte-quick-attesa}
sintassi: setProperty
cosa: Aggiorna insieme il flag C++ e quello QML.
cerca: c++ qt quick cpp scorte setproperty attesa desktop database inventario gui
livello: medio
prova: esegui

Un errore del processo deve lasciare una possibilità di riprovare.

```cpp
void Finestra::occupata(bool attesa){
    inCorso=attesa;
    if(quick)root->setProperty("attesa",attesa);
    else root->setProperty("enabled",!attesa);
}

void Finestra::errore(){
    occupata(false);
    scrivi("messaggio","Processo non disponibile. Controlla Python e la cartella di avvio.");
    if(!casi.isEmpty())QCoreApplication::exit(1);
}
```

## Riprodurre le azioni del test da C++ {#scorte-quick-test}
sintassi: QMetaObject::invokeMethod
cosa: Invia il comando QML o emetti il segnale della tabella Widgets.
cerca: c++ qt quick cpp scorte qmetaobject invokemethod test desktop database inventario gui
livello: medio
prova: esegui

Usa lo stesso file di casi per fare emergere divergenze.

```cpp
const auto passo=casi[indice].toObject();
const auto campi=passo["campi"].toObject();
for(auto i=campi.begin();i!=campi.end();++i)scrivi(i.key(),i.value().toString());
const auto azione=passo["azione"].toString();
if(azione=="seleziona"){
    const int id=passo["codice"].toInt();
    if(quick)QMetaObject::invokeMethod(root,"comando",Q_ARG(QString,azione),Q_ARG(int,id));
    else{
        const auto righe=stato["righe"].toArray();
        for(int i=0;i<righe.size();i++)
            if(righe[i].toObject()["id"].toInt()==id)
                emit qobject_cast<QTableWidget*>(campo("elenco"))->cellClicked(i,0);
    }
}else if(!QMetaObject::invokeMethod(campo(azione),"click"))QCoreApplication::exit(2);
```
