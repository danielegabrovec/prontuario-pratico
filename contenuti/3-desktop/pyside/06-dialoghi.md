---
argomento: dialoghi
titolo: Dialoghi e messaggi
intro: Messaggi, domande, scelta di file e dialoghi personalizzati. Nelle prove i dialoghi non si aprono: una riga «[Classe.metodo] titolo: testo» ne prende il posto e risponde da sola.
---

## Mostrare un messaggio {#msg-info}
sintassi: QMessageBox.information(genitore, titolo, testo)
cosa: Apre un messaggio con il solo pulsante OK e aspetta che l’utente lo chiuda; `warning` e `critical` hanno la stessa forma, con un’icona diversa.
cerca: messagebox messaggio avviso informazione warning critical errore alert popup finestra
concetto: web.messaggio-dialogo
livello: base
vedi: pyside.msg-conferma, pyside.msg-pulsanti

Il primo argomento è la finestra madre (o `None`): il messaggio si centra su di lei.

```python
import sys
from PySide6.QtWidgets import QApplication, QMessageBox

app = QApplication(sys.argv)
risposta = QMessageBox.information(None, 'Rubrica', 'Contatto salvato.')
print(risposta == QMessageBox.StandardButton.Ok)
```

```uscita
[QMessageBox.information] Rubrica: Contatto salvato.
True
```

## Chiedere una conferma sì o no {#msg-conferma}
sintassi: QMessageBox.question(genitore, titolo, testo, pulsanti)
cosa: Mostra una domanda con Sì e No e restituisce il pulsante premuto: confrontalo con `QMessageBox.StandardButton.Yes`.
cerca: conferma question yes no sì no domanda elimina sicuro messagebox risposta
concetto: gui.conferma
livello: base
vedi: pyside.chiusura-conferma

Senza il quarto argomento i pulsanti sono Sì e No.

```python
import sys
from PySide6.QtWidgets import QApplication, QMessageBox

app = QApplication(sys.argv)
risposta = QMessageBox.question(None, 'Elimina', 'Eliminare Marco Conti?')
if risposta == QMessageBox.StandardButton.Yes:
    print('elimino Marco Conti')
else:
    print('annullato')
```

```uscita
[QMessageBox.question] Elimina: Eliminare Marco Conti?
elimino Marco Conti
```

## Mostrare un messaggio con pulsanti propri {#msg-pulsanti}
sintassi: messaggio.addButton(testo, ruolo) · messaggio.clickedButton()
cosa: Con un `QMessageBox` costruito a mano scegli il testo dei pulsanti; `clickedButton()` dice quale è stato premuto.
cerca: QMessageBox addButton ruolo ButtonRole clickedButton pulsanti personalizzati testo pulsante
concetto: web.messaggio-dialogo
livello: medio

Di solito apri il messaggio con `exec()` e leggi `clickedButton()` alla chiusura. Il ruolo (`AcceptRole`, `RejectRole`, `DestructiveRole`) decide posizione e comportamento del pulsante.

```python
import sys
from PySide6.QtWidgets import QApplication, QMessageBox

app = QApplication(sys.argv)
messaggio = QMessageBox()
messaggio.setText('Salvare le modifiche?')
salva = messaggio.addButton('Salva', QMessageBox.ButtonRole.AcceptRole)
messaggio.addButton('Scarta', QMessageBox.ButtonRole.DestructiveRole)
messaggio.open()
salva.click()
print(messaggio.clickedButton().text())
```

```uscita
Salva
```

## Chiedere un testo all’utente {#input-testo}
sintassi: QInputDialog.getText(genitore, titolo, etichetta) → (testo, ok)
cosa: Apre un piccolo dialogo con un campo; restituisce una coppia: il testo scritto e `True` se l’utente ha confermato.
cerca: QInputDialog getText getInt input richiesta valore prompt chiedere nome inserire
livello: base

`getInt`, `getDouble` e `getItem` seguono la stessa forma per numeri e scelte.

```python
import sys
from PySide6.QtWidgets import QApplication, QInputDialog

app = QApplication(sys.argv)
testo, ok = QInputDialog.getText(None, 'Nuovo contatto', 'Nome:')
if ok and testo:
    print('aggiungo', testo)
```

```uscita
[QInputDialog.getText] Nuovo contatto: Nome:
aggiungo Anna Bianchi
```

## Scegliere un file da aprire {#file-apri}
sintassi: QFileDialog.getOpenFileName(genitore, titolo, cartella, filtro) → (percorso, filtro)
cosa: Apre il dialogo di sistema «Apri»; se l’utente annulla il percorso è una stringa vuota.
cerca: QFileDialog getOpenFileName aprire file scegliere selettore filtro percorso getExistingDirectory getOpenFileNames
concetto: web.dialogo-file
livello: base
vedi: pyside.file-salva

Controlla sempre che il percorso non sia vuoto. Per più file usa `getOpenFileNames`, per una cartella `getExistingDirectory`.

```python
import sys
from PySide6.QtWidgets import QApplication, QFileDialog

app = QApplication(sys.argv)
percorso, filtro = QFileDialog.getOpenFileName(
    None, 'Apri contatti', '', 'Testi (*.txt);;Tutti i file (*)')
if percorso:
    print('apro', percorso, filtro)
```

```uscita
[QFileDialog.getOpenFileName] Apri contatti
apro contatti.txt Testi (*.txt)
```

## Scegliere dove salvare un file {#file-salva}
sintassi: QFileDialog.getSaveFileName(genitore, titolo, nomeProposto, filtro) → (percorso, filtro)
cosa: Apre il dialogo «Salva con nome»; il nome proposto compare già nel campo e il percorso è vuoto se l’utente annulla.
cerca: QFileDialog getSaveFileName salva con nome esporta dove salvare percorso estensione
concetto: web.dialogo-salva
livello: base
vedi: pyside.file-apri

Il dialogo non scrive niente: restituisce solo il percorso, il salvataggio lo fai tu.

```python
import sys
from PySide6.QtWidgets import QApplication, QFileDialog

app = QApplication(sys.argv)
percorso, filtro = QFileDialog.getSaveFileName(
    None, 'Esporta', 'rubrica.csv', 'CSV (*.csv)')
if percorso:
    print('salvo in', percorso)
```

```uscita
[QFileDialog.getSaveFileName] Esporta
salvo in rubrica.csv
```

## Aggiungere i pulsanti OK e Annulla a un dialogo {#dialogo-pulsanti}
sintassi: QDialogButtonBox(pulsanti) · accepted · rejected
cosa: `QDialogButtonBox` mette Ok e Annulla nell’ordine giusto per ogni sistema; collega `accepted` e `rejected` a `accept` e `reject` del dialogo.
cerca: QDialogButtonBox ok annulla cancel accept reject pulsanti dialogo standard result
livello: medio
vedi: pyside.dialogo-modale

```python
import sys
from PySide6.QtWidgets import QApplication, QDialog, QDialogButtonBox

app = QApplication(sys.argv)
Bottoni = QDialogButtonBox.StandardButton
dialogo = QDialog()
pulsanti = QDialogButtonBox(Bottoni.Ok | Bottoni.Cancel, dialogo)
pulsanti.accepted.connect(dialogo.accept)
pulsanti.rejected.connect(dialogo.reject)
pulsanti.button(Bottoni.Ok).click()
print(dialogo.result() == QDialog.DialogCode.Accepted)
```

```uscita
True
```

## Aprire un dialogo modale con exec() {#dialogo-modale}
sintassi: dialogo.exec() · dialogo.open() · dialogo.show()
cosa: `exec()` blocca la finestra madre finché il dialogo non si chiude e restituisce `Accepted` o `Rejected`; `open()` è modale ma non blocca il codice.
cerca: QDialog exec modale modal open show non modale esito Accepted Rejected blocca
concetto: gui.dialogo-personalizzato
livello: medio
vedi: pyside.dialogo-pulsanti

Con `open()` il risultato arriva dal segnale `finished`, non dal valore di ritorno. Questo dialogo è vuoto: nell’app vera si chiude con la X o con Esc e darebbe «annullato»; la prova lo accetta da sola.

```python
import sys
from PySide6.QtWidgets import QApplication, QDialog

app = QApplication(sys.argv)
dialogo = QDialog()
dialogo.setWindowTitle('Nuovo contatto')
if dialogo.exec() == QDialog.DialogCode.Accepted:
    print('confermato')
else:
    print('annullato')
```

```uscita
confermato
```

## Chiedere conferma alla chiusura {#chiusura-conferma}
sintassi: def closeEvent(self, evento): evento.accept() oppure evento.ignore()
cosa: Sovrascrivi `closeEvent` per intercettare la chiusura: `accept()` lascia chiudere, `ignore()` tiene aperta la finestra.
cerca: closeEvent chiusura finestra conferma uscita ignore accept QCloseEvent salvare prima di chiudere
concetto: web.chiusura-finestra
livello: medio
vedi: pyside.msg-conferma

Dentro `closeEvent` non chiamare `close()` sulla stessa finestra.

```python
from PySide6.QtWidgets import QApplication, QMessageBox, QWidget


class Finestra(QWidget):
    def closeEvent(self, evento):
        domanda = QMessageBox.question(self, 'Esci', 'Chiudere la rubrica?')
        if domanda == QMessageBox.StandardButton.No:
            evento.ignore()


app = QApplication([])
finestra = Finestra()
print(finestra.close())
```

```uscita
[QMessageBox.question] Esci: Chiudere la rubrica?
True
```
