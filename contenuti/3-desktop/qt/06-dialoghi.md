---
argomento: dialoghi
titolo: Dialoghi
intro: Messaggi, domande, scelta di file e cartelle, richieste di un valore e dialoghi personalizzati.
---

## Mostrare un messaggio informativo {#messaggio-informazione}
sintassi: QMessageBox::information(padre, titolo, testo)
cosa: Apre un dialogo modale con un testo e il pulsante OK. Il programma resta fermo in questa riga finché l’utente non chiude.
cerca: QMessageBox information avviso messaggio alert popup notifica modale OK
concetto: web.messaggio-dialogo
livello: base
prova: compila
vedi: qt.messaggio-domanda, qt.messaggio-avviso

Il padre (o `nullptr`) serve a centrare il dialogo sulla finestra e a tenerlo sopra di essa.

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;
    QMessageBox::information(&finestra, "Rubrica", "Contatto salvato.");
}
```

## Chiedere una conferma sì o no {#messaggio-domanda}
sintassi: QMessageBox::question(padre, titolo, testo, pulsanti, predefinito)
cosa: Restituisce il pulsante premuto. Senza pulsanti espliciti mostra Sì e No; indica `QMessageBox::No` come predefinito per le azioni distruttive.
cerca: QMessageBox question conferma sì no elimina domanda StandardButton Yes risposta
concetto: gui.conferma
livello: base
prova: compila
vedi: qt.ricetta-chiusura-conferma

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    auto risposta = QMessageBox::question(nullptr, "Elimina", "Eliminare Anna Bianchi?",
                                          QMessageBox::Yes | QMessageBox::No, QMessageBox::No);
    if (risposta == QMessageBox::Yes)
        QTextStream(stdout) << "eliminato" << Qt::endl;
}
```

## Avvisare di un problema {#messaggio-avviso}
sintassi: QMessageBox::warning(padre, titolo, testo) · QMessageBox::critical(…)
cosa: `warning` mostra l’icona di avviso, `critical` quella di errore grave. Il resto funziona come `information`: si può scegliere quali pulsanti mostrare.
cerca: QMessageBox warning critical errore avviso icona problema allarme dialogo errore
concetto: web.messaggio-dialogo
livello: base
prova: compila

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QMessageBox::warning(nullptr, "Rubrica", "Il telefono è già presente.");
    QMessageBox::critical(nullptr, "Rubrica", "Impossibile aprire il file.");
}
```

## Dare nomi propri ai pulsanti di un messaggio {#messaggio-pulsanti}
sintassi: QMessageBox box; box.addButton(testo, ruolo); box.exec();
cosa: Con un oggetto `QMessageBox` scegli tu testo e ruolo dei pulsanti. `clickedButton()` dice quale è stato premuto: confrontalo con il puntatore ottenuto da `addButton`.
cerca: QMessageBox addButton ruolo pulsanti personalizzati clickedButton ActionRole DestructiveRole
concetto: web.messaggio-dialogo
livello: medio
prova: compila

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QMessageBox box(QMessageBox::Question, "Rubrica", "Che cosa faccio del contatto?");
    auto *elimina = box.addButton("Elimina", QMessageBox::DestructiveRole);
    box.addButton("Tieni", QMessageBox::RejectRole);
    box.exec();
    if (box.clickedButton() == elimina)
        QTextStream(stdout) << "eliminato" << Qt::endl;
}
```

## Scegliere un file da aprire {#file-apri}
sintassi: QFileDialog::getOpenFileName(padre, titolo, cartella, filtro)
cosa: Mostra il dialogo di sistema e restituisce il percorso scelto, oppure una stringa vuota se l’utente annulla. I filtri si separano con `;;`.
cerca: QFileDialog getOpenFileName apri file scegliere selezionare percorso filtro estensioni sfoglia
concetto: web.dialogo-file
livello: base
prova: compila
vedi: qt.file-salva

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QString percorso = QFileDialog::getOpenFileName(
        nullptr, "Apri rubrica", QDir::homePath(), "Rubrica (*.json *.csv);;Tutti i file (*)");
    if (!percorso.isEmpty())
        QTextStream(stdout) << percorso << Qt::endl;
}
```

## Scegliere dove salvare un file {#file-salva}
sintassi: QFileDialog::getSaveFileName(padre, titolo, nomeProposto, filtro)
cosa: Come `getOpenFileName`, ma il file può non esistere ancora e il sistema chiede conferma prima di sovrascrivere. Non contare sull’estensione: controllala tu.
cerca: QFileDialog getSaveFileName salva con nome esporta percorso destinazione suffix estensione
concetto: web.dialogo-salva
livello: base
prova: compila
vedi: qt.file-apri

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QString percorso = QFileDialog::getSaveFileName(
        nullptr, "Esporta rubrica", "rubrica.json", "JSON (*.json)");
    if (!percorso.isEmpty())
        QTextStream(stdout) << percorso << Qt::endl;
}
```

## Scegliere una cartella {#cartella-scegli}
sintassi: QFileDialog::getExistingDirectory(padre, titolo, cartella)
cosa: Mostra il selettore di cartelle e restituisce il percorso, oppure una stringa vuota se l’utente annulla.
cerca: getExistingDirectory cartella directory scegliere selezionare percorso sfoglia cartella destinazione
livello: base
prova: compila

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QString cartella = QFileDialog::getExistingDirectory(nullptr, "Cartella dei backup", QDir::homePath());
    if (!cartella.isEmpty())
        QTextStream(stdout) << cartella << Qt::endl;
}
```

## Chiedere un testo all’utente {#input-testo}
sintassi: QInputDialog::getText(padre, titolo, etichetta, modo, iniziale, &ok)
cosa: Un dialogo con un solo campo di testo. Il booleano `ok` distingue «OK con campo vuoto» da «Annulla».
cerca: QInputDialog getText chiedere nome richiesta testo prompt input dialogo semplice ok
livello: base
prova: compila

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    bool ok = false;
    QString nome = QInputDialog::getText(nullptr, "Nuovo gruppo", "Nome del gruppo:",
                                         QLineEdit::Normal, "", &ok);
    if (ok && !nome.isEmpty())
        QTextStream(stdout) << nome << Qt::endl;
}
```

## Chiedere un numero all’utente {#input-numero}
sintassi: QInputDialog::getInt(padre, titolo, etichetta, valore, minimo, massimo, passo, &ok)
cosa: Mostra un selettore numerico con intervallo. Per i decimali esiste `getDouble`, per scegliere da un elenco `getItem`.
cerca: QInputDialog getInt getDouble getItem numero chiedere valore intervallo richiesta intero
livello: medio
prova: compila

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    bool ok = false;
    int eta = QInputDialog::getInt(nullptr, "Età", "Età del contatto:", 30, 0, 120, 1, &ok);
    if (ok)
        QTextStream(stdout) << eta << Qt::endl;
}
```

## Costruire un dialogo personalizzato {#dialogo-personalizzato}
sintassi: QDialog dialogo; … dialogo.exec() == QDialog::Accepted
cosa: `QDialogButtonBox` crea i pulsanti Ok e Annulla con la disposizione giusta per la piattaforma. Collegati ad `accept` e `reject`, chiudono il dialogo con l’esito corretto.
cerca: QDialog exec QDialogButtonBox accept reject dialogo modale personalizzato modulo nuovo contatto
concetto: gui.dialogo-personalizzato
livello: medio
prova: compila
vedi: qt.dialogo-risultato

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QDialog dialogo;
    auto *modulo = new QFormLayout(&dialogo);
    auto *nome = new QLineEdit;
    modulo->addRow("Nome:", nome);
    auto *pulsanti = new QDialogButtonBox(QDialogButtonBox::Ok | QDialogButtonBox::Cancel);
    modulo->addRow(pulsanti);
    QObject::connect(pulsanti, &QDialogButtonBox::accepted, &dialogo, &QDialog::accept);
    QObject::connect(pulsanti, &QDialogButtonBox::rejected, &dialogo, &QDialog::reject);
    if (dialogo.exec() == QDialog::Accepted)
        QTextStream(stdout) << nome->text() << Qt::endl;
}
```

## Aprire un dialogo senza bloccare il programma {#dialogo-risultato}
sintassi: dialogo.open(); connect(dialogo, &QDialog::finished, …)
cosa: `open()` mostra il dialogo senza fermare il codice: l’esito arriva dal segnale `finished(int)`. È l’alternativa non bloccante a `exec()`.
cerca: QDialog open finished accepted rejected non bloccante asincrono risultato esito exec alternativa
livello: avanzato
vedi: qt.dialogo-personalizzato

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QDialog dialogo;
    QObject::connect(&dialogo, &QDialog::finished, [](int esito) {
        QTextStream(stdout) << (esito == QDialog::Accepted ? "accettato" : "annullato") << Qt::endl;
    });
    dialogo.open();
    dialogo.accept();
}
```

```uscita
accettato
```
