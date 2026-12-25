#include <QNetworkAccessManager>
#include <QNetworkReply>
#include <QJsonObject>
#include <QJsonDocument>
#include <QEventLoop>
#include <QTimer>
#include <stdexcept>

struct Esito {QByteArray versione; QJsonObject dati;};
static Esito invia(QNetworkAccessManager& rete,QByteArray verbo,QString path,int atteso,
                   QJsonObject corpo={},QByteArray versione={}) {
    const auto porta=qEnvironmentVariable("ATLANTE_HTTP").toUShort();
    QNetworkRequest r(QUrl(QString("http://127.0.0.1:%1/articoli").arg(porta)+path));
    r.setAttribute(QNetworkRequest::RedirectPolicyAttribute,QNetworkRequest::ManualRedirectPolicy);
    r.setRawHeader("X-Laboratorio",qgetenv("ATLANTE_API_KEY"));
    if(!versione.isEmpty())r.setRawHeader("If-Match",versione);
    r.setHeader(QNetworkRequest::ContentTypeHeader,"application/json");
    r.setTransferTimeout(5000);
    QEventLoop attesa;
    const auto dati=corpo.isEmpty()?QByteArray{}:QJsonDocument(corpo).toJson();
    auto* reply=rete.sendCustomRequest(r,verbo,dati);
    QObject::connect(reply,&QNetworkReply::finished,&attesa,&QEventLoop::quit);
    QTimer::singleShot(10000,&attesa,&QEventLoop::quit);
    attesa.exec();
    reply->deleteLater();
    if(reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt()!=atteso)
        throw std::runtime_error("Stato HTTP inatteso");
    return {reply->rawHeader("ETag"),QJsonDocument::fromJson(reply->readAll()).object()};
}

#include <QJsonArray>
static QJsonArray dati(QNetworkAccessManager& rete,QByteArray verbo,QString filtro,QJsonObject corpo={}) {
    const auto porta=qEnvironmentVariable("ATLANTE_PORTA").toUShort();
    QNetworkRequest req(QUrl(QString("http://127.0.0.1:%1/articoli").arg(porta)+filtro));
    req.setAttribute(QNetworkRequest::RedirectPolicyAttribute,QNetworkRequest::ManualRedirectPolicy);
    req.setRawHeader("Authorization","Bearer "+qgetenv("ATLANTE_SESSIONE"));
    req.setRawHeader("Prefer","return=representation");
    req.setHeader(QNetworkRequest::ContentTypeHeader,"application/json");
    req.setTransferTimeout(5000);
    QEventLoop attesa;
    const auto payload=corpo.isEmpty()?QByteArray{}:QJsonDocument(corpo).toJson();
    auto* r=rete.sendCustomRequest(req,verbo,payload);
    QObject::connect(r,&QNetworkReply::finished,&attesa,&QEventLoop::quit);
    QTimer::singleShot(10000,&attesa,&QEventLoop::quit);
    attesa.exec();
    r->deleteLater();
    const auto doc=QJsonDocument::fromJson(r->readAll());
    if(r->error()!=QNetworkReply::NoError||!doc.isArray())throw std::runtime_error("Data API non disponibile");
    return doc.array();
}

void provaDataApi(){
    QNetworkAccessManager rete;
    const QString v1=QString(32,'1'),v2=QString(32,'2');
    const QString filtro="?id=eq.20&versione=eq.";
    QJsonObject p{{"id",20},{"nome","Agenda"},{"pezzi",1},{"centesimi",125},{"versione",v1}};
    const auto creato=dati(rete,"POST","",p);
    if(creato.size()!=1||dati(rete,"GET","?id=eq.20").first().toObject()["nome"]!="Agenda")
        throw std::runtime_error("Creazione non verificata");
    const auto modifica=dati(rete,"PATCH",filtro+v1,{{"pezzi",3},{"versione",v2}});
    if(modifica.first().toObject()["pezzi"].toInt()!=3||!dati(rete,"DELETE",filtro+v1).isEmpty())
        throw std::runtime_error("Controllo della versione fallito");
    if(dati(rete,"DELETE",filtro+v2).size()!=1||!dati(rete,"GET","?id=eq.20").isEmpty())
        throw std::runtime_error("Eliminazione non verificata");
}

void provaHttp(){
    QNetworkAccessManager rete;
    QJsonObject p{{"id",20},{"nome","Agenda"},{"pezzi",1},{"centesimi",125}};
    const auto creato=invia(rete,"POST","",201,p);
    const auto iniziale=invia(rete,"GET","/20",200);
    if(iniziale.versione!=creato.versione||iniziale.dati["nome"]!="Agenda")
        throw std::runtime_error("Lettura diversa");
    p["pezzi"]=3;
    const auto aggiornato=invia(rete,"PUT","/20",200,p,creato.versione);
    invia(rete,"DELETE","/20",412,{},creato.versione);
    invia(rete,"DELETE","/20",204,{},aggiornato.versione);
    invia(rete,"GET","/20",404);
}
