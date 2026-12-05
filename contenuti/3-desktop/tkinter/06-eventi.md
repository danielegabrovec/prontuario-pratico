---
argomento: eventi
titolo: Eventi e comandi
intro: Reagire a clic, tasti e chiusura della finestra, e simulare gli eventi per provare il codice.
---

## Passare argomenti a command {#evento-command-argomenti}
sintassi: command=lambda x=valore: funzione(x)  ·  command=functools.partial(funzione, valore)
cosa: `command` chiama la funzione senza argomenti. Per dirle quale pulsante è stato premuto usa una `lambda` con valore predefinito o `functools.partial`.
cerca: command argomenti parametri lambda partial pulsanti ciclo late binding callback
concetto: gui.clic
livello: medio
vedi: tkinter.button, py.fn-lambda, py.fn-partial

In un ciclo `lambda: apri(nome)` userebbe sempre l’ultimo valore di `nome`: serve `lambda n=nome: apri(n)`.

```python
import tkinter as tk
from tkinter import ttk

def apri(nome):
    print('Apro', nome)

radice = tk.Tk()
pulsanti = [ttk.Button(radice, text=nome, command=lambda n=nome: apri(n))
            for nome in ('Anna', 'Marco', 'Giulia')]
for pulsante in pulsanti:
    pulsante.pack()
pulsanti[1].invoke()
pulsanti[0].invoke()
radice.mainloop()
```

```uscita
Apro Marco
Apro Anna
```

## Collegare un evento con bind {#bind}
sintassi: widget.bind('<evento>', funzione)
cosa: Chiama la funzione quando succede l’evento sul widget; la funzione riceve un oggetto `evento` con `x`, `y`, `widget`, `keysym` e altri dati.
cerca: bind evento event handler clic mouse sequenza Button-1 x y widget callback
livello: base
vedi: tkinter.event-generate, tkinter.unbind

Il formato è `<modificatore-tipo-dettaglio>`: per esempio `<Button-1>` (tasto sinistro) o `<Control-s>`.

```python
import tkinter as tk
from tkinter import ttk

def clic(evento):
    print('clic in', evento.x, evento.y)

radice = tk.Tk()
etichetta = ttk.Label(radice, text='Cliccami')
etichetta.pack(padx=20, pady=20)
etichetta.bind('<Button-1>', clic)
radice.update()
etichetta.event_generate('<Button-1>', x=10, y=5)
radice.mainloop()
```

```uscita
clic in 10 5
```

## Reagire ai tasti premuti {#evento-tastiera}
sintassi: radice.bind('<Key>', funzione)  ·  radice.bind('<Escape>', funzione)
cosa: `<Key>` cattura ogni tasto e `evento.keysym` dice quale; per un tasto preciso scrivi il suo nome, come `<Escape>`, `<Return>` o `<F5>`.
cerca: tastiera tasto key keysym escape return freccia F5 premere shortcut evento
concetto: web.evento-tastiera
livello: base

L’evento arriva al widget che ha il focus: per la finestra intera collega alla radice.

```python
import tkinter as tk

radice = tk.Tk()
radice.bind('<Key>', lambda evento: print('tasto', evento.keysym))
radice.bind('<Escape>', lambda evento: print('esco'))
radice.update()
radice.event_generate('<Key-a>')
radice.event_generate('<Escape>')
radice.mainloop()
```

```uscita
tasto a
esco
```

## Premere Invio in un campo {#evento-invio}
sintassi: campo.bind('<Return>', funzione)
cosa: Collega `<Return>` al campo per eseguire un’azione con il tasto Invio, per esempio una ricerca, senza dover cliccare un pulsante.
cerca: invio enter return campo ricerca submit tastiera KP_Enter conferma entry
livello: base
vedi: tkinter.entry

Il tastierino numerico genera `<KP_Enter>`: collegalo alla stessa funzione se serve. Con `evento=None` la funzione si può chiamare anche da codice, come in `cerca()` qui sotto.

```python
import tkinter as tk
from tkinter import ttk

def cerca(evento=None):
    print('Cerco', campo.get())

radice = tk.Tk()
campo = ttk.Entry(radice)
campo.pack(padx=20, pady=20)
campo.bind('<Return>', cerca)
campo.insert(0, 'Anna')
cerca()
radice.mainloop()
```

```uscita
Cerco Anna
```

## Reagire a doppio clic, tasto destro e rotella {#evento-mouse}
sintassi: widget.bind('<Double-Button-1>', f)  ·  '<Button-3>'  ·  '<MouseWheel>'
cosa: `Button-1` è il tasto sinistro, `Button-3` il destro; `Double-` davanti riconosce il doppio clic e `<MouseWheel>` la rotella (`evento.delta`).
cerca: mouse doppio clic double click tasto destro right rotella wheel Button-3
livello: medio
vedi: tkinter.menu-contestuale

Sul Mac il tasto destro genera `<Button-2>`; su Linux la rotella genera `<Button-4>` e `<Button-5>`. L’esempio simula i clic con `event_generate`.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
voce = ttk.Label(radice, text='Anna Bianchi')
voce.pack(padx=20, pady=20)
voce.bind('<Double-Button-1>', lambda e: print('doppio clic'))
voce.bind('<Button-3>', lambda e: print('tasto destro'))
radice.update()
voce.event_generate('<Button-1>')
voce.event_generate('<ButtonRelease-1>')
voce.event_generate('<Button-1>')
voce.event_generate('<Button-3>')
radice.mainloop()
```

```uscita
doppio clic
tasto destro
```

## Simulare un evento con event_generate {#event-generate}
sintassi: widget.event_generate('<evento>', x=…, y=…, keysym=…)
cosa: Fa finta che l’evento sia accaduto: utile per provare le funzioni collegate con `bind` senza usare mouse e tastiera.
cerca: event_generate simulare evento test automatico finto clic tasto invoke update
livello: medio
vedi: tkinter.bind

Chiama prima `update()` perché la finestra esista davvero; per i tasti serve anche il focus (`focus_force()`).

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
punti = []
area = ttk.Frame(radice, width=200, height=100)
area.pack()
area.bind('<Motion>', lambda e: punti.append((e.x, e.y)))
radice.update()
area.event_generate('<Motion>', x=20, y=30)
area.event_generate('<Motion>', x=40, y=50)
print(punti)
radice.mainloop()
```

```uscita
[(20, 30), (40, 50)]
```

## Creare un evento virtuale {#evento-virtuale}
sintassi: radice.event_add('<<Nome>>', '<Control-s>'); radice.bind('<<Nome>>', f)
cosa: Un evento virtuale dà un nome a un gesto e lo separa dai tasti: più sequenze possono attivarlo e puoi anche generarlo da codice.
cerca: evento virtuale virtual event event_add <<Salva>> scorciatoia personalizzato nome azione
livello: avanzato
vedi: tkinter.menu-scorciatoie

```python
import tkinter as tk

radice = tk.Tk()
radice.event_add('<<Salva>>', '<Control-s>', '<F2>')
radice.bind('<<Salva>>', lambda evento: print('salvataggio'))
radice.focus_force()
radice.update()
radice.event_generate('<Control-s>')
radice.event_generate('<<Salva>>')
radice.mainloop()
```

```uscita
salvataggio
salvataggio
```

## Reagire alla scelta in una Combobox {#evento-combobox}
sintassi: combo.bind('<<ComboboxSelected>>', funzione)
cosa: L’evento virtuale `<<ComboboxSelected>>` parte quando l’utente sceglie una voce dall’elenco. `set()` da codice non lo genera.
cerca: combobox selected evento scelta cambio selezione dropdown virtuale ComboboxSelected
concetto: gui.menu-tendina
livello: base
vedi: tkinter.combobox

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
citta = ttk.Combobox(radice, values=['Roma', 'Milano', 'Torino'], state='readonly')
citta.pack(padx=20, pady=20)
citta.bind('<<ComboboxSelected>>', lambda evento: print('scelta:', citta.get()))
citta.set('Milano')
print('dopo set')
citta.event_generate('<<ComboboxSelected>>')
radice.mainloop()
```

```uscita
dopo set
scelta: Milano
```

## Gestire la chiusura della finestra {#chiusura-protocollo}
sintassi: radice.protocol('WM_DELETE_WINDOW', funzione)
cosa: Sostituisce la chiusura predefinita: quando l’utente preme la X Tk chiama la tua funzione, che può salvare o chiedere conferma prima di `destroy()`.
cerca: protocol WM_DELETE_WINDOW chiusura X chiudere finestra salvare conferma uscita close
concetto: web.chiusura-finestra
livello: base
vedi: tkinter.finestra-chiudi, tkinter.messagebox-conferma

Se nella funzione non chiami `destroy()`, la finestra non si chiude. L’ultima riga chiama il gestore a mano, come farebbe la X della finestra.

```python
import tkinter as tk

def chiudi():
    print('salvo e chiudo')
    radice.destroy()

radice = tk.Tk()
radice.protocol('WM_DELETE_WINDOW', chiudi)
radice.tk.call(radice.protocol('WM_DELETE_WINDOW'))
```

```uscita
salvo e chiudo
```

## Togliere un collegamento con unbind {#unbind}
sintassi: widget.unbind('<evento>')
cosa: Elimina i collegamenti dell’evento sul widget: da quel momento la funzione non viene più chiamata.
cerca: unbind sciogliere togliere evento rimuovere collegamento bind disattivare scorciatoia
livello: medio

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
etichetta = ttk.Label(radice, text='Clic')
etichetta.pack(padx=20, pady=20)
etichetta.bind('<Button-1>', lambda evento: print('premuto'))
radice.update()
etichetta.event_generate('<Button-1>')
etichetta.unbind('<Button-1>')
etichetta.event_generate('<Button-1>')
print('fine')
radice.mainloop()
```

```uscita
premuto
fine
```
