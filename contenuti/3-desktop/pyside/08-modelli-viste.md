---
argomento: modelli-viste
titolo: Modelli e viste
intro: Mostrare dati in tabelle e liste separando i dati (modello) dal disegno (vista), con ordinamento e filtri.
---

## Mostrare dati in una tabella semplice {#tabella-semplice}
sintassi: QTableWidget(righe, colonne) · setItem(riga, colonna, QTableWidgetItem(testo))
cosa: `QTableWidget` è la tabella pronta all’uso: imposti righe e colonne, poi riempi ogni cella con un `QTableWidgetItem`.
cerca: tabella table QTableWidget setItem QTableWidgetItem righe colonne celle intestazioni insertRow
concetto: gui.tabella
livello: base
vedi: pyside.modello-standard, pyside.vista-tabella

Va bene per poche righe. Con tanti dati, o per riusare lo stesso modello in più viste, passa a `QTableView` con un modello.

```python
import sys
from PySide6.QtWidgets import QApplication, QTableWidget, QTableWidgetItem

app = QApplication(sys.argv)
tabella = QTableWidget(2, 2)
tabella.setHorizontalHeaderLabels(['Nome', 'Gruppo'])
tabella.setItem(0, 0, QTableWidgetItem('Anna Bianchi'))
tabella.setItem(0, 1, QTableWidgetItem('Famiglia'))
tabella.setItem(1, 0, QTableWidgetItem('Marco Conti'))
tabella.setItem(1, 1, QTableWidgetItem('Amici'))
print(tabella.rowCount(), tabella.item(1, 0).text())
tabella.insertRow(2)
print(tabella.rowCount())
```

```uscita
2 Marco Conti
3
```

## Usare un modello per un elenco di testi {#modello-lista}
sintassi: QStringListModel(elenco) · QListView().setModel(modello)
cosa: `QStringListModel` espone una lista di stringhe come modello: la vista si aggiorna da sola quando lo modifichi.
cerca: QStringListModel QListView modello lista stringhe setModel stringList insertRows model view
livello: base
vedi: pyside.modello-standard

Per righe con più colonne o dati nascosti usa `QStandardItemModel`.

```python
import sys
from PySide6.QtCore import QStringListModel
from PySide6.QtWidgets import QApplication, QListView

app = QApplication(sys.argv)
modello = QStringListModel(['Anna Bianchi', 'Marco Conti'])
vista = QListView()
vista.setModel(modello)
modello.insertRows(2, 1)
modello.setData(modello.index(2), 'Giulia Amato')
print(modello.rowCount(), modello.stringList())
```

```uscita
3 ['Anna Bianchi', 'Marco Conti', 'Giulia Amato']
```

## Usare un modello a righe e colonne {#modello-standard}
sintassi: QStandardItemModel(righe, colonne) · appendRow([QStandardItem(testo), …])
cosa: `QStandardItemModel` è il modello pronto per tabelle, liste e alberi: ogni cella è un `QStandardItem` che porta testo e altri dati.
cerca: QStandardItemModel QStandardItem appendRow setHorizontalHeaderLabels modello generico item cella
livello: base
vedi: pyside.dati-ruoli, pyside.modello-contatti

```python
from PySide6.QtGui import QStandardItem, QStandardItemModel

modello = QStandardItemModel(0, 2)
modello.setHorizontalHeaderLabels(['Nome', 'Gruppo'])
modello.appendRow([QStandardItem('Anna Bianchi'), QStandardItem('Famiglia')])
modello.appendRow([QStandardItem('Marco Conti'), QStandardItem('Amici')])
print(modello.rowCount(), modello.columnCount())
print(modello.item(1, 0).text(), modello.item(1, 1).text())
```

```uscita
2 2
Marco Conti Amici
```

## Creare un modello di tabella personalizzato {#modello-contatti}
tipo: ricetta
cosa: Una sottoclasse di `QAbstractTableModel` collega una `QTableView` ai tuoi dati Python: lettura, intestazioni, modifica e nuove righe.
cerca: QAbstractTableModel modello personalizzato custom rowCount columnCount data headerData setData flags beginInsertRows
livello: medio
vedi: pyside.modello-standard, pyside.filtro-proxy

### 1. Le tre funzioni obbligatorie
cosa: `rowCount`, `columnCount` e `data` bastano a mostrare i dati; `data` risponde per il ruolo che la vista chiede.

```python
class ModelloContatti(QAbstractTableModel):
    def rowCount(self, parent=QModelIndex()):
        return len(self.righe)

    def columnCount(self, parent=QModelIndex()):
        return len(INTESTAZIONI)

    def data(self, indice, ruolo=Qt.ItemDataRole.DisplayRole):
        if ruolo == Qt.ItemDataRole.DisplayRole:
            return self.righe[indice.row()][indice.column()]
```

### 2. Le intestazioni
cosa: `headerData` dà il testo delle colonne (orizzontale) e delle righe (verticale).

```python
def headerData(self, sezione, orientamento, ruolo=Qt.ItemDataRole.DisplayRole):
    if ruolo == Qt.ItemDataRole.DisplayRole and orientamento == Qt.Orientation.Horizontal:
        return INTESTAZIONI[sezione]
```

### 3. Rendere le celle modificabili
cosa: `flags` aggiunge `ItemIsEditable`; `setData` salva il valore e avvisa le viste con `dataChanged`; `data` risponde anche a `EditRole`.

```python
def flags(self, indice):
    return super().flags(indice) | Qt.ItemFlag.ItemIsEditable

def setData(self, indice, valore, ruolo=Qt.ItemDataRole.EditRole):
    self.righe[indice.row()][indice.column()] = valore
    self.dataChanged.emit(indice, indice)
    return True
```

### 4. Aggiungere una riga
cosa: Prima di cambiare i dati chiama `beginInsertRows`, dopo `endInsertRows`: la vista aggiorna solo le righe nuove.

```python
def aggiungi(self, riga):
    posizione = len(self.righe)
    self.beginInsertRows(QModelIndex(), posizione, posizione)
    self.righe.append(riga)
    self.endInsertRows()
```

### Completo

```python
import sys
from PySide6.QtCore import QAbstractTableModel, QModelIndex, Qt
from PySide6.QtWidgets import QApplication, QTableView

INTESTAZIONI = ['Nome', 'Email', 'Gruppo']
CONTATTI = [
    ['Anna Bianchi', 'anna@example.com', 'Famiglia'],
    ['Marco Conti', 'marco@example.com', 'Amici'],
    ['Giulia Amato', 'giulia@example.com', 'Lavoro'],
]


class ModelloContatti(QAbstractTableModel):
    def __init__(self, righe):
        super().__init__()
        self.righe = righe

    def rowCount(self, parent=QModelIndex()):
        return len(self.righe)

    def columnCount(self, parent=QModelIndex()):
        return len(INTESTAZIONI)

    def data(self, indice, ruolo=Qt.ItemDataRole.DisplayRole):
        if ruolo in (Qt.ItemDataRole.DisplayRole, Qt.ItemDataRole.EditRole):
            return self.righe[indice.row()][indice.column()]
        return None

    def headerData(self, sezione, orientamento, ruolo=Qt.ItemDataRole.DisplayRole):
        if ruolo == Qt.ItemDataRole.DisplayRole and orientamento == Qt.Orientation.Horizontal:
            return INTESTAZIONI[sezione]
        return None

    def flags(self, indice):
        return super().flags(indice) | Qt.ItemFlag.ItemIsEditable

    def setData(self, indice, valore, ruolo=Qt.ItemDataRole.EditRole):
        if ruolo != Qt.ItemDataRole.EditRole:
            return False
        self.righe[indice.row()][indice.column()] = valore
        self.dataChanged.emit(indice, indice)
        return True

    def aggiungi(self, riga):
        posizione = len(self.righe)
        self.beginInsertRows(QModelIndex(), posizione, posizione)
        self.righe.append(riga)
        self.endInsertRows()


app = QApplication(sys.argv)
modello = ModelloContatti(CONTATTI)
modello.dataChanged.connect(lambda: print('modificato'))
vista = QTableView()
vista.setModel(modello)
modello.setData(modello.index(0, 0), 'Anna Bianchi-Rossi')
modello.aggiungi(['Luca Ferri', 'luca@example.com', 'Amici'])
print(modello.rowCount(), modello.index(0, 0).data(), modello.headerData(1, Qt.Orientation.Horizontal))
vista.show()
sys.exit(app.exec())
```

```uscita
modificato
4 Anna Bianchi-Rossi Email
```

## Impostare una QTableView {#vista-tabella}
sintassi: QTableView().setModel(modello) · setSelectionBehavior(…) · setEditTriggers(…)
cosa: La vista mostra il modello; qui scegli se selezionare righe intere, se le celle sono modificabili e come si comportano le intestazioni.
cerca: QTableView vista tabella setModel selezione righe SelectRows NoEditTriggers alternatingRowColors stretch intestazioni
livello: base
vedi: pyside.selezione, pyside.modello-standard

Con `NoEditTriggers` la tabella è di sola lettura; `setSortingEnabled(True)` ordina con un clic sull’intestazione.

```python
import sys
from PySide6.QtGui import QStandardItemModel
from PySide6.QtWidgets import QAbstractItemView, QApplication, QTableView

app = QApplication(sys.argv)
modello = QStandardItemModel(0, 2)
modello.setHorizontalHeaderLabels(['Nome', 'Gruppo'])
vista = QTableView()
vista.setModel(modello)
vista.setSelectionBehavior(QAbstractItemView.SelectionBehavior.SelectRows)
vista.setEditTriggers(QAbstractItemView.EditTrigger.NoEditTriggers)
vista.setAlternatingRowColors(True)
vista.horizontalHeader().setStretchLastSection(True)
vista.verticalHeader().setVisible(False)
print(vista.selectionBehavior().name, vista.alternatingRowColors())
```

```uscita
SelectRows True
```

## Leggere la riga selezionata {#selezione}
sintassi: vista.selectionModel().selectedRows()
cosa: Il modello di selezione dice quali righe l’utente ha scelto; ogni indice ha `row()` e `data()` per leggerne il contenuto.
cerca: selezione selectionModel selectedRows selectedIndexes riga selezionata currentIndex selectRow QModelIndex
livello: base
vedi: pyside.vista-tabella, pyside.mappa-indici

`selectedRows()` funziona solo se la vista seleziona righe intere.

```python
import sys
from PySide6.QtGui import QStandardItem, QStandardItemModel
from PySide6.QtWidgets import QAbstractItemView, QApplication, QTableView

app = QApplication(sys.argv)
modello = QStandardItemModel(0, 2)
modello.appendRow([QStandardItem('Anna Bianchi'), QStandardItem('Famiglia')])
modello.appendRow([QStandardItem('Marco Conti'), QStandardItem('Amici')])
vista = QTableView()
vista.setModel(modello)
vista.setSelectionBehavior(QAbstractItemView.SelectionBehavior.SelectRows)
vista.selectRow(1)
for indice in vista.selectionModel().selectedRows():
    print(indice.row(), indice.data(), modello.index(indice.row(), 1).data())
```

```uscita
1 Marco Conti Amici
```

## Reagire al doppio clic su una riga {#doppio-clic}
sintassi: vista.doubleClicked.connect(slot) · vista.clicked · vista.activated
cosa: I segnali della vista portano il `QModelIndex` della cella cliccata: da lì leggi la riga e il valore con `row()` e `data()`.
cerca: doubleClicked clicked activated QModelIndex doppio clic riga cella evento vista apri dettaglio
livello: base

`activated` parte con il doppio clic o con Invio, a seconda del sistema; con `NoEditTriggers` il doppio clic non apre l’editor. L’esempio emette il segnale a mano al posto del doppio clic.

```python
import sys
from PySide6.QtCore import QStringListModel
from PySide6.QtWidgets import QAbstractItemView, QApplication, QListView

app = QApplication(sys.argv)
modello = QStringListModel(['Anna Bianchi', 'Marco Conti'])
vista = QListView()
vista.setModel(modello)
vista.setEditTriggers(QAbstractItemView.EditTrigger.NoEditTriggers)
vista.doubleClicked.connect(lambda indice: print('aperto', indice.row(), indice.data()))
vista.doubleClicked.emit(modello.index(1))
```

```uscita
aperto 1 Marco Conti
```

## Associare dati nascosti a un elemento {#dati-ruoli}
sintassi: elemento.setData(valore, Qt.ItemDataRole.UserRole)
cosa: Ogni elemento tiene più valori, uno per ruolo: il testo mostrato (`DisplayRole`), il colore, il suggerimento e dati tuoi in `UserRole`.
cerca: ruoli ItemDataRole UserRole DisplayRole ToolTipRole ForegroundRole setData data dato nascosto id
livello: medio

In `UserRole` conservi per esempio l’id del contatto nel database, senza mostrarlo.

```python
from PySide6.QtCore import Qt
from PySide6.QtGui import QBrush, QColor, QStandardItem

voce = QStandardItem('Anna Bianchi')
voce.setData(101, Qt.ItemDataRole.UserRole)
voce.setToolTip('anna@example.com')
voce.setForeground(QBrush(QColor('#2e7d32')))
print(voce.text(), voce.data(Qt.ItemDataRole.UserRole), voce.toolTip())
print(voce.foreground().color().name())
```

```uscita
Anna Bianchi 101 anna@example.com
#2e7d32
```

## Filtrare le righe con un proxy {#filtro-proxy}
sintassi: proxy = QSortFilterProxyModel() · proxy.setSourceModel(modello) · proxy.setFilterFixedString(testo)
cosa: Il proxy sta tra modello e vista e mostra solo le righe che contengono il testo; il modello originale non cambia.
cerca: QSortFilterProxyModel filtro ricerca filtrare setFilterFixedString setFilterRegularExpression setFilterKeyColumn live
concetto: gui.filtro-elenco
livello: medio
vedi: pyside.ordina-proxy, pyside.mappa-indici

Per una ricerca mentre si digita collega `campo.textChanged` a `proxy.setFilterFixedString`. `setFilterKeyColumn` sceglie la colonna da guardare.

```python
from PySide6.QtCore import QSortFilterProxyModel, Qt
from PySide6.QtGui import QStandardItem, QStandardItemModel

modello = QStandardItemModel()
for nome in ('Anna Bianchi', 'Marco Conti', 'Giulia Amato', 'Luca Ferri'):
    modello.appendRow(QStandardItem(nome))
proxy = QSortFilterProxyModel()
proxy.setSourceModel(modello)
proxy.setFilterCaseSensitivity(Qt.CaseSensitivity.CaseInsensitive)
proxy.setFilterFixedString('IA')
nomi = [proxy.index(riga, 0).data() for riga in range(proxy.rowCount())]
print(proxy.rowCount(), nomi)
```

```uscita
2 ['Anna Bianchi', 'Giulia Amato']
```

## Ordinare le righe con un proxy {#ordina-proxy}
sintassi: proxy.sort(colonna, Qt.SortOrder.AscendingOrder)
cosa: `sort` ordina le righe che la vista vede, senza toccare il modello; `setSortCaseSensitivity` decide se le maiuscole contano.
cerca: sort ordinare ordinamento QSortFilterProxyModel SortOrder colonna crescente decrescente sortRole setSortCaseSensitivity
livello: medio
vedi: pyside.filtro-proxy

Su una `QTableView` con `setSortingEnabled(True)` l’utente ordina cliccando l’intestazione.

```python
from PySide6.QtCore import QSortFilterProxyModel, Qt
from PySide6.QtGui import QStandardItem, QStandardItemModel

modello = QStandardItemModel()
for nome in ('Marco Conti', 'anna Bianchi', 'Luca Ferri'):
    modello.appendRow(QStandardItem(nome))
proxy = QSortFilterProxyModel()
proxy.setSourceModel(modello)
proxy.setSortCaseSensitivity(Qt.CaseSensitivity.CaseInsensitive)
proxy.sort(0, Qt.SortOrder.AscendingOrder)
print([proxy.index(riga, 0).data() for riga in range(proxy.rowCount())])
```

```uscita
['anna Bianchi', 'Luca Ferri', 'Marco Conti']
```

## Convertire l’indice del proxy in quello dei dati {#mappa-indici}
sintassi: proxy.mapToSource(indice) · proxy.mapFromSource(indice)
cosa: Con filtri o ordinamento la riga della vista non coincide con quella dei dati: `mapToSource` converte l’indice del proxy in quello del modello.
cerca: mapToSource mapFromSource indice proxy riga sbagliata filtro selezione elimina riga corretta
livello: avanzato
vedi: pyside.filtro-proxy, pyside.selezione

Prima di modificare o eliminare la riga scelta in una vista filtrata, converti sempre l’indice.

```python
from PySide6.QtCore import QSortFilterProxyModel
from PySide6.QtGui import QStandardItem, QStandardItemModel

modello = QStandardItemModel()
for nome in ('Anna Bianchi', 'Marco Conti', 'Giulia Amato', 'Luca Ferri'):
    modello.appendRow(QStandardItem(nome))
proxy = QSortFilterProxyModel()
proxy.setSourceModel(modello)
proxy.setFilterFixedString('Luca')
indice_proxy = proxy.index(0, 0)
indice_origine = proxy.mapToSource(indice_proxy)
print(indice_proxy.row(), indice_origine.row(), indice_origine.data())
```

```uscita
0 3 Luca Ferri
```
