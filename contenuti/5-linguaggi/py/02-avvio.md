---
argomento: avvio
titolo: Avvio ed esecuzione
intro: Come si esegue un programma Python, come si stampa e come si scrive codice leggibile.
---

## Eseguire uno script {#avvio-script}
sintassi: python file.py
cosa: Avvia l’interprete su un file `.py`: legge il codice dall’alto in basso e lo esegue.
cerca: run lanciare programma interprete python3 py launcher terminale esecuzione
concetto: avvio.eseguire
livello: base
prova: sintassi

Su Windows il comando `py file.py` sceglie la versione installata; su Linux e macOS di solito si scrive `python3`.

```bash
python app.py
python3 app.py
py app.py
```

## Provare il codice nel REPL {#avvio-repl}
sintassi: python
cosa: Senza nome di file apre la console interattiva: scrivi un’istruzione, premi Invio e vedi subito il risultato.
cerca: repl console interattiva prompt shell interprete provare quit exit idle
concetto: avvio.interattivo
livello: base
prova: fermo

Per uscire scrivi `exit()` oppure premi Ctrl+Z e Invio (Windows) o Ctrl+D (Linux e macOS).

```text
$ python
>>> 2 ** 10
1024
>>> nome = 'Anna'
>>> nome.upper()
'ANNA'
>>> exit()
```

## Scrivere il punto di ingresso del programma {#avvio-main}
sintassi: if __name__ == '__main__':
cosa: Il blocco gira solo quando il file è eseguito direttamente, non quando un altro file lo importa.
cerca: main entry point name dunder modulo import funzione principale script
concetto: avvio.punto-ingresso
livello: base

Metti la logica in una funzione `main()` e chiamala solo dentro questo `if`: il file resta riusabile come modulo.

```python
def main():
    print('Programma avviato')

if __name__ == '__main__':
    main()
```

```uscita
Programma avviato
```

## Stampare un messaggio {#avvio-print}
sintassi: print(valore, valore, …)
cosa: Scrive i valori sullo schermo separati da uno spazio e va a capo; converte da solo i numeri in testo.
cerca: stampare output console hello world mostrare a video stdout
concetto: avvio.ciao-mondo
livello: base

```python
print('Ciao, Anna!')
print('Contatti:', 3, 'di', 8)
```

```uscita
Ciao, Anna!
Contatti: 3 di 8
```

## Cambiare separatore e fine riga di print {#avvio-print-sep-end}
sintassi: print(…, sep=' ', end='\n')
cosa: `sep` decide che cosa va tra i valori, `end` che cosa va dopo l’ultimo: con `end=''` non si va a capo.
cerca: print sep end separatore a capo newline stessa riga senza invio
livello: base

```python
print('a', 'b', 'c', sep='-')
print('Caricamento', end='...')
print('fatto')
```

```uscita
a-b-c
Caricamento...fatto
```

## Stampare sull’errore standard {#avvio-stderr}
sintassi: print(valore, file=sys.stderr)
cosa: Scrive un messaggio sul flusso degli errori, separato dall’output normale: si può filtrare o salvare a parte.
cerca: stderr errore standard avviso log print file sys redirect 2>
concetto: avvio.stampa-errore
livello: medio

```python
import sys

print('Avviso: file non trovato', file=sys.stderr)
print('Questo va su stdout')
```

```uscita
Questo va su stdout
```

## Leggere una riga dalla tastiera {#avvio-input}
sintassi: input('domanda')
cosa: Mostra la domanda, aspetta che l’utente scriva e prema Invio, poi restituisce quello che ha scritto come testo.
cerca: input tastiera utente leggere riga stdin console chiedere dato raw_input scanf
concetto: avvio.leggi-input
livello: base
prova: fermo

Il risultato è sempre un `str`: per un numero scrivi `int(input('Età: '))`.

```python
nome = input('Come ti chiami? ')
print(f'Ciao, {nome}!')
```

## Scrivere un commento {#avvio-commento}
sintassi: # testo
cosa: Tutto ciò che segue `#` fino a fine riga è ignorato dall’interprete e serve a spiegare il codice.
cerca: commenti hash cancelletto annotare disattivare riga note
concetto: avvio.commento
livello: base

Non esistono commenti su più righe: si mette un `#` all’inizio di ogni riga.

```python
# totale dei contatti nella rubrica
totale = 8  # commento a fine riga
print(totale)
```

```uscita
8
```

## Documentare una funzione con una docstring {#avvio-docstring}
sintassi: """Descrizione."""
cosa: Una stringa messa come prima riga di funzione, classe o modulo diventa la sua documentazione, leggibile anche a runtime.
cerca: docstring documentazione help __doc__ triple virgolette descrizione commento doc
concetto: avvio.doc-commento
livello: base

La documentazione si legge con `help(area)` nel REPL e compare negli editor al passaggio del mouse.

```python
def area(base, altezza):
    """Calcola l'area di un rettangolo."""
    return base * altezza

print(area.__doc__)
```

```uscita
Calcola l'area di un rettangolo.
```

## Scrivere codice secondo PEP 8 {#avvio-pep8}
sintassi: snake_case · CamelCase · MAIUSCOLO · 4 spazi
cosa: Lo stile ufficiale: nomi di variabili e funzioni in `snake_case`, classi in `CamelCase`, costanti in maiuscolo, 4 spazi per livello.
cerca: pep8 stile convenzioni nomi formattazione indentazione lint ruff black flake8
livello: base

Due righe vuote tra funzioni e classi di primo livello, righe di al massimo 79-99 caratteri. Strumenti come `ruff` e `black` applicano le regole da soli.

```python
MAX_TENTATIVI = 3


def calcola_totale(prezzi, sconto=0):
    return sum(prezzi) - sconto


class CarrelloSpesa:
    pass


print(calcola_totale([10, 20], sconto=5), MAX_TENTATIVI)
```

```uscita
25 3
```

## Eseguire un modulo con python -m {#avvio-python-m}
sintassi: python -m modulo argomenti
cosa: Avvia un modulo della libreria standard o installato come se fosse un programma, trovandolo da solo nei percorsi di Python.
cerca: python -m modulo json.tool http.server venv pip unittest eseguire libreria
livello: base
prova: sintassi

Con `python -m pip` sei sicuro di usare il `pip` dello stesso Python che esegue il comando.

```bash
echo '{"nome": "Anna"}' | python -m json.tool
python -m venv .venv
python -m http.server 8000
```

## Leggere gli argomenti del programma {#avvio-argv}
sintassi: sys.argv
cosa: Lista dei testi scritti dopo il nome dello script; l’elemento 0 è il nome dello script stesso.
cerca: argv argomenti riga di comando parametri sys argparse command line
concetto: avvio.argomenti
livello: base
vedi: py.argparse-base

Con `python app.py Anna 3` la lista `sys.argv[1:]` vale `['Anna', '3']`. Per opzioni con nome e guida automatica usa `argparse`.

```python
import sys

argomenti = sys.argv[1:]
print(argomenti)
print(len(argomenti))
```

```uscita
[]
0
```

## Terminare il programma {#avvio-esci}
sintassi: sys.exit(codice)
cosa: Interrompe subito il programma; il codice 0 significa successo, un altro numero segnala un errore al sistema.
cerca: exit uscire fermare codice di uscita SystemExit quit termina
concetto: processo.esci
livello: base

```python
import sys

print('Fine del programma')
sys.exit(0)
print('Questa riga non viene eseguita')
```

```uscita
Fine del programma
```

## Controllare la versione di Python {#avvio-versione}
sintassi: sys.version_info >= (3, 10)
cosa: Confronta la versione in uso con una tupla: utile per rifiutare un interprete troppo vecchio.
cerca: versione python version sys.version_info compatibilità minimo interprete
livello: medio

Dal terminale: `python --version`.

```python
import sys

if sys.version_info < (3, 10):
    raise SystemExit('Serve Python 3.10 o più recente')
print('Versione adatta')
```

```uscita
Versione adatta
```
