#include "banco.hpp"
#include "rete.hpp"
#include <QApplication>
#include <QQmlApplicationEngine>
#include <QQuickWindow>
#include <QTimer>
#include <QQuickItem>
#include <QFontDatabase>

int main(int argc,char** argv) {
    QApplication app(argc,argv);
#ifdef Q_OS_WIN
    QFontDatabase::addApplicationFont("C:/Windows/Fonts/segoeui.ttf");
    app.setFont(QFont("Segoe UI",10));
#endif
    const auto args=app.arguments();
    QQmlApplicationEngine engine;
    QWidget finestra;
    const bool qml=args.contains("--qml");
    if(qml) {
        engine.load(QUrl("qrc:/viste/Magazzino.qml"));
        if(engine.rootObjects().isEmpty())return 2;
    }
    QObject* root=qml?engine.rootObjects().first():&finestra;
    Banco banco(root);
    if(qml)QObject::connect(root,SIGNAL(comando(QString)),&banco,SLOT(esegui(QString)));
    else preparaWidget(finestra,banco);
    QNetworkAccessManager rete;
    auto avvia=[&](atlante::Righe righe) {
        banco.carica(std::move(righe));
        QTimer::singleShot(240,&app,[&]{
            if(args.contains("--foto")) {
                auto path=args.value(args.indexOf("--foto")+1);
                bool ok=qml?qobject_cast<QQuickWindow*>(root)->grabWindow().save(path)
                           :finestra.grab().save(path);
                app.exit(ok?0:1);
            } else if(args.contains("--verifica"))app.exit(banco.verifica()?0:1);
        });
    };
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
    return app.exec();
}
