---
argomento: ricette
titolo: Ricette pronte
intro: Le cose più cercate in un’app Qt, ognuna completa: modulo, ricerca, tabella da SQLite, chiusura con conferma, impostazioni e lavoro lungo.
---

## Una finestra con modulo e pulsante {#ricetta-modulo}
tipo: ricetta
cosa: Un modulo con nome, email e preferito. Il pulsante Salva si accende solo quando i dati sono validi.
cerca: modulo form finestra QFormLayout validazione pulsante abilita disabilita nuovo contatto email
concetto: gui.modulo
livello: base
vedi: qt.layout-modulo, qt.validatore-regex

### 1. Creare i campi
cosa: Un campo per il nome, uno per l’email con validatore a regex e una casella. Il pulsante parte disabilitato.

```cpp
nome = new QLineEdit;
email = new QLineEdit;
email->setValidator(new QRegularExpressionValidator(QRegularExpression("^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$"), this));
salva = new QPushButton("Salva");
salva->setEnabled(false);
```

### 2. Disporli con QFormLayout
cosa: `addRow` con un testo crea anche l’etichetta e allinea tutto in due colonne.

```cpp
auto *modulo = new QFormLayout(this);
modulo->addRow("Nome:", nome);
modulo->addRow("Email:", email);
modulo->addRow(salva);
```

### 3. Abilitare il pulsante
cosa: A ogni modifica dei campi un controllo decide se i dati bastano. `hasAcceptableInput` applica il validatore.

```cpp
void controlla() { salva->setEnabled(!nome->text().isEmpty() && email->hasAcceptableInput()); }
```

### Completo

```cpp
#include <QtWidgets>

class FinestraContatto : public QWidget {
public:
    FinestraContatto() {
        setWindowTitle("Nuovo contatto");
        nome = new QLineEdit;
        nome->setPlaceholderText("Nome e cognome");
        email = new QLineEdit;
        email->setValidator(new QRegularExpressionValidator(
            QRegularExpression("^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$"), this));
        preferito = new QCheckBox("Preferito");
        salva = new QPushButton("Salva");
        salva->setEnabled(false);

        auto *modulo = new QFormLayout(this);
        modulo->addRow("Nome:", nome);
        modulo->addRow("Email:", email);
        modulo->addRow(preferito);
        modulo->addRow(salva);

        connect(nome, &QLineEdit::textChanged, this, &FinestraContatto::controlla);
        connect(email, &QLineEdit::textChanged, this, &FinestraContatto::controlla);
        connect(salva, &QPushButton::clicked, this, [this] {
            QTextStream(stdout) << "salvato: " << nome->text() << " <" << email->text() << "> preferito="
                                << preferito->isChecked() << Qt::endl;
        });
    }

    QLineEdit *nome;
    QLineEdit *email;
    QCheckBox *preferito;
    QPushButton *salva;

private:
    void controlla() { salva->setEnabled(!nome->text().isEmpty() && email->hasAcceptableInput()); }
};

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    FinestraContatto finestra;
    finestra.show();

    finestra.nome->setText("Anna Bianchi");
    QTextStream(stdout) << "pulsante attivo: " << finestra.salva->isEnabled() << Qt::endl;
    finestra.email->setText("anna@example.com");
    QTextStream(stdout) << "pulsante attivo: " << finestra.salva->isEnabled() << Qt::endl;
    finestra.preferito->setChecked(true);
    finestra.salva->click();
}
```

```uscita
pulsante attivo: 0
pulsante attivo: 1
salvato: Anna Bianchi <anna@example.com> preferito=1
```

## Un elenco con campo di ricerca {#ricetta-elenco-ricerca}
tipo: ricetta
cosa: Una lista di contatti che si restringe mentre scrivi, con il conteggio dei risultati.
cerca: elenco ricerca filtro cerca mentre scrivi QSortFilterProxyModel QListView QStringListModel conteggio
concetto: gui.filtro-elenco
livello: base
vedi: qt.proxy-filtro, qt.modello-lista-testi

### 1. Il modello con i dati
cosa: `QStringListModel` tiene i nomi; resta intatto qualunque filtro tu applichi.

```cpp
QStringListModel modello({"Anna Bianchi", "Marco Conti", "Sara Bruni"});
```

### 2. Il filtro in mezzo
cosa: Il proxy lascia passare solo le righe che contengono il testo, senza distinguere maiuscole.

```cpp
QSortFilterProxyModel filtro;
filtro.setSourceModel(&modello);
filtro.setFilterCaseSensitivity(Qt::CaseInsensitive);
```

### 3. Collegare il campo di ricerca
cosa: `setFilterFixedString` è uno slot: collegalo al segnale `textChanged` del campo.

```cpp
QObject::connect(&ricerca, &QLineEdit::textChanged, &filtro, &QSortFilterProxyModel::setFilterFixedString);
```

### Completo

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QWidget finestra;  // dichiarata per prima: viene distrutta per ultima

    QStringListModel modello({"Anna Bianchi", "Marco Conti", "Giulia Amato", "Luca Ferri",
                              "Sara Bruni", "Paolo Galli", "Elena Costa", "Davide Marini"});
    QSortFilterProxyModel filtro;
    filtro.setSourceModel(&modello);
    filtro.setFilterCaseSensitivity(Qt::CaseInsensitive);

    QLineEdit ricerca;
    ricerca.setPlaceholderText("Cerca un contatto");
    QListView elenco;
    elenco.setModel(&filtro);
    elenco.setEditTriggers(QAbstractItemView::NoEditTriggers);
    QLabel conteggio;

    auto *colonna = new QVBoxLayout(&finestra);
    colonna->addWidget(&ricerca);
    colonna->addWidget(&elenco);
    colonna->addWidget(&conteggio);

    auto aggiorna = [&] {
        conteggio.setText(QString("%1 di %2").arg(filtro.rowCount()).arg(modello.rowCount()));
    };
    QObject::connect(&ricerca, &QLineEdit::textChanged, &filtro, &QSortFilterProxyModel::setFilterFixedString);
    QObject::connect(&ricerca, &QLineEdit::textChanged, [&](const QString &) { aggiorna(); });
    aggiorna();
    finestra.show();

    QTextStream(stdout) << conteggio.text() << Qt::endl;
    ricerca.setText("ar");
    QTextStream(stdout) << conteggio.text() << " -> " << filtro.index(0, 0).data().toString() << Qt::endl;
}
```

```uscita
8 di 8
3 di 8 -> Marco Conti
```

## Una tabella di contatti da SQLite {#ricetta-tabella-sqlite}
tipo: ricetta
cosa: Un database SQLite con la rubrica, mostrato in una `QTableView` collegata con `QSqlTableModel`, con filtro per città.
cerca: tabella sqlite QSqlTableModel QTableView database rubrica contatti righe filtro città intestazioni
concetto: gui.tabella
livello: medio
vedi: qt.sql-connetti, qt.sql-modello-tabella

### 1. Aprire il database e creare la tabella
cosa: Per le prove si usa `:memory:`; per un file vero scrivi un percorso. Servono `Qt6::Sql` in CMake e un `QCoreApplication` già creato.

```cpp
auto db = QSqlDatabase::addDatabase("QSQLITE");
db.setDatabaseName(":memory:");
db.open();
```

### 2. Collegare il modello alla tabella
cosa: `QSqlTableModel` legge e scrive la tabella senza SQL. `select()` carica le righe.

```cpp
QSqlTableModel modello;
modello.setTable("contatti");
modello.select();
```

### 3. Mostrarlo in una vista
cosa: La vista disegna il modello. Qui si nascondono l’id e si danno titoli leggibili alle colonne.

```cpp
tabella.setModel(&modello);
tabella.hideColumn(0);
modello.setHeaderData(1, Qt::Horizontal, "Nome");
```

### Completo

```cpp
#include <QtWidgets>
#include <QtSql>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);

    auto db = QSqlDatabase::addDatabase("QSQLITE");
    db.setDatabaseName(":memory:");
    if (!db.open())
        return 1;

    QSqlQuery query;
    query.exec("CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT, telefono TEXT)");
    query.prepare("INSERT INTO contatti (nome, citta, telefono) VALUES (?, ?, ?)");
    const QList<QStringList> righe = {{"Anna Bianchi", "Roma", "333 000 0101"},
                                      {"Marco Conti", "Milano", "333 000 0102"},
                                      {"Giulia Amato", "Torino", "333 000 0103"},
                                      {"Luca Ferri", "Milano", "333 000 0104"}};
    for (const QStringList &riga : righe) {
        for (const QString &valore : riga)
            query.addBindValue(valore);
        query.exec();
    }

    QSqlTableModel modello;
    modello.setTable("contatti");
    modello.setHeaderData(1, Qt::Horizontal, "Nome");
    modello.setHeaderData(2, Qt::Horizontal, "Città");
    modello.setHeaderData(3, Qt::Horizontal, "Telefono");
    modello.select();

    QTableView tabella;
    tabella.setModel(&modello);
    tabella.hideColumn(0);
    tabella.setSelectionBehavior(QAbstractItemView::SelectRows);
    tabella.horizontalHeader()->setStretchLastSection(true);
    tabella.show();

    QTextStream(stdout) << modello.rowCount() << " contatti" << Qt::endl;
    modello.setFilter("citta = 'Milano'");
    QTextStream(stdout) << modello.rowCount() << " a Milano, il primo è "
                        << modello.data(modello.index(0, 1)).toString() << Qt::endl;
}
```

```uscita
4 contatti
2 a Milano, il primo è Marco Conti
```

## Chiedere conferma alla chiusura della finestra {#ricetta-chiusura-conferma}
tipo: ricetta
cosa: Se ci sono modifiche non salvate, la chiusura apre un dialogo con Salva, Scarta e Annulla; Annulla lascia la finestra aperta.
cerca: closeEvent chiusura finestra conferma modifiche non salvate QCloseEvent salva scarta annulla uscire
concetto: web.chiusura-finestra
livello: medio
prova: compila
vedi: qt.messaggio-domanda

### 1. Ridefinire closeEvent
cosa: Qt chiama `closeEvent` quando l’utente chiude la finestra. Con `accept()` si chiude, con `ignore()` resta aperta.

```cpp
void closeEvent(QCloseEvent *evento) override;
```

### 2. Chiedere solo se serve
cosa: Se non ci sono modifiche si chiude senza domande. Altrimenti `question` con tre pulsanti.

```cpp
auto risposta = QMessageBox::question(this, "Esci", "Salvare le modifiche?",
    QMessageBox::Save | QMessageBox::Discard | QMessageBox::Cancel, QMessageBox::Save);
```

### 3. Agire sulla risposta
cosa: Cancel ignora l’evento. Save salva e poi accetta, Discard chiude senza salvare.

```cpp
if (risposta == QMessageBox::Cancel) evento->ignore();
```

### Completo

```cpp
#include <QtWidgets>

class Editor : public QMainWindow {
public:
    Editor() {
        testo = new QPlainTextEdit;
        setCentralWidget(testo);
        connect(testo, &QPlainTextEdit::textChanged, this, [this] { setWindowModified(true); });
        setWindowTitle("Note[*]");
    }

    void salva() {
        QTextStream(stdout) << "salvate " << testo->toPlainText().size() << " lettere" << Qt::endl;
        setWindowModified(false);
    }

protected:
    void closeEvent(QCloseEvent *evento) override {
        if (!isWindowModified()) {
            evento->accept();
            return;
        }
        auto risposta = QMessageBox::question(this, "Esci", "Salvare le modifiche?",
            QMessageBox::Save | QMessageBox::Discard | QMessageBox::Cancel, QMessageBox::Save);
        if (risposta == QMessageBox::Cancel) {
            evento->ignore();
            return;
        }
        if (risposta == QMessageBox::Save)
            salva();
        evento->accept();
    }

private:
    QPlainTextEdit *testo;
};

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    Editor editor;
    editor.show();
    bool chiusa = editor.close();
    QTextStream(stdout) << "chiusa senza domande: " << chiusa << Qt::endl;
}
```

## Ricordare le impostazioni della finestra {#ricetta-impostazioni}
tipo: ricetta
cosa: Salva posizione, dimensione e testo di un campo alla chiusura e li ripristina all’avvio successivo con `QSettings`.
cerca: QSettings saveGeometry restoreGeometry ricordare impostazioni finestra posizione dimensione preferenze ini
concetto: gui.impostazioni
livello: medio
vedi: qt.impostazioni-leggi

### 1. Aprire le impostazioni
cosa: Il file INI rende il risultato visibile e portatile. Con il formato predefinito `QSettings` userebbe il registro di Windows o la cartella del sistema.

```cpp
QSettings impostazioni("rubrica.ini", QSettings::IniFormat);
```

### 2. Salvare alla chiusura
cosa: `saveGeometry` produce un blocco di byte con posizione e dimensione, che `setValue` accetta come qualunque altro valore.

```cpp
impostazioni.setValue("finestra/geometria", finestra.saveGeometry());
impostazioni.setValue("filtro/testo", campo.text());
```

### 3. Ripristinare all’avvio
cosa: `value` con un predefinito funziona anche al primo avvio, quando il file non c’è ancora.

```cpp
finestra.restoreGeometry(impostazioni.value("finestra/geometria").toByteArray());
campo.setText(impostazioni.value("filtro/testo", "").toString());
```

### Completo

```cpp
#include <QtWidgets>

struct Finestra : QWidget {
    QLineEdit *campo = new QLineEdit;
    Finestra() { (new QVBoxLayout(this))->addWidget(campo); }

    void ripristina() {
        QSettings impostazioni("rubrica.ini", QSettings::IniFormat);
        restoreGeometry(impostazioni.value("finestra/geometria").toByteArray());
        campo->setText(impostazioni.value("filtro/testo", "(vuoto)").toString());
    }

    void salva() {
        QSettings impostazioni("rubrica.ini", QSettings::IniFormat);
        impostazioni.setValue("finestra/geometria", saveGeometry());
        impostazioni.setValue("filtro/testo", campo->text());
    }
};

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QFile::remove("rubrica.ini");  // riparte da zero, per simulare il primo avvio

    Finestra prima;
    prima.ripristina();
    QTextStream(stdout) << "primo avvio: " << prima.campo->text() << Qt::endl;
    prima.resize(640, 480);
    prima.campo->setText("Milano");
    prima.salva();

    Finestra seconda;
    seconda.ripristina();
    QTextStream(stdout) << "secondo avvio: " << seconda.campo->text() << Qt::endl;
    QTextStream(stdout) << "file creato: " << QFile::exists("rubrica.ini") << Qt::endl;
}
```

```uscita
primo avvio: (vuoto)
secondo avvio: Milano
file creato: 1
```

## Un lavoro lungo con barra di avanzamento {#ricetta-lavoro-lungo}
tipo: ricetta
cosa: Un calcolo su molti elementi gira in thread separati mentre una `QProgressBar` avanza, senza bloccare la finestra.
cerca: QtConcurrent map QFutureWatcher progressValueChanged barra avanzamento thread non bloccare interfaccia calcolo
concetto: gui.lavoro-lungo
livello: medio
vedi: qt.concurrent-watcher, qt.barra-progresso

Per un pulsante Annulla collega il suo `clicked` a `osservatore.cancel()`: gli elementi non ancora elaborati vengono saltati e `finished` parte lo stesso. Non passa da nessun slot in coda nel thread di lavoro, quindi risponde subito.

### 1. Preparare i dati e il lavoro
cosa: `QtConcurrent::map` applica una funzione a ogni elemento su più thread. L’elenco deve restare in vita finché il lavoro non finisce.

```cpp
QList<int> numeri(40);
std::iota(numeri.begin(), numeri.end(), 1);
auto futuro = QtConcurrent::map(numeri, [](int &n) { QThread::msleep(5); n *= n; });
```

### 2. Osservare l’avanzamento
cosa: `QFutureWatcher` traduce l’avanzamento del futuro in segnali, ricevuti nel thread dell’interfaccia: si possono collegare direttamente alla barra.

```cpp
QObject::connect(&osservatore, &QFutureWatcher<void>::progressRangeChanged, &barra, &QProgressBar::setRange);
QObject::connect(&osservatore, &QFutureWatcher<void>::progressValueChanged, &barra, &QProgressBar::setValue);
```

### 3. Reagire alla fine
cosa: `finished` parte una sola volta: lì mostri il risultato o riattivi il pulsante.

```cpp
QObject::connect(&osservatore, &QFutureWatcher<void>::finished, [&] { /* … */ });
osservatore.setFuture(futuro);
```

### Completo

```cpp
#include <QtConcurrent>
#include <QtWidgets>
#include <numeric>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);

    QProgressBar barra;
    barra.setRange(0, 40);
    barra.show();

    QList<int> numeri(40);
    std::iota(numeri.begin(), numeri.end(), 1);

    QFutureWatcher<void> osservatore;
    QObject::connect(&osservatore, &QFutureWatcher<void>::progressRangeChanged, &barra, &QProgressBar::setRange);
    QObject::connect(&osservatore, &QFutureWatcher<void>::progressValueChanged, &barra, &QProgressBar::setValue);
    QObject::connect(&osservatore, &QFutureWatcher<void>::finished, [&] {
        QTextStream(stdout) << "finito: barra " << barra.value() << "/" << barra.maximum()
                            << ", ultimo quadrato " << numeri.last() << Qt::endl;
        QCoreApplication::quit();
    });

    osservatore.setFuture(QtConcurrent::map(numeri, [](int &n) {
        QThread::msleep(5);
        n *= n;
    }));
    QTextStream(stdout) << "la finestra resta libera mentre il lavoro corre" << Qt::endl;
    app.exec();
}
```

```uscita
la finestra resta libera mentre il lavoro corre
finito: barra 40/40, ultimo quadrato 1600
```

## Una finestra principale con menu, barra e stato {#ricetta-finestra-principale}
tipo: ricetta
cosa: L’ossatura di un editor: azioni condivise tra menu e barra degli strumenti, scorciatoie e messaggi nella barra di stato.
cerca: QMainWindow menu barra strumenti stato QAction scorciatoia editor ossatura nuovo salva
concetto: web.menu
livello: medio
vedi: qt.menu-crea, qt.azioni-condivise

### 1. Creare le azioni una volta sola
cosa: Un’azione ha testo, scorciatoia e codice da eseguire. Si crea una volta e si mette dove serve.

```cpp
auto *salva = new QAction("&Salva", this);
salva->setShortcut(QKeySequence::Save);
connect(salva, &QAction::triggered, this, &Editor::salva);
```

### 2. Metterle in menu e barra
cosa: Le stesse azioni appaiono nel menu File e nella barra degli strumenti, sempre coerenti fra loro.

```cpp
auto *file = menuBar()->addMenu("&File");
file->addAction(salva);
addToolBar("Principale")->addAction(salva);
```

### 3. Dire cosa è successo
cosa: La barra di stato mostra per qualche secondo l’esito dell’azione.

```cpp
statusBar()->showMessage("Note salvate", 3000);
```

### Completo

```cpp
#include <QtWidgets>

class Editor : public QMainWindow {
public:
    Editor() {
        testo = new QPlainTextEdit;
        setCentralWidget(testo);

        nuovo = new QAction("&Nuovo", this);
        nuovo->setShortcut(QKeySequence::New);
        connect(nuovo, &QAction::triggered, this, [this] {
            testo->clear();
            statusBar()->showMessage("Documento vuoto", 3000);
        });

        salva = new QAction("&Salva", this);
        salva->setShortcut(QKeySequence::Save);
        connect(salva, &QAction::triggered, this, [this] {
            QFile file("note.txt");
            if (file.open(QIODevice::WriteOnly | QIODevice::Text)) {
                QTextStream(&file) << testo->toPlainText();
                statusBar()->showMessage("Note salvate", 3000);
            }
        });

        auto *esci = new QAction("&Esci", this);
        esci->setShortcut(QKeySequence::Quit);
        connect(esci, &QAction::triggered, this, &QWidget::close);

        QMenu *menuFile = menuBar()->addMenu("&File");
        menuFile->addAction(nuovo);
        menuFile->addAction(salva);
        menuFile->addSeparator();
        menuFile->addAction(esci);
        QToolBar *barra = addToolBar("Principale");
        barra->addAction(nuovo);
        barra->addAction(salva);
    }

    QPlainTextEdit *testo;
    QAction *nuovo;
    QAction *salva;
};

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    Editor editor;
    editor.show();

    editor.testo->setPlainText("Chiamare Anna Bianchi");
    editor.salva->trigger();
    QTextStream(stdout) << editor.statusBar()->currentMessage() << Qt::endl;
    editor.nuovo->trigger();
    QTextStream(stdout) << editor.statusBar()->currentMessage() << " / " << editor.testo->toPlainText().isEmpty() << Qt::endl;
    QTextStream(stdout) << editor.salva->shortcut().toString(QKeySequence::PortableText) << Qt::endl;
}
```

```uscita
Note salvate
Documento vuoto / 1
Ctrl+S
```

## Un conto alla rovescia con un timer {#ricetta-conto-rovescia}
tipo: ricetta
cosa: Un’etichetta che scende da 5 a 0 aggiornata da un `QTimer`, con pulsante per fermarlo e ripartire.
cerca: QTimer timeout conto alla rovescia countdown etichetta ogni secondo stop pausa
concetto: web.timer
livello: base
vedi: qt.timer-periodico

### 1. Un timer che scatta ogni intervallo
cosa: `timeout` parte a ogni scadenza finché il timer è attivo. Il parametro è in millisecondi.

```cpp
QTimer timer;
timer.setInterval(1000);
```

### 2. Scendere e fermarsi a zero
cosa: A ogni scatto la lambda decrementa e aggiorna l’etichetta; a zero ferma il timer.

```cpp
QObject::connect(&timer, &QTimer::timeout, [&] {
    etichetta.setText(QString::number(--restano));
    if (restano == 0) timer.stop();
});
```

### 3. Fermare e riprendere
cosa: Un pulsante inverte lo stato: `isActive` dice se sta scorrendo.

```cpp
QObject::connect(&pausa, &QPushButton::clicked, [&] { timer.isActive() ? timer.stop() : timer.start(); });
```

### Completo

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);

    QWidget finestra;  // dichiarata per prima: viene distrutta per ultima
    int restano = 5;
    QLabel etichetta("5");
    etichetta.setAlignment(Qt::AlignCenter);
    etichetta.setStyleSheet("font-size: 48px;");
    QPushButton pausa("Pausa");

    auto *colonna = new QVBoxLayout(&finestra);
    colonna->addWidget(&etichetta);
    colonna->addWidget(&pausa);
    finestra.show();

    QTimer timer;
    timer.setInterval(100);  // 100 ms per vedere subito l’uscita: per secondi veri usa 1000
    QObject::connect(&timer, &QTimer::timeout, [&] {
        etichetta.setText(QString::number(--restano));
        QTextStream(stdout) << restano << Qt::endl;
        if (restano == 0) {
            timer.stop();
            QTextStream(stdout) << "via!" << Qt::endl;
            QCoreApplication::quit();
        }
    });
    QObject::connect(&pausa, &QPushButton::clicked, [&] { timer.isActive() ? timer.stop() : timer.start(); });

    timer.start();
    app.exec();
}
```

```uscita
4
3
2
1
0
via!
```

## Salvare e caricare la rubrica in JSON {#ricetta-json-rubrica}
tipo: ricetta
cosa: Una struct `Contatto` che si converte da e verso JSON, con funzioni per salvare un elenco su file e rileggerlo.
cerca: QJsonDocument QJsonObject QJsonArray salvare caricare rubrica file json serializzare struct contatti
concetto: file.scrivi-json
livello: medio
vedi: qt.json-leggi, qt.json-scrivi

### 1. Convertire un contatto in oggetto JSON
cosa: Ogni campo diventa una chiave. Le chiavi escono in ordine alfabetico.

```cpp
QJsonObject aJson() const { return {{"nome", nome}, {"email", email}, {"preferito", preferito}}; }
```

### 2. Salvare l’elenco
cosa: Un `QJsonArray` raccoglie gli oggetti. `toJson(Indented)` produce un file leggibile da una persona.

```cpp
QJsonArray array;
for (const Contatto &c : contatti) array.append(c.aJson());
file.write(QJsonDocument(array).toJson(QJsonDocument::Indented));
```

### 3. Ricaricarlo con controllo degli errori
cosa: `fromJson` riempie un `QJsonParseError`. Se il file è rovinato, restituisci un elenco vuoto invece di far cadere il programma.

```cpp
QJsonDocument documento = QJsonDocument::fromJson(file.readAll(), &errore);
if (errore.error != QJsonParseError::NoError) return {};
```

### Completo

```cpp
#include <QtCore>

struct Contatto {
    QString nome;
    QString email;
    bool preferito = false;

    QJsonObject aJson() const { return {{"nome", nome}, {"email", email}, {"preferito", preferito}}; }
    static Contatto daJson(const QJsonObject &o) {
        return {o["nome"].toString(), o["email"].toString(), o["preferito"].toBool()};
    }
};

bool salva(const QString &percorso, const QList<Contatto> &contatti) {
    QFile file(percorso);
    if (!file.open(QIODevice::WriteOnly))
        return false;
    QJsonArray array;
    for (const Contatto &c : contatti)
        array.append(c.aJson());
    file.write(QJsonDocument(array).toJson(QJsonDocument::Indented));
    return true;
}

QList<Contatto> carica(const QString &percorso) {
    QFile file(percorso);
    if (!file.open(QIODevice::ReadOnly))
        return {};
    QJsonParseError errore;
    QJsonDocument documento = QJsonDocument::fromJson(file.readAll(), &errore);
    if (errore.error != QJsonParseError::NoError)
        return {};
    QList<Contatto> contatti;
    for (const QJsonValue &voce : documento.array())
        contatti.append(Contatto::daJson(voce.toObject()));
    return contatti;
}

int main() {
    QList<Contatto> rubrica = {{"Anna Bianchi", "anna@example.com", true}, {"Marco Conti", "marco@example.com", false}};
    QTextStream(stdout) << "salvata: " << salva("rubrica.json", rubrica) << Qt::endl;
    for (const Contatto &c : carica("rubrica.json"))
        QTextStream(stdout) << c.nome << " " << c.email << " " << c.preferito << Qt::endl;
    QTextStream(stdout) << "file mancante: " << carica("assente.json").size() << " contatti" << Qt::endl;
}
```

```uscita
salvata: 1
Anna Bianchi anna@example.com 1
Marco Conti marco@example.com 0
file mancante: 0 contatti
```

## Passare dal tema chiaro al tema scuro {#ricetta-tema-scuro}
tipo: ricetta
cosa: Una casella cambia i colori di tutta l’app con una palette scura, sullo stile Fusion che rispetta i colori scelti.
cerca: tema scuro dark mode palette Fusion QPalette interruttore colori chiaro scuro
concetto: web.tema-scuro
livello: medio
vedi: qt.palette, qt.stile-fusion

### 1. Usare lo stile Fusion
cosa: Gli stili nativi possono ignorare la palette; `Fusion` la rispetta sempre.

```cpp
QApplication::setStyle("Fusion");
```

### 2. Costruire la palette scura
cosa: Bastano pochi ruoli: sfondo, testo, campi, pulsanti e selezione.

```cpp
QPalette scura;
scura.setColor(QPalette::Window, QColor(32, 32, 36));
scura.setColor(QPalette::WindowText, Qt::white);
```

### 3. Applicarla o toglierla
cosa: `QApplication::setPalette` cambia tutte le finestre; una palette vuota ripristina quella dello stile.

```cpp
QApplication::setPalette(attiva ? scura : QPalette());
```

### Completo

```cpp
#include <QtWidgets>

QPalette paletteScura() {
    QPalette p;
    p.setColor(QPalette::Window, QColor(32, 32, 36));
    p.setColor(QPalette::WindowText, Qt::white);
    p.setColor(QPalette::Base, QColor(24, 24, 27));
    p.setColor(QPalette::AlternateBase, QColor(38, 38, 42));
    p.setColor(QPalette::Text, Qt::white);
    p.setColor(QPalette::Button, QColor(45, 45, 50));
    p.setColor(QPalette::ButtonText, Qt::white);
    p.setColor(QPalette::Highlight, QColor(42, 127, 98));
    p.setColor(QPalette::HighlightedText, Qt::white);
    return p;
}

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QApplication::setStyle("Fusion");
    const QPalette chiara = QApplication::palette();

    QWidget finestra;  // dichiarata per prima: viene distrutta per ultima
    QCheckBox scuro("Tema scuro");
    QLineEdit campo("Anna Bianchi");
    auto *colonna = new QVBoxLayout(&finestra);
    colonna->addWidget(&scuro);
    colonna->addWidget(&campo);
    QObject::connect(&scuro, &QCheckBox::toggled, [&](bool attivo) {
        QApplication::setPalette(attivo ? paletteScura() : chiara);
    });
    finestra.show();

    QTextStream(stdout) << "chiaro: " << QApplication::palette().color(QPalette::Window).lightness() / 100 << Qt::endl;
    scuro.setChecked(true);
    QTextStream(stdout) << "scuro: " << QApplication::palette().color(QPalette::Window).name() << Qt::endl;
    scuro.setChecked(false);
    QTextStream(stdout) << "di nuovo chiaro: " << (QApplication::palette().color(QPalette::Window) == chiara.color(QPalette::Window)) << Qt::endl;
}
```

```uscita
chiaro: 2
scuro: #202024
di nuovo chiaro: 1
```

## Un dialogo per aggiungere un contatto {#ricetta-dialogo-contatto}
tipo: ricetta
cosa: Un `QDialog` con modulo e pulsanti Ok e Annulla che non si chiude finché i dati non sono validi, e restituisce il contatto.
cerca: QDialog QDialogButtonBox accept reject validazione dialogo modulo contatto nuovo exec risultato override
concetto: gui.dialogo-personalizzato
livello: medio
prova: compila
vedi: qt.dialogo-personalizzato, qt.layout-modulo

### 1. Un dialogo come classe
cosa: Una sottoclasse di `QDialog` raccoglie i campi e li espone con piccole funzioni.

```cpp
class DialogoContatto : public QDialog {
public:
    QString nome() const { return campoNome->text().trimmed(); }
};
```

### 2. Impedire la chiusura con dati sbagliati
cosa: Ridefinendo `accept()` il dialogo si chiude solo se i dati vanno bene; altrimenti mostra l’errore e resta aperto.

```cpp
void accept() override {
    if (nome().isEmpty()) { errore->setText("Il nome è obbligatorio"); return; }
    QDialog::accept();
}
```

### 3. Aprirlo e leggere il risultato
cosa: `exec()` blocca fino alla chiusura e restituisce `Accepted` o `Rejected`.

```cpp
DialogoContatto dialogo;
if (dialogo.exec() == QDialog::Accepted) aggiungi(dialogo.nome());
```

### Completo

```cpp
#include <QtWidgets>

class DialogoContatto : public QDialog {
public:
    explicit DialogoContatto(QWidget *padre = nullptr) : QDialog(padre) {
        setWindowTitle("Nuovo contatto");
        campoNome = new QLineEdit;
        campoTelefono = new QLineEdit;
        errore = new QLabel;
        errore->setStyleSheet("color: #b00020;");
        auto *pulsanti = new QDialogButtonBox(QDialogButtonBox::Ok | QDialogButtonBox::Cancel);

        auto *modulo = new QFormLayout(this);
        modulo->addRow("Nome:", campoNome);
        modulo->addRow("Telefono:", campoTelefono);
        modulo->addRow(errore);
        modulo->addRow(pulsanti);
        connect(pulsanti, &QDialogButtonBox::accepted, this, &QDialog::accept);
        connect(pulsanti, &QDialogButtonBox::rejected, this, &QDialog::reject);
    }

    QString nome() const { return campoNome->text().trimmed(); }
    QString telefono() const { return campoTelefono->text().trimmed(); }

    void accept() override {
        if (nome().isEmpty()) {
            errore->setText("Il nome è obbligatorio");
            return;
        }
        QDialog::accept();
    }

    QLineEdit *campoNome;
    QLineEdit *campoTelefono;
    QLabel *errore;
};

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    DialogoContatto dialogo;
    if (dialogo.exec() == QDialog::Accepted)
        QTextStream(stdout) << "nuovo contatto: " << dialogo.nome() << " " << dialogo.telefono() << Qt::endl;
    else
        QTextStream(stdout) << "annullato" << Qt::endl;
}
```
