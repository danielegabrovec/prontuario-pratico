#include "finestra.hpp"
#include <QCoreApplication>
#include <QJsonDocument>
#include <QTimer>
#include <QTableWidget>
#include <iostream>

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
}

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
    if(++indice==casi.size()){
        std::cout<<indice<<" gesti OK\n";
        return QCoreApplication::quit();
    }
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
}
