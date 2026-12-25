---
argomento: banco-progetto
titolo: Magazzino · Compilare e distribuire Qt
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Impostare C++20 in CMake {#banco-standard}
sintassi: CMAKE_CXX_STANDARD
cosa: Richiedi C++20 e disattiva le estensioni specifiche del compilatore.
cerca: cmake qt magazzino CMAKE_CXX_STANDARD standard compilare e distribuire qt
livello: medio
prova: compila

Con MSVC imposta anche la codifica dei sorgenti. I messaggi di stato contengono caratteri accentati.

```cmake
cmake_minimum_required(VERSION 3.24)
project(AtlanteQt VERSION 1.0 LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
if(MSVC)
    add_compile_options(/utf-8)
endif()
```

## Separare il modello dal programma {#banco-libreria}
sintassi: target_link_libraries
cosa: Collega una libreria statica e il supporto ai thread.
cerca: cmake qt magazzino target_link_libraries libreria compilare e distribuire qt
livello: medio
prova: compila

Il modello esporta la cartella degli header ai consumatori. Il programma degli esercizi non usa la grafica.

```cmake
find_package(Threads REQUIRED)
add_library(modello STATIC nucleo/prodotti.cpp)
target_include_directories(modello PUBLIC nucleo)
add_executable(esercizi nucleo/esercizi.cpp)
target_link_libraries(esercizi PRIVATE modello Threads::Threads)
```

## Compilare una vista Qt Designer {#banco-uic}
sintassi: CMAKE_AUTOUIC_SEARCH_PATHS
cosa: Trova Qt 6 e prepara la generazione dei sorgenti dal file ui.
cerca: cmake qt magazzino CMAKE_AUTOUIC_SEARCH_PATHS uic compilare e distribuire qt
livello: medio
prova: compila

Il percorso di ricerca permette a uic di trovare Magazzino.ui partendo dall’include nel file widgets.cpp.

```cmake
find_package(Qt6 6.8 REQUIRED COMPONENTS Core Widgets Quick QuickControls2 Sql Network Test)
qt_standard_project_setup(REQUIRES 6.8)
set(CMAKE_AUTOUIC_SEARCH_PATHS "${CMAKE_CURRENT_SOURCE_DIR}/viste")
qt_add_library(servizi STATIC servizi/archivio.cpp servizi/rete.cpp)
target_include_directories(servizi PUBLIC servizi)
target_link_libraries(servizi PUBLIC modello Qt6::Sql Qt6::Network)
```

## Incorporare QML con CMake {#banco-risorse}
sintassi: qt_add_resources
cosa: Includi nel programma la vista QML e i casi di verifica.
cerca: cmake qt magazzino qt_add_resources risorse compilare e distribuire qt
livello: medio
prova: compila

Il prefisso radice conserva i percorsi relativi delle risorse. Il programma può avviarsi da una cartella diversa.

```cmake
qt_add_executable(magazzino app/main.cpp app/banco.cpp app/widgets.cpp prove/interfaccia.cpp viste/Magazzino.ui)
qt_add_resources(magazzino interfaccia PREFIX "/" FILES viste/Magazzino.qml prove/casi.json)
target_link_libraries(magazzino PRIVATE servizi Qt6::Widgets Qt6::Quick Qt6::QuickControls2 Qt6::Test)
qt_add_executable(prova-servizi prove/servizi.cpp)
target_link_libraries(prova-servizi PRIVATE servizi Qt6::Core)
```

## Eseguire Qt senza schermo con CTest {#banco-test}
sintassi: add_test
cosa: Registra quattro prove e imposta la piattaforma offscreen.
cerca: cmake qt magazzino add_test test compilare e distribuire qt
livello: medio
prova: compila

Usa ctest --test-dir build --output-on-failure per leggere i dettagli in caso di errore.

```cmake
enable_testing()
add_test(NAME cpp COMMAND esercizi)
add_test(NAME widgets COMMAND magazzino --verifica)
add_test(NAME qml COMMAND magazzino --qml --verifica)
add_test(NAME sqlite COMMAND prova-servizi --sqlite)
set_tests_properties(widgets qml PROPERTIES ENVIRONMENT "QT_QPA_PLATFORM=offscreen;QT_QUICK_BACKEND=software;QT_QUICK_CONTROLS_STYLE=Basic")
```

## Preparare la distribuzione Windows {#banco-installa}
sintassi: install
cosa: Installa i programmi e le viste in una cartella di prova.
cerca: cmake qt magazzino install installa compilare e distribuire qt
livello: medio
prova: compila

Dopo cmake --install usa windeployqt con --qmldir viste per raccogliere i moduli Qt. Le dipendenze Python si installano separatamente.

```cmake
install(TARGETS magazzino RUNTIME DESTINATION bin BUNDLE DESTINATION .)
install(TARGETS esercizi prova-servizi RUNTIME DESTINATION bin)
install(DIRECTORY viste python prove DESTINATION . PATTERN "__pycache__" EXCLUDE)
install(FILES LEGGIMI.md DESTINATION .)
```
