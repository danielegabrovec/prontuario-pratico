---
argomento: widget
titolo: I widget principali
intro: Etichette, pulsanti, campi di testo, scelte, cursori e schede: i controlli di tutti i giorni.
---

## Mostrare un testo con Label {#label}
sintassi: ttk.Label(genitore, text=testo, font=(famiglia, punti))
cosa: Un’etichetta mostra un testo (o un’immagine) che l’utente non modifica; si cambia con `config(text=…)`.
cerca: label etichetta testo font colore foreground wraplength cget configure
concetto: gui.etichetta
livello: base
vedi: tkinter.stringvar

`wraplength=200` manda a capo il testo oltre i 200 pixel.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
saluto = ttk.Label(radice, text='Ciao Anna', font=('Segoe UI', 14), foreground='navy')
saluto.pack(padx=20, pady=20)
saluto.config(text='Ciao Marco')
print(saluto.cget('text'), saluto['foreground'])
radice.mainloop()
```

```uscita
Ciao Marco navy
```

## Creare un pulsante {#button}
sintassi: ttk.Button(genitore, text=testo, command=funzione)
cosa: Al clic chiama la funzione passata a `command`, senza parentesi e senza argomenti; `invoke()` simula il clic.
cerca: button pulsante click command callback invoke bottone lambda
concetto: gui.pulsante
livello: base
vedi: tkinter.evento-command-argomenti

```python
import tkinter as tk
from tkinter import ttk

def saluta():
    print('Ciao Anna')

radice = tk.Tk()
pulsante = ttk.Button(radice, text='Saluta', command=saluta)
pulsante.pack(padx=20, pady=20)
pulsante.invoke()
pulsante.invoke()
radice.mainloop()
```

```uscita
Ciao Anna
Ciao Anna
```

## Campo di testo su una riga {#entry}
sintassi: ttk.Entry(genitore, width=n); campo.get(); campo.insert(pos, testo)
cosa: `get()` restituisce il testo; `insert(0, …)` lo scrive; `delete(0, tk.END)` lo cancella.
cerca: entry input campo testo riga get insert delete svuotare leggere casella
concetto: gui.campo-testo
livello: base
vedi: tkinter.stringvar

Il valore letto è sempre una stringa: convertilo tu con `int()` o `float()`.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
campo = ttk.Entry(radice, width=30)
campo.pack(padx=20, pady=20)
campo.insert(0, 'Anna')
campo.insert(tk.END, ' Bianchi')
print(campo.get())
campo.delete(0, tk.END)
print(repr(campo.get()))
radice.mainloop()
```

```uscita
Anna Bianchi
''
```

## Campo per una password {#entry-password}
sintassi: ttk.Entry(genitore, show='*')
cosa: Con `show` ogni carattere digitato appare come il simbolo scelto; `get()` restituisce comunque il testo vero.
cerca: password nascondere asterischi show mascherare segreto login campo
livello: base

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
password = ttk.Entry(radice, show='*')
password.pack(padx=20, pady=20)
password.insert(0, 'segreta')
print(password.get(), password.cget('show'))
radice.mainloop()
```

```uscita
segreta *
```

## Area di testo su più righe {#text}
sintassi: tk.Text(genitore, width=c, height=r); area.get('1.0', 'end-1c')
cosa: `Text` ospita più righe; la posizione `'1.0'` è riga 1, colonna 0. Con `'end-1c'` si legge tutto senza l’a capo finale aggiunto da Tk.
cerca: text textarea multilinea area testo get insert delete 1.0 end editor note
concetto: gui.area-testo
livello: base
vedi: tkinter.scrollbar

`Text` esiste solo in `tk`, non in `ttk`.

```python
import tkinter as tk

radice = tk.Tk()
note = tk.Text(radice, width=40, height=5)
note.pack(padx=20, pady=20)
note.insert('1.0', 'Chiamare Marco\nPortare il libro')
print(note.get('1.0', 'end-1c'))
note.delete('1.0', tk.END)
print(len(note.get('1.0', 'end-1c')))
radice.mainloop()
```

```uscita
Chiamare Marco
Portare il libro
0
```

## Casella di spunta {#checkbutton}
sintassi: ttk.Checkbutton(genitore, text=testo, variable=variabile)
cosa: Si collega a una `BooleanVar`: la variabile vale `True` con la casella spuntata e `False` altrimenti.
cerca: checkbutton checkbox casella spunta booleano flag opzione variable onvalue offvalue
concetto: gui.casella-spunta
livello: base
vedi: tkinter.booleanvar

Con `onvalue` e `offvalue` puoi usare valori diversi da `True` e `False`.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
newsletter = tk.BooleanVar(value=False)
casella = ttk.Checkbutton(radice, text='Iscrivimi alla newsletter', variable=newsletter)
casella.pack(padx=20, pady=20)
casella.invoke()
print(newsletter.get())
casella.invoke()
print(newsletter.get())
radice.mainloop()
```

```uscita
True
False
```

## Scelta tra opzioni esclusive {#radiobutton}
sintassi: ttk.Radiobutton(genitore, text=testo, value=valore, variable=variabile)
cosa: I pulsanti di scelta con la stessa variabile sono esclusivi: scegliendone uno, la variabile prende il suo `value`.
cerca: radiobutton radio scelta singola esclusiva opzioni gruppo value variable
concetto: gui.scelta-singola
livello: base
vedi: tkinter.stringvar

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
gruppo = tk.StringVar(value='Famiglia')
scelte = [ttk.Radiobutton(radice, text=nome, value=nome, variable=gruppo)
          for nome in ('Famiglia', 'Amici', 'Lavoro')]
for scelta in scelte:
    scelta.pack(anchor='w', padx=20)
scelte[2].invoke()
print(gruppo.get())
radice.mainloop()
```

```uscita
Lavoro
```

## Menu a tendina con Combobox {#combobox}
sintassi: ttk.Combobox(genitore, values=elenco, state='readonly')
cosa: Un elenco a discesa. Con `state='readonly'` si può solo scegliere; senza, l’utente può anche scrivere. `get()` legge, `current()` dà la posizione.
cerca: combobox dropdown tendina select elenco a discesa values current set readonly
concetto: gui.menu-tendina
livello: base
vedi: tkinter.evento-combobox

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
citta = ttk.Combobox(radice, values=['Roma', 'Milano', 'Torino'], state='readonly')
citta.pack(padx=20, pady=20)
citta.current(1)
print(citta.get())
citta.set('Torino')
print(citta.current())
radice.mainloop()
```

```uscita
Milano
2
```

## Selettore numerico con Spinbox {#spinbox}
sintassi: ttk.Spinbox(genitore, from_=minimo, to=massimo, increment=passo)
cosa: Un campo numerico con le frecce su e giù. Il valore si legge come testo con `get()`.
cerca: spinbox numero frecce incremento from_ to quantità contatore spin
concetto: gui.selettore-numero
livello: base

`from_` ha il trattino basso perché `from` è una parola riservata di Python.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
quantita = ttk.Spinbox(radice, from_=1, to=10, increment=1, width=5)
quantita.pack(padx=20, pady=20)
quantita.set(3)
quantita.event_generate('<<Increment>>')
print(int(quantita.get()) * 2)
radice.mainloop()
```

```uscita
8
```

## Cursore con Scale {#scale}
sintassi: ttk.Scale(genitore, from_=minimo, to=massimo, orient='horizontal', command=funzione)
cosa: Un cursore da trascinare. `get()` restituisce un numero decimale e `command` riceve il valore come testo.
cerca: scale slider cursore volume range trascinare orient value valore
concetto: gui.cursore
livello: base
vedi: tkinter.intvar

Arrotonda con `round(cursore.get())` se ti serve un intero.

```python
import tkinter as tk
from tkinter import ttk

def mostra(valore):
    print('volume', valore)

radice = tk.Tk()
volume = ttk.Scale(radice, from_=0, to=100, orient='horizontal', command=mostra)
volume.pack(padx=20, pady=20)
volume.set(40)
print(round(volume.get()))
radice.mainloop()
```

```uscita
volume 40.0
40
```

## Barra di avanzamento {#progressbar}
sintassi: ttk.Progressbar(genitore, maximum=massimo, value=valore)
cosa: Mostra a che punto è un lavoro: si imposta `value` oppure si avanza con `step()`. Con `mode='indeterminate'` e `start()` scorre senza fine.
cerca: progressbar avanzamento progresso percentuale barra caricamento step indeterminate
concetto: gui.progresso
livello: base
vedi: tkinter.thread-queue

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
barra = ttk.Progressbar(radice, maximum=100, length=200)
barra.pack(padx=20, pady=20)
barra['value'] = 40
barra.step(10)
print(barra['value'])
radice.mainloop()
```

```uscita
50.0
```

## Mostrare un’immagine {#photoimage}
sintassi: tk.PhotoImage(file='logo.png'); ttk.Label(genitore, image=immagine)
cosa: `PhotoImage` legge PNG e GIF (o crea un’immagine vuota da riempire); la si mostra in un’etichetta o in un pulsante con `image=`.
cerca: immagine png gif photoimage logo icona label image put pyimage1 doesn't exist
concetto: gui.immagine
livello: medio
vedi: tkinter.canvas-immagine

Conserva un riferimento all’immagine (una variabile o un attributo): se Python la elimina, sparisce dalla finestra.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
immagine = tk.PhotoImage(width=60, height=30)
immagine.put('#2a7fff', to=(0, 0, 60, 30))
etichetta = ttk.Label(radice, image=immagine)
etichetta.image = immagine
etichetta.pack(padx=20, pady=20)
print(immagine.width(), immagine.height(), immagine.get(5, 5))
radice.mainloop()
```

```uscita
60 30 (42, 127, 255)
```

## Attivare e disattivare un widget {#stato-disabilitato}
sintassi: widget.state(['disabled']); widget.instate(['disabled'])
cosa: Nei widget `ttk` lo stato si cambia con `state()`: `'disabled'` lo blocca e `'!disabled'` lo riattiva. Nei widget classici si usa `config(state='disabled')`.
cerca: disabled disabilitare grigio bloccare abilitare enabled state instate normal readonly
livello: base

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
salva = ttk.Button(radice, text='Salva')
salva.pack(padx=20, pady=20)
salva.state(['disabled'])
print(salva.instate(['disabled']))
salva.state(['!disabled'])
print(salva.instate(['disabled']))
radice.mainloop()
```

```uscita
True
False
```

## Organizzare in schede con Notebook {#notebook}
sintassi: ttk.Notebook(genitore); schede.add(pagina, text=titolo)
cosa: Un contenitore a schede: ogni pagina è un `Frame` aggiunto con `add()`. `select()` cambia scheda e `index('current')` dice quale è aperta.
cerca: notebook tab schede pagine scheda tabs select add contenitore
concetto: gui.schede
livello: medio

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
schede = ttk.Notebook(radice)
elenco = ttk.Frame(schede)
dettagli = ttk.Frame(schede)
schede.add(elenco, text='Elenco')
schede.add(dettagli, text='Dettagli')
schede.pack(fill='both', expand=True)
schede.select(1)
print(schede.index('current'), schede.tab('current', 'text'))
radice.mainloop()
```

```uscita
1 Dettagli
```
