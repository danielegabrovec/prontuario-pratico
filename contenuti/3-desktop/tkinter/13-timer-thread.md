---
argomento: timer-thread
titolo: Timer e lavori lunghi
intro: Eseguire codice dopo un ritardo o a intervalli, e spostare i lavori lunghi in un thread senza bloccare la finestra.
---

## Eseguire un’azione dopo un ritardo {#after}
sintassi: radice.after(millisecondi, funzione)
cosa: Chiama la funzione una sola volta dopo il tempo indicato, senza bloccare la finestra. Restituisce un identificatore che serve per annullare.
cerca: after timer ritardo delay setTimeout attendere millisecondi dopo posticipare tkinter
concetto: asincrono.ritardo
livello: base
vedi: tkinter.after-ripeti, tkinter.after-cancel

Mai `time.sleep()` nel codice della finestra: ferma l’interfaccia, usa `after`. Il `destroy()` nella funzione chiude la finestra e fa terminare l’esempio.

```python
import tkinter as tk

def saluta():
    print('Sono passati 100 ms')
    radice.destroy()

radice = tk.Tk()
radice.after(100, saluta)
radice.mainloop()
```

```uscita
Sono passati 100 ms
```

## Ripetere un’azione a intervalli {#after-ripeti}
sintassi: def tic(): …; radice.after(1000, tic)
cosa: `after` non si ripete da solo: la funzione si richiama da sé con un nuovo `after` finché serve. È il modo di fare orologi e conti alla rovescia.
cerca: timer ripetere intervallo conto alla rovescia countdown orologio setInterval ogni secondo
concetto: web.timer
livello: base
vedi: tkinter.ricetta-conto-rovescia

Qui l’intervallo è di 100 ms per brevità: per un secondo vero scrivi `1000`.

```python
import tkinter as tk

def tic():
    print('mancano', mancanti[0])
    if mancanti[0] == 0:
        radice.destroy()
    else:
        mancanti[0] -= 1
        radice.after(100, tic)

mancanti = [3]
radice = tk.Tk()
tic()
radice.mainloop()
```

```uscita
mancano 3
mancano 2
mancano 1
mancano 0
```

## Annullare un timer con after_cancel {#after-cancel}
sintassi: id = radice.after(ms, f); radice.after_cancel(id)
cosa: `after_cancel` ferma un `after` non ancora scattato. Conserva l’identificatore restituito da `after` per poterlo fare, per esempio in un pulsante Stop.
cerca: after_cancel annullare fermare timer stop interrompere clearTimeout identificatore annulla
concetto: asincrono.annulla
livello: base

Annullare un timer già scattato non dà errore. La riga con `after(300, radice.destroy)` serve solo a chiudere l’esempio.

```python
import tkinter as tk

radice = tk.Tk()
timer = radice.after(200, lambda: print('scaduto'))
radice.after_cancel(timer)
print('annullato')
radice.after(300, radice.destroy)
radice.mainloop()
```

```uscita
annullato
```

## Lavoro lungo in un thread con queue {#thread-queue}
sintassi: threading.Thread(target=f, daemon=True).start(); coda.get_nowait()
cosa: Il lavoro lungo gira in un thread che mette i risultati in una `queue.Queue`; la finestra li legge a intervalli con `after`. Così l’interfaccia non si blocca.
cerca: thread queue lavoro lungo main thread is not in main loop Tcl_AsyncDelete
concetto: gui.lavoro-lungo
livello: medio
vedi: tkinter.progressbar, tkinter.ricetta-avanzamento, py.thread-queue

Non toccare i widget dal thread: Tkinter non è thread-safe e risponde con errori come «main thread is not in main loop» o «Tcl_AsyncDelete». Il thread scrive nella coda, solo la finestra legge.

```python
import queue
import threading
import tkinter as tk

def controlla():
    try:
        print('risultato', coda.get_nowait())
    except queue.Empty:
        radice.after(50, controlla)

radice = tk.Tk()
coda = queue.Queue()
threading.Thread(target=lambda: coda.put(sum(range(1_000_000))), daemon=True).start()
controlla()
radice.mainloop()
```

```uscita
risultato 499999500000
```

## Animare una forma con after {#after-animazione}
sintassi: area.move(forma, dx, dy); radice.after(ms, muovi)
cosa: Un’animazione è un piccolo passo ripetuto: sposta la forma di pochi pixel, poi richiama la funzione con `after` (20 ms danno circa 50 fotogrammi al secondo).
cerca: animazione animare canvas movimento palla frame after move timer gioco scorrere
concetto: gui.disegno
livello: medio
vedi: tkinter.canvas-sposta

```python
import tkinter as tk

def muovi():
    if area.coords(palla)[2] < 290:
        area.move(palla, 10, 0)
        radice.after(20, muovi)
    else:
        print('arrivata a', area.coords(palla)[2])

radice = tk.Tk()
area = tk.Canvas(radice, width=300, height=100)
area.pack()
palla = area.create_oval(10, 40, 30, 60, fill='red')
muovi()
radice.mainloop()
```

```uscita
arrivata a 290.0
```
