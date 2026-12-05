---
argomento: canvas
titolo: Disegnare con il Canvas
intro: Forme, testo, immagini, spostamenti ed eventi su un’area di disegno.
---

## Disegnare forme sul Canvas {#canvas-forme}
sintassi: area.create_rectangle(x1, y1, x2, y2, fill=…) · create_oval · create_line
cosa: `Canvas` è un’area di disegno. Ogni `create_…` aggiunge una forma e restituisce il suo numero; le coordinate partono dall’angolo in alto a sinistra.
cerca: canvas disegno rettangolo ovale cerchio linea create_rectangle create_oval create_line forme grafica
concetto: gui.disegno
livello: base
vedi: tkinter.canvas-sposta

Per un cerchio usa `create_oval` con un riquadro quadrato.

```python
import tkinter as tk

radice = tk.Tk()
area = tk.Canvas(radice, width=300, height=200, bg='white')
area.pack()
rettangolo = area.create_rectangle(20, 20, 120, 80, fill='lightblue', outline='navy')
ovale = area.create_oval(150, 20, 250, 80, fill='gold')
linea = area.create_line(20, 120, 280, 120, width=3, fill='gray')
print(rettangolo, ovale, linea, area.coords(rettangolo))
radice.mainloop()
```

```uscita
1 2 3 [20.0, 20.0, 120.0, 80.0]
```

## Scrivere un testo sul Canvas {#canvas-testo}
sintassi: area.create_text(x, y, text=…, font=(famiglia, punti), fill=colore)
cosa: Disegna un testo centrato sul punto indicato (cambia con `anchor`). Si modifica dopo con `itemconfig(id, text=…)`.
cerca: canvas testo scritta create_text font anchor etichetta disegnare lettere itemconfig
livello: base

```python
import tkinter as tk

radice = tk.Tk()
area = tk.Canvas(radice, width=300, height=100, bg='white')
area.pack()
titolo = area.create_text(150, 50, text='Rubrica', font=('Segoe UI', 18), fill='navy')
area.itemconfig(titolo, text='Rubrica 2027')
print(area.type(titolo), area.itemcget(titolo, 'text'))
radice.mainloop()
```

```uscita
text Rubrica 2027
```

## Mostrare un’immagine sul Canvas {#canvas-immagine}
sintassi: area.create_image(x, y, image=immagine, anchor='nw')
cosa: Mette una `PhotoImage` nel punto indicato; `anchor='nw'` fa coincidere il punto con l’angolo in alto a sinistra dell’immagine.
cerca: canvas immagine create_image PhotoImage png sfondo anchor nw sprite foto
concetto: gui.immagine
livello: medio
vedi: tkinter.photoimage

Tieni un riferimento alla `PhotoImage` (una variabile): altrimenti Python la elimina e sparisce.

```python
import tkinter as tk

radice = tk.Tk()
area = tk.Canvas(radice, width=200, height=100)
area.pack()
immagine = tk.PhotoImage(width=60, height=30)
immagine.put('#2a7fff', to=(0, 0, 60, 30))
elemento = area.create_image(10, 10, image=immagine, anchor='nw')
print(area.type(elemento), area.bbox(elemento))
radice.mainloop()
```

```uscita
image (10, 10, 70, 40)
```

## Spostare e modificare una forma {#canvas-sposta}
sintassi: area.move(id, dx, dy)  ·  area.coords(id, …)  ·  area.itemconfig(id, fill=…)
cosa: `move` sposta di una distanza, `coords` imposta le coordinate assolute e `itemconfig` cambia colore, bordo o testo.
cerca: canvas spostare muovere move coords itemconfig itemcget colore animazione posizione oggetto
livello: base

```python
import tkinter as tk

radice = tk.Tk()
area = tk.Canvas(radice, width=200, height=100)
area.pack()
quadrato = area.create_rectangle(10, 10, 50, 50, fill='red')
area.move(quadrato, 30, 20)
print(area.coords(quadrato))
area.itemconfig(quadrato, fill='green')
print(area.itemcget(quadrato, 'fill'))
radice.mainloop()
```

```uscita
[40.0, 30.0, 80.0, 70.0]
green
```

## Reagire ai clic su una forma {#canvas-eventi}
sintassi: area.tag_bind(id, '<Button-1>', funzione)
cosa: `tag_bind` collega un evento a una forma (o a un gruppo con lo stesso tag); `area.bind` reagisce a tutto il canvas. `find_overlapping` dice quali forme stanno in un punto.
cerca: canvas clic evento tag_bind bind forma oggetto cliccabile mouse find_closest trascinare
livello: medio
vedi: tkinter.bind

```python
import tkinter as tk

def clic(evento):
    print('clic sul quadrato', evento.x, evento.y)

radice = tk.Tk()
area = tk.Canvas(radice, width=200, height=100)
area.pack()
quadrato = area.create_rectangle(10, 10, 50, 50, fill='red')
area.tag_bind(quadrato, '<Button-1>', clic)
area.bind('<Button-1>', lambda evento: print('clic sul canvas'))
print(bool(area.tag_bind(quadrato, '<Button-1>')))
print(area.find_overlapping(30, 30, 30, 30) == (quadrato,))
radice.mainloop()
```

```uscita
True
True
```

## Raggruppare e cancellare con i tag {#canvas-tag}
sintassi: area.create_oval(…, tags='nome')  ·  area.find_withtag('nome')  ·  area.delete('nome')
cosa: Un tag è un’etichetta condivisa da più forme: con una sola chiamata le sposti, le colori o le cancelli. `delete('all')` svuota il canvas.
cerca: canvas tag tags gruppo find_withtag delete all cancellare pulire raggruppare oggetti
livello: medio

```python
import tkinter as tk

radice = tk.Tk()
area = tk.Canvas(radice, width=200, height=100)
area.pack()
for x in (20, 60, 100):
    area.create_oval(x, 20, x + 30, 50, tags='pallina')
area.create_rectangle(10, 80, 130, 95, tags='base')
print(len(area.find_withtag('pallina')))
area.delete('pallina')
print(len(area.find_all()))
radice.mainloop()
```

```uscita
3
1
```
