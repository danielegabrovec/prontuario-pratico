---
argomento: banco-gestione
titolo: Magazzino · Operazioni sui prodotti
intro: Laboratorio Qt 6. Apri il progetto allegato per seguire i passaggi nel contesto e ripetere le verifiche.
---

## Aggiornare la quantità {#banco-modifica}
sintassi: QtWidgets.QLineEdit.text
cosa: Apri Penna, scrivi 5 nel campo Pezzi e premi Modifica.
cerca: pyqt6 python magazzino QtWidgets QLineEdit text modifica operazioni sui prodotti
livello: medio
prova: compila

Il nome può restare invariato se appartiene proprio a quella riga. Il test legge il risultato dai widget PyQt6.

```python
nome = self.v.nome.text().strip()
nuovo = op == "aggiungi"
if nuovo and len(self.tutte) >= 1000:
    return "Limite raggiunto"
if any((nuovo or x != p) and x.nome.casefold() == nome.casefold() for x in self.tutte):
    return "Nome già presente"
if not nome or len(nome.encode()) > 120 or re.search(r"[\r\n\t]", nome):
    return "Nome non valido"
```

## Registrare un prelievo {#banco-preleva}
sintassi: QtWidgets.QLineEdit.text
cosa: Apri Penna e preleva un pezzo.
cerca: pyqt6 python magazzino QtWidgets QLineEdit text preleva operazioni sui prodotti
livello: medio
prova: compila

Sono ammessi solo interi positivi entro la disponibilità. Il test legge il risultato dai widget PyQt6.

```python
n = numero(self.v.pezzi.text().strip())
if n is None:
    return "Quantità non valida"
if op == "preleva":
    if not 0 < n <= p.pezzi:
        return "Prelievo non valido"
    self.precedente = self.tutte.copy()
    self.tutte[self.tutte.index(p)] = replace(p, pezzi=p.pezzi - n)
    self.pulisci()
    return "Prelievo registrato"
```

## Confermare la cancellazione {#banco-elimina}
sintassi: list.remove
cosa: Premi due volte Elimina dopo aver aperto la penna.
cerca: pyqt6 python magazzino list remove elimina operazioni sui prodotti
livello: medio
prova: compila

Un altro comando annulla la richiesta prima del secondo clic. Il test legge il risultato dai widget PyQt6.

```python
def modifica(self, op):
    p = self.aperto
    if op != "aggiungi" and p is None:
        return "Apri un prodotto"
    if op == "elimina":
        if not self.conferma:
            self.conferma = True
            return "Premi ancora Elimina per confermare"
        self.precedente = self.tutte.copy()
        self.tutte.remove(p)
        self.pulisci()
        return "Eliminato"
```

## Annullare l’ultima modifica {#banco-ripristina}
sintassi: Banco.pulisci
cosa: Elimina la penna e premi Annulla.
cerca: pyqt6 python magazzino Banco pulisci ripristina operazioni sui prodotti
livello: medio
prova: compila

Un secondo annullamento non modifica i prodotti. Il test legge il risultato dai widget PyQt6.

```python
elif op == "annulla":
    if self.precedente is None:
        return self.mostra("Nessuna modifica")
    self.tutte, self.precedente = self.precedente, None
    self.pulisci()
    self.mostra("Modifica annullata")
```

## Ripristinare la vista completa {#banco-tutti}
sintassi: QtWidgets.QLineEdit.clear
cosa: Apri un prodotto e poi torna alla lista con Tutti.
cerca: pyqt6 python magazzino QtWidgets QLineEdit clear tutti operazioni sui prodotti
livello: medio
prova: compila

Le modifiche già confermate restano nella copia di lavoro. Il test legge il risultato dai widget PyQt6.

```python
def pulisci(self):
    self.aperto = None
    self.conferma = False
    for campo in (self.v.nome, self.v.pezzi, self.v.prezzo, self.v.ricerca):
        campo.clear()
    self.visibili = self.tutte.copy()
```

## Provare un filtro senza risultati {#banco-vuoto}
sintassi: QtWidgets.QAbstractButton.click
cosa: Cerca xyz e verifica il messaggio di stato.
cerca: pyqt6 python magazzino QtWidgets QAbstractButton click vuoto operazioni sui prodotti
livello: medio
prova: compila

Controlla anche il totale a zero e la lista vuota. Il test legge il risultato dai widget PyQt6.

```python
for passo in caso["passi"]:
    if isinstance(passo, dict):
        for chiave, valore in passo.items():
            getattr(v, chiave).setText(valore)
    else:
        getattr(v, passo).click()
app.processEvents()
n = v.elenco.count()
prima = v.elenco.item(0).text().split("   ·   ")[0] if n else ""
```
