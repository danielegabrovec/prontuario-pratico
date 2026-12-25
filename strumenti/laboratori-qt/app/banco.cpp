#include "banco.hpp"
#include <QListWidget>
#include <algorithm>
#include <stdexcept>
using namespace atlante;

Banco::Banco(QObject* radice) : vista(radice) {}

QObject* Banco::campo(const QString& chiave) const {
    auto* oggetto=vista->findChild<QObject*>(chiave);
    if(!oggetto)throw std::runtime_error("Controllo assente: "+chiave.toStdString());
    return oggetto;
}
QString Banco::testo(const QString& chiave) const {
    return campo(chiave)->property("text").toString().trimmed();
}
void Banco::scrivi(const QString& chiave,const QString& valore) {
    campo(chiave)->setProperty("text",valore);
}

void Banco::mostra(const QString& messaggio) {
    QStringList righe;
    for(const auto& p:visibili) {
        righe << QString::fromStdString(p.nome)+"   ·   "+QString::number(p.pezzi)
              +" × "+QString::fromStdString(euro(p.centesimi))+" EUR";
    }
    auto* elenco=campo("elenco");
    if(auto* lista=qobject_cast<QListWidget*>(elenco)) {
        lista->clear();
        lista->addItems(righe);
    } else elenco->setProperty("model",righe);
    scrivi("esito",messaggio);
    scrivi("totale","Magazzino   /   "+QString::number(righe.size())+"   ·   "
        +QString::fromStdString(euro(valore(visibili)))+" EUR");
}

void Banco::pulisci() {
    aperto=0;
    conferma=false;
    for(auto chiave:{"nome","pezzi","prezzo","ricerca"})scrivi(chiave,"");
    visibili=tutte;
}
void Banco::carica(Righe dati) {
    tutte=std::move(dati);
    precedente.reset();
    pulisci();
    mostra("Pronto");
}

void Banco::esegui(QString op) {
    if(op!="elimina")conferma=false;
    if(op=="tutti") {
        pulisci();
        mostra("Tutti i prodotti");
    } else if(op=="annulla") {
        if(!precedente)return mostra("Nessuna modifica");
        tutte=std::move(*precedente);
        precedente.reset();
        pulisci();
        mostra("Modifica annullata");
    } else if(op=="ordina") {
        std::ranges::sort(visibili,{},&Prodotto::nome);
        mostra("Ordine per nome");
    } else if(op=="cerca"||op=="apri"||op=="esauriti") {
        const auto filtro=testo("ricerca");
        pulisci();
        scrivi("ricerca",filtro);
        std::erase_if(visibili,[&](const Prodotto& p) {
            return (op=="esauriti" && p.pezzi!=0)
                || !QString::fromStdString(p.nome).contains(filtro,Qt::CaseInsensitive);
        });
        if(visibili.empty())return mostra("Nessun risultato");
        if(op!="apri")return mostra("Filtro applicato");
        if(visibili.size()!=1)return mostra("Restringi la ricerca");
        const auto& p=visibili.front();
        aperto=p.id;
        scrivi("nome",QString::fromStdString(p.nome));
        scrivi("pezzi",QString::number(p.pezzi));
        scrivi("prezzo",QString::fromStdString(euro(p.centesimi)));
        mostra("Prodotto aperto");
    } else mostra(modifica(op));
}

QString Banco::modifica(QString op) {
    auto it=std::ranges::find(tutte,aperto,&Prodotto::id);
    if(op!="aggiungi" && it==tutte.end())return "Apri un prodotto";
    if(op=="elimina") {
        if(!conferma) {
            conferma=true;
            return "Premi ancora Elimina per confermare";
        }
        precedente=tutte;
        tutte.erase(it);
        pulisci();
        return "Eliminato";
    }
    const auto n=numero(testo("pezzi").toStdString(),1000000);
    if(!n)return "Quantità non valida";
    if(op=="preleva") {
        if(!*n || *n>it->pezzi)return "Prelievo non valido";
        precedente=tutte;
        it->pezzi-=*n;
        pulisci();
        return "Prelievo registrato";
    }
    const auto costo=prezzo(testo("prezzo").toStdString());
    if(!costo)return "Prezzo non valido";
    const auto nome=testo("nome");
    const bool nuovo=op=="aggiungi";
    if(nuovo && tutte.size()>=1000)return "Limite raggiunto";
    Intero id=nuovo?1:aperto;
    for(const auto& p:tutte) {
        if(nuovo)id=std::max(id,p.id+1);
        if((nuovo || p.id!=aperto) && QString::fromStdString(p.nome).compare(nome,Qt::CaseInsensitive)==0)
            return "Nome già presente";
    }
    if(id>2147483647)return "Limite raggiunto";
    Prodotto riga{id,nome.toStdString(),*n,*costo};
    if(!valido(riga))return "Nome non valido";
    precedente=tutte;
    if(nuovo)tutte.push_back(riga);
    else *it=riga;
    pulisci();
    return nuovo?"Aggiunto":"Modificato";
}
