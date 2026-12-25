---
argomento: banco-rete
titolo: Magazzino · REST e JSON
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Inviare una richiesta REST con Qt {#banco-get}
sintassi: QNetworkAccessManager.get
cosa: Scarica i prodotti dal servizio Axum su loopback.
cerca: qt widgets cpp magazzino QNetworkAccessManager get get rest e json
livello: medio
prova: compila

Imposta Accept per JSON, disabilita i reindirizzamenti automatici e usa un timeout di trasferimento.

```cpp
void scarica(QNetworkAccessManager& rete, quint16 porta, Risposta fine) {
    const auto url=QUrl(QString("http://127.0.0.1:%1/prodotti").arg(porta));
    QNetworkRequest richiesta(url);
    richiesta.setRawHeader("Accept","application/json");
    richiesta.setAttribute(QNetworkRequest::RedirectPolicyAttribute,QNetworkRequest::ManualRedirectPolicy);
    richiesta.setTransferTimeout(4000);
    auto* reply=rete.get(richiesta);
```

## Limitare la risposta in memoria {#banco-limite}
sintassi: QNetworkReply.readyRead
cosa: Interrompi una risposta che supera un MiB disponibile in lettura.
cerca: qt widgets cpp magazzino QNetworkReply readyRead limite rest e json
livello: medio
prova: compila

Il controllo vale per questo client che legge il corpo alla fine. In streaming occorre contare anche i byte già consumati.

```cpp
QObject::connect(reply,&QNetworkReply::readyRead,reply,[reply]{
    if(reply->bytesAvailable()>1024*1024)reply->abort();
});
```

## Controllare lo stato HTTP {#banco-stato}
sintassi: QNetworkReply.finished
cosa: Accetta la risposta solo con stato 200 e senza errore di rete.
cerca: qt widgets cpp magazzino QNetworkReply finished stato rest e json
livello: medio
prova: compila

deleteLater pianifica il rilascio dopo lo slot. Se il server manca il chiamante riceve un errore esplicito.

```cpp
QObject::connect(reply,&QNetworkReply::finished,&rete,[reply,fine=std::move(fine)]{
    reply->deleteLater();
    const int stato=reply->attribute(QNetworkRequest::HttpStatusCodeAttribute).toInt();
    if(reply->error()!=QNetworkReply::NoError||stato!=200) {
        fine(std::nullopt,stato?QString("HTTP %1").arg(stato):"Servizio non disponibile");
        return;
    }
```

## Leggere un array JSON in C++ {#banco-json}
sintassi: QJsonDocument.fromJson
cosa: Controlla la sintassi del documento prima di convertirlo in righe.
cerca: qt widgets cpp magazzino QJsonDocument fromJson json rest e json
livello: medio
prova: compila

Un oggetto singolo e una lista con oltre mille prodotti vengono respinti prima di popolare la vista.

```cpp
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
```

## Rifiutare i prodotti duplicati {#banco-valida}
sintassi: QJsonValue.toInteger
cosa: Controlla i tipi, gli identificativi e i nomi provenienti dalla rete.
cerca: qt widgets cpp magazzino QJsonValue toInteger valida rest e json
livello: medio
prova: compila

Il valore di ripiego negativo fallisce la validazione. Le due raccolte distinguono codici ripetuti e nomi equivalenti.

```cpp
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
```

## Aprire il magazzino dal servizio Rust {#banco-client}
sintassi: QNetworkAccessManager
cosa: Aggiungi --api 8181 alle versioni C++ per caricare il campione remoto.
cerca: qt widgets cpp magazzino QNetworkAccessManager client rest e json
livello: medio
prova: compila

Durante la lettura i controlli restano disabilitati. Le modifiche successive restano locali e non vengono inviate al server.

```cpp
if(args.contains("--api")) {
    const auto porta=args.value(args.indexOf("--api")+1).toUShort();
    if(!porta)return 2;
    root->setProperty("enabled",false);
    if(qml)qobject_cast<QQuickWindow*>(root)->contentItem()->setEnabled(false);
    atlante::scarica(rete,porta,[&](auto dati,QString errore){
        if(!dati){qCritical()<<errore;app.exit(2);return;}
        root->setProperty("enabled",true);
        if(qml)qobject_cast<QQuickWindow*>(root)->contentItem()->setEnabled(true);
        avvia(std::move(*dati));
    });
}else avvia(atlante::campione());
```
