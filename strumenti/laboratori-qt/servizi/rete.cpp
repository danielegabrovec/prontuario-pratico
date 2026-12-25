#include "rete.hpp"
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QNetworkReply>
#include <QNetworkRequest>
#include <QSet>
#include <stdexcept>

namespace atlante {
Righe decodifica(const QByteArray& corpo) {
    QJsonParseError errore;
    const auto doc=QJsonDocument::fromJson(corpo,&errore);
    if(errore.error!=QJsonParseError::NoError || !doc.isArray())
        throw std::runtime_error("Atteso un array JSON");
    const auto dati=doc.array();
    if(dati.size()>1000)throw std::runtime_error("Troppi prodotti");
    QSet<Intero> codici;
    QSet<QString> nomi;
    Righe righe;
    for(const auto& valore:dati) {
        const auto row=valore.toObject();
        auto nome=row.value("nome").toString().trimmed();
        Prodotto p{row.value("id").toInteger(-1), nome.toStdString(),
            row.value("pezzi").toInteger(-1), row.value("centesimi").toInteger(-1)};
        if(!valido(p)||codici.contains(p.id)||nomi.contains(nome.toCaseFolded()))
            throw std::runtime_error("Prodotto non valido o duplicato");
        codici.insert(p.id);
        nomi.insert(nome.toCaseFolded());
        righe.push_back(std::move(p));
    }
    return righe;
}

void scarica(QNetworkAccessManager& rete, quint16 porta, Risposta fine) {
    const auto url=QUrl(QString("http://127.0.0.1:%1/prodotti").arg(porta));
    QNetworkRequest richiesta(url);
    richiesta.setRawHeader("Accept","application/json");
    richiesta.setAttribute(QNetworkRequest::RedirectPolicyAttribute,QNetworkRequest::ManualRedirectPolicy);
    richiesta.setTransferTimeout(4000);
    auto* reply=rete.get(richiesta);
    QObject::connect(reply,&QNetworkReply::readyRead,reply,[reply]{
        if(reply->bytesAvailable()>1024*1024)reply->abort();
    });
    QObject::connect(reply,&QNetworkReply::finished,&rete,[reply,fine=std::move(fine)]{
        reply->deleteLater();
        const int stato=reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt();
        if(reply->error()!=QNetworkReply::NoError||stato!=200) {
            fine(std::nullopt,stato?QString("HTTP %1").arg(stato):"Servizio non disponibile");
            return;
        }
        try {
            auto righe=decodifica(reply->readAll());
            fine(std::move(righe),{});
        } catch(const std::exception& e) { fine(std::nullopt,QString::fromUtf8(e.what())); }
    });
}
}
