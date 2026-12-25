---
argomento: banco-vista
titolo: Magazzino · Finestra e filtri
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Caricare la finestra {#banco-avvio}
sintassi: uic.loadUi
cosa: Apri il progetto e individua dove nasce la vista.
cerca: pyqt6 python magazzino uic loadUi avvio finestra e filtri
livello: medio
prova: compila

uic.loadUi legge il file Designer all’avvio. Puoi cambiare il titolo e rilanciare lo script senza generare un modulo Python.

```python
from PyQt6 import uic
from PyQt6.QtWidgets import QApplication, QPushButton
from PyQt6.QtGui import QFont, QFontDatabase

def finestra():
    return uic.loadUi(ui)
```

## Collegare un pulsante al filtro {#banco-filtro}
sintassi: QtCore.QObject.objectName
cosa: Cerca penn e verifica il prezzo delle due penne.
cerca: pyqt6 python magazzino QtCore QObject objectName filtro finestra e filtri
livello: medio
prova: compila

Lo stesso gestore è riutilizzabile con PyQt6. Acquisisci il nome prima del clic per evitare di inviare sempre l’ultimo comando.

```python
for pulsante in vista.findChildren(QPushButton):
    comando = pulsante.objectName()
    pulsante.clicked.connect(lambda checked=False, op=comando: banco.esegui(op))
vista.ricerca.returnPressed.connect(vista.cerca.click)
```

## Compilare i campi del prodotto {#banco-apertura}
sintassi: QtWidgets.QLineEdit.setText
cosa: Scrivi PEN nella ricerca e premi Apri.
cerca: pyqt6 python magazzino QtWidgets QLineEdit setText apertura finestra e filtri
livello: medio
prova: compila

Il prezzo viene mostrato con due cifre dopo la virgola. Il test legge il risultato dai widget PyQt6.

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
cerca: pyqt6 python magazzino QtWidgets QLineEdit text esauriti finestra e filtri
livello: medio
prova: compila

Tutti azzera entrambi. Il test legge il risultato dai widget PyQt6.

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
cerca: pyqt6 python magazzino QtWidgets QListWidget addItem ordine finestra e filtri
livello: medio
prova: compila

Confronta la lista popolata esplicitamente con un delegato per elemento. Il test legge il risultato dai widget PyQt6.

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
cerca: pyqt6 python magazzino Prodotto nuovo finestra e filtri
livello: medio
prova: compila

Ogni inserimento conserva la copia precedente per un possibile annullamento. Il test legge il risultato dai widget PyQt6.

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
