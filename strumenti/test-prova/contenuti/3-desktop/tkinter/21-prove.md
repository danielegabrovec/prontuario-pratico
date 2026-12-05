---
argomento: prove
titolo: Prove di Tkinter
---

## Finestra, after e messagebox {#t-finestra-ok}
cosa: Deve passare: finestra nascosta, invoke, after e mainloop che ritorna, messagebox finta.
cerca: prova collaudo tkinter mainloop messagebox

```python
import tkinter as tk
from tkinter import messagebox, ttk

finestra = tk.Tk()
finestra.title('Rubrica')
bottone = ttk.Button(finestra, text='Salva', command=lambda: print('salvato'))
bottone.pack()
bottone.invoke()
finestra.after(100, lambda: print('dopo 100 ms'))
if messagebox.askyesno('Conferma', 'Eliminare Anna?'):
    messagebox.showinfo('Fatto', 'Contatto eliminato')
finestra.mainloop()
```

```uscita
salvato
[askyesno] Conferma: Eliminare Anna?
[showinfo] Fatto: Contatto eliminato
dopo 100 ms
```

## Opzione sbagliata {#t-opzione-ko}
cosa: Deve fallire: Label non ha l’opzione testo.
cerca: prova collaudo tkinter errore

```python
import tkinter as tk

finestra = tk.Tk()
tk.Label(finestra, testo='Anna').pack()
```
