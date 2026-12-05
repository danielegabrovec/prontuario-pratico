---
argomento: menu-barre
titolo: Menu, azioni e barre
intro: Barra dei menu, azioni con scorciatoia, barra degli strumenti, barra di stato e menu contestuale.
---

## Aggiungere un menu alla finestra {#menu-crea}
sintassi: finestra.menuBar()->addMenu(titolo)->addAction(testo)
cosa: `QMainWindow` ha già la barra dei menu. `addMenu` crea un menu, `addAction` una voce: il segnale `triggered` parte quando l’utente la sceglie. La `&` prima di una lettera crea la scorciatoia con Alt.
cerca: QMenuBar QMenu addMenu addAction barra menu File voce triggered mnemonico
concetto: web.menu
livello: base
vedi: qt.azione-scorciatoia, qt.azioni-condivise

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QMainWindow finestra;
    QMenu *file = finestra.menuBar()->addMenu("&File");
    QAction *esci = file->addAction("&Esci");
    QObject::connect(esci, &QAction::triggered, [] { QTextStream(stdout) << "esco" << Qt::endl; });
    esci->trigger();
    QTextStream(stdout) << file->title() << " " << file->actions().size() << Qt::endl;
}
```

```uscita
esco
&File 1
```

## Assegnare una scorciatoia a un’azione {#azione-scorciatoia}
sintassi: azione->setShortcut(QKeySequence::Save)
cosa: Le sequenze standard (`Save`, `Open`, `Quit`, `Copy`…) si adattano da sole alla piattaforma: Ctrl su Windows e Linux, Cmd su macOS. Per le altre scrivi `QKeySequence("Ctrl+Shift+N")`.
cerca: QKeySequence setShortcut scorciatoia tasti Ctrl combinazione hotkey Save StandardKey
livello: base

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QAction salva("&Salva");
    salva.setShortcut(QKeySequence::Save);
    QAction nuovo("&Nuovo");
    nuovo.setShortcut(QKeySequence("Ctrl+Shift+N"));
    QTextStream(stdout) << salva.shortcut().toString(QKeySequence::PortableText) << " "
                        << nuovo.shortcut().toString(QKeySequence::PortableText) << Qt::endl;
}
```

```uscita
Ctrl+S Ctrl+Shift+N
```

## Creare una voce di menu con la spunta {#azione-spuntabile}
sintassi: azione->setCheckable(true); azione->isChecked()
cosa: Un’azione spuntabile funziona da interruttore: ogni `trigger` inverte lo stato e il segnale `toggled(bool)` porta il nuovo valore.
cerca: QAction checkable spunta toggle interruttore voce menu attiva disattiva toggled isChecked
livello: base

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QAction barra("Mostra barra di stato");
    barra.setCheckable(true);
    QObject::connect(&barra, &QAction::toggled, [](bool acceso) { QTextStream(stdout) << acceso << Qt::endl; });
    barra.trigger();
    barra.trigger();
}
```

```uscita
1
0
```

## Raggruppare le voci con separatori e sottomenu {#sottomenu-separatore}
sintassi: menu->addSeparator(); menu->addMenu(titolo)
cosa: `addSeparator` traccia una linea fra gruppi di voci. `addMenu` su un menu crea un sottomenu con la freccia.
cerca: addSeparator sottomenu submenu separatore linea gruppi voci menu annidato esporta
livello: base

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QMenu file("File");
    file.addAction("Nuovo");
    file.addSeparator();
    QMenu *esporta = file.addMenu("Esporta");
    esporta->addAction("In JSON");
    QTextStream(stdout) << file.actions().size() << " " << file.actions().at(1)->isSeparator() << Qt::endl;
}
```

```uscita
3 1
```

## Aggiungere una barra degli strumenti {#barra-strumenti}
sintassi: finestra.addToolBar(titolo)->addAction(azione)
cosa: `addToolBar` crea una barra che l’utente può spostare ai bordi della finestra. Le azioni appaiono come pulsanti con l’icona, o con il testo se non ne hanno una.
cerca: QToolBar toolbar barra strumenti addToolBar icone pulsanti azioni spostabile setMovable
concetto: gui.barra-strumenti
livello: base
vedi: qt.azioni-condivise

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QMainWindow finestra;
    QToolBar *barra = finestra.addToolBar("Principale");
    barra->addAction("Nuovo");
    barra->addAction("Salva");
    barra->setMovable(false);
    QTextStream(stdout) << barra->windowTitle() << " " << barra->actions().size() << Qt::endl;
}
```

```uscita
Principale 2
```

## Scrivere un messaggio nella barra di stato {#barra-stato-messaggio}
sintassi: finestra.statusBar()->showMessage(testo, millisecondi)
cosa: Il messaggio sparisce dopo il tempo indicato; senza tempo resta finché non lo sostituisci. `clearMessage()` lo toglie subito.
cerca: QStatusBar statusBar showMessage messaggio stato barra in basso temporaneo clearMessage
concetto: gui.barra-stato
livello: base

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QMainWindow finestra;
    finestra.statusBar()->showMessage("Contatto salvato", 3000);
    QTextStream(stdout) << finestra.statusBar()->currentMessage() << Qt::endl;
    finestra.statusBar()->clearMessage();
    QTextStream(stdout) << finestra.statusBar()->currentMessage().isEmpty() << Qt::endl;
}
```

```uscita
Contatto salvato
1
```

## Tenere un’informazione fissa nella barra di stato {#barra-stato-permanente}
sintassi: statusBar()->addPermanentWidget(widget)
cosa: I messaggi di `showMessage` nascondono i widget normali; quelli aggiunti con `addPermanentWidget` restano sempre visibili a destra. Adatto per il conteggio degli elementi.
cerca: addPermanentWidget barra stato widget fisso contatore permanente destra QLabel numero contatti
livello: medio

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QMainWindow finestra;
    auto *conteggio = new QLabel("8 contatti");
    finestra.statusBar()->addPermanentWidget(conteggio);
    finestra.statusBar()->showMessage("Pronto");
    conteggio->setText("9 contatti");
    QTextStream(stdout) << conteggio->text() << " | " << finestra.statusBar()->currentMessage() << Qt::endl;
}
```

```uscita
9 contatti | Pronto
```

## Aprire un menu con il tasto destro {#menu-contestuale}
sintassi: widget->setContextMenuPolicy(Qt::ActionsContextMenu); widget->addAction(azione)
cosa: Con `ActionsContextMenu` il widget mostra da solo le sue azioni al clic destro. Per un menu costruito al momento usa `Qt::CustomContextMenu` e il segnale `customContextMenuRequested(QPoint)`.
cerca: menu contestuale clic destro context menu setContextMenuPolicy ActionsContextMenu CustomContextMenu popup
concetto: gui.menu-contestuale
livello: medio

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QListWidget elenco;
    elenco.setContextMenuPolicy(Qt::ActionsContextMenu);
    elenco.addAction(new QAction("Modifica", &elenco));
    elenco.addAction(new QAction("Elimina", &elenco));
    QTextStream(stdout) << elenco.actions().size() << " " << (elenco.contextMenuPolicy() == Qt::ActionsContextMenu) << Qt::endl;
}
```

```uscita
2 1
```

## Usare la stessa azione in menu e barra {#azioni-condivise}
sintassi: menu->addAction(azione); barra->addAction(azione)
cosa: Un’azione creata una sola volta si aggiunge a più posti: scorciatoia, testo e stato restano coerenti. Disabilitarla la spegne ovunque.
cerca: QAction condivisa stessa azione menu barra strumenti setEnabled disabilitare sincronizzata riuso
livello: medio

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QMainWindow finestra;
    auto *salva = new QAction("Salva", &finestra);
    finestra.menuBar()->addMenu("File")->addAction(salva);
    finestra.addToolBar("Principale")->addAction(salva);
    salva->setEnabled(false);
    QTextStream(stdout) << finestra.findChildren<QToolBar *>().first()->actions().first()->isEnabled() << Qt::endl;
}
```

```uscita
0
```
