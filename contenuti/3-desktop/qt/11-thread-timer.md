---
argomento: thread-timer
titolo: Timer e thread
intro: Eseguire codice a intervalli, misurare il tempo, spostare il lavoro pesante in un altro thread senza toccare i widget da lì.
---

## Eseguire codice a intervalli con QTimer {#timer-periodico}
sintassi: QTimer timer; connect(&timer, &QTimer::timeout, …); timer.start(millisecondi)
cosa: Il timer emette `timeout` a ogni intervallo, finché non lo fermi con `stop()`. Funziona solo se il ciclo degli eventi è in corso: nelle app a finestre c’è già.
cerca: QTimer timeout start stop intervallo periodico ripetere ogni secondo orologio aggiornare polling
concetto: web.timer
livello: base
vedi: qt.timer-singolo

```cpp
#include <QtCore>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    int scatti = 0;
    QTimer timer;
    QObject::connect(&timer, &QTimer::timeout, [&] {
        QTextStream(stdout) << "scatto " << ++scatti << Qt::endl;
        if (scatti == 3) QCoreApplication::quit();
    });
    timer.start(50);
    app.exec();
}
```

```uscita
scatto 1
scatto 2
scatto 3
```

## Eseguire un’azione una volta dopo un ritardo {#timer-singolo}
sintassi: QTimer::singleShot(millisecondi, contesto, funzione)
cosa: Pianifica una sola esecuzione. Il secondo argomento è un oggetto di contesto: se viene distrutto prima dello scadere, la chiamata sparisce e non si rischiano accessi a oggetti morti.
cerca: singleShot ritardo attendere dopo timeout una volta pausa non bloccante delay
concetto: asincrono.ritardo
livello: base

Non usare `QThread::sleep` nel thread dell’interfaccia: congela la finestra.

```cpp
#include <QtCore>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    QTimer::singleShot(100, &app, [] {
        QTextStream(stdout) << "passati 100 ms" << Qt::endl;
        QCoreApplication::quit();
    });
    app.exec();
}
```

```uscita
passati 100 ms
```

## Misurare quanto tempo passa {#tempo-trascorso}
sintassi: QElapsedTimer cronometro; cronometro.start(); cronometro.elapsed()
cosa: `QElapsedTimer` usa un orologio monotono, che non salta se cambia l’ora di sistema. `elapsed()` restituisce i millisecondi, `nsecsElapsed()` i nanosecondi.
cerca: QElapsedTimer elapsed cronometro misurare durata tempo trascorso benchmark millisecondi prestazioni
concetto: data.misura-tempo
livello: base

```cpp
#include <QtCore>

int main() {
    QElapsedTimer cronometro;
    cronometro.start();
    QThread::msleep(60);
    qint64 ms = cronometro.elapsed();
    QTextStream(stdout) << (ms >= 60 && ms < 1000) << Qt::endl;
}
```

```uscita
1
```

## Avviare una funzione in un thread {#thread-crea}
sintassi: QThread *thread = QThread::create(funzione); thread->start(); thread->wait();
cosa: `QThread::create` esegue una funzione o lambda in un nuovo thread. `wait()` blocca finché non finisce; l’oggetto va cancellato a mano, o con `deleteLater` dal segnale `finished`.
cerca: QThread create start wait thread secondario lambda parallelo avviare thread nuovo join
concetto: asincrono.thread
livello: medio

```cpp
#include <QtCore>

int main() {
    QThread *thread = QThread::create([] {
        QTextStream(stdout) << "lavoro nel thread" << Qt::endl;
    });
    thread->start();
    thread->wait();
    QTextStream(stdout) << "thread finito" << Qt::endl;
    delete thread;
}
```

```uscita
lavoro nel thread
thread finito
```

## Spostare un oggetto di lavoro in un thread {#thread-sposta-oggetto}
sintassi: oggetto.moveToThread(&thread); connect(&thread, &QThread::started, …)
cosa: Lo schema consigliato: un oggetto di lavoro viene spostato in un `QThread` e i suoi slot girano lì. Collegare `started` allo slot avvia il lavoro quando il thread parte.
cerca: moveToThread worker QThread started slot lavoratore thread diverso cannot create children parent
concetto: gui.lavoro-lungo
livello: avanzato
vedi: qt.thread-crea, qt.thread-aggiorna-gui

`moveToThread` non funziona su un oggetto che ha un genitore. Se vedi «QObject: Cannot create children for a parent that is in a different thread», stai creando un figlio di un oggetto che vive nell’altro thread: crealo dentro lo slot.

```cpp
#include <QtCore>

struct Lavoratore : QObject {
    void lavora() { QTextStream(stdout) << "in un altro thread" << Qt::endl; QThread::currentThread()->quit(); }
};

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    QThread thread;
    Lavoratore lavoratore;
    lavoratore.moveToThread(&thread);
    QObject::connect(&thread, &QThread::started, &lavoratore, &Lavoratore::lavora);
    thread.start();
    thread.wait();
}
```

```uscita
in un altro thread
```

## Calcolare in parallelo con QtConcurrent::run {#concurrent-run}
sintassi: QFuture<T> futuro = QtConcurrent::run(funzione); futuro.result()
cosa: Esegue la funzione in un thread del pool globale e restituisce un `QFuture`. `result()` aspetta e consegna il valore. Richiede il modulo `Qt6::Concurrent`.
cerca: QtConcurrent run QFuture result pool thread parallelo funzione calcolo asincrono futuro
livello: medio
vedi: qt.concurrent-watcher

```cpp
#include <QtConcurrent>

int main() {
    QFuture<int> futuro = QtConcurrent::run([] {
        int somma = 0;
        for (int n = 1; n <= 100; ++n) somma += n;
        return somma;
    });
    QTextStream(stdout) << futuro.result() << Qt::endl;
}
```

```uscita
5050
```

## Avvisare l’interfaccia quando un lavoro finisce {#concurrent-watcher}
sintassi: QFutureWatcher<T> osservatore; osservatore.setFuture(futuro)
cosa: Il watcher trasforma la fine di un `QFuture` in un segnale `finished`, ricevuto nel thread principale: lì puoi aggiornare widget e barre di avanzamento senza bloccare la finestra.
cerca: QFutureWatcher finished setFuture progress barra lavoro lungo non bloccare interfaccia risultato
concetto: gui.lavoro-lungo
livello: medio
vedi: qt.concurrent-run, qt.ricetta-lavoro-lungo

```cpp
#include <QtConcurrent>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    QFutureWatcher<int> osservatore;
    QObject::connect(&osservatore, &QFutureWatcher<int>::finished, [&] {
        QTextStream(stdout) << "risultato " << osservatore.result() << Qt::endl;
        QCoreApplication::quit();
    });
    osservatore.setFuture(QtConcurrent::run([] { QThread::msleep(100); return 42; }));
    app.exec();
}
```

```uscita
risultato 42
```

## Aggiornare un widget da un altro thread {#thread-aggiorna-gui}
sintassi: QMetaObject::invokeMethod(oggetto, [] { … }, Qt::QueuedConnection)
cosa: I widget si toccano solo dal thread principale. Da un altro thread chiedi a un widget di eseguire la funzione: `invokeMethod` la mette in coda nel ciclo degli eventi del thread in cui vive il widget.
cerca: invokeMethod thread GUI widget aggiornare etichetta principale queued crash cross
livello: avanzato
vedi: qt.connessione-coda

Modificare un widget direttamente da un altro thread provoca arresti anomali spesso casuali.

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QLabel etichetta("in corso");
    QThread *thread = QThread::create([&] {
        QMetaObject::invokeMethod(&etichetta, [&] { etichetta.setText("fatto"); QCoreApplication::quit(); });
    });
    thread->start();
    app.exec();
    thread->wait();
    QTextStream(stdout) << etichetta.text() << Qt::endl;
    delete thread;
}
```

```uscita
fatto
```

## Proteggere un dato condiviso con QMutex {#mutex}
sintassi: QMutexLocker blocco(&mutex);
cosa: `QMutexLocker` blocca il mutex nel costruttore e lo sblocca all’uscita dall’ambito, anche in caso di errore. Senza protezione due thread che incrementano lo stesso contatore perdono aggiornamenti.
cerca: QMutex QMutexLocker lock sezione critica dato condiviso race condition contatore
concetto: asincrono.mutex
livello: medio

```cpp
#include <QtCore>

int main() {
    QMutex mutex;
    int totale = 0;
    auto lavoro = [&] { for (int i = 0; i < 1000; ++i) { QMutexLocker blocco(&mutex); ++totale; } };
    QThread *a = QThread::create(lavoro), *b = QThread::create(lavoro);
    a->start(); b->start();
    a->wait(); b->wait();
    QTextStream(stdout) << totale << Qt::endl;
    delete a; delete b;
}
```

```uscita
2000
```
