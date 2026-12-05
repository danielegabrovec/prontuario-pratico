---
argomento: layout
titolo: Disporre i widget nella finestra
intro: Pack, grid e place decidono dove stanno i controlli; Frame, LabelFrame e PanedWindow li raggruppano.
---

## Disporre i controlli in colonna con pack {#pack-colonna}
sintassi: widget.pack(fill=…, expand=…, padx=…, pady=…)
cosa: `pack` impila i widget uno sotto l’altro nell’ordine in cui lo chiami. `fill='x'` li allarga a tutta la riga.
cerca: pack colonna verticale impilare fill expand padx cannot use geometry manager grid
concetto: gui.layout-colonna
livello: base
vedi: tkinter.pack-riga, tkinter.grid

In uno stesso contenitore non mescolare `pack` e `grid`: Tk dà errore o si blocca. Per mescolarli usa un `Frame` per ogni gruppo.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
nome = ttk.Label(radice, text='Nome')
campo = ttk.Entry(radice)
invia = ttk.Button(radice, text='Invia')
for widget in (nome, campo, invia):
    widget.pack(fill='x', padx=10, pady=5)
print([w.winfo_class() for w in radice.pack_slaves()])
radice.mainloop()
```

```uscita
['TLabel', 'TEntry', 'TButton']
```

## Disporre i controlli in riga con pack {#pack-riga}
sintassi: widget.pack(side='left')
cosa: Con `side='left'` i widget si affiancano da sinistra a destra; con `side='right'` si parte dal lato destro.
cerca: pack side left right riga orizzontale affiancare pulsanti barra anchor
concetto: gui.layout-riga
livello: base

Per spingere un pulsante all’estremità, impacchettalo con `side='right'`: i successivi si dispongono alla sua sinistra.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
ok = ttk.Button(radice, text='OK')
annulla = ttk.Button(radice, text='Annulla')
ok.pack(side='right', padx=5, pady=10)
annulla.pack(side='right', pady=10)
print([w.cget('text') for w in radice.pack_slaves()])
print(ok.pack_info()['side'])
radice.mainloop()
```

```uscita
['OK', 'Annulla']
right
```

## Disporre i controlli in griglia {#grid}
sintassi: widget.grid(row=r, column=c, columnspan=n, padx=…, pady=…)
cosa: `grid` mette ogni widget in una cella (riga, colonna). `columnspan` e `rowspan` fanno occupare più celle. Ideale per i moduli.
cerca: grid griglia tabella righe colonne cella columnspan rowspan modulo form layout
concetto: gui.layout-griglia
livello: base
vedi: tkinter.grid-sticky, tkinter.grid-weight

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
campi = {}
for riga, testo in enumerate(['Nome', 'Cognome', 'Email']):
    ttk.Label(radice, text=testo).grid(row=riga, column=0, padx=5, pady=3)
    campi[testo] = ttk.Entry(radice)
    campi[testo].grid(row=riga, column=1, padx=5, pady=3)
ttk.Button(radice, text='Salva').grid(row=3, column=0, columnspan=2, pady=8)
print(campi['Email'].grid_info()['row'], radice.grid_size())
radice.mainloop()
```

```uscita
2 (2, 4)
```

## Allineare nella cella con sticky {#grid-sticky}
sintassi: widget.grid(row=r, column=c, sticky='ew')
cosa: `sticky` incolla il widget ai lati della cella con i punti cardinali `n`, `s`, `e`, `w`. Con `'ew'` si allarga in larghezza, con `'nsew'` riempie la cella.
cerca: sticky allineare incollare cella nsew ew allargare riempire punti cardinali anchor
livello: base

Senza `sticky` il widget resta centrato nella cella con la sua misura naturale.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
etichetta = ttk.Label(radice, text='Cognome')
campo = ttk.Entry(radice)
etichetta.grid(row=0, column=0, sticky='e', padx=5)
campo.grid(row=0, column=1, sticky='ew', padx=5)
print(etichetta.grid_info()['sticky'], campo.grid_info()['sticky'])
radice.mainloop()
```

```uscita
e ew
```

## Far crescere righe e colonne con weight {#grid-weight}
sintassi: contenitore.columnconfigure(indice, weight=1)
cosa: Di default una colonna non cresce quando allarghi la finestra. Con `weight` le dai una quota dello spazio in più; senza, resta della misura minima.
cerca: weight columnconfigure rowconfigure ridimensionare espandere responsive adattare finestra spazio
livello: base
vedi: tkinter.grid-sticky

Serve anche `sticky` sul widget, altrimenti la cella cresce ma il widget no.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
campo = ttk.Entry(radice)
elenco = tk.Listbox(radice)
campo.grid(row=0, column=0, sticky='ew')
elenco.grid(row=1, column=0, sticky='nsew')
radice.columnconfigure(0, weight=1)
radice.rowconfigure(1, weight=1)
print(radice.columnconfigure(0)['weight'], radice.rowconfigure(0)['weight'])
radice.mainloop()
```

```uscita
1 0
```

## Posizionare un widget con place {#place}
sintassi: widget.place(x=…, y=…) · widget.place(relx=…, rely=…, anchor=…)
cosa: `place` mette il widget in una posizione precisa: in pixel con `x` e `y`, oppure in proporzione alla finestra con `relx` e `rely`.
cerca: place posizione assoluta coordinate pixel relx rely anchor centrare sovrapporre
livello: medio

Utile per sovrapporre un widget a un altro o per centrarlo con `relx=0.5, rely=0.5, anchor='center'`.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
radice.geometry('300x200')
titolo = ttk.Label(radice, text='Benvenuta')
titolo.place(relx=0.5, rely=0.5, anchor='center')
info = titolo.place_info()
print(info['relx'], info['rely'], info['anchor'])
radice.mainloop()
```

```uscita
0.5 0.5 center
```

## Raggruppare i widget in un Frame {#frame-contenitore}
sintassi: ttk.Frame(genitore, padding=n)
cosa: Un `Frame` è un contenitore invisibile: dentro metti i suoi widget con il layout che vuoi, fuori lo disponi come un blocco unico.
cerca: frame contenitore gruppo padding blocco pannello sezione barra
livello: base

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
barra = ttk.Frame(radice, padding=10)
barra.pack(fill='x')
for testo in ('Nuovo', 'Modifica', 'Elimina'):
    ttk.Button(barra, text=testo).pack(side='left', padx=3)
print(barra.winfo_class(), len(barra.winfo_children()))
radice.mainloop()
```

```uscita
TFrame 3
```

## Gruppo con titolo: LabelFrame {#labelframe}
sintassi: ttk.LabelFrame(genitore, text=titolo, padding=n)
cosa: Come un `Frame`, ma con un bordo e un titolo: serve a raggruppare campi collegati, per esempio «Contatto» o «Indirizzo».
cerca: labelframe gruppo titolo bordo riquadro fieldset sezione raggruppare campi
livello: base

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
contatto = ttk.LabelFrame(radice, text='Contatto', padding=10)
contatto.pack(fill='x', padx=10, pady=10)
ttk.Label(contatto, text='Anna Bianchi').pack()
print(contatto.cget('text'), len(contatto.winfo_children()))
radice.mainloop()
```

```uscita
Contatto 1
```

## Pannelli ridimensionabili con PanedWindow {#panedwindow}
sintassi: ttk.PanedWindow(genitore, orient='horizontal'); pannelli.add(widget, weight=1)
cosa: Divide la finestra in pannelli separati da una maniglia che l’utente trascina, per esempio l’elenco a sinistra e i dettagli a destra.
cerca: panedwindow divisore splitter pannelli maniglia dividere sash orient ridimensionare
livello: medio

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
pannelli = ttk.PanedWindow(radice, orient='horizontal')
pannelli.pack(fill='both', expand=True)
sinistra = ttk.Frame(pannelli, width=150)
destra = ttk.Frame(pannelli, width=250)
pannelli.add(sinistra, weight=1)
pannelli.add(destra, weight=3)
print(len(pannelli.panes()), pannelli.cget('orient'))
radice.mainloop()
```

```uscita
2 horizontal
```
