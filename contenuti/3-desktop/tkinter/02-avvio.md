---
argomento: avvio
titolo: Avvio e struttura del programma
intro: Aprire la finestra, darle titolo e misure, organizzare il programma in una classe.
---

## Aprire una finestra {#finestra-crea}
sintassi: radice = tk.Tk(); radice.mainloop()
cosa: `Tk()` crea la finestra principale; `mainloop()` la tiene aperta e gestisce i clic finché non la chiudi.
cerca: hello world prima finestra root window Tk mainloop import tkinter
concetto: web.finestra
livello: base
vedi: tkinter.finestra-chiudi, tkinter.struttura-classe

Crea una sola `Tk()` per programma: le altre finestre sono `Toplevel`. Il codice dopo `mainloop()` parte solo a finestra chiusa.

```python
import tkinter as tk

radice = tk.Tk()
etichetta = tk.Label(radice, text='Ciao, Tkinter')
etichetta.pack(padx=20, pady=20)
print(radice.winfo_class(), etichetta.cget('text'))
radice.mainloop()
```

```uscita
Tk Ciao, Tkinter
```

## Titolo e dimensione della finestra {#titolo-dimensione}
sintassi: radice.title(testo); radice.geometry('LxA'); radice.minsize(l, a)
cosa: Imposta il titolo, la dimensione iniziale in pixel e il minimo sotto cui la finestra non si restringe.
cerca: title geometry larghezza altezza minsize maxsize resizable ridimensionare barra del titolo
livello: base

`resizable(False, False)` blocca del tutto il ridimensionamento.

```python
import tkinter as tk

radice = tk.Tk()
radice.title('Rubrica')
radice.geometry('400x300')
radice.minsize(300, 200)
radice.resizable(True, False)
radice.update_idletasks()
print(radice.title(), radice.geometry().split('+')[0])
radice.mainloop()
```

```uscita
Rubrica 400x300
```

## Centrare la finestra sullo schermo {#finestra-centra}
sintassi: radice.geometry(f'{l}x{a}+{x}+{y}')
cosa: Calcola la posizione dalle misure dello schermo (`winfo_screenwidth`, `winfo_screenheight`) e la scrive nella stringa `geometry`.
cerca: centrare centro schermo posizione screenwidth screenheight x y al centro
livello: base
uscita: varia

```python
import tkinter as tk

radice = tk.Tk()
larghezza, altezza = 400, 300
x = (radice.winfo_screenwidth() - larghezza) // 2
y = (radice.winfo_screenheight() - altezza) // 2
radice.geometry(f'{larghezza}x{altezza}+{x}+{y}')
radice.update_idletasks()
print(radice.geometry())
radice.mainloop()
```

## Usare i widget con tema {#ttk-import}
sintassi: from tkinter import ttk
cosa: I widget di `ttk` (Button, Label, Entry…) seguono il tema del sistema e hanno un aspetto più moderno di quelli classici di `tk`.
cerca: ttk tema moderno widget classici differenza tk.Button ttk.Button import
livello: base
vedi: tkinter.stile-tema

`Text`, `Listbox` e `Canvas` esistono solo in `tk`; per gli altri preferisci `ttk`.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
classico = tk.Button(radice, text='Classico')
moderno = ttk.Button(radice, text='Moderno')
classico.pack()
moderno.pack()
print(classico.winfo_class(), moderno.winfo_class())
radice.mainloop()
```

```uscita
Button TButton
```

## Organizzare il programma in una classe {#struttura-classe}
sintassi: class App(tk.Tk): def __init__(self): super().__init__()
cosa: La finestra diventa una classe: i widget sono attributi e i metodi sono i comandi (`command=self.salva`), senza variabili globali.
cerca: class classe OOP self sottoclasse struttura progetto app orientato agli oggetti __init__
concetto: avvio.punto-ingresso
livello: base
vedi: tkinter.frame-contenitore, py.classe-eredita

Non chiamare i tuoi attributi `title`, `config` o `size`: sono già metodi di `Tk`.

```python
import tkinter as tk
from tkinter import ttk


class Rubrica(tk.Tk):
    def __init__(self):
        super().__init__()
        ttk.Button(self, text='Salva', command=self.salva).pack(padx=20, pady=20)

    def salva(self):
        print('salvato')

app = Rubrica()
app.salva()
app.mainloop()
```

```uscita
salvato
```

## Chiudere la finestra dal codice {#finestra-chiudi}
sintassi: radice.destroy()  ·  radice.quit()
cosa: `destroy()` chiude la finestra e i suoi widget; `quit()` ferma solo `mainloop()` e lascia la finestra com’è.
cerca: chiudere esci uscire destroy quit terminare close TclError application has been destroyed
livello: base
vedi: tkinter.chiusura-protocollo

Dopo `destroy()` ogni chiamata ai widget solleva `TclError`.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
esci = ttk.Button(radice, text='Esci', command=radice.destroy)
esci.pack(padx=20, pady=20)
esci.invoke()
try:
    radice.title()
except tk.TclError:
    print('finestra chiusa')
```

```uscita
finestra chiusa
```

## Tenere la finestra in primo piano {#in-primo-piano}
sintassi: radice.attributes('-topmost', True)
cosa: Con l’attributo `-topmost` la finestra resta sopra a tutte le altre; con `False` torna normale.
cerca: always on top sempre sopra topmost attributes primo piano trasparenza alpha
livello: medio

Lo stesso metodo imposta la trasparenza: `attributes('-alpha', 0.8)`.

```python
import tkinter as tk

radice = tk.Tk()
radice.attributes('-topmost', True)
print(bool(radice.attributes('-topmost')))
radice.attributes('-topmost', False)
print(bool(radice.attributes('-topmost')))
radice.mainloop()
```

```uscita
True
False
```
