---
argomento: dati
titolo: Caricare e salvare i dati
intro: SQLite, JSON e CSV per far vivere i dati della finestra oltre la chiusura del programma.
---

## Aprire e chiudere il database con la finestra {#sqlite-connetti}
sintassi: db = sqlite3.connect('rubrica.db'); radice.protocol('WM_DELETE_WINDOW', chiudi)
cosa: Apri la connessione SQLite all’avvio, crea la tabella se manca e chiudila nella funzione collegata alla chiusura della finestra.
cerca: sqlite3 connect database rubrica.db IF NOT EXISTS chiudere connessione close persistenza
concetto: dbcodice.connetti
livello: base
vedi: tkinter.chiusura-protocollo, tkinter.sqlite-treeview, py.sqlite3-connetti

`IF NOT EXISTS` rende sicuro avviare il programma più volte: la tabella viene creata solo la prima.

```python
import sqlite3
import tkinter as tk

db = sqlite3.connect('rubrica.db')
db.execute('CREATE TABLE IF NOT EXISTS contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, telefono TEXT)')
radice = tk.Tk()

def chiudi():
    db.close()
    radice.destroy()

radice.protocol('WM_DELETE_WINDOW', chiudi)
print(db.execute('SELECT COUNT(*) FROM contatti').fetchone()[0])
radice.mainloop()
```

```uscita
0
```

## Caricare i contatti in una tabella {#sqlite-treeview}
sintassi: for riga in db.execute('SELECT …'): tabella.insert('', tk.END, iid=riga[0], values=riga[1:])
cosa: Svuota il `Treeview`, poi inserisce una riga per ogni risultato della query. L’id del database diventa l’`iid` della riga, così sai quale record è selezionato.
cerca: sqlite treeview caricare leggere SELECT righe tabella database mostrare iid fetchall refresh
concetto: dbcodice.interroga
livello: base
vedi: tkinter.treeview-righe, py.sqlite3-fetchall

Richiama la stessa funzione dopo ogni inserimento, modifica o eliminazione per aggiornare la tabella.

```python
import sqlite3
import tkinter as tk
from tkinter import ttk

db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT, telefono TEXT)')
db.executemany('INSERT INTO contatti (nome, telefono) VALUES (?, ?)',
               [('Marco', '333 000 0102'), ('Anna', '333 000 0101'), ('Giulia', '333 000 0103')])
radice = tk.Tk()
tabella = ttk.Treeview(radice, columns=('nome', 'telefono'), show='headings')
tabella.pack()
tabella.delete(*tabella.get_children())
for riga in db.execute('SELECT id, nome, telefono FROM contatti ORDER BY nome'):
    tabella.insert('', tk.END, iid=riga[0], values=riga[1:])
print(len(tabella.get_children()), tabella.item(tabella.get_children()[0], 'values'))
```

```uscita
3 ('Anna', '333 000 0101')
```

## Inserire un contatto dal modulo {#sqlite-inserisci}
sintassi: db.execute('INSERT INTO contatti (nome) VALUES (?)', (nome,)); db.commit()
cosa: Legge il campo, scarta il testo vuoto, inserisce con il segnaposto `?` e conferma con `commit()`. Poi svuota il campo. Di solito sta nella funzione del pulsante «Aggiungi».
cerca: sqlite insert inserire aggiungere modulo campo commit segnaposto parametri SQL injection salvare
concetto: dbcodice.inserisci
livello: base
vedi: py.sqlite3-parametri, tkinter.sqlite-treeview

Non costruire mai la query con f-string o con `+`: il segnaposto `?` evita l’SQL injection.

```python
import sqlite3
import tkinter as tk
from tkinter import ttk

db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE contatti (id INTEGER PRIMARY KEY, nome TEXT NOT NULL)')
radice = tk.Tk()
campo = ttk.Entry(radice)
campo.insert(0, 'Sara Bruni')
nome = campo.get().strip()
if nome:
    db.execute('INSERT INTO contatti (nome) VALUES (?)', (nome,))
    db.commit()
    campo.delete(0, tk.END)
print(db.execute('SELECT nome FROM contatti').fetchall(), repr(campo.get()))
```

```uscita
[('Sara Bruni',)] ''
```

## Salvare e ricaricare le righe in JSON {#json-salva}
sintassi: json.dump(dati, file, ensure_ascii=False)  ·  json.load(file)
cosa: Legge i valori dalle righe della tabella, li salva in un file JSON e li ricarica al prossimo avvio. Con `ensure_ascii=False` gli accenti restano leggibili.
cerca: json salvare caricare dump load file tabella treeview persistenza impostazioni esporta importa
concetto: file.scrivi-json
livello: medio
vedi: tkinter.sqlite-treeview, py.json-file-scrivi

```python
import json
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
tabella = ttk.Treeview(radice, columns=('nome', 'citta'), show='headings')
tabella.insert('', tk.END, values=('Anna', 'Roma'))
tabella.insert('', tk.END, values=('Giulia', 'Torino'))
righe = [tabella.item(i, 'values') for i in tabella.get_children()]
with open('rubrica.json', 'w', encoding='utf-8') as file:
    json.dump(righe, file, ensure_ascii=False)
with open('rubrica.json', encoding='utf-8') as file:
    print(json.load(file))
radice.mainloop()
```

```uscita
[['Anna', 'Roma'], ['Giulia', 'Torino']]
```

## Esportare la tabella in CSV {#csv-esporta}
sintassi: csv.writer(file).writerow(valori)
cosa: Scrive l’intestazione e poi una riga per ogni riga della tabella. `newline=''` evita le righe vuote in più su Windows.
cerca: csv esportare esporta file tabella treeview writerow writer excel salva con nome
livello: medio
vedi: tkinter.filedialog-salva, py.csv-scrivi

Il percorso del file di solito arriva da `asksaveasfilename`.

```python
import csv
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
tabella = ttk.Treeview(radice, columns=('nome', 'telefono'), show='headings')
tabella.insert('', tk.END, values=('Anna', '333 000 0101'))
tabella.insert('', tk.END, values=('Marco', '333 000 0102'))
with open('rubrica.csv', 'w', newline='', encoding='utf-8') as file:
    scrittore = csv.writer(file)
    scrittore.writerow(tabella['columns'])
    for iid in tabella.get_children():
        scrittore.writerow(tabella.item(iid, 'values'))
print(open('rubrica.csv', encoding='utf-8').read().splitlines())
radice.mainloop()
```

```uscita
['nome,telefono', 'Anna,333 000 0101', 'Marco,333 000 0102']
```
