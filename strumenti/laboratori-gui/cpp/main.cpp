#include "finestra.hpp"
#include <QApplication>
#include <QQmlApplicationEngine>
#include <QDir>
#include <QFontDatabase>

int main(int argc,char** argv){
    QApplication app(argc,argv);
#ifdef Q_OS_WIN
    QFontDatabase::addApplicationFont("C:/Windows/Fonts/segoeui.ttf");
    app.setFont(QFont("Segoe UI",10));
#endif
    const auto args=app.arguments();
    if(args.contains("--prova") && qEnvironmentVariable("SCORTE_PROVA")!="1")return 3;
    bool qml=args.contains("--qml");
    QQmlApplicationEngine engine;
    QWidget finestra;
    if(qml){
        qputenv("QT_QUICK_CONTROLS_STYLE","Basic");
        engine.load(QUrl::fromLocalFile(QDir::current().filePath("viste/Scorte.qml")));
        if(engine.rootObjects().isEmpty())return 2;
    }
    auto* root=qml?engine.rootObjects().first():&finestra;
    Finestra vista(root,qml,args.contains("--prova"));
    vista.invia("avvio");
    return app.exec();
}
