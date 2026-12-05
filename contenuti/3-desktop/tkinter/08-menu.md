---
argomento: menu
titolo: Menu
intro: Barra dei menu, sottomenu, scorciatoie da tastiera, voci con spunta e menu contestuale.
---

## Creare la barra dei menu {#menu-barra}
sintassi: barra = tk.Menu(radice); radice.config(menu=barra); barra.add_cascade(label=…, menu=…)
cosa: La barra è un `Menu` assegnato alla finestra con `config(menu=…)`; ogni voce della barra (File, Modifica…) è un menu a tendina aggiunto con `add_cascade`.
cerca: menu menubar barra dei menu add_cascade add_command file tendina tearoff separator
concetto: web.menu
livello: base
vedi: tkinter.menu-sottomenu

`tearoff=False` toglie la linea tratteggiata che permette di staccare il menu.

```python
import tkinter as tk

radice = tk.Tk()
barra = tk.Menu(radice)
radice.config(menu=barra)
menu_file = tk.Menu(barra, tearoff=False)
barra.add_cascade(label='File', menu=menu_file)
menu_file.add_command(label='Nuovo', command=lambda: print('nuovo contatto'))
menu_file.add_separator()
menu_file.add_command(label='Esci', command=radice.destroy)
menu_file.invoke(0)
print(menu_file.index('end'), menu_file.entrycget(0, 'label'))
radice.mainloop()
```

```uscita
nuovo contatto
2 Nuovo
```

## Aggiungere un sottomenu {#menu-sottomenu}
sintassi: menu.add_cascade(label=…, menu=altro_menu)
cosa: Un sottomenu è un `Menu` figlio del menu principale, collegato con `add_cascade`: la voce mostra la freccia e apre l’elenco accanto.
cerca: sottomenu submenu cascade annidato esporta menu dentro menu nested voce con freccia
livello: base

```python
import tkinter as tk

radice = tk.Tk()
menu_file = tk.Menu(radice, tearoff=False)
esporta = tk.Menu(menu_file, tearoff=False)
menu_file.add_cascade(label='Esporta', menu=esporta)
esporta.add_command(label='CSV', command=lambda: print('esporto in CSV'))
esporta.add_command(label='JSON', command=lambda: print('esporto in JSON'))
esporta.invoke(1)
print(menu_file.type(0), esporta.index('end'))
radice.mainloop()
```

```uscita
esporto in JSON
cascade 1
```

## Scorciatoie da tastiera nei menu {#menu-scorciatoie}
sintassi: menu.add_command(label=…, accelerator='Ctrl+S', command=f); radice.bind('<Control-s>', …)
cosa: `accelerator` scrive solo il testo della scorciatoia accanto alla voce: il tasto va collegato a parte con `bind`. La funzione di `bind` riceve l’evento, quella di `command` no.
cerca: scorciatoia accelerator shortcut Ctrl+S tasti rapidi bind menu hotkey underline combinazione
livello: medio
vedi: tkinter.evento-virtuale

Su Mac si usa `<Command-s>` al posto di `<Control-s>`.

```python
import tkinter as tk

def salva(evento=None):
    print('salvato')

radice = tk.Tk()
menu_file = tk.Menu(radice, tearoff=False)
menu_file.add_command(label='Salva', accelerator='Ctrl+S', command=salva)
radice.bind('<Control-s>', salva)
radice.focus_force()
radice.update()
radice.event_generate('<Control-s>')
menu_file.invoke('Salva')
radice.mainloop()
```

```uscita
salvato
salvato
```

## Voci con spunta e a scelta singola {#menu-spunta}
sintassi: menu.add_checkbutton(label=…, variable=v)  ·  menu.add_radiobutton(label=…, variable=v, value=x)
cosa: Le voci di menu possono essere caselle di spunta o scelte esclusive: si collegano a una variabile di controllo come i widget omonimi.
cerca: menu checkbutton radiobutton spunta voce selezionata tema barra stato opzioni add_checkbutton
livello: medio
vedi: tkinter.checkbutton, tkinter.radiobutton

```python
import tkinter as tk

radice = tk.Tk()
vista = tk.Menu(radice, tearoff=False)
barra_stato = tk.BooleanVar(value=True)
tema = tk.StringVar(value='chiaro')
vista.add_checkbutton(label='Barra di stato', variable=barra_stato)
vista.add_radiobutton(label='Tema chiaro', variable=tema, value='chiaro')
vista.add_radiobutton(label='Tema scuro', variable=tema, value='scuro')
vista.invoke(0)
vista.invoke(2)
print(barra_stato.get(), tema.get())
radice.mainloop()
```

```uscita
False scuro
```

## Attivare e disattivare una voce di menu {#menu-stato}
sintassi: menu.entryconfig(voce, state='disabled')
cosa: Una voce disabilitata appare in grigio e non risponde. `voce` è la posizione o l’etichetta; riattiva con `state='normal'`.
cerca: entryconfig disabilitare voce menu grigio state normal disabled abilitare salva incolla
livello: base

```python
import tkinter as tk

radice = tk.Tk()
modifica = tk.Menu(radice, tearoff=False)
modifica.add_command(label='Incolla', command=lambda: print('incollato'))
modifica.entryconfig('Incolla', state='disabled')
print(modifica.entrycget('Incolla', 'state'))
modifica.entryconfig('Incolla', state='normal')
print(modifica.entrycget('Incolla', 'state'))
radice.mainloop()
```

```uscita
disabled
normal
```

## Menu contestuale con il tasto destro {#menu-contestuale}
sintassi: menu.tk_popup(evento.x_root, evento.y_root)
cosa: Un `Menu` senza barra che compare dove l’utente clicca con il tasto destro: si collega a `<Button-3>` e si apre con `tk_popup`.
cerca: contestuale popup tasto destro context menu tk_popup Button-3 clic destro
concetto: gui.menu-contestuale
livello: medio
vedi: tkinter.evento-mouse

Su Linux, se il menu blocca i clic successivi, chiama `grab_release()` nel `finally` dopo `tk_popup`.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
voce = ttk.Label(radice, text='Anna Bianchi')
voce.pack(padx=40, pady=40)
contestuale = tk.Menu(radice, tearoff=False)
contestuale.add_command(label='Elimina', command=lambda: print('eliminato'))
voce.bind('<Button-3>', lambda e: contestuale.tk_popup(e.x_root, e.y_root))
print(bool(voce.bind('<Button-3>')), contestuale.index('end'))
radice.mainloop()
```

```uscita
True 0
```
