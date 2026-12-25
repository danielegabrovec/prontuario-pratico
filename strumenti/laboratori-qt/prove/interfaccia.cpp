#include "../app/banco.hpp"
#include <QFile>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QListWidget>
#include <QTest>
#include <QPushButton>
#include <iostream>

bool Banco::verifica() {
    QFile file(":/prove/casi.json");
    if(!file.open(QFile::ReadOnly))return false;
    const auto casi=QJsonDocument::fromJson(file.readAll()).array();
    const auto iniziali=tutte;
    for(const auto& valore:casi) {
        const auto caso=valore.toObject();
        carica(iniziali);
        for(const auto& passo:caso["passi"].toArray()) {
            if(passo.isObject()){
                const auto dati=passo.toObject();
                for(auto it=dati.begin();it!=dati.end();++it)scrivi(it.key(),it.value().toString());
            }else{
                auto* tasto=campo(passo.toString());
                if(auto* b=qobject_cast<QPushButton*>(tasto))QTest::mouseClick(b,Qt::LeftButton);
                else if(!QMetaObject::invokeMethod(tasto,"click"))return false;
            }
        }
        QCoreApplication::processEvents();
        auto* elenco=campo("elenco");
        auto* lista=qobject_cast<QListWidget*>(elenco);
        const auto righe=elenco->property("model").toStringList();
        const int n=lista?lista->count():elenco->property("count").toInt();
        const auto prima=n?(lista?lista->item(0)->text():righe.value(0)):QString{};
        const auto attesi=caso["attesi"].toObject();
        for(auto it=attesi.begin();it!=attesi.end();++it) {
            const QString letto=it.key()=="prima"?prima.section("   ·   ",0,0):
                it.key()=="righe"?QString::number(n):testo(it.key());
            if(letto!=it.value().toString()) {
                qCritical()<<caso["id"]<<it.key()<<letto<<it.value();
                return false;
            }
        }
        std::cout<<caso["id"].toString().toStdString()<<'\t'<<testo("esito").toStdString()<<'\n';
    }
    return !casi.isEmpty();
}
