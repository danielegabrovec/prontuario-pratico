#include "archivio.hpp"
#include "rete.hpp"
#include <QCoreApplication>
#include <QTemporaryDir>
#include <QTimer>
#include <iostream>
#include <stdexcept>

using namespace atlante;
static void verifica(bool ok, const char* messaggio) {
    if(!ok)throw std::runtime_error(messaggio);
}

static void collaudo(const QString& driver,const QString& db,int porta) {
    {
        Archivio a(driver);
        a.apri(db,porta);
        verifica(a.leggi().empty(),"Usare un database di prova senza prodotti");
        a.lotto(campione());
        auto r=a.leggi();
        verifica(r==campione(),"Dati iniziali");
        bool conflitto=false;
        try {a.lotto({{4,"Cartella",1,150},{5,"Gomma",3,80}});}
        catch(const std::exception&) { conflitto=true; }
        verifica(conflitto && a.leggi()==r,"Rollback per nome duplicato");
        a.aggiungi({4,"Caffè d'orzo",3,99});
        verifica(a.leggi().at(3).nome=="Caffè d'orzo","Accenti e apostrofo");
        a.aggiorna({4,"Agenda",1,350});
        verifica(a.leggi().at(3).centesimi==350,"Aggiornamento");
        a.elimina(4);
        verifica(a.leggi().size()==3,"Eliminazione");
        verifica(a.preleva(1,3)&&!a.preleva(1,3)&&!a.preleva(1,-1),"Disponibilità");
    }
    Archivio riaperto(driver);
    riaperto.apri(db,porta);
    auto r=riaperto.leggi();
    verifica(r.size()==3 && r.front().pezzi==1 && valore(r)==490,"Persistenza e somma");
    std::cout<<driver.toStdString()<<" | CRUD | rollback | UTF-8 | riapertura | 4,90 EUR\n";
}

int main(int argc, char **argv) {
    QCoreApplication app(argc,argv);
    auto args=app.arguments();
    try {
        if(args.contains("--driver")){
            std::cout<<QSqlDatabase::drivers().join(" ").toStdString()<<'\n';
            return 0;
        }
        if(args.contains("--sqlite")){
            QTemporaryDir d;
            verifica(d.isValid(),"Cartella temporanea");
            collaudo("QSQLITE",d.filePath("collaudo.sqlite"),0);
        } else if(args.size()==5 && args[1]=="--server"){
            const auto driver=args[2];
            verifica(driver=="QODBC"||driver=="QPSQL"||driver=="QMYSQL","Driver di prova inatteso");
            verifica(args[3].startsWith("labqt_")||args[3].startsWith("lavoro_"),"Database di prova richiesto");
            collaudo(driver,args[3],args[4].toInt());
        } else if(args.size()==3 && args[1]=="--api"){
            QNetworkAccessManager rete;
            QTimer::singleShot(7000,&app,[&]{app.exit(3);});
            scarica(rete,args[2].toUShort(),[&](auto r,QString messaggio){
                if(!r){std::cerr<<messaggio.toStdString()<<'\n';app.exit(2);return;}
                std::cout<<r->size()<<" | "<<euro(valore(*r))<<" EUR\n";
                app.quit();
            });
            return app.exec();
        }else return 2;
    } catch (const std::exception& e) {std::cerr<<e.what()<<'\n';return 1;}
    return 0;
}
