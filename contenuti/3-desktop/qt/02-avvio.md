---
argomento: avvio
titolo: Avvio e struttura del progetto
intro: Il CMakeLists.txt, la funzione main con QApplication, la finestra principale e gli argomenti da riga di comando.
---

## Creare il progetto con CMake {#cmake-minimo}
sintassi: find_package(Qt6 REQUIRED COMPONENTS Widgets)
cosa: Un `CMakeLists.txt` minimo per un’app a finestre: trova Qt, attiva moc e uic con `qt_standard_project_setup` e collega il modulo Widgets.
cerca: cmake qt_add_executable CMakeLists find_package target_link_libraries progetto nuovo moc automoc
concetto: build.crea-progetto
livello: base
prova: sintassi
vedi: qt.cmake-moduli, qt.q-object-cmake

`qt_add_executable` al posto di `add_executable` gestisce da solo i dettagli di piattaforma. `qt_standard_project_setup` accende `AUTOMOC`, `AUTOUIC` e `AUTORCC`.

```cpp prepara
#include <QApplication>
#include <QLabel>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QLabel etichetta("Rubrica");
    etichetta.show();
    return app.exec();
}
```

```cmake
cmake_minimum_required(VERSION 3.21)
project(Rubrica LANGUAGES CXX)

find_package(Qt6 REQUIRED COMPONENTS Widgets)
qt_standard_project_setup()

qt_add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE Qt6::Widgets)
```

## Aggiungere altri moduli di Qt {#cmake-moduli}
sintassi: find_package(Qt6 REQUIRED COMPONENTS Widgets Sql Concurrent)
cosa: Ogni modulo si chiede in `COMPONENTS` e si collega con `Qt6::Nome`. Senza il collegamento l’`#include` compila ma il linker non trova le funzioni.
cerca: modulo sql concurrent network componenti target_link_libraries undefined reference linker
concetto: build.aggiungi-dipendenza
livello: base
prova: sintassi
vedi: qt.cmake-minimo

```cpp prepara
#include <QApplication>
#include <QLabel>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QLabel etichetta("Rubrica");
    etichetta.show();
    return app.exec();
}
```

```cmake
cmake_minimum_required(VERSION 3.21)
project(Rubrica LANGUAGES CXX)

find_package(Qt6 REQUIRED COMPONENTS Widgets Sql Concurrent)
qt_standard_project_setup()

qt_add_executable(rubrica main.cpp)
target_link_libraries(rubrica PRIVATE Qt6::Widgets Qt6::Sql Qt6::Concurrent)
```

## La funzione main di un’app a finestre {#main-qapplication}
sintassi: QApplication app(argc, argv); … return app.exec();
cosa: `QApplication` prepara il sistema a finestre; `exec()` avvia il ciclo degli eventi e ritorna solo quando l’ultima finestra si chiude o chiami `quit()`.
cerca: main exec event loop ciclo eventi hello world argc argv primo programma
concetto: avvio.punto-ingresso
livello: base
prova: compila
vedi: qt.finestra-qwidget, qt.uscire-da-codice

Crea `QApplication` prima di qualunque widget e tienila viva fino alla fine di `main`.

```cpp
#include <QApplication>
#include <QLabel>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QLabel etichetta("Rubrica");
    etichetta.show();
    return app.exec();
}
```

## Aprire una finestra con QWidget {#finestra-qwidget}
sintassi: QWidget finestra; finestra.setWindowTitle(titolo); finestra.show();
cosa: Un `QWidget` senza genitore è una finestra. Titolo e dimensione si impostano prima di `show()`.
cerca: finestra widget titolo setWindowTitle resize dimensione window principale
concetto: web.finestra
livello: base
vedi: qt.finestra-qmainwindow

```cpp
#include <QApplication>
#include <QTextStream>
#include <QWidget>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;
    finestra.setWindowTitle("Rubrica");
    finestra.resize(400, 300);
    finestra.show();
    QTextStream(stdout) << finestra.windowTitle() << " " << finestra.width() << "x" << finestra.height() << Qt::endl;
}
```

```uscita
Rubrica 400x300
```

## Usare QMainWindow per l’app completa {#finestra-qmainwindow}
sintassi: finestra.setCentralWidget(widget)
cosa: `QMainWindow` ha già i posti per menu, barre degli strumenti e barra di stato; il contenuto vero va nel widget centrale.
cerca: QMainWindow central widget centrale finestra principale menubar statusbar toolbar
livello: base
vedi: qt.finestra-qwidget, qt.barra-stato-messaggio

```cpp
#include <QApplication>
#include <QMainWindow>
#include <QStatusBar>
#include <QTextEdit>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QMainWindow finestra;
    finestra.setCentralWidget(new QTextEdit);
    finestra.statusBar()->showMessage("Pronto");
    finestra.show();
    QTextStream(stdout) << finestra.statusBar()->currentMessage() << Qt::endl;
}
```

```uscita
Pronto
```

## Scegliere la classe dell’applicazione {#classe-applicazione}
sintassi: QCoreApplication · QGuiApplication · QApplication
cosa: `QCoreApplication` serve ai programmi da terminale, `QGuiApplication` a QML senza widget, `QApplication` ai widget. Nome app e organizzazione servono a `QSettings`.
cerca: QCoreApplication QGuiApplication console applicationName organizationName differenza scegliere
livello: base
vedi: qt.impostazioni-leggi

Ogni programma ha una sola istanza di queste classi.

```cpp
#include <QCoreApplication>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    QCoreApplication::setApplicationName("Rubrica");
    QCoreApplication::setOrganizationName("Esempio");
    QTextStream(stdout) << QCoreApplication::applicationName() << " "
                        << QCoreApplication::organizationName() << Qt::endl;
}
```

```uscita
Rubrica Esempio
```

## Leggere gli argomenti della riga di comando {#argomenti-riga}
sintassi: QCommandLineParser parser; parser.addOption(opzione); parser.process(app);
cosa: Descrivi le opzioni, poi `process(app)` legge `argv` e gestisce `--help` da solo. Qui `parse` con un elenco fisso prende il posto di `process(app)` solo per mostrare il risultato.
cerca: QCommandLineParser argomenti opzioni argv parametri riga comando help flag
concetto: avvio.argomenti
livello: medio

```cpp
#include <QCommandLineParser>
#include <QCoreApplication>
#include <QTextStream>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
    QCommandLineParser parser;
    QCommandLineOption opzioneNome({"n", "nome"}, "Nome del contatto", "nome");
    parser.addOption(opzioneNome);
    parser.parse({"rubrica", "--nome", "Anna"});
    QTextStream(stdout) << parser.value(opzioneNome) << Qt::endl;
}
```

```uscita
Anna
```

## Chiudere l’app da codice {#uscire-da-codice}
sintassi: QCoreApplication::exit(codice) · QCoreApplication::quit()
cosa: `quit()` esce con codice 0, `exit(n)` con il codice scelto. Il valore diventa il ritorno di `exec()`, quindi lo puoi passare a `return`.
cerca: quit exit chiudere uscire codice uscita exec ciclo eventi terminare singleShot
concetto: processo.esci
livello: base
vedi: qt.main-qapplication, qt.timer-singolo

```cpp
#include <QApplication>
#include <QTextStream>
#include <QTimer>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QTimer::singleShot(100, &app, [] { QCoreApplication::exit(3); });
    int codice = app.exec();
    QTextStream(stdout) << "exec ha restituito " << codice << Qt::endl;
}
```

```uscita
exec ha restituito 3
```
