---
argomento: liste-tabelle
titolo: Elenchi, tabelle e barre di scorrimento
intro: Listbox per gli elenchi semplici, Treeview per le tabelle, Scrollbar per scorrere.
---

## Creare un elenco con Listbox {#listbox}
sintassi: tk.Listbox(genitore, height=righe); elenco.insert(posizione, testo)
cosa: Una `Listbox` mostra una colonna di voci. Si aggiunge con `insert(tk.END, …)`, si legge con `get()` e si toglie con `delete()`.
cerca: listbox elenco lista voci insert delete get size righe selezione scelta
concetto: gui.elenco
livello: base
vedi: tkinter.listbox-selezione, tkinter.treeview-colonne

Per più colonne usa `Treeview`.

```python
import tkinter as tk

radice = tk.Tk()
elenco = tk.Listbox(radice, height=5)
elenco.pack(padx=20, pady=20)
for nome in ('Anna', 'Marco', 'Giulia'):
    elenco.insert(tk.END, nome)
print(elenco.size(), elenco.get(0, tk.END))
elenco.delete(0)
print(elenco.get(0, tk.END))
radice.mainloop()
```

```uscita
3 ('Anna', 'Marco', 'Giulia')
('Marco', 'Giulia')
```

## Leggere la voce scelta in una Listbox {#listbox-selezione}
sintassi: elenco.curselection()  ·  elenco.bind('<<ListboxSelect>>', funzione)
cosa: `curselection()` restituisce le posizioni selezionate (una tupla); l’evento `<<ListboxSelect>>` dice quando la scelta cambia.
cerca: listbox selezione curselection ListboxSelect voce scelta selezionata evento exportselection
livello: base

La tupla è vuota se non c’è selezione: controllala prima di usare `[0]`. Con più `Listbox` aggiungi `exportselection=False`, o perdono la selezione a vicenda.

```python
import tkinter as tk

def scelto(evento):
    posizioni = elenco.curselection()
    if posizioni:
        print('Scelto', elenco.get(posizioni[0]))

radice = tk.Tk()
elenco = tk.Listbox(radice)
elenco.pack(padx=20, pady=20)
elenco.insert(tk.END, 'Anna', 'Marco', 'Giulia')
elenco.bind('<<ListboxSelect>>', scelto)
elenco.selection_set(1)
elenco.event_generate('<<ListboxSelect>>')
radice.mainloop()
```

```uscita
Scelto Marco
```

## Aggiungere una barra di scorrimento {#scrollbar}
sintassi: barra = ttk.Scrollbar(genitore, command=widget.yview); widget.config(yscrollcommand=barra.set)
cosa: Va collegata nei due versi: la barra muove il widget con `command` e il widget aggiorna la barra con `yscrollcommand`. Vale per `Listbox`, `Text`, `Treeview` e `Canvas`.
cerca: scrollbar barra scorrimento scroll yview yscrollcommand verticale orizzontale xview scorrere
livello: base
vedi: tkinter.treeview-colonne

Per lo scorrimento orizzontale usa `orient='horizontal'`, `xview` e `xscrollcommand`.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
elenco = tk.Listbox(radice, height=5)
barra = ttk.Scrollbar(radice, orient='vertical', command=elenco.yview)
elenco.config(yscrollcommand=barra.set)
elenco.pack(side='left', fill='both', expand=True)
barra.pack(side='right', fill='y')
elenco.insert(tk.END, *[f'Contatto {n}' for n in range(1, 21)])
radice.update()
elenco.yview_moveto(0.5)
print(round(elenco.yview()[0], 1))
radice.mainloop()
```

```uscita
0.5
```

## Mostrare una tabella con Treeview {#treeview-colonne}
sintassi: ttk.Treeview(genitore, columns=(…), show='headings'); tabella.heading(c, text=…)
cosa: `columns` elenca i nomi interni; `heading()` dà il titolo a ogni colonna e `column()` ne regola larghezza e allineamento. `show='headings'` nasconde la colonna ad albero.
cerca: treeview tabella colonne intestazioni heading column griglia dati table grid show headings
concetto: gui.tabella
livello: base
vedi: tkinter.treeview-righe, tkinter.scrollbar

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
colonne = ('nome', 'cognome', 'telefono')
tabella = ttk.Treeview(radice, columns=colonne, show='headings', height=5)
for colonna, titolo in zip(colonne, ('Nome', 'Cognome', 'Telefono')):
    tabella.heading(colonna, text=titolo)
    tabella.column(colonna, width=110, anchor='w')
tabella.pack(padx=10, pady=10)
print(tabella['columns'], tabella.heading('cognome', 'text'))
radice.mainloop()
```

```uscita
('nome', 'cognome', 'telefono') Cognome
```

## Aggiungere e leggere le righe {#treeview-righe}
sintassi: tabella.insert('', tk.END, iid=id, values=(…)); tabella.item(id, 'values')
cosa: `insert` aggiunge una riga e `get_children()` elenca gli identificativi. Con `iid` scegli tu l’id (per esempio la chiave del database); `item(id, 'values')` legge la riga.
cerca: treeview insert riga get_children item values iid aggiungere leggere dati record
concetto: gui.tabella
livello: base

I valori tornano come testo: converti con `int()` quando serve.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
tabella = ttk.Treeview(radice, columns=('nome', 'cognome', 'telefono'), show='headings')
tabella.insert('', tk.END, iid='1', values=('Anna', 'Bianchi', '333 000 0101'))
tabella.insert('', tk.END, iid='2', values=('Marco', 'Conti', '333 000 0102'))
tabella.pack()
print(tabella.get_children())
print(tabella.item('2', 'values'))
radice.mainloop()
```

```uscita
('1', '2')
('Marco', 'Conti', '333 000 0102')
```

## Leggere la riga selezionata {#treeview-selezione}
sintassi: tabella.selection()  ·  tabella.bind('<<TreeviewSelect>>', funzione)
cosa: `selection()` restituisce gli id delle righe scelte; `<<TreeviewSelect>>` segnala il cambio di selezione. Con `selection_set(id)` scegli una riga da codice.
cerca: treeview selection selezione riga selezionata TreeviewSelect clic scelta item focus
livello: base
vedi: tkinter.treeview-righe

```python
import tkinter as tk
from tkinter import ttk

def scelta(evento):
    for iid in tabella.selection():
        print('Scelto', tabella.item(iid, 'values')[0])

radice = tk.Tk()
tabella = ttk.Treeview(radice, columns=('nome',), show='headings')
tabella.pack()
for iid, nome in (('1', 'Anna'), ('2', 'Marco')):
    tabella.insert('', tk.END, iid=iid, values=(nome,))
tabella.bind('<<TreeviewSelect>>', scelta)
tabella.selection_set('2')
radice.update()
```

```uscita
Scelto Marco
```

## Modificare una riga {#treeview-modifica}
sintassi: tabella.item(id, values=(…))  ·  tabella.set(id, colonna, valore)
cosa: `item(id, values=…)` sostituisce tutti i valori della riga; `set(id, colonna, valore)` cambia una sola cella (e senza valore la legge).
cerca: treeview modificare aggiornare riga cella set item values cambiare update edit
livello: base

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
tabella = ttk.Treeview(radice, columns=('nome', 'telefono'), show='headings')
tabella.insert('', tk.END, iid='1', values=('Anna', '333 000 0101'))
tabella.set('1', 'telefono', '333 000 0199')
print(tabella.item('1', 'values'))
tabella.item('1', values=('Anna B.', '333 000 0101'))
print(tabella.set('1', 'nome'))
radice.mainloop()
```

```uscita
('Anna', '333 000 0199')
Anna B.
```

## Ordinare cliccando sull’intestazione {#treeview-ordina}
sintassi: tabella.heading(colonna, command=funzione); tabella.move(id, '', posizione)
cosa: Il clic sul titolo chiama una funzione che ordina gli id per il valore della colonna e li rimette in fila con `move()`.
cerca: treeview ordinare sort intestazione colonna clic heading move ordinamento tabella click titolo
concetto: lista.ordina-per
livello: medio

Per ordinare i numeri converti il valore: `key=lambda i: int(tabella.set(i, colonna))`.

```python
import tkinter as tk
from tkinter import ttk

def ordina(colonna):
    righe = sorted(tabella.get_children(), key=lambda i: tabella.set(i, colonna))
    for posizione, iid in enumerate(righe):
        tabella.move(iid, '', posizione)

radice = tk.Tk()
tabella = ttk.Treeview(radice, columns=('nome', 'citta'), show='headings')
for riga in [('Marco', 'Milano'), ('Anna', 'Roma'), ('Giulia', 'Torino')]:
    tabella.insert('', tk.END, values=riga)
tabella.heading('nome', text='Nome', command=lambda: ordina('nome'))
ordina('nome')
print([tabella.set(i, 'nome') for i in tabella.get_children()])
```

```uscita
['Anna', 'Giulia', 'Marco']
```

## Eliminare una o tutte le righe {#treeview-elimina}
sintassi: tabella.delete(id)  ·  tabella.delete(*tabella.get_children())
cosa: `delete` toglie le righe indicate; per svuotare la tabella passa tutti gli id con `*get_children()`.
cerca: treeview delete eliminare cancellare svuotare righe clear rimuovere get_children pulire
livello: base

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
tabella = ttk.Treeview(radice, columns=('nome',), show='headings')
for iid, nome in (('1', 'Anna'), ('2', 'Marco'), ('3', 'Giulia')):
    tabella.insert('', tk.END, iid=iid, values=(nome,))
tabella.delete('2')
print(tabella.get_children())
tabella.delete(*tabella.get_children())
print(len(tabella.get_children()))
radice.mainloop()
```

```uscita
('1', '3')
0
```
