---
argomento: stile-ttk
titolo: Temi e stili con ttk
intro: Cambiare l’aspetto dei widget con ttk.Style: temi, configure, map e stili con nome.
---

## Cambiare il tema {#stile-tema}
sintassi: stile = ttk.Style(); stile.theme_use('clam')
cosa: Un tema decide l’aspetto di tutti i widget `ttk`. `theme_names()` elenca quelli disponibili, `theme_use(nome)` ne attiva uno.
cerca: tema theme ttk style clam alt vista winnative aspetto theme_use theme_names
concetto: gui.stile
livello: base
vedi: tkinter.stile-configure

`clam` esiste su ogni sistema e permette di cambiare i colori di pulsanti e campi, cosa che a volte non riesce con i temi nativi.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
stile = ttk.Style()
print('clam' in stile.theme_names())
stile.theme_use('clam')
print(stile.theme_use())
radice.mainloop()
```

```uscita
True
clam
```

## Personalizzare i widget con configure {#stile-configure}
sintassi: stile.configure('TButton', font=…, padding=…, foreground=…)
cosa: `configure` imposta le opzioni di stile di una classe di widget: da quel momento tutti i `ttk.Button` (o `TLabel`, `TEntry`…) le usano.
cerca: style configure TButton TLabel TEntry font padding colore foreground background stile classe
concetto: gui.stile
livello: base
vedi: tkinter.stile-map

I nomi delle classi sono quelli di `winfo_class()`: `TButton`, `TLabel`, `TEntry`, `Treeview`.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
stile = ttk.Style()
stile.configure('TButton', font=('Segoe UI', 11), padding=8, foreground='darkgreen')
stile.configure('TLabel', foreground='navy')
ttk.Button(radice, text='Salva').pack(padx=20, pady=10)
ttk.Label(radice, text='Rubrica').pack()
print(stile.lookup('TButton', 'foreground'), stile.lookup('TLabel', 'foreground'))
radice.mainloop()
```

```uscita
darkgreen navy
```

## Cambiare l’aspetto in base allo stato {#stile-map}
sintassi: stile.map('TButton', foreground=[('disabled', 'gray'), ('active', 'blue')])
cosa: `map` assegna un valore diverso a ogni stato del widget (`active`, `disabled`, `pressed`, `selected`): vince la prima coppia che corrisponde.
cerca: style map stato active disabled pressed hover selected colore passaggio mouse
livello: medio

Con alcuni temi nativi di Windows i colori di sfondo non cambiano: per `background` passa a `clam`.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
stile = ttk.Style()
stile.theme_use('clam')
stile.map('TButton',
          foreground=[('disabled', 'gray'), ('active', 'blue')],
          background=[('pressed', '#cde')])
print(stile.map('TButton', 'foreground'))
radice.mainloop()
```

```uscita
[('disabled', 'gray'), ('active', 'blue')]
```

## Creare uno stile con un nome {#stile-nome}
sintassi: stile.configure('Allarme.TButton', foreground='red'); ttk.Button(style='Allarme.TButton')
cosa: Un nome del tipo `Nome.TClasse` crea una variante: solo i widget con `style='Nome.TClasse'` la usano, gli altri restano uguali.
cerca: style nome personalizzato variante pulsante rosso allarme Allarme.TButton custom stile
livello: medio

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
stile = ttk.Style()
stile.configure('Allarme.TButton', foreground='red')
elimina = ttk.Button(radice, text='Elimina', style='Allarme.TButton')
elimina.pack(padx=20, pady=20)
print(elimina.cget('style'), stile.lookup('Allarme.TButton', 'foreground'))
radice.mainloop()
```

```uscita
Allarme.TButton red
```

## Cambiare il font di tutta l’applicazione {#font-predefinito}
sintassi: font.nametofont('TkDefaultFont').configure(size=12)
cosa: I font predefiniti di Tk hanno un nome (`TkDefaultFont`, `TkTextFont`, `TkFixedFont`): se li modifichi, cambiano tutti i widget che li usano.
cerca: font predefinito dimensione size TkDefaultFont nametofont tkinter.font ingrandire testo applicazione
livello: medio

```python
import tkinter as tk
from tkinter import font

radice = tk.Tk()
predefinito = font.nametofont('TkDefaultFont')
predefinito.configure(size=12)
testo = font.nametofont('TkTextFont')
testo.configure(size=12)
print(predefinito.cget('size'), testo.cget('size'))
radice.mainloop()
```

```uscita
12 12
```
