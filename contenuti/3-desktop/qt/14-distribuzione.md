---
argomento: distribuzione
titolo: Compilare in Release e distribuire
intro: Compilazione ottimizzata, windeployqt per portare le DLL con l’eseguibile e risorse incorporate con i file .qrc.
---

## Compilare in modalità Release {#build-release}
sintassi: cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cosa: Con generatori come Ninja o Makefile il tipo di build si sceglie in fase di configurazione. Release attiva le ottimizzazioni e toglie le informazioni di debug.
cerca: Release CMAKE_BUILD_TYPE ottimizzato produzione build Debug RelWithDebInfo cmake --build ottimizzazioni
concetto: build.compila-release
livello: base
prova: fermo
vedi: qt.windeployqt

Con Visual Studio e gli altri generatori multi-configurazione si indica la configurazione al momento della compilazione: `cmake --build build --config Release`.

```bash
cmake -S . -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build
```

## Raccogliere le DLL con windeployqt {#windeployqt}
sintassi: windeployqt --release percorso/programma.exe
cosa: Un eseguibile Qt non parte su un computer senza Qt. `windeployqt` copia accanto al programma le DLL, i plugin della piattaforma e i file che servono: poi la cartella si può copiare o comprimere.
cerca: windeployqt DLL qwindows platforms distribuire portabile qmldir could not find platform plugin
concetto: web.pacchetto-app
livello: base
prova: fermo
vedi: qt.build-release

Lancia il comando da un terminale con la cartella `bin` di Qt nel `PATH` (o dal prompt «Qt 6 MinGW» del menu Start). Se usi QML aggiungi `--qmldir cartella`.

```bash
windeployqt --release --no-translations build/rubrica.exe
```

## Incorporare file nell’eseguibile con un .qrc {#qrc-file}
sintassi: <qresource prefix="/"><file>percorso</file></qresource>
cosa: Un file `.qrc` elenca immagini, icone e dati da incorporare nel programma. Si leggono poi con un percorso che comincia per `:/`, senza dipendere dalla cartella di lavoro.
cerca: qrc risorse resource incorporare immagini icone RCC qresource prefix percorso
livello: base
prova: sintassi
vedi: qt.qrc-cmake, qt.qrc-usare

```xml
<RCC>
    <qresource prefix="/">
        <file>icone/salva.png</file>
        <file>note.txt</file>
    </qresource>
</RCC>
```

## Aggiungere le risorse al progetto CMake {#qrc-cmake}
sintassi: qt_add_resources(target nome PREFIX "/" FILES file…)
cosa: `qt_add_resources` incorpora i file nell’eseguibile senza bisogno di un file `.qrc` scritto a mano: li elenchi in `FILES` e CMake lo genera.
cerca: qt_add_resources FILES PREFIX risorse CMake incorporare qrc automatico rcc generare
livello: medio
prova: sintassi
vedi: qt.qrc-usare

```text prepara
file: note.txt
Chiamare Anna Bianchi
```

```cpp prepara
#include <QCoreApplication>

int main(int argc, char *argv[]) {
    QCoreApplication app(argc, argv);
}
```

```cmake
cmake_minimum_required(VERSION 3.21)
project(Rubrica LANGUAGES CXX)

find_package(Qt6 REQUIRED COMPONENTS Core)
qt_standard_project_setup()

qt_add_executable(rubrica main.cpp)
qt_add_resources(rubrica "risorse" PREFIX "/" FILES note.txt)
target_link_libraries(rubrica PRIVATE Qt6::Core)
```

## Leggere un file di risorsa {#qrc-usare}
sintassi: QFile(":/percorso"); QPixmap(":/percorso")
cosa: Il percorso con `:/` vale per qualunque classe di Qt che apre file: `QFile`, `QPixmap`, `QIcon`, `QImage`. Le risorse sono di sola lettura.
cerca: risorse QFile QPixmap QIcon due punti percorso incorporato leggere qrc embedded
livello: base
prova: compila
vedi: qt.qrc-cmake

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QFile file(":/note.txt");
    if (file.open(QIODevice::ReadOnly | QIODevice::Text))
        QTextStream(stdout) << file.readAll() << Qt::endl;
    QIcon icona(":/icone/salva.png");
}
```

## Nascondere la finestra del terminale su Windows {#win32-senza-console}
sintassi: qt_add_executable(nome WIN32 MACOSX_BUNDLE sorgenti…)
cosa: Senza `WIN32` un programma a finestre apre anche una console nera. Con `WIN32` Windows lo avvia come app grafica; `MACOSX_BUNDLE` crea il pacchetto `.app` su macOS.
cerca: WIN32 MACOSX_BUNDLE console nera finestra terminale nascondere subsystem windows eseguibile grafico
concetto: build.nascondi-console
livello: medio
prova: sintassi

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

qt_add_executable(rubrica WIN32 MACOSX_BUNDLE main.cpp)
target_link_libraries(rubrica PRIVATE Qt6::Widgets)
```
