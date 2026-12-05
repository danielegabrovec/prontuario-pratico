---
argomento: collezioni
titolo: Liste di prova
intro: Voci che coprono tutta la grammatica del contratto.
---

## Ordinare una copia {#ordina-copia}
sintassi: sorted(iterabile, key=funzione, reverse=False)
cosa: Restituisce una **nuova** lista ordinata con `sorted`; vedi la [guida](https://docs.python.org/3/howto/sorting.html) e non <b>questa</b> [pagina](http://example.com).
cerca: sort ordine alfabetico ordinamento key lambda
concetto: lista.ordina
livello: medio
vedi: py.leggi-file, js.ordina-copia
da: Python 3.8
ex: Prontuario-Linguaggi/python.md#12

Con `key=str.casefold` ignora maiuscole e minuscole.
La lista originale non cambia.

```python
nomi = ['Zoe', 'anna', 'Marco']
print(sorted(nomi, key=str.casefold))
```

```uscita
['anna', 'Marco', 'Zoe']
```

## Mostrare un blocco di codice {#blocco-markdown}
cosa: Un testo che contiene a sua volta tre apici inversi, recintato con quattro tilde.
cerca: markdown recinto tilde fence backtick
prova: doc

~~~~text
Esempio di blocco:
```python
print('ciao')
```
~~~~

## Leggere un file intero {#leggi-file}
sintassi: open(percorso).read()
cosa: Legge tutto il contenuto di un file di testo in una stringa.
cerca: file leggere read contenuto testo open
concetto: file.leggi-tutto

```bash prepara
printf 'Anna\nMarco\n' > contatti.txt
```

```python
with open('contatti.txt', encoding='utf-8') as f:
    print(f.read().split())
```

```uscita
['Anna', 'Marco']
```

## Scegliere a caso {#scegli-caso}
sintassi: random.choice(sequenza)
cosa: Restituisce un elemento a caso della sequenza; l’uscita cambia a ogni esecuzione.
cerca: random casuale caso choice estrarre sorteggio
concetto: lista.nuova-cosa
livello: avanzato
uscita: varia
atteso: errore

```python
import random
print(random.choice([]))
```

## Cancellare una cartella {#cancella-cartella}
cosa: Elimina una cartella con tutto quello che contiene: da non eseguire alla leggera.
cerca: rmtree cancellare eliminare cartella directory
prova: fermo

```python
import shutil
shutil.rmtree('vecchia')
```
