// Aggiunto dall’adattatore qt (strumenti/adattatori/qt.mjs) a ogni esempio del catalogo qt.
// 1. qDebug() e qInfo() scrivono su stdout (l’uscita dell’esempio), solo il messaggio;
//    qWarning() e qCritical() su stderr (avvisi, non fanno fallire).
// 2. Nessun ciclo degli eventi resta aperto: 1 s dopo che il primo è partito (app.exec(),
//    QDialog::exec(), QMessageBox::information…) un orologio chiama QCoreApplication::exit(0),
//    che chiude tutti i cicli aperti (quit() no: una finestra può rifiutarlo), e poi lo
//    richiama ogni secondo finché il programma non finisce.
// 3. stdout senza buffer: l’ordine fra stdout e stderr resta quello vero, e se il programma
//    viene fermato per tempo scaduto quello che ha già stampato non va perso.
#include <QCoreApplication>
#include <QTimer>
#include <cstdio>
#include <cstdlib>

static void prontuarioMessaggi(QtMsgType tipo, const QMessageLogContext &, const QString &testo)
{
    // rumore della piattaforma offscreen, uguale per tutti gli esempi
    if (tipo == QtWarningMsg && testo.startsWith(QLatin1String("This plugin does not support")))
        return;
    const QByteArray b = testo.toUtf8();
    FILE *dove = (tipo == QtDebugMsg || tipo == QtInfoMsg) ? stdout : stderr;
    std::fwrite(b.constData(), 1, static_cast<size_t>(b.size()), dove);
    std::fputc('\n', dove);
    if (tipo == QtFatalMsg)
        std::abort();
}

namespace {
struct ProntuarioAvvio
{
    ProntuarioAvvio()
    {
        std::setvbuf(stdout, nullptr, _IONBF, 0);
        qInstallMessageHandler(prontuarioMessaggi);
    }
} prontuarioAvvio;
} // namespace

static void prontuarioUscita()
{
    QTimer::singleShot(0, QCoreApplication::instance(), [] {
        auto *orologio = new QTimer(QCoreApplication::instance());
        QObject::connect(orologio, &QTimer::timeout, QCoreApplication::instance(), [] { QCoreApplication::exit(0); });
        orologio->start(1000);
    });
}
Q_COREAPP_STARTUP_FUNCTION(prontuarioUscita)
