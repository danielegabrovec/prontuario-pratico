---
argomento: modelli-viste
titolo: Modelli e viste
intro: Separare i dati dalla loro visualizzazione: modelli semplici e a più colonne, viste a elenco, tabella e albero, filtro e ordinamento.
---

## Mostrare un elenco di testi con QStringListModel {#modello-lista-testi}
sintassi: modello.setStringList(elenco); vista.setModel(&modello)
cosa: `QStringListModel` tiene un elenco di `QString` e `QListView` lo mostra. Il modello conserva i dati: se lo modifichi, la vista si aggiorna da sola.
cerca: QStringListModel QListView elenco stringhe setStringList modello vista lista nomi setModel
concetto: gui.elenco
livello: base
vedi: qt.lista-widget, qt.modello-standard

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QStringListModel modello;
    modello.setStringList({"Anna", "Marco", "Giulia"});
    QListView vista;
    vista.setModel(&modello);
    QTextStream(stdout) << modello.rowCount() << " " << modello.data(modello.index(1), Qt::DisplayRole).toString() << Qt::endl;
}
```

```uscita
3 Marco
```

## Usare l’elenco già pronto QListWidget {#lista-widget}
sintassi: QListWidget elenco; elenco.addItems(testi)
cosa: `QListWidget` unisce modello e vista in un oggetto solo: va bene per elenchi piccoli e semplici. Quando i dati vengono da altre parti passa ai modelli.
cerca: QListWidget addItem addItems currentRow currentItem elenco semplice voci selezionabile
concetto: gui.elenco
livello: base
vedi: qt.modello-lista-testi

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QListWidget elenco;
    elenco.addItems({"Famiglia", "Amici", "Lavoro"});
    elenco.setCurrentRow(2);
    QTextStream(stdout) << elenco.count() << " " << elenco.currentItem()->text() << Qt::endl;
}
```

```uscita
3 Lavoro
```

## Modello a più colonne con QStandardItemModel {#modello-standard}
sintassi: QStandardItemModel modello(righe, colonne); modello.appendRow(elementi)
cosa: `QStandardItemModel` è il modello generico per tabelle e alberi: ogni cella è un `QStandardItem`. `appendRow` aggiunge una riga intera.
cerca: QStandardItemModel QStandardItem appendRow tabella colonne setHorizontalHeaderLabels celle modello generico
livello: base
vedi: qt.tabella-vista

`appendRow` prende possesso degli elementi: non li cancellare a mano.

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QStandardItemModel modello(0, 2);
    modello.setHorizontalHeaderLabels({"Nome", "Telefono"});
    modello.appendRow({new QStandardItem("Anna Bianchi"), new QStandardItem("333 000 0101")});
    modello.appendRow({new QStandardItem("Marco Conti"), new QStandardItem("333 000 0102")});
    QTextStream(stdout) << modello.rowCount() << " " << modello.item(1, 1)->text() << Qt::endl;
}
```

```uscita
2 333 000 0102
```

## Mostrare i dati in una tabella {#tabella-vista}
sintassi: QTableView tabella; tabella.setModel(&modello)
cosa: `QTableView` disegna un modello a più colonne. Si regola con `setSelectionBehavior` per selezionare righe intere e con l’intestazione per far riempire la larghezza.
cerca: QTableView tabella vista righe colonne selezione intera riga alternate stretch intestazione header
concetto: gui.tabella
livello: base
vedi: qt.modello-standard, qt.selezione-righe

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QStandardItemModel modello(2, 2);
    QTableView tabella;
    tabella.setModel(&modello);
    tabella.setSelectionBehavior(QAbstractItemView::SelectRows);
    tabella.setAlternatingRowColors(true);
    tabella.horizontalHeader()->setStretchLastSection(true);
    QTextStream(stdout) << tabella.model()->rowCount() << " " << (tabella.selectionBehavior() == QAbstractItemView::SelectRows) << Qt::endl;
}
```

```uscita
2 1
```

## Usare la tabella già pronta QTableWidget {#tabella-widget}
sintassi: QTableWidget tabella(righe, colonne); tabella.setItem(r, c, elemento)
cosa: `QTableWidget` è la versione con modello incorporato di `QTableView`: comoda per tabelle piccole e statiche. Ogni cella si riempie con un `QTableWidgetItem`.
cerca: QTableWidget QTableWidgetItem setItem cella tabella semplice righe colonne item testo
livello: base

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QTableWidget tabella(2, 2);
    tabella.setHorizontalHeaderLabels({"Nome", "Città"});
    tabella.setItem(0, 0, new QTableWidgetItem("Anna"));
    tabella.setItem(0, 1, new QTableWidgetItem("Roma"));
    QTextStream(stdout) << tabella.item(0, 0)->text() << " " << tabella.item(0, 1)->text() << Qt::endl;
}
```

```uscita
Anna Roma
```

## Mostrare una gerarchia con QTreeView {#albero-vista}
sintassi: elemento->appendRow(figlio)
cosa: Per un albero usi lo stesso `QStandardItemModel`: un elemento che contiene figli con `appendRow` diventa un nodo. `QTreeView` mostra le frecce per aprire e chiudere.
cerca: QTreeView albero gerarchia nodi figli appendRow struttura ad albero gruppi contatti espandi
livello: medio

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QStandardItemModel modello;
    auto *amici = new QStandardItem("Amici");
    amici->appendRow(new QStandardItem("Giulia Amato"));
    amici->appendRow(new QStandardItem("Sara Bruni"));
    modello.appendRow(amici);
    QTreeView albero;
    albero.setModel(&modello);
    albero.expandAll();
    QTextStream(stdout) << modello.rowCount() << " " << amici->rowCount() << Qt::endl;
}
```

```uscita
1 2
```

## Filtrare le righe con QSortFilterProxyModel {#proxy-filtro}
sintassi: proxy.setSourceModel(&modello); proxy.setFilterFixedString(testo)
cosa: Il modello proxy sta fra modello e vista e mostra solo le righe che corrispondono. I dati originali non cambiano. Passa il proxy alla vista al posto del modello.
cerca: QSortFilterProxyModel filtro cerca setFilterFixedString setFilterCaseSensitivity ricerca filtrare righe
concetto: gui.filtro-elenco
livello: medio
vedi: qt.proxy-ordina

Le righe del proxy hanno indici propri: per tornare al modello originale usa `mapToSource`. `setFilterKeyColumn(-1)` cerca in tutte le colonne.

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QStringListModel modello({"Anna", "Marco", "Giulia", "Sara"});
    QSortFilterProxyModel proxy;
    proxy.setSourceModel(&modello);
    proxy.setFilterCaseSensitivity(Qt::CaseInsensitive);
    proxy.setFilterFixedString("AR");
    QTextStream(stdout) << proxy.rowCount() << " " << proxy.index(0, 0).data().toString() << Qt::endl;
}
```

```uscita
2 Marco
```

## Ordinare un modello senza toccare i dati {#proxy-ordina}
sintassi: proxy.sort(colonna, Qt::AscendingOrder)
cosa: Lo stesso proxy ordina: l’ordine vale solo per la vista. Con `tabella.setSortingEnabled(true)` l’utente ordina cliccando sull’intestazione.
cerca: sort ordinare ordinamento proxy setSortingEnabled intestazione colonna crescente decrescente alfabetico
livello: medio
vedi: qt.proxy-filtro

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QStringListModel modello({"Marco", "Anna", "Sara"});
    QSortFilterProxyModel proxy;
    proxy.setSourceModel(&modello);
    proxy.sort(0, Qt::DescendingOrder);
    QTextStream(stdout) << proxy.index(0, 0).data().toString() << " " << proxy.index(2, 0).data().toString() << Qt::endl;
}
```

```uscita
Sara Anna
```

## Leggere la riga selezionata {#selezione-righe}
sintassi: vista.selectionModel()->selectedRows()
cosa: Il modello di selezione dice cosa ha scelto l’utente, indipendentemente dalla vista. Il segnale `currentChanged` avvisa a ogni cambio della riga corrente.
cerca: selectionModel selectedRows selectedIndexes currentChanged selezione riga corrente QModelIndex selectRow
livello: medio

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QStringListModel modello({"Anna", "Marco", "Giulia"});
    QTableView tabella;
    tabella.setModel(&modello);
    tabella.selectRow(1);
    auto righe = tabella.selectionModel()->selectedRows();
    QTextStream(stdout) << righe.size() << " " << righe.first().data().toString() << Qt::endl;
}
```

```uscita
1 Marco
```

## Associare un dato nascosto a un elemento {#modello-ruoli}
sintassi: elemento->setData(valore, Qt::UserRole)
cosa: Ogni cella ha più valori, uno per ruolo: il testo mostrato (`DisplayRole`), il suggerimento (`ToolTipRole`) e quelli tuoi da `UserRole` in su. Qui l’identificatore del contatto resta invisibile.
cerca: setData data ruolo Qt::UserRole DisplayRole ToolTipRole dato nascosto id elemento QVariant
livello: medio

```cpp
#include <QtWidgets>

int main(int argc, char *argv[]) {
    QApplication app(argc, argv);
    QStandardItem elemento("Anna Bianchi");
    elemento.setData(1, Qt::UserRole);
    elemento.setData("Famiglia", Qt::ToolTipRole);
    QTextStream(stdout) << elemento.text() << " " << elemento.data(Qt::UserRole).toInt()
                        << " " << elemento.toolTip() << Qt::endl;
}
```

```uscita
Anna Bianchi 1 Famiglia
```

## Scrivere un modello a tabella proprio {#modello-tabella-proprio}
sintassi: class Modello : public QAbstractTableModel { rowCount; columnCount; data }
cosa: Si implementano tre funzioni: numero di righe, di colonne e il valore di una cella. Con questi la vista già mostra i dati; per renderli modificabili si aggiungono `setData` e `flags`.
cerca: QAbstractTableModel sottoclasse modello personalizzato rowCount columnCount data override QModelIndex
livello: avanzato

```cpp
#include <QtWidgets>

class Rubrica : public QAbstractTableModel {
public:
    int rowCount(const QModelIndex &) const override { return 2; }
    int columnCount(const QModelIndex &) const override { return 2; }
    QVariant data(const QModelIndex &i, int ruolo) const override {
        if (ruolo != Qt::DisplayRole) return {};
        return i.column() == 0 ? QString("Anna") : QString("333 000 0101");
    }
};
int main() {
    Rubrica r;
    QTextStream(stdout) << r.data(r.index(0, 1), Qt::DisplayRole).toString() << Qt::endl;
}
```

```uscita
333 000 0101
```

## Reagire alla modifica di un elemento {#modello-modificato}
sintassi: connect(&modello, &QStandardItemModel::itemChanged, …)
cosa: Il modello emette `itemChanged` quando cambia un elemento, anche per una modifica fatta dall’utente nella vista. È il punto giusto per salvare nel database.
cerca: itemChanged dataChanged modello modifica cella cambiata salvare aggiornare segnale QStandardItem
livello: medio

```cpp
#include <QtWidgets>

int main() {
    QStandardItemModel modello;
    auto *nome = new QStandardItem("Anna");
    modello.appendRow(nome);
    QObject::connect(&modello, &QStandardItemModel::itemChanged, [](QStandardItem *e) {
        QTextStream(stdout) << "modificato: " << e->text() << Qt::endl;
    });
    nome->setText("Anna Bianchi");
}
```

```uscita
modificato: Anna Bianchi
```
