---
argomento: variabili
titolo: Le variabili di controllo
intro: StringVar, IntVar, DoubleVar e BooleanVar tengono sincronizzati i widget e il tuo codice.
---

## Variabile di testo con StringVar {#stringvar}
sintassi: nome = tk.StringVar(value=testo); nome.get(); nome.set(testo)
cosa: Una `StringVar` contiene un testo condiviso: se la leghi a un widget con `textvariable`, widget e variabile restano allineati.
cerca: stringvar textvariable controllo get set sincronizzare entry Too early to create variable
concetto: web.input-controllato
livello: base
vedi: tkinter.textvariable, tkinter.entry

Crea le variabili dopo `Tk()`: senza finestra principale sollevano `RuntimeError`.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
nome = tk.StringVar(value='Anna')
campo = ttk.Entry(radice, textvariable=nome)
campo.pack(padx=20, pady=20)
nome.set('Marco')
print(nome.get(), campo.get())
campo.delete(0, tk.END)
campo.insert(0, 'Giulia')
print(nome.get())
radice.mainloop()
```

```uscita
Marco Marco
Giulia
```

## Numeri interi con IntVar {#intvar}
sintassi: n = tk.IntVar(value=0); n.get(); n.set(valore)
cosa: Una `IntVar` contiene un intero; `get()` restituisce già un `int`, senza `int()` da scrivere a mano.
cerca: intvar intero numero variabile contatore get set spinbox punti
livello: base
vedi: tkinter.intvar-errore

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
punti = tk.IntVar(value=0)
selettore = ttk.Spinbox(radice, from_=0, to=10, textvariable=punti, width=5)
selettore.pack(padx=20, pady=20)
punti.set(punti.get() + 7)
print(selettore.get(), punti.get() * 2)
radice.mainloop()
```

```uscita
7 14
```

## Numeri decimali con DoubleVar {#doublevar}
sintassi: x = tk.DoubleVar(value=0.0)
cosa: Una `DoubleVar` contiene un numero decimale (`float`): è la variabile naturale per un cursore `Scale`.
cerca: doublevar float decimale numero virgola variabile scale cursore prezzo
livello: base

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
prezzo = tk.DoubleVar(value=9.9)
cursore = ttk.Scale(radice, from_=0, to=20, variable=prezzo)
cursore.pack(padx=20, pady=20)
cursore.set(12.5)
print(prezzo.get())
radice.mainloop()
```

```uscita
12.5
```

## Valori vero o falso con BooleanVar {#booleanvar}
sintassi: attivo = tk.BooleanVar(value=False)
cosa: Una `BooleanVar` contiene `True` o `False`: è la variabile di una casella di spunta.
cerca: booleanvar booleano vero falso flag checkbutton bool toggle invertire
livello: base
vedi: tkinter.checkbutton

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
preferito = tk.BooleanVar(value=True)
casella = ttk.Checkbutton(radice, text='Preferito', variable=preferito)
casella.pack(padx=20, pady=20)
print(preferito.get())
preferito.set(not preferito.get())
print(preferito.get())
radice.mainloop()
```

```uscita
True
False
```

## Collegare un’etichetta a una variabile {#textvariable}
sintassi: ttk.Label(genitore, textvariable=variabile)
cosa: Con `textvariable` l’etichetta mostra sempre il valore corrente della variabile: cambi la variabile e il testo si aggiorna da solo.
cerca: textvariable aggiornare etichetta dinamica label stato messaggio variabile legare binding
livello: base
vedi: tkinter.trace-add

Con `textvariable` non serve ripetere `config(text=…)` a ogni modifica.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
messaggio = tk.StringVar(value='Pronto')
stato = ttk.Label(radice, textvariable=messaggio)
stato.pack(padx=20, pady=20)
messaggio.set('Salvato')
print(stato.cget('text'))
radice.mainloop()
```

```uscita
Salvato
```

## Reagire alle modifiche con trace_add {#trace-add}
sintassi: variabile.trace_add('write', funzione)
cosa: Chiama la funzione ogni volta che la variabile cambia, anche quando a scrivere è l’utente nel campo collegato. La funzione riceve tre argomenti che di solito si ignorano.
cerca: trace_add trace write osservare cambiamento callback variabile live ricerca mentre scrivi
concetto: web.evento-input
livello: medio
vedi: tkinter.trace-remove, pyside.testo-cambiato

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
ricerca = tk.StringVar()
campo = ttk.Entry(radice, textvariable=ricerca)
campo.pack(padx=20, pady=20)
ricerca.trace_add('write', lambda *args: print('cerco:', ricerca.get()))
campo.insert(0, 'Ann')
campo.insert(tk.END, 'a')
radice.mainloop()
```

```uscita
cerco: Ann
cerco: Anna
```

## Smettere di osservare con trace_remove {#trace-remove}
sintassi: variabile.trace_remove('write', identificatore)
cosa: `trace_add` restituisce un identificatore: conservalo e passalo a `trace_remove` per togliere l’osservatore, per esempio prima di cambiare il valore da codice.
cerca: trace_remove togliere osservatore rimuovere callback evitare ricorsione loop trace_info
livello: avanzato

```python
import tkinter as tk

radice = tk.Tk()
nome = tk.StringVar()
cambi = []
id_trace = nome.trace_add('write', lambda *args: cambi.append(nome.get()))
nome.set('Anna')
nome.trace_remove('write', id_trace)
nome.set('Marco')
print(cambi, nome.get())
radice.mainloop()
```

```uscita
['Anna'] Marco
```

## Leggere un IntVar senza errori {#intvar-errore}
sintassi: try: n.get() except tk.TclError: …
cosa: Se il campo collegato a una `IntVar` è vuoto o contiene lettere, `get()` solleva `TclError`. Catturalo e mostra un messaggio invece di far fermare il programma.
cerca: intvar TclError errore campo vuoto conversione numero non valido expected integer validare
livello: medio

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
eta = tk.IntVar()
campo = ttk.Entry(radice, textvariable=eta)
campo.delete(0, tk.END)
campo.insert(0, 'abc')
try:
    print(eta.get())
except tk.TclError:
    print('Inserisci un numero intero')
campo.delete(0, tk.END)
campo.insert(0, '34')
print(eta.get())
```

```uscita
Inserisci un numero intero
34
```
