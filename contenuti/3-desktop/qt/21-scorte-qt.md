---
argomento: scorte-qt
titolo: Scorte · C++ Qt Widgets
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py qt. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Creare i controlli con AUTOUIC {#scorte-avvio}
sintassi: setupUi
cosa: La build genera ui_Scorte.h dal file Designer.
cerca: c++ qt widgets cpp scorte setupui avvio desktop database inventario gui
livello: medio
prova: esegui

La classe di collegamento imposta le colonne dopo la creazione dei controlli.

```cpp
auto* widget=qobject_cast<QWidget*>(root);
Ui::Scorte ui;
ui.setupUi(widget);
ui.elenco->horizontalHeader()->setSectionResizeMode(QHeaderView::Stretch);
ui.elenco->verticalHeader()->hide();
```

## Associare il filtro al pulsante Cerca {#scorte-cerca}
sintassi: QLineEdit::returnPressed
cosa: Usa il clic del pulsante anche per Invio.
cerca: c++ qt widgets cpp scorte qlineedit returnpressed cerca desktop database inventario gui
livello: medio
prova: esegui

Il nome oggetto coincide con il comando che il modello comprende.

```cpp
for(auto* tasto:widget->findChildren<QPushButton*>()){
    connect(tasto,&QPushButton::clicked,this,[this,tasto]{invia(tasto->objectName());});
}
connect(ui.filtro,&QLineEdit::returnPressed,ui.cerca,&QPushButton::click);
```

## Tradurre la cella in codice prodotto {#scorte-elenco}
sintassi: QTableWidget::cellActivated
cosa: Risali alla riga del modello con l’indice visualizzato.
cerca: c++ qt widgets cpp scorte qtablewidget cellactivated elenco desktop database inventario gui
livello: medio
prova: esegui

Invia la chiave al dominio sia dal mouse sia dalla tastiera.

```cpp
auto seleziona=[this](int i,int){
    invia("seleziona",stato["righe"].toArray().at(i).toObject()["id"].toInt());
};
connect(ui.elenco,&QTableWidget::cellClicked,this,seleziona);
connect(ui.elenco,&QTableWidget::cellActivated,this,seleziona);
```

## Aggiornare i valori dopo una modifica {#scorte-editor}
sintassi: setItem
cosa: Ricrea le celle con nome, pezzi e prezzo.
cerca: c++ qt widgets cpp scorte setitem editor desktop database inventario gui
livello: medio
prova: esegui

Il confronto con il codice permette di selezionare di nuovo il prodotto salvato.

```cpp
auto* tabella=qobject_cast<QTableWidget*>(campo("elenco"));
tabella->setRowCount(righe.size());
tabella->clearSelection();
for(int i=0;i<righe.size();i++){
    const auto r=righe[i].toObject();
    int colonna=0;
    for(const auto* k:{"nome","pezzi","prezzo"})
        tabella->setItem(i,colonna++,new QTableWidgetItem(r[k].toString()));
    if(r["id"].toInt()==id)tabella->selectRow(i);
}
```

## Inviare la bozza a un processo Python {#scorte-azioni}
sintassi: QProcess::write
cosa: Copia lo stato e sovrapponi i campi correnti prima di serializzare.
cerca: c++ qt widgets cpp scorte qprocess write azioni desktop database inventario gui
livello: medio
prova: esegui

Chiudi il canale di scrittura affinché il processo riceva la fine del messaggio.

```cpp
void Finestra::invia(QString azione,int codice){
    if(inCorso)return;
    auto dati=stato;
    if(!dati.isEmpty())
        for(const auto* k:{"nome","pezzi","prezzo","filtro"})
            dati[k]=campo(k)->property("text").toString();
    const QJsonObject richiesta{{"azione",azione},{"codice",codice},{"stato",dati}};
    occupata(true);
    scrivi("messaggio","Operazione in corso…");
    processo.start(qEnvironmentVariable("SCORTE_PYTHON","python"),{"-B","motore/sessione.py"});
    processo.write(QJsonDocument(richiesta).toJson(QJsonDocument::Compact));
    processo.closeWriteChannel();
```

## Leggere il risultato senza bloccare Qt {#scorte-attesa}
sintassi: QProcess::finished
cosa: Controlla uscita e tipo JSON prima di sostituire lo stato.
cerca: c++ qt widgets cpp scorte qprocess finished attesa desktop database inventario gui
livello: medio
prova: esegui

In caso di errore mostra un messaggio e sblocca i controlli.

```cpp
connect(&processo,&QProcess::errorOccurred,this,[this]{errore();});
connect(&processo,&QProcess::finished,this,[this](int codice,QProcess::ExitStatus fine){
    const auto dati=QJsonDocument::fromJson(processo.readAllStandardOutput());
    if(codice||fine!=QProcess::NormalExit||!dati.isObject())return errore();
    stato=dati.object();
    occupata(false);
    mostra();
    if(!casi.isEmpty())QTimer::singleShot(10,this,&Finestra::verifica);
```

## Confrontare il risultato con il caso atteso {#scorte-test}
sintassi: QJsonObject
cosa: Verifica gli esiti interni e il testo presente nei controlli.
cerca: c++ qt widgets cpp scorte qjsonobject test desktop database inventario gui
livello: medio
prova: esegui

Interrompi al primo scarto indicando quale campo è diverso.

```cpp
void Finestra::verifica(){
    const auto attesi=casi[indice].toObject()["atteso"].toObject();
    for(auto i=attesi.begin();i!=attesi.end();++i){
        auto k=i.key();
        const auto letto=(k=="id"||k=="esito")?stato.value(k):QJsonValue(campo(k)->property("text").toString());
        if(letto!=i.value()){
            qCritical()<<indice<<k<<letto<<i.value();
            return QCoreApplication::exit(1);
        }
    }
```
