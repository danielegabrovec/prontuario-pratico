---
argomento: banco-vista
titolo: Magazzino · Finestra e filtri
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Caricare la finestra {#banco-avvio}
sintassi: QtUiTools.QUiLoader.load
cosa: Apri il progetto e individua dove nasce la vista.
cerca: pyside6 python magazzino QtUiTools QUiLoader load avvio finestra e filtri
livello: medio
prova: compila

QUiLoader costruisce i widget dal file .ui quando avvii Python. Modifica il titolo in Designer e riapri la finestra.

```python
from PySide6.QtUiTools import QUiLoader
from PySide6.QtWidgets import QApplication, QPushButton
from PySide6.QtGui import QFont, QFontDatabase

def finestra():
    return QUiLoader().load(ui)
```

## Collegare un pulsante al filtro {#banco-filtro}
sintassi: QtCore.QObject.objectName
cosa: Cerca penn e verifica il prezzo delle due penne.
cerca: pyside6 python magazzino QtCore QObject objectName filtro finestra e filtri
livello: medio
prova: compila

Il parametro op della lambda conserva il nome corrente. Il primo parametro riceve lo stato checked del pulsante.

```python
for pulsante in vista.findChildren(QPushButton):
    comando = pulsante.objectName()
    pulsante.clicked.connect(lambda checked=False, op=comando: banco.esegui(op))
vista.ricerca.returnPressed.connect(vista.cerca.click)
```

## Compilare i campi del prodotto {#banco-apertura}
sintassi: QtWidgets.QLineEdit.setText
cosa: Scrivi PEN nella ricerca e premi Apri.
cerca: pyside6 python magazzino QtWidgets QLineEdit setText apertura finestra e filtri
livello: medio
prova: compila

Il gestore Python è condiviso dai due binding. Solo un risultato univoco può essere aperto.

```python
if len(self.visibili) != 1:
    return self.mostra("Restringi la ricerca")
p = self.aperto = self.visibili[0]
self.v.nome.setText(p.nome)
self.v.pezzi.setText(str(p.pezzi))
self.v.prezzo.setText(euro(p.costo))
self.mostra("Prodotto aperto")
```

## Isolare gli articoli esauriti {#banco-esauriti}
sintassi: QtWidgets.QLineEdit.text
cosa: Premi Esauriti per vedere la gomma con zero pezzi.
cerca: pyside6 python magazzino QtWidgets QLineEdit text esauriti finestra e filtri
livello: medio
prova: compila

Il gestore Python è condiviso dai due binding. Il filtro del nome resta attivo insieme a quello delle quantità.

```python
filtro = self.v.ricerca.text().strip()
self.pulisci()
self.v.ricerca.setText(filtro)
self.visibili = [p for p in self.tutte if filtro.casefold() in p.nome.casefold()
                 and (op != "esauriti" or p.pezzi == 0)]
if not self.visibili:
    return self.mostra("Nessun risultato")
if op != "apri":
    return self.mostra("Filtro applicato")
```

## Visualizzare la lista ordinata {#banco-ordine}
sintassi: QtWidgets.QListWidget.addItem
cosa: Ordina i nomi e verifica che la gomma appaia per prima.
cerca: pyside6 python magazzino QtWidgets QListWidget addItem ordine finestra e filtri
livello: medio
prova: compila

Il gestore Python è condiviso dai due binding. La vista mostra le righe già ordinate dal gestore.

```python
def mostra(self, messaggio):
    self.v.elenco.clear()
    for p in self.visibili:
        self.v.elenco.addItem(f"{p.nome}   ·   {p.pezzi} × {euro(p.costo)} EUR")
    totale = sum(p.pezzi * p.costo for p in self.visibili)
    self.v.totale.setText(f"Magazzino   /   {len(self.visibili)}   ·   {euro(totale)} EUR")
    self.v.esito.setText(messaggio)
```

## Inserire una nuova riga {#banco-nuovo}
sintassi: Prodotto
cosa: Aggiungi tre agende al prezzo unitario di 1,5 euro.
cerca: pyside6 python magazzino Prodotto nuovo finestra e filtri
livello: medio
prova: compila

Il gestore Python è condiviso dai due binding. Le modifiche avvengono in memoria.

```python
self.precedente = self.tutte.copy()
riga = Prodotto(nome, n, c)
if nuovo:
    self.tutte.append(riga)
else:
    self.tutte[self.tutte.index(p)] = riga
self.pulisci()
return "Aggiunto" if nuovo else "Modificato"
```
