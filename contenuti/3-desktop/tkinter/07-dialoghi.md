---
argomento: dialoghi
titolo: Finestre di dialogo
intro: Messaggi, conferme, scelta di file e cartelle, domande semplici e finestre modali. Nelle prove i dialoghi non si aprono: una riga «[funzione] titolo: testo» ne prende il posto e risponde da sola.
---

## Mostrare un messaggio informativo {#messagebox-info}
sintassi: messagebox.showinfo(titolo, messaggio)
cosa: Apre una finestra con un messaggio e il pulsante OK; il programma aspetta che l’utente la chiuda.
cerca: messagebox showinfo messaggio informazione avviso popup alert finestra OK
concetto: web.messaggio-dialogo
livello: base
vedi: tkinter.messagebox-errore
uscita: varia

Il modulo va importato a parte: `from tkinter import messagebox`.

```python
import tkinter as tk
from tkinter import messagebox

radice = tk.Tk()
messagebox.showinfo('Rubrica', 'Contatto salvato')
print('messaggio chiuso')
radice.mainloop()
```

## Mostrare un avviso o un errore {#messagebox-errore}
sintassi: messagebox.showwarning(titolo, messaggio)  ·  messagebox.showerror(titolo, messaggio)
cosa: Come `showinfo`, ma con l’icona di avviso (triangolo) o di errore (croce rossa): scegli quella che dice la gravità.
cerca: showwarning showerror errore avviso icona messaggio validazione campo vuoto alert
livello: base
uscita: varia

```python
import tkinter as tk
from tkinter import messagebox

radice = tk.Tk()
nome = ''
if not nome.strip():
    messagebox.showwarning('Dati mancanti', 'Scrivi il nome del contatto')
messagebox.showerror('Errore', 'Impossibile aprire rubrica.db')
print('fatto')
radice.mainloop()
```

## Chiedere una conferma sì o no {#messagebox-conferma}
sintassi: messagebox.askyesno(titolo, domanda)
cosa: Restituisce `True` se l’utente sceglie Sì e `False` se sceglie No. Esistono anche `askokcancel`, `askretrycancel` e `askyesnocancel` (con `None` per Annulla).
cerca: askyesno conferma sì no elimina cancellare domanda askokcancel askyesnocancel dialogo
concetto: gui.conferma
livello: base
vedi: tkinter.chiusura-protocollo
uscita: varia

Per le azioni che non si possono annullare scrivi nel messaggio che cosa succede, non solo «Sei sicuro?».

```python
import tkinter as tk
from tkinter import messagebox

radice = tk.Tk()
if messagebox.askyesno('Elimina', 'Eliminare Anna Bianchi dalla rubrica?'):
    print('contatto eliminato')
else:
    print('annullato')
radice.mainloop()
```

## Scegliere un file da aprire {#filedialog-apri}
sintassi: filedialog.askopenfilename(title=…, filetypes=[(nome, modello)])
cosa: Apre la finestra di scelta del file e restituisce il percorso scelto, oppure una stringa vuota se l’utente annulla.
cerca: filedialog askopenfilename aprire file scegliere percorso filetypes csv sfoglia open
concetto: web.dialogo-file
livello: base
vedi: tkinter.filedialog-salva
uscita: varia

Controlla sempre che il risultato non sia vuoto prima di aprire il file. Per più file usa `askopenfilenames`.

```python
import tkinter as tk
from tkinter import filedialog

radice = tk.Tk()
percorso = filedialog.askopenfilename(
    title='Apri la rubrica',
    filetypes=[('File CSV', '*.csv'), ('Tutti i file', '*.*')])
if percorso:
    print('Apro', percorso)
else:
    print('Nessun file scelto')
radice.mainloop()
```

## Scegliere dove salvare un file {#filedialog-salva}
sintassi: filedialog.asksaveasfilename(defaultextension='.csv', initialfile=nome)
cosa: Apre la finestra «Salva con nome»; restituisce il percorso scelto (con l’estensione predefinita aggiunta) o una stringa vuota se si annulla.
cerca: asksaveasfilename salva con nome save as percorso esporta defaultextension initialfile
concetto: web.dialogo-salva
livello: base
vedi: tkinter.filedialog-apri
uscita: varia

Se il file esiste, il sistema chiede da solo la conferma di sovrascrittura.

```python
import tkinter as tk
from tkinter import filedialog

radice = tk.Tk()
percorso = filedialog.asksaveasfilename(
    defaultextension='.csv',
    initialfile='rubrica.csv',
    filetypes=[('File CSV', '*.csv')])
print('Salvo in', percorso if percorso else 'nessun file')
radice.mainloop()
```

## Scegliere una cartella {#filedialog-cartella}
sintassi: filedialog.askdirectory(title=…, initialdir=…)
cosa: Apre la finestra di scelta della cartella e restituisce il suo percorso, oppure una stringa vuota se l’utente annulla.
cerca: askdirectory cartella directory scegliere percorso sfoglia folder initialdir
livello: base
uscita: varia

```python
import tkinter as tk
from tkinter import filedialog

radice = tk.Tk()
cartella = filedialog.askdirectory(title='Cartella dei backup')
if cartella:
    print('Backup in', cartella)
radice.mainloop()
```

## Chiedere un dato con simpledialog {#simpledialog}
sintassi: simpledialog.askstring(titolo, domanda)  ·  simpledialog.askinteger(…)
cosa: Una piccola finestra con un solo campo: restituisce il testo (o il numero con `askinteger`, `askfloat`) oppure `None` se l’utente annulla.
cerca: simpledialog askstring askinteger askfloat input chiedere valore prompt nome numero
livello: base
uscita: varia

Per più campi costruisci un `Toplevel` tuo: `simpledialog` ne gestisce uno solo.

```python
import tkinter as tk
from tkinter import simpledialog

radice = tk.Tk()
nome = simpledialog.askstring('Nuovo gruppo', 'Come si chiama il gruppo?')
if nome is not None:
    print('Creo il gruppo', nome)
radice.mainloop()
```

## Finestra modale con Toplevel {#toplevel-modale}
sintassi: finestra = tk.Toplevel(radice); finestra.grab_set(); radice.wait_window(finestra)
cosa: `grab_set()` impedisce di usare la finestra principale finché il dialogo è aperto; `wait_window()` ferma il codice fino alla sua chiusura.
cerca: toplevel modale modal grab_set wait_window transient dialogo finestra secondaria popup
concetto: gui.dialogo-personalizzato
livello: medio
vedi: tkinter.ricetta-accesso

`transient(radice)` tiene il dialogo sopra la finestra principale. Le righe con `insert` e `after` simulano l’utente che scrive e preme OK.

```python
import tkinter as tk
from tkinter import ttk

radice = tk.Tk()
finestra = tk.Toplevel(radice)
finestra.transient(radice)
campo = ttk.Entry(finestra)
campo.pack(padx=10, pady=10)
ok = ttk.Button(finestra, text='OK', command=finestra.destroy)
ok.pack(pady=(0, 10))
finestra.grab_set()
campo.insert(0, 'Anna Bianchi')
finestra.after(50, ok.invoke)
radice.wait_window(finestra)
print('dialogo chiuso')
```

```uscita
dialogo chiuso
```
