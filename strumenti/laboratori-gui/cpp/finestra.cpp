#include "finestra.hpp"
#include "ui_Scorte.h"
#include <QCoreApplication>
#include <QTimer>
#include <QFile>
#include <QJsonDocument>

Finestra::Finestra(QObject* vista,bool qml,bool prova):root(vista),quick(qml){
    if(quick){
        connect(root,SIGNAL(comando(QString,int)),this,SLOT(invia(QString,int)));
    } else {
        auto* widget=qobject_cast<QWidget*>(root);
        Ui::Scorte ui;
        ui.setupUi(widget);
        ui.elenco->horizontalHeader()->setSectionResizeMode(QHeaderView::Stretch);
        ui.elenco->verticalHeader()->hide();
        for(auto* tasto:widget->findChildren<QPushButton*>()){
            connect(tasto,&QPushButton::clicked,this,[this,tasto]{invia(tasto->objectName());});
        }
        connect(ui.filtro,&QLineEdit::returnPressed,ui.cerca,&QPushButton::click);
        auto seleziona=[this](int i,int){
            invia("seleziona",stato["righe"].toArray().at(i).toObject()["id"].toInt());
        };
        connect(ui.elenco,&QTableWidget::cellClicked,this,seleziona);
        connect(ui.elenco,&QTableWidget::cellActivated,this,seleziona);
        widget->resize(790,560);
        widget->show();
    }
    if(prova){
        QFile f("prove/casi.json");
        if(!f.open(QIODevice::ReadOnly))qFatal("Mancano i casi");
        casi=QJsonDocument::fromJson(f.readAll()).array();
        if(casi.isEmpty())qFatal("Nessuna prova");
        QTimer::singleShot(45000,this,[]{QCoreApplication::exit(3);});
    }
    connect(&processo,&QProcess::errorOccurred,this,[this]{errore();});
    connect(&processo,&QProcess::finished,this,[this](int codice,QProcess::ExitStatus fine){
        const auto dati=QJsonDocument::fromJson(processo.readAllStandardOutput());
        if(codice||fine!=QProcess::NormalExit||!dati.isObject())return errore();
        stato=dati.object();
        occupata(false);
        mostra();
        if(!casi.isEmpty())QTimer::singleShot(10,this,&Finestra::verifica);
    });
}

QObject* Finestra::campo(const QString& nome) const {
    auto* c=root->findChild<QObject*>(nome);
    if(!c)qFatal("Controllo assente");
    return c;
}
void Finestra::scrivi(const QString& nome,const QString& valore){
    campo(nome)->setProperty("text",valore);
}

void Finestra::mostra(){
    for(const auto* k:{"nome","pezzi","prezzo","filtro","totale","messaggio"})
        scrivi(k,stato[k].toString());
    const auto righe=stato["righe"].toArray();
    const int id=stato["id"].toInt();
    if(quick){
        root->setProperty("attivo",id);
        campo("elenco")->setProperty("model",righe.toVariantList());
    } else {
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
    }
    const auto focus=stato["campo"].toString();
    if(!focus.isEmpty())QMetaObject::invokeMethod(campo(focus),quick?"forceActiveFocus":"setFocus");
}
