---
argomento: crud-client
titolo: Dati · Client e salvataggi
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Creare e rileggere da JavaScript {#crud-jscrea}
sintassi: node:sqlite
cosa: Apri il file di prova e usa i segnaposto della INSERT.
cerca: dbcodice js crud client jscrea node sqlite
livello: medio
prova: esegui

Il controllo successivo legge il nome per ID.

```js
const db=new DatabaseSync(process.env.ATLANTE_FILE)
const token=()=>randomUUID().replaceAll('-','')
try {
  db.exec('PRAGMA foreign_keys=ON')
  const prima=token(),dopo=token()
  const crea=db.prepare('INSERT INTO articoli(id,nome,pezzi,centesimi,reparto_id,versione) VALUES(?,?,?,?,?,?)')
  crea.run(20,'Agenda',1,125,2,prima)
  const leggi=db.prepare('SELECT * FROM articoli WHERE id=?')
  assert.equal(leggi.get(20).nome,'Agenda')
```

## Gestire una versione superata da Node {#crud-jscambia}
sintassi: changes
cosa: La prima modifica restituisce uno.
cerca: dbcodice js crud client jscambia changes
livello: medio
prova: esegui

Ripetendo il comando con la stessa versione il conteggio scende a zero.

```js
const cambia=db.prepare('UPDATE articoli SET pezzi=?,versione=? WHERE id=? AND versione=?')
assert.equal(cambia.run(3,dopo,20,prima).changes,1)
assert.equal(cambia.run(8,token(),20,prima).changes,0)
```

## Annullare il lotto dopo un duplicato {#crud-jsannulla}
sintassi: ROLLBACK
cosa: Provoca un conflitto nella seconda istruzione.
cerca: dbcodice js crud client jsannulla rollback
livello: medio
prova: esegui

Verifica che il primo aggiornamento sia annullato e che il prodotto conservi tre pezzi.

```js
db.exec('BEGIN IMMEDIATE')
try {
  cambia.run(99,token(),20,dopo)
  crea.run(20,'Duplicato',1,100,1,token())
  db.exec('COMMIT')
  assert.fail('Duplicato non respinto')
}catch(e){
  if(db.isTransaction)db.exec('ROLLBACK')
  assert.equal(e.errcode,1555)
}
assert.equal(leggi.get(20).pezzi,3)
```

## Eliminare e chiudere il file SQLite {#crud-jselimina}
sintassi: DELETE
cosa: Eliminare e chiudere il file SQLite.
cerca: dbcodice js crud client jselimina delete
livello: medio
prova: esegui

Elimina la versione aggiornata, verifica la lettura senza risultato e chiudi il file nel blocco finally.

```js
  const elimina=db.prepare('DELETE FROM articoli WHERE id=? AND versione=?')
  assert.equal(elimina.run(20,dopo).changes,1)
  assert.equal(leggi.get(20),undefined)
  console.log('JavaScript OK')
} finally { db.close() }
```

## Leggere un record tipizzato in TypeScript {#crud-tsleggi}
sintassi: Articolo
cosa: Adatta il risultato del driver a un oggetto semplice.
cerca: dbcodice ts crud client tsleggi articolo
livello: medio
prova: esegui

Il test confronta tutti i campi della riga appena creata.

```ts
const token=()=>randomUUID().replaceAll('-','')
const p:Articolo={id:20,nome:'Agenda',pezzi:1,centesimi:125,versione:token()}
async function leggi(){
  const righe=await esegui('lista') as Articolo[]
  const riga=righe.find(r=>r.id===p.id)
  return riga?{...riga}:undefined
}
assert.equal(await esegui('crea',p),true)
assert.deepEqual(await leggi(),p)
```

## Verificare scritture TypeScript su sette motori {#crud-tsscrivi}
sintassi: esegui
cosa: Il client riusa gli adattatori JavaScript del backend Node.
cerca: dbcodice ts crud client tsscrivi esegui
livello: medio
prova: esegui

La seconda modifica con il token scaduto deve restituire false.

```ts
const nuovo:Articolo={...p,pezzi:3,versione:token()}
assert.equal(await esegui('modifica',nuovo,p.versione),true)
assert.equal(await esegui('modifica',nuovo,p.versione),false)
assert.deepEqual(await leggi(),nuovo)
assert.equal(await esegui('elimina',nuovo,nuovo.versione),true)
assert.equal(await leggi(),undefined)
```

## Associare parametri in Qt SQL {#crud-qtparametri}
sintassi: QSqlQuery
cosa: Prepara il comando e associa i valori nello stesso ordine dei segnaposto.
cerca: dbcodice cpp crud client qtparametri qsqlquery
livello: medio
prova: esegui

Verifica errori e numero di righe interessate.

```cpp
static int scrivi(QSqlDatabase& db,const QString& sql,const QVariantList& valori) {
    QSqlQuery q(db);
    controlla(q.prepare(sql));
    for(const auto& v:valori)q.addBindValue(v);
    controlla(q.exec());
    return q.numRowsAffected();
}
```

## Creare e modificare con Qt SQL {#crud-qtcrea}
sintassi: QUuid
cosa: Il client C++ genera due token diversi.
cerca: dbcodice cpp crud client qtcrea quuid
livello: medio
prova: esegui

La seconda modifica basata sulla vecchia versione deve lasciare la riga invariata.

```cpp
void prova(QSqlDatabase& db) {
    const auto v1=QUuid::createUuid().toRfc4122().toHex();
    const auto v2=QUuid::createUuid().toRfc4122().toHex();
    const auto prima=QString::fromLatin1(v1),dopo=QString::fromLatin1(v2);
    controlla(scrivi(db,"INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES(?,?,?,?,?)",
                      {20,"Agenda",1,125,prima})==1);
    controlla(saldo(db,20)==1);
    const QString query="UPDATE articoli SET pezzi=?,versione=? WHERE id=? AND versione=?";
    controlla(scrivi(db,query,{3,dopo,20,prima})==1);
    controlla(scrivi(db,query,{8,dopo,20,prima})==0);
```

## Annullare una modifica con Qt SQL {#crud-qtrollback}
sintassi: QSqlDatabase.rollback
cosa: Cambia il saldo dentro la transazione, annulla e rileggi.
cerca: dbcodice cpp crud client qtrollback qsqldatabase rollback
livello: medio
prova: esegui

Il test usa SQLite, PostgreSQL, MySQL e SQL Server.

```cpp
controlla(db.transaction());
try {
    controlla(scrivi(db,query,{99,prima,20,dopo})==1);
    controlla(saldo(db,20)==99);
} catch (...) {
    db.rollback();
    throw;
}
controlla(db.rollback());
controlla(saldo(db,20)==3);
controlla(scrivi(db,"DELETE FROM articoli WHERE id=? AND versione=?",{20,dopo})==1);
controlla(saldo(db,20)==-1);
```

## Inviare la versione con Qt Network {#crud-qtclient}
sintassi: If-Match
cosa: Invia la chiave temporanea e la versione sul client da terminale.
cerca: dbcodice cpp crud client qtclient if match
livello: medio
prova: esegui

In una finestra usa invece il segnale finished senza un ciclo di attesa annidato.

```cpp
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
```

## Provare il CRUD da C++ tramite HTTP {#crud-qthttp}
sintassi: QNetworkAccessManager
cosa: Il client contatta FastAPI sui sette motori.
cerca: dbcodice cpp crud client qthttp qnetworkaccessmanager
livello: medio
prova: esegui

Prima di eliminare verifica che il token precedente sia rifiutato.

```cpp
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
```

## Aggiornare dalla Data API con C++ {#crud-qtsupa}
sintassi: PATCH
cosa: Aggiungi ID e versione alla query.
cerca: dbcodice cpp crud client qtsupa patch
livello: medio
prova: esegui

Controlla che la cancellazione superata non restituisca righe e che quella corrente rimuova il record.

```cpp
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
```

## Aggiornare un hash Redis con hiredis {#crud-cppredis}
sintassi: EVAL
cosa: Crea una chiave assente, leggila e confronta il token nello script Lua.
cerca: dbcodice cpp crud client cppredis eval
livello: medio
prova: esegui

Le due versioni costanti appartengono solo alla prova isolata.

```cpp
const char* nuovo=R"({"id":20,"nome":"Agenda","pezzi":1,"centesimi":125,"versione":"11111111111111111111111111111111"})";
verifica(invia("HSETNX inventario:v2 20 %s",nuovo)->integer==1);
auto r=invia("HGET inventario:v2 20");
verifica(r->type==REDIS_REPLY_STRING && std::string(r->str,r->len)==nuovo);
const char* script=R"(
  local p=cjson.decode(redis.call('HGET',KEYS[1],ARGV[1]))
  if p.versione~=ARGV[2] then return 0 end
  if ARGV[3]=='elimina' then return redis.call('HDEL',KEYS[1],ARGV[1]) end
  p.pezzi=3; p.versione=ARGV[3]
  redis.call('HSET',KEYS[1],ARGV[1],cjson.encode(p)); return 1
)";
verifica(invia("EVAL %s 1 inventario:v2 20 %s %s",script,prima,dopo)->integer==1);
verifica(invia("EVAL %s 1 inventario:v2 20 %s elimina",script,prima)->integer==0);
verifica(invia("EVAL %s 1 inventario:v2 20 %s elimina",script,dopo)->integer==1);
verifica(invia("HEXISTS inventario:v2 20")->integer==0);
```

## Creare e trovare un documento BSON {#crud-cppmongo}
sintassi: mongoc_collection_insert_one
cosa: Creare e trovare un documento BSON.
cerca: dbcodice cpp crud client cppmongo mongoc_collection_insert_one
livello: medio
prova: esegui

Inserisci il prodotto con identificativo numerico e controlla che il filtro sulla versione identifichi un documento.

```cpp
Documento nuovo,vecchio,attuale,aggiornamento,campi;
BSON_APPEND_INT32(&nuovo.b,"_id",20);
BSON_APPEND_INT32(&nuovo.b,"id",20);
BSON_APPEND_UTF8(&nuovo.b,"nome","Agenda");
BSON_APPEND_INT32(&nuovo.b,"pezzi",1);
BSON_APPEND_INT32(&nuovo.b,"centesimi",125);
BSON_APPEND_UTF8(&nuovo.b,"versione",prima);
bson_error_t err{};
verifica(mongoc_collection_insert_one(c.get(),&nuovo.b,nullptr,nullptr,&err));

BSON_APPEND_INT32(&vecchio.b,"_id",20);
BSON_APPEND_UTF8(&vecchio.b,"versione",prima);
verifica(mongoc_collection_count_documents(c.get(),&vecchio.b,nullptr,nullptr,nullptr,&err)==1);
```

## Aggiornare il documento e verificare il conteggio {#crud-cppmongocambia}
sintassi: modifiedCount
cosa: Leggi i contatori del driver MongoDB.
cerca: dbcodice cpp crud client cppmongocambia modifiedcount
livello: medio
prova: esegui

La cancellazione con la versione iniziale deve lasciare invariato il documento aggiornato.

```cpp
BSON_APPEND_INT32(&campi.b,"pezzi",3);
BSON_APPEND_UTF8(&campi.b,"versione",dopo);
BSON_APPEND_DOCUMENT(&aggiornamento.b,"$set",&campi.b);
bson_t risposta;
verifica(mongoc_collection_update_one(c.get(),&vecchio.b,&aggiornamento.b,nullptr,&risposta,&err));
verifica(conteggio(&risposta,"modifiedCount")==1);
bson_destroy(&risposta);

verifica(mongoc_collection_delete_one(c.get(),&vecchio.b,nullptr,&risposta,&err));
verifica(conteggio(&risposta,"deletedCount")==0);
bson_destroy(&risposta);
BSON_APPEND_INT32(&attuale.b,"_id",20);
BSON_APPEND_UTF8(&attuale.b,"versione",dopo);
verifica(mongoc_collection_delete_one(c.get(),&attuale.b,nullptr,&risposta,&err));
```
