---
argomento: ricette
titolo: Ricette pronte
intro: Piccole applicazioni complete: ricerca in una rubrica, moduli, tabelle, database, lavori in un thread, cronometro, impostazioni, esportazione, editor e processi.
---

## Rubrica con elenco e ricerca {#ric-rubrica-ricerca}
tipo: ricetta
cosa: Una finestra con un campo di ricerca e l’elenco dei contatti che si restringe mentre scrivi.
cerca: rubrica ricerca filtro elenco QListWidget QLineEdit setHidden textChanged cercare contatto live
concetto: gui.filtro-elenco
livello: base
vedi: pyside.elenco, pyside.filtro-proxy

### 1. La finestra con campo ed elenco
cosa: Una classe che eredita da `QWidget` costruisce il campo, l’elenco e li mette in una colonna.

```python
class Rubrica(QWidget):
    def __init__(self):
        super().__init__()
        self.ricerca = QLineEdit()
        self.elenco = QListWidget()
        self.elenco.addItems(CONTATTI)
        colonna = QVBoxLayout(self)
        colonna.addWidget(self.ricerca)
        colonna.addWidget(self.elenco)
```

### 2. Filtrare nascondendo le voci
cosa: A ogni modifica del testo ogni riga viene nascosta se non contiene quello che hai scritto, senza distinguere le maiuscole.

```python
def filtra(self, testo):
    for riga in range(self.elenco.count()):
        voce = self.elenco.item(riga)
        voce.setHidden(testo.lower() not in voce.text().lower())
```

### 3. Reagire alla scelta
cosa: `currentTextChanged` porta il testo della voce selezionata: da lì si apre la scheda del contatto.

```python
self.ricerca.textChanged.connect(self.filtra)
self.elenco.currentTextChanged.connect(self.scelto)
```

### Completo

```python
import sys
from PySide6.QtWidgets import QApplication, QLineEdit, QListWidget, QVBoxLayout, QWidget

CONTATTI = ['Anna Bianchi', 'Marco Conti', 'Giulia Amato', 'Luca Ferri', 'Sara Bruni']


class Rubrica(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle('Rubrica')
        self.ricerca = QLineEdit()
        self.ricerca.setPlaceholderText('Cerca un contatto')
        self.elenco = QListWidget()
        self.elenco.addItems(CONTATTI)
        colonna = QVBoxLayout(self)
        colonna.addWidget(self.ricerca)
        colonna.addWidget(self.elenco)
        self.ricerca.textChanged.connect(self.filtra)
        self.elenco.currentTextChanged.connect(self.scelto)

    def filtra(self, testo):
        for riga in range(self.elenco.count()):
            voce = self.elenco.item(riga)
            voce.setHidden(testo.lower() not in voce.text().lower())

    def scelto(self, testo):
        print('scelto', testo)

    def visibili(self):
        voci = [self.elenco.item(riga) for riga in range(self.elenco.count())]
        return [voce.text() for voce in voci if not voce.isHidden()]


app = QApplication(sys.argv)
finestra = Rubrica()
finestra.show()
finestra.ricerca.setText('ia')
print(finestra.visibili())
finestra.elenco.setCurrentRow(0)
sys.exit(app.exec())
```

```uscita
['Anna Bianchi', 'Giulia Amato']
scelto Anna Bianchi
```

## Modulo di inserimento con validazione {#ric-modulo-contatto}
tipo: ricetta
cosa: Un dialogo con nome, email, telefono e gruppo che non si chiude finché i dati non sono validi.
cerca: modulo form dialogo validazione QDialog QFormLayout QDialogButtonBox nuovo contatto inserimento errori
concetto: gui.modulo
livello: medio
vedi: pyside.layout-form, pyside.dialogo-pulsanti, pyside.validatore

Il messaggio d’errore compare in una finestra vera; nell’uscita lo sostituisce la riga tra parentesi quadre che stampa la prova automatica.

### 1. I campi in un QFormLayout
cosa: Ogni riga del modulo è una coppia etichetta-campo; il telefono accetta solo cifre e spazi grazie a un validatore.

```python
self.telefono = QLineEdit()
self.telefono.setValidator(QRegularExpressionValidator(QRegularExpression(r'[0-9 ]{0,13}')))
modulo = QFormLayout(self)
modulo.addRow('Nome', self.nome)
modulo.addRow('Telefono', self.telefono)
```

### 2. Controllare i dati
cosa: Una funzione raccoglie i problemi in una lista: vuota significa che il modulo è valido.

```python
def errori(self):
    problemi = []
    if not self.nome.text().strip():
        problemi.append('Il nome è obbligatorio')
    if '@' not in self.email.text():
        problemi.append('Email non valida')
    return problemi
```

### 3. Confermare solo se tutto è valido
cosa: `accepted` del `QDialogButtonBox` chiama `conferma`: se ci sono errori li mostra, altrimenti chiude il dialogo con `accept()`.

```python
def conferma(self):
    problemi = self.errori()
    if problemi:
        QMessageBox.warning(self, 'Dati non validi', ' · '.join(problemi))
    else:
        self.accept()
```

### Completo

```python
import sys
from PySide6.QtCore import QRegularExpression
from PySide6.QtGui import QRegularExpressionValidator
from PySide6.QtWidgets import (QApplication, QComboBox, QDialog, QDialogButtonBox,
                               QFormLayout, QLineEdit, QMessageBox)


class ModuloContatto(QDialog):
    def __init__(self):
        super().__init__()
        self.setWindowTitle('Nuovo contatto')
        self.nome = QLineEdit()
        self.email = QLineEdit()
        self.telefono = QLineEdit()
        self.telefono.setValidator(QRegularExpressionValidator(QRegularExpression(r'[0-9 ]{0,13}')))
        self.gruppo = QComboBox()
        self.gruppo.addItems(['Famiglia', 'Amici', 'Lavoro'])
        modulo = QFormLayout(self)
        modulo.addRow('Nome', self.nome)
        modulo.addRow('Email', self.email)
        modulo.addRow('Telefono', self.telefono)
        modulo.addRow('Gruppo', self.gruppo)
        Bottoni = QDialogButtonBox.StandardButton
        self.pulsanti = QDialogButtonBox(Bottoni.Ok | Bottoni.Cancel)
        self.pulsanti.accepted.connect(self.conferma)
        self.pulsanti.rejected.connect(self.reject)
        modulo.addRow(self.pulsanti)

    def errori(self):
        problemi = []
        if not self.nome.text().strip():
            problemi.append('Il nome è obbligatorio')
        if '@' not in self.email.text():
            problemi.append('Email non valida')
        return problemi

    def conferma(self):
        problemi = self.errori()
        if problemi:
            QMessageBox.warning(self, 'Dati non validi', ' · '.join(problemi))
        else:
            self.accept()

    def contatto(self):
        return {'nome': self.nome.text(), 'email': self.email.text(),
                'telefono': self.telefono.text(), 'gruppo': self.gruppo.currentText()}


app = QApplication(sys.argv)
dialogo = ModuloContatto()
ok = dialogo.pulsanti.button(QDialogButtonBox.StandardButton.Ok)
dialogo.nome.setText('Elena Costa')
dialogo.email.setText('elena')
ok.click()
dialogo.email.setText('elena@example.com')
dialogo.telefono.setText('333 000 0107')
dialogo.gruppo.setCurrentText('Amici')
ok.click()
print(dialogo.result() == QDialog.DialogCode.Accepted, dialogo.contatto())
```

```uscita
[QMessageBox.warning] Dati non validi: Email non valida
True {'nome': 'Elena Costa', 'email': 'elena@example.com', 'telefono': '333 000 0107', 'gruppo': 'Amici'}
```

## Tabella con modello, filtro e ordinamento {#ric-tabella-filtro}
tipo: ricetta
cosa: Una tabella di contatti con ricerca su tutte le colonne, ordinamento con un clic sull’intestazione e doppio clic che legge la riga giusta.
cerca: tabella QTableView QSortFilterProxyModel QStandardItemModel filtro ordinamento doppio clic mapToSource ricerca colonne
concetto: gui.tabella
livello: medio
vedi: pyside.filtro-proxy, pyside.mappa-indici, pyside.vista-tabella

### 1. Il modello con i dati
cosa: `QStandardItemModel` tiene i contatti; ogni riga è una lista di `QStandardItem`.

```python
self.modello = QStandardItemModel(0, 3)
self.modello.setHorizontalHeaderLabels(['Nome', 'Cognome', 'Città'])
for riga in DATI:
    self.modello.appendRow([QStandardItem(valore) for valore in riga])
```

### 2. Il proxy per filtrare e ordinare
cosa: Il proxy sta tra modello e vista; `setFilterKeyColumn(-1)` cerca in tutte le colonne.

```python
self.proxy = QSortFilterProxyModel()
self.proxy.setSourceModel(self.modello)
self.proxy.setFilterCaseSensitivity(Qt.CaseSensitivity.CaseInsensitive)
self.proxy.setFilterKeyColumn(-1)
self.ricerca.textChanged.connect(self.proxy.setFilterFixedString)
```

### 3. Leggere la riga cliccata
cosa: L’indice della vista appartiene al proxy: va convertito con `mapToSource` prima di leggere il modello.

```python
def apri(self, indice):
    origine = self.proxy.mapToSource(indice)
    nome = self.modello.item(origine.row(), 0).text()
    print('apro', nome)
```

### Completo

```python
import sys
from PySide6.QtCore import QSortFilterProxyModel, Qt
from PySide6.QtGui import QStandardItem, QStandardItemModel
from PySide6.QtWidgets import (QAbstractItemView, QApplication, QLineEdit, QTableView,
                               QVBoxLayout, QWidget)

DATI = [('Anna', 'Bianchi', 'Roma'), ('Marco', 'Conti', 'Milano'),
        ('Giulia', 'Amato', 'Torino'), ('Luca', 'Ferri', 'Milano')]


class Tabella(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle('Contatti')
        self.modello = QStandardItemModel(0, 3)
        self.modello.setHorizontalHeaderLabels(['Nome', 'Cognome', 'Città'])
        for riga in DATI:
            self.modello.appendRow([QStandardItem(valore) for valore in riga])
        self.proxy = QSortFilterProxyModel()
        self.proxy.setSourceModel(self.modello)
        self.proxy.setFilterCaseSensitivity(Qt.CaseSensitivity.CaseInsensitive)
        self.proxy.setFilterKeyColumn(-1)
        self.ricerca = QLineEdit()
        self.ricerca.setPlaceholderText('Cerca')
        self.ricerca.textChanged.connect(self.proxy.setFilterFixedString)
        self.vista = QTableView()
        self.vista.setModel(self.proxy)
        self.vista.setSortingEnabled(True)
        self.vista.setSelectionBehavior(QAbstractItemView.SelectionBehavior.SelectRows)
        self.vista.setEditTriggers(QAbstractItemView.EditTrigger.NoEditTriggers)
        self.vista.horizontalHeader().setStretchLastSection(True)
        self.vista.doubleClicked.connect(self.apri)
        colonna = QVBoxLayout(self)
        colonna.addWidget(self.ricerca)
        colonna.addWidget(self.vista)

    def apri(self, indice):
        origine = self.proxy.mapToSource(indice)
        nome = self.modello.item(origine.row(), 0).text()
        cognome = self.modello.item(origine.row(), 1).text()
        print('apro', nome, cognome)


app = QApplication(sys.argv)
finestra = Tabella()
finestra.show()
finestra.ricerca.setText('milano')
finestra.vista.sortByColumn(1, Qt.SortOrder.AscendingOrder)
print(finestra.proxy.rowCount())
finestra.vista.doubleClicked.emit(finestra.proxy.index(1, 0))
sys.exit(app.exec())
```

```uscita
2
apro Luca Ferri
```

## Rubrica su SQLite con QSqlTableModel {#ric-rubrica-sqlite}
tipo: ricetta
cosa: Aggiungi, modifica ed elimina contatti in un database SQLite attraverso un modello collegato alla tabella.
cerca: sqlite QSqlTableModel database CRUD inserire modificare eliminare submitAll insertRecord removeRow rubrica QtSql
livello: medio
vedi: pyside.sql-modello-tabella, pyside.sql-connetti

### 1. Il database
cosa: Un database in memoria con la tabella `contatti` (nel codice completo anche due righe di partenza); la funzione restituisce la connessione, che deve restare in vita.

```python
def apri_database():
    db = QSqlDatabase.addDatabase('QSQLITE')
    db.setDatabaseName(':memory:')
    db.open()
    query = QSqlQuery()
    query.exec('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT)')
    return db
```

### 2. Il modello con salvataggio manuale
cosa: Con `OnManualSubmit` le modifiche restano in memoria fino a `submitAll()`: puoi annullarle con `revertAll()`.

```python
modello = QSqlTableModel(db=db)
modello.setTable('contatti')
modello.setEditStrategy(QSqlTableModel.EditStrategy.OnManualSubmit)
modello.select()
```

### 3. Aggiungere, modificare, eliminare
cosa: `insertRecord` aggiunge una riga, `setData` cambia una cella, `removeRow` toglie una riga; poi `submitAll()` scrive tutto.

```python
nuovo = modello.record()
nuovo.setValue('nome', 'Giulia Amato')
modello.insertRecord(-1, nuovo)
modello.setData(modello.index(0, 2), 'Napoli')
modello.removeRow(1)
modello.submitAll()
```

### Completo

```python
import sys
from PySide6.QtSql import QSqlDatabase, QSqlQuery, QSqlTableModel
from PySide6.QtWidgets import QApplication, QTableView


def apri_database():
    db = QSqlDatabase.addDatabase('QSQLITE')
    db.setDatabaseName(':memory:')
    db.open()
    query = QSqlQuery()
    query.exec('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, citta TEXT)')
    query.exec("INSERT INTO contatti (nome, citta) VALUES ('Anna Bianchi', 'Roma'), ('Marco Conti', 'Milano')")
    return db


def elenco(modello):
    return [(modello.index(riga, 1).data(), modello.index(riga, 2).data())
            for riga in range(modello.rowCount())]


app = QApplication(sys.argv)
db = apri_database()
modello = QSqlTableModel(db=db)
modello.setTable('contatti')
modello.setEditStrategy(QSqlTableModel.EditStrategy.OnManualSubmit)
modello.select()
vista = QTableView()
vista.setModel(modello)
vista.hideColumn(0)
print(elenco(modello))
nuovo = modello.record()
nuovo.setValue('nome', 'Giulia Amato')
nuovo.setValue('citta', 'Torino')
modello.insertRecord(-1, nuovo)
modello.setData(modello.index(0, 2), 'Napoli')
modello.removeRow(1)
modello.submitAll()
modello.select()
print(elenco(modello))
```

```uscita
[('Anna Bianchi', 'Roma'), ('Marco Conti', 'Milano')]
[('Anna Bianchi', 'Napoli'), ('Giulia Amato', 'Torino')]
```

## Lavoro lungo con thread e barra di avanzamento {#ric-lavoro-progresso}
tipo: ricetta
cosa: Un lavoratore in un `QThread` avanza passo dopo passo, la barra si aggiorna con i segnali e l’interfaccia resta libera; un pulsante annulla.
cerca: thread QThread worker progress bar progresso lavoro lungo moveToThread annullare segnale
concetto: gui.lavoro-lungo
livello: avanzato
vedi: pyside.thread-worker, pyside.thread-segnale, pyside.barra-progresso

Nell’app vera il thread non chiude l’applicazione: la riga `thread.finished.connect(app.quit)` serve solo perché la prova termini da sola. L’esempio non preme Annulla; con un collegamento normale il clic resterebbe in coda finché `esegui` non finisce.

### 1. Il lavoratore con i suoi segnali
cosa: Il lavoratore è un `QObject` che non conosce i widget: comunica solo con i segnali `avanzamento` e `finito`.

```python
class Lavoratore(QObject):
    avanzamento = Signal(int)
    finito = Signal(int)

    def __init__(self, totale):
        super().__init__()
        self.totale = totale
        self.annullato = False
```

### 2. Il ciclo che controlla l’annullamento
cosa: A ogni passo il lavoratore controlla il flag `annullato`: così `annulla()` ferma il lavoro in modo ordinato.

```python
@Slot()
def esegui(self):
    fatti = 0
    for numero in range(1, self.totale + 1):
        if self.annullato:
            break
        QThread.msleep(20)
        fatti = numero
        self.avanzamento.emit(numero)
    self.finito.emit(fatti)
```

### 3. Collegare thread, barra e pulsante
cosa: `started` avvia il lavoratore, `finito` ferma il thread, `avanzamento` arriva alla barra; `annulla` va collegato con `DirectConnection`, perché il ciclo di `esegui` occupa il thread.

```python
lavoratore.moveToThread(thread)
thread.started.connect(lavoratore.esegui)
lavoratore.avanzamento.connect(barra.setValue)
lavoratore.finito.connect(thread.quit)
annulla.clicked.connect(lavoratore.annulla, Qt.ConnectionType.DirectConnection)
```

### Completo

```python
import sys
from PySide6.QtCore import QObject, QThread, Qt, Signal, Slot
from PySide6.QtWidgets import QApplication, QProgressBar, QPushButton, QVBoxLayout, QWidget


class Lavoratore(QObject):
    avanzamento = Signal(int)
    finito = Signal(int)

    def __init__(self, totale):
        super().__init__()
        self.totale = totale
        self.annullato = False

    @Slot()
    def esegui(self):
        fatti = 0
        for numero in range(1, self.totale + 1):
            if self.annullato:
                break
            QThread.msleep(20)
            fatti = numero
            self.avanzamento.emit(numero)
        self.finito.emit(fatti)

    def annulla(self):
        self.annullato = True


app = QApplication(sys.argv)
finestra = QWidget()
barra = QProgressBar()
barra.setRange(0, 10)
annulla = QPushButton('Annulla')
colonna = QVBoxLayout(finestra)
colonna.addWidget(barra)
colonna.addWidget(annulla)
finestra.show()

thread = QThread()
lavoratore = Lavoratore(10)
lavoratore.moveToThread(thread)
thread.started.connect(lavoratore.esegui)
lavoratore.avanzamento.connect(barra.setValue)
lavoratore.finito.connect(thread.quit)
lavoratore.finito.connect(lambda fatti: print('finito dopo', fatti, 'passi'))
annulla.clicked.connect(lavoratore.annulla, Qt.ConnectionType.DirectConnection)
thread.finished.connect(app.quit)
thread.start()
app.exec()
thread.wait()
print(barra.value())
```

```uscita
finito dopo 10 passi
10
```

## Cronometro con QTimer {#ric-cronometro}
tipo: ricetta
cosa: Un cronometro con un pulsante Avvia/Pausa che aggiorna una etichetta ogni decimo di secondo.
cerca: cronometro timer QTimer orologio tempo secondi decimi start stop pausa etichetta formato
concetto: web.timer
livello: base
vedi: pyside.timer-ripeti

Il `singleShot(350, app.quit)` fa fermare l’esempio dopo tre decimi; nell’app vera il cronometro gira finché l’utente non chiude la finestra.

### 1. Il timer e lo stato
cosa: Il tempo si conta in decimi di secondo, in una variabile; il timer scatta ogni 100 millisecondi.

```python
self.decimi = 0
self.timer = QTimer(self)
self.timer.setInterval(100)
self.timer.timeout.connect(self.tic)
```

### 2. Aggiornare l’etichetta
cosa: `divmod` separa minuti e resto; con le f-string i numeri si scrivono a due cifre.

```python
def tic(self):
    self.decimi += 1
    minuti, resto = divmod(self.decimi, 600)
    self.etichetta.setText(f'{minuti:02d}:{resto // 10:02d}.{resto % 10}')
```

### 3. Avviare e fermare
cosa: Un solo pulsante alterna i due stati e cambia il suo testo.

```python
def alterna(self):
    if self.timer.isActive():
        self.timer.stop()
        self.pulsante.setText('Avvia')
    else:
        self.timer.start()
        self.pulsante.setText('Pausa')
```

### Completo

```python
import sys
from PySide6.QtCore import QTimer
from PySide6.QtWidgets import QApplication, QLabel, QPushButton, QVBoxLayout, QWidget


class Cronometro(QWidget):
    def __init__(self):
        super().__init__()
        self.setWindowTitle('Cronometro')
        self.decimi = 0
        self.etichetta = QLabel('00:00.0')
        self.etichetta.setStyleSheet('font-size: 32px')
        self.pulsante = QPushButton('Avvia')
        colonna = QVBoxLayout(self)
        colonna.addWidget(self.etichetta)
        colonna.addWidget(self.pulsante)
        self.timer = QTimer(self)
        self.timer.setInterval(100)
        self.timer.timeout.connect(self.tic)
        self.pulsante.clicked.connect(self.alterna)

    def tic(self):
        self.decimi += 1
        minuti, resto = divmod(self.decimi, 600)
        self.etichetta.setText(f'{minuti:02d}:{resto // 10:02d}.{resto % 10}')

    def alterna(self):
        if self.timer.isActive():
            self.timer.stop()
            self.pulsante.setText('Avvia')
        else:
            self.timer.start()
            self.pulsante.setText('Pausa')


app = QApplication(sys.argv)
cronometro = Cronometro()
cronometro.show()
cronometro.pulsante.click()
QTimer.singleShot(350, app.quit)
app.exec()
cronometro.pulsante.click()
print(cronometro.etichetta.text(), cronometro.pulsante.text())
```

```uscita
00:00.3 Avvia
```

## Finestra che ricorda dimensione e tema {#ric-impostazioni-finestra}
tipo: ricetta
cosa: Alla chiusura la finestra salva la geometria e la scelta del tema scuro; alla riapertura li ripristina.
cerca: QSettings geometria tema scuro closeEvent restoreGeometry saveGeometry Fusion palette ricordare preferenze avvio
concetto: gui.impostazioni
livello: medio
vedi: pyside.settings-finestra, pyside.tema-scuro

### 1. Ripristinare all’avvio
cosa: Il costruttore legge le impostazioni: se esiste una geometria salvata la applica, e imposta il tema con il tipo `bool`.

```python
dati = self.impostazioni.value('geometria')
if dati:
    self.restoreGeometry(dati)
self.scuro.setChecked(self.impostazioni.value('scuro', False, type=bool))
```

### 2. Cambiare il tema
cosa: Con lo stile `Fusion` la palette scura funziona su ogni sistema; per tornare al chiaro serve la palette standard dello stile.

```python
def applica_tema(self, attivo):
    app = QApplication.instance()
    app.setStyle('Fusion')
    palette = QPalette()
    if attivo:
        palette.setColor(QPalette.ColorRole.Window, QColor(45, 45, 45))
        palette.setColor(QPalette.ColorRole.WindowText, QColor('white'))
    app.setPalette(palette if attivo else app.style().standardPalette())
```

### 3. Salvare alla chiusura
cosa: `closeEvent` scrive i valori e poi lascia chiudere la finestra con la versione di base.

```python
def closeEvent(self, evento):
    self.impostazioni.setValue('geometria', self.saveGeometry())
    self.impostazioni.setValue('scuro', self.scuro.isChecked())
    super().closeEvent(evento)
```

### Completo

```python
import sys
from PySide6.QtCore import QSettings
from PySide6.QtGui import QAction, QColor, QPalette
from PySide6.QtWidgets import QApplication, QMainWindow


class Finestra(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle('Rubrica')
        self.resize(400, 300)
        self.impostazioni = QSettings('rubrica.ini', QSettings.Format.IniFormat)
        self.scuro = QAction('Tema scuro', self)
        self.scuro.setCheckable(True)
        self.scuro.toggled.connect(self.applica_tema)
        self.menuBar().addMenu('&Vista').addAction(self.scuro)
        dati = self.impostazioni.value('geometria')
        if dati:
            self.restoreGeometry(dati)
        self.scuro.setChecked(self.impostazioni.value('scuro', False, type=bool))

    def applica_tema(self, attivo):
        app = QApplication.instance()
        app.setStyle('Fusion')
        palette = QPalette()
        if attivo:
            palette.setColor(QPalette.ColorRole.Window, QColor(45, 45, 45))
            palette.setColor(QPalette.ColorRole.WindowText, QColor('white'))
        app.setPalette(palette if attivo else app.style().standardPalette())

    def closeEvent(self, evento):
        self.impostazioni.setValue('geometria', self.saveGeometry())
        self.impostazioni.setValue('scuro', self.scuro.isChecked())
        super().closeEvent(evento)


app = QApplication(sys.argv)
prima = Finestra()
prima.show()
prima.resize(500, 320)
prima.scuro.setChecked(True)
prima.close()
seconda = Finestra()
print(seconda.width(), seconda.height(), seconda.scuro.isChecked())
```

```uscita
500 320 True
```

## Esportare la tabella in CSV {#ric-esporta-csv}
tipo: ricetta
cosa: Chiedi all’utente dove salvare e scrivi un file CSV con le intestazioni e tutte le righe di un modello.
cerca: csv esportare esporta tabella QFileDialog getSaveFileName csv.writer modello righe file salvare excel
livello: medio
vedi: pyside.file-salva, pyside.modello-standard

Il dialogo «Salva con nome» si apre davvero: la riga tra parentesi quadre nell’uscita è della prova automatica, che sceglie da sola `rubrica.csv`.

### 1. Scrivere il modello in un file
cosa: Una funzione che conosce solo il modello e il percorso: prima le intestazioni, poi una riga per ogni riga del modello.

```python
def esporta(modello, percorso):
    with open(percorso, 'w', newline='', encoding='utf-8') as file:
        scrittore = csv.writer(file)
        scrittore.writerow(intestazioni(modello))
        for riga in range(modello.rowCount()):
            scrittore.writerow(modello.item(riga, c).text() for c in range(modello.columnCount()))
```

### 2. Chiedere dove salvare
cosa: Se l’utente annulla, il percorso è vuoto e non si scrive niente; `newline=''` evita righe vuote in più su Windows.

```python
percorso, _ = QFileDialog.getSaveFileName(None, 'Esporta contatti', 'rubrica.csv', 'CSV (*.csv)')
if percorso:
    esporta(modello, percorso)
```

### Completo

```python
import csv
import sys
from pathlib import Path
from PySide6.QtCore import Qt
from PySide6.QtGui import QStandardItem, QStandardItemModel
from PySide6.QtWidgets import QApplication, QFileDialog


def intestazioni(modello):
    orizzontale = Qt.Orientation.Horizontal
    return [modello.headerData(colonna, orizzontale) for colonna in range(modello.columnCount())]


def esporta(modello, percorso):
    with open(percorso, 'w', newline='', encoding='utf-8') as file:
        scrittore = csv.writer(file)
        scrittore.writerow(intestazioni(modello))
        for riga in range(modello.rowCount()):
            scrittore.writerow(modello.item(riga, c).text() for c in range(modello.columnCount()))


def chiedi_ed_esporta(modello):
    percorso, _ = QFileDialog.getSaveFileName(None, 'Esporta contatti', 'rubrica.csv', 'CSV (*.csv)')
    if not percorso:
        return None
    esporta(modello, percorso)
    return percorso


app = QApplication(sys.argv)
modello = QStandardItemModel(0, 2)
modello.setHorizontalHeaderLabels(['Nome', 'Email'])
modello.appendRow([QStandardItem('Anna Bianchi'), QStandardItem('anna@example.com')])
modello.appendRow([QStandardItem('Marco Conti'), QStandardItem('marco@example.com')])
percorso = chiedi_ed_esporta(modello)
print(Path(percorso).read_text(encoding='utf-8').splitlines())
```

```uscita
[QFileDialog.getSaveFileName] Esporta contatti
['Nome,Email', 'Anna Bianchi,anna@example.com', 'Marco Conti,marco@example.com']
```

## Editor di note con menu, barra e stato {#ric-editor-note}
tipo: ricetta
cosa: Una finestra principale con area di testo, azioni Apri e Salva in menu e barra degli strumenti e un titolo che mostra se ci sono modifiche.
cerca: editor testo note QMainWindow menu barra strumenti salva apri QAction blocco note
livello: medio
vedi: pyside.azione, pyside.barra-stato, pyside.file-salva

L’esempio chiama `salva()` e `apri_file()` direttamente, al posto del clic sul menu; la riga tra parentesi quadre è della prova automatica, che risponde da sola al dialogo.

### 1. Le azioni in menu e barra
cosa: Una `QAction` per comando, creata una volta e aggiunta sia al menu sia alla barra degli strumenti.

```python
salva = QAction('Salva', self)
salva.setShortcut(QKeySequence.StandardKey.Save)
salva.triggered.connect(self.salva)
self.menuBar().addMenu('&File').addAction(salva)
self.addToolBar('File').addAction(salva)
```

### 2. Il titolo che segue le modifiche
cosa: `modificationChanged` parte quando il testo passa da pulito a modificato: il titolo mostra un asterisco.

```python
def aggiorna_titolo(self):
    nome = Path(self.percorso).name if self.percorso else 'Senza titolo'
    segno = '*' if self.editor.document().isModified() else ''
    self.setWindowTitle(f'{nome}{segno} - Note')
```

### 3. Salvare con o senza nome
cosa: Se il file non ha ancora un percorso si chiede dove salvare; poi si scrive e si azzera il segno di modifica.

```python
def salva(self):
    if not self.percorso:
        self.percorso, _ = QFileDialog.getSaveFileName(self, 'Salva con nome', 'note.txt', 'Testo (*.txt)')
    if self.percorso:
        Path(self.percorso).write_text(self.editor.toPlainText(), encoding='utf-8')
        self.editor.document().setModified(False)
```

### Completo

```python
import sys
from pathlib import Path
from PySide6.QtGui import QAction, QKeySequence
from PySide6.QtWidgets import QApplication, QFileDialog, QMainWindow, QPlainTextEdit


class Note(QMainWindow):
    def __init__(self):
        super().__init__()
        self.percorso = ''
        self.editor = QPlainTextEdit()
        self.setCentralWidget(self.editor)
        apri = QAction('Apri', self)
        apri.setShortcut(QKeySequence.StandardKey.Open)
        apri.triggered.connect(self.apri)
        salva = QAction('Salva', self)
        salva.setShortcut(QKeySequence.StandardKey.Save)
        salva.triggered.connect(self.salva)
        menu = self.menuBar().addMenu('&File')
        barra = self.addToolBar('File')
        for azione in (apri, salva):
            menu.addAction(azione)
            barra.addAction(azione)
        self.editor.document().modificationChanged.connect(self.aggiorna_titolo)
        self.aggiorna_titolo()

    def aggiorna_titolo(self):
        nome = Path(self.percorso).name if self.percorso else 'Senza titolo'
        segno = '*' if self.editor.document().isModified() else ''
        self.setWindowTitle(f'{nome}{segno} - Note')

    def apri(self):
        percorso, _ = QFileDialog.getOpenFileName(self, 'Apri', '', 'Testo (*.txt)')
        if percorso:
            self.apri_file(percorso)

    def apri_file(self, percorso):
        self.editor.setPlainText(Path(percorso).read_text(encoding='utf-8'))
        self.percorso = percorso
        self.editor.document().setModified(False)
        self.aggiorna_titolo()
        self.statusBar().showMessage(f'{len(self.editor.toPlainText())} caratteri')

    def salva(self):
        if not self.percorso:
            self.percorso, _ = QFileDialog.getSaveFileName(self, 'Salva con nome', 'note.txt', 'Testo (*.txt)')
        if self.percorso:
            Path(self.percorso).write_text(self.editor.toPlainText(), encoding='utf-8')
            self.editor.document().setModified(False)
            self.aggiorna_titolo()


app = QApplication(sys.argv)
finestra = Note()
finestra.show()
finestra.editor.insertPlainText('Chiamare Anna Bianchi')
print(finestra.windowTitle())
finestra.salva()
print(finestra.windowTitle())
finestra.apri_file('note.txt')
print(finestra.statusBar().currentMessage())
```

```uscita
Senza titolo* - Note
[QFileDialog.getSaveFileName] Salva con nome
note.txt - Note
21 caratteri
```

## Finestra di accesso con tre tentativi {#ric-accesso}
tipo: ricetta
cosa: Un dialogo con utente e password che mostra un errore a ogni tentativo sbagliato e si chiude con un rifiuto al terzo.
cerca: login accesso password QDialog tentativi QLineEdit echoMode Password utente credenziali errore autenticazione
livello: medio
vedi: pyside.dialogo-pulsanti, pyside.campo-testo

### 1. Il campo password
cosa: `EchoMode.Password` mostra pallini al posto dei caratteri; una etichetta in rosso tiene i messaggi di errore.

```python
self.password = QLineEdit()
self.password.setEchoMode(QLineEdit.EchoMode.Password)
self.errore = QLabel()
self.errore.setStyleSheet('color: #c62828')
```

### 2. Contare i tentativi
cosa: Il controllo vero sta in una funzione passata al costruttore: il dialogo non conosce le password e resta riutilizzabile.

```python
def verifica(self):
    self.tentativi += 1
    if self.controlla(self.utente.text(), self.password.text()):
        self.accept()
    elif self.tentativi >= 3:
        self.reject()
    else:
        self.errore.setText(f'Credenziali errate: {3 - self.tentativi} tentativi')
```

### Completo

```python
import sys
from PySide6.QtWidgets import (QApplication, QDialog, QDialogButtonBox, QFormLayout,
                               QLabel, QLineEdit)


class DialogoAccesso(QDialog):
    def __init__(self, controlla):
        super().__init__()
        self.setWindowTitle('Accesso')
        self.controlla = controlla
        self.tentativi = 0
        self.utente = QLineEdit()
        self.password = QLineEdit()
        self.password.setEchoMode(QLineEdit.EchoMode.Password)
        self.errore = QLabel()
        self.errore.setStyleSheet('color: #c62828')
        Bottoni = QDialogButtonBox.StandardButton
        self.pulsanti = QDialogButtonBox(Bottoni.Ok | Bottoni.Cancel)
        self.pulsanti.accepted.connect(self.verifica)
        self.pulsanti.rejected.connect(self.reject)
        modulo = QFormLayout(self)
        modulo.addRow('Utente', self.utente)
        modulo.addRow('Password', self.password)
        modulo.addRow(self.errore)
        modulo.addRow(self.pulsanti)

    def verifica(self):
        self.tentativi += 1
        if self.controlla(self.utente.text(), self.password.text()):
            self.accept()
        elif self.tentativi >= 3:
            self.reject()
        else:
            self.errore.setText(f'Credenziali errate: {3 - self.tentativi} tentativi')


def controlla(utente, password):
    return utente == 'anna' and password == 'prova'


app = QApplication(sys.argv)
dialogo = DialogoAccesso(controlla)
ok = dialogo.pulsanti.button(QDialogButtonBox.StandardButton.Ok)
dialogo.utente.setText('anna')
dialogo.password.setText('sbagliata')
ok.click()
print(dialogo.errore.text())
dialogo.password.setText('prova')
ok.click()
print(dialogo.result() == QDialog.DialogCode.Accepted, dialogo.tentativi)
```

```uscita
Credenziali errate: 2 tentativi
True 2
```

## Eseguire un comando e mostrarne l’output {#ric-processo-output}
tipo: ricetta
cosa: Avvia un programma esterno con `QProcess` e aggiunge le sue righe a un’area di testo mentre le produce, senza bloccare la finestra.
cerca: QProcess output tempo reale comando esterno readyReadStandardOutput finished log console lanciare
livello: avanzato
vedi: pyside.thread-processo, pyside.area-testo

La chiamata `app.quit()` dentro `finito` serve a chiudere l’esempio; in un’app vera la finestra resta aperta e `finito` aggiorna soltanto il log.

### 1. Unire output ed errori
cosa: `MergedChannels` mette stdout e stderr nello stesso flusso, così leggi un solo canale.

```python
processo = QProcess()
processo.setProcessChannelMode(QProcess.ProcessChannelMode.MergedChannels)
```

### 2. Leggere quando arrivano i dati
cosa: `readyReadStandardOutput` parte a ogni blocco di output; `readAllStandardOutput()` restituisce byte da decodificare.

```python
def leggi():
    testo = bytes(processo.readAllStandardOutput()).decode().rstrip()
    if testo:
        log.appendPlainText(testo)
processo.readyReadStandardOutput.connect(leggi)
```

### 3. Sapere quando finisce
cosa: Il segnale `finished` porta il codice di uscita: lì leggi gli ultimi dati e chiudi.

```python
def finito(codice, stato):
    leggi()
    print('uscito con', codice)
processo.finished.connect(finito)
```

### Completo

```python
import sys
from PySide6.QtCore import QProcess
from PySide6.QtWidgets import QApplication, QPlainTextEdit

PROGRAMMA = "for n in range(3): print('riga', n, flush=True)"

app = QApplication(sys.argv)
log = QPlainTextEdit()
log.setReadOnly(True)
log.show()
processo = QProcess()
processo.setProcessChannelMode(QProcess.ProcessChannelMode.MergedChannels)


def leggi():
    testo = bytes(processo.readAllStandardOutput()).decode().rstrip()
    if testo:
        log.appendPlainText(testo)


def finito(codice, stato):
    leggi()
    print('uscito con', codice)
    app.quit()


processo.readyReadStandardOutput.connect(leggi)
processo.finished.connect(finito)
processo.start(sys.executable, ['-c', PROGRAMMA])
app.exec()
print(log.toPlainText().splitlines())
```

```uscita
uscito con 0
['riga 0', 'riga 1', 'riga 2']
```
