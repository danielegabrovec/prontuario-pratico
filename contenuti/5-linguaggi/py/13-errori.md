---
argomento: errori
titolo: Errori ed eccezioni
intro: try/except/else/finally, raise, raise from, eccezioni proprie, ExceptionGroup, assert e suppress.
---

## Gestire un errore con try/except {#eccezione-cattura}
sintassi: try: … except TipoEccezione: …
cosa: Se il codice nel `try` solleva l’eccezione indicata, l’esecuzione salta all’`except`; dopo il blocco il programma continua.
cerca: exception eccezione catturare intercettare gestire errore try catch
concetto: errore.cattura
livello: base
vedi: py.eccezione-tipi, py.eccezione-finally

Indica sempre il tipo: un `except:` nudo cattura anche Ctrl+C e nasconde i bug.

```python
try:
    risultato = 10 / int('0')
    print(risultato)
except ZeroDivisionError:
    print('divisione per zero')
print('il programma continua')
```

```uscita
divisione per zero
il programma continua
```

## Gestire tipi di errore diversi {#eccezione-tipi}
sintassi: except TipoA: … except (TipoB, TipoC): …
cosa: Più blocchi `except` in fila gestiscono tipi diversi, vale il primo che corrisponde; una tupla di tipi li tratta allo stesso modo.
cerca: multiple except più eccezioni tupla ordine specifico ValueError
concetto: errore.tipo-specifico
livello: base
vedi: py.eccezione-cattura

I tipi più specifici vanno prima di quelli generici come `Exception`.

```python
for testo in ['10', 'x', '0']:
    try:
        print(100 // int(testo))
    except ValueError:
        print(f'{testo!r} non è un numero')
    except (ZeroDivisionError, OverflowError):
        print('divisione impossibile')
```

```uscita
10
'x' non è un numero
divisione impossibile
```

## Riconoscere le eccezioni più comuni {#eccezione-tipi-comuni}
cosa: Gli errori di tutti i giorni hanno un tipo preciso: `IndexError`, `KeyError`, `ValueError`, `ZeroDivisionError`, `AttributeError`, `TypeError`, `NameError`.
cerca: IndexError KeyError AttributeError TypeError NameError UnboundLocalError IndentationError SyntaxError elenco errori
livello: base
vedi: py.eccezione-tipi

Tutte derivano da `Exception`, quindi `except Exception` le prende tutte (usalo solo ai bordi del programma). `SyntaxError` e `IndentationError` si vedono prima di eseguire il file e non si catturano nello stesso file.

```python
prove = [lambda: [][0], lambda: {}['k'], lambda: int('x'), lambda: 1 / 0,
         lambda: None.nome, lambda: 'a' + 1, lambda: nome_mancante]
for prova in prove:
    try:
        prova()
    except Exception as errore:
        print(type(errore).__name__)
```

```uscita
IndexError
KeyError
ValueError
ZeroDivisionError
AttributeError
TypeError
NameError
```

## Eseguire codice solo se non ci sono errori {#eccezione-else}
sintassi: try: … except …: … else: …
cosa: Il blocco `else` gira solo se il `try` è finito senza eccezioni; tiene separato il codice che può fallire da quello che dipende dal successo.
cerca: try except else successo nessun errore blocco
livello: medio
vedi: py.eccezione-finally

```python
for testo in ['42', 'abc']:
    try:
        eta = int(testo)
    except ValueError:
        print(f'{testo}: non valido')
    else:
        print(f'{testo}: età letta {eta}')
```

```uscita
42: età letta 42
abc: non valido
```

## Eseguire sempre una pulizia con finally {#eccezione-finally}
sintassi: try: … finally: …
cosa: Il blocco `finally` gira sempre: dopo un successo, dopo un errore e anche se il `try` esce con `return`.
cerca: cleanup chiudere risorsa sempre pulizia try finally
concetto: errore.finalmente
livello: base
vedi: py.eccezione-risorsa

Per file e connessioni di solito è meglio `with`.

```python
def leggi(valore):
    try:
        return int(valore)
    except ValueError:
        return -1
    finally:
        print('pulizia')

print(leggi('7'))
print(leggi('x'))
```

```uscita
pulizia
7
pulizia
-1
```

## Sollevare un’eccezione {#eccezione-lancia}
sintassi: raise TipoEccezione('messaggio')
cosa: `raise` interrompe la funzione e segnala il problema a chi l’ha chiamata, con un tipo e un messaggio.
cerca: throw lanciare sollevare errore raise ValueError validare argomenti
concetto: errore.lancia
livello: base
vedi: py.eccezione-personalizzata, py.errore-riprova

Scegli il tipo che descrive il problema: `ValueError` per un valore sbagliato, `TypeError` per un tipo sbagliato.

```python
def imposta_eta(eta):
    if eta < 0:
        raise ValueError(f'età negativa: {eta}')
    return eta

try:
    imposta_eta(-5)
except ValueError as errore:
    print(f'errore: {errore}')
```

```uscita
errore: età negativa: -5
```

## Rilanciare un’eccezione {#eccezione-rilancia}
sintassi: except Tipo: … raise
cosa: Un `raise` senza argomenti, dentro un `except`, rimanda la stessa eccezione al chiamante dopo aver fatto qualcosa (per esempio registrarla).
cerca: rethrow rilancio propagare passare chiamante re-raise
concetto: errore.propaga
livello: medio
vedi: py.eccezione-causa

```python
def leggi_numero(testo):
    try:
        return int(testo)
    except ValueError:
        print('registro l’errore')
        raise

try:
    leggi_numero('x')
except ValueError as errore:
    print('il chiamante riceve:', errore)
```

```uscita
registro l’errore
il chiamante riceve: invalid literal for int() with base 10: 'x'
```

## Collegare un errore alla sua causa {#eccezione-causa}
sintassi: raise NuovoErrore('messaggio') from errore
cosa: `raise … from` trasforma un errore tecnico in uno del tuo dominio conservando l’originale in `__cause__`.
cerca: raise from chain causa concatenare eccezioni __cause__ wrap incapsulare
concetto: errore.causa
livello: medio
vedi: py.eccezione-rilancia

Con `from None` nascondi la causa dal traceback.

```python
class ErroreRubrica(Exception):
    pass

def carica(testo):
    try:
        return int(testo)
    except ValueError as errore:
        raise ErroreRubrica('telefono non valido') from errore

try:
    carica('abc')
except ErroreRubrica as errore:
    print(errore, '<-', repr(errore.__cause__))
```

```uscita
telefono non valido <- ValueError("invalid literal for int() with base 10: 'abc'")
```

## Leggere il messaggio di un errore {#eccezione-messaggio}
sintassi: except Tipo as errore: str(errore), errore.args
cosa: Con `as` ottieni l’oggetto eccezione: `str(errore)` è il messaggio, `errore.args` la tupla degli argomenti, `type(errore)` la classe.
cerca: message args str exception nome tipo as errore
concetto: errore.messaggio
livello: base

Fuori dal blocco `except` il nome dopo `as` viene cancellato.

```python
try:
    int('x')
except ValueError as errore:
    print(type(errore).__name__)
    print(errore)
    print(errore.args)
```

```uscita
ValueError
invalid literal for int() with base 10: 'x'
("invalid literal for int() with base 10: 'x'",)
```

## Ottenere la traccia dell’errore {#eccezione-traccia}
sintassi: traceback.format_exc()  /  traceback.print_exc()
cosa: Il modulo `traceback` restituisce lo stack delle chiamate come testo; `print_exc()` lo scrive subito sull’errore standard.
cerca: traceback stack trace stack format_exc print_exc log chiamate
concetto: errore.traccia
livello: medio
vedi: py.logging-eccezione

Nei log usa `logging.exception(…)`, che aggiunge la traccia da solo.

```python
import traceback

def dividi(a, b):
    return a / b

try:
    dividi(1, 0)
except ZeroDivisionError:
    testo = traceback.format_exc()
    print(testo.splitlines()[-1])
    print(len(testo.splitlines()) > 3)
```

```uscita
ZeroDivisionError: division by zero
True
```

## Definire un’eccezione personalizzata {#eccezione-personalizzata}
sintassi: class MioErrore(Exception): …
cosa: Una classe che deriva da `Exception` (o da un tipo più preciso) dà un nome al tuo errore e può portare dati in più.
cerca: custom exception eccezione propria classe errore derivare Exception
concetto: errore.personalizzato
livello: base
vedi: py.eccezione-lancia

Derivare da `LookupError` permette di catturarla anche come errore di ricerca generico.

```python
class ContattoNonTrovato(LookupError):
    def __init__(self, nome):
        super().__init__(f'contatto {nome} non trovato')
        self.nome = nome

try:
    raise ContattoNonTrovato('Luca')
except LookupError as errore:
    print(errore, '|', errore.nome)
```

```uscita
contatto Luca non trovato | Luca
```

## Raccogliere più errori con ExceptionGroup {#eccezione-gruppo}
sintassi: raise ExceptionGroup('msg', [errori])  …  except* Tipo:
cosa: `ExceptionGroup` impacchetta più errori in uno solo; `except*` ne estrae quelli di un tipo, e gli altri restano da gestire.
cerca: exceptiongroup except* aggregate più errori insieme asyncio taskgroup
concetto: errore.aggrega
livello: avanzato
da: Python 3.11
vedi: py.asyncio-taskgroup-errori

Lo producono soprattutto `asyncio.TaskGroup` e le validazioni che raccolgono tutti i problemi prima di fallire.

```python
def controlla(valori):
    errori = []
    for v in valori:
        if not isinstance(v, int):
            errori.append(TypeError(f'{v!r} non è un intero'))
    if errori:
        raise ExceptionGroup('valori non validi', errori)

try:
    controlla([1, 'a', 2.5])
except* TypeError as gruppo:
    for errore in gruppo.exceptions:
        print(errore)
```

```uscita
'a' non è un intero
2.5 non è un intero
```

## Aggiungere una nota a un’eccezione {#eccezione-nota}
sintassi: errore.add_note('testo')
cosa: `add_note` allega informazioni in più a un’eccezione già esistente, senza cambiarne il tipo; compaiono nel traceback e in `__notes__`.
cerca: add_note __notes__ contesto informazioni aggiuntive errore
livello: avanzato
da: Python 3.11

```python
try:
    try:
        int('x')
    except ValueError as errore:
        errore.add_note('letto dalla rubrica, riga 3')
        raise
except ValueError as errore:
    print(errore.__notes__)
```

```uscita
['letto dalla rubrica, riga 3']
```

## Verificare una condizione con assert {#eccezione-assert}
sintassi: assert condizione, 'messaggio'
cosa: `assert` solleva `AssertionError` se la condizione è falsa; serve a controllare ipotesi interne, non i dati degli utenti.
cerca: assert asserzione precondizione AssertionError controllo interno
livello: base

Con `python -O` gli `assert` vengono ignorati: non usarli per validare l’input.

```python
def media(voti):
    assert len(voti) > 0, 'serve almeno un voto'
    return sum(voti) / len(voti)

print(media([6, 8]))
try:
    media([])
except AssertionError as errore:
    print('assert:', errore)
```

```uscita
7.0
assert: serve almeno un voto
```

## Ignorare un errore atteso con suppress {#eccezione-suppress}
sintassi: with contextlib.suppress(Tipo): …
cosa: `suppress` esegue il blocco e ignora in silenzio l’eccezione indicata; è più corto di un `try/except … pass`.
cerca: suppress contextlib ignorare errore pass silenzioso FileNotFoundError
livello: medio
vedi: py.eccezione-cattura

Quando l’eccezione scatta, il resto del blocco `with` viene saltato.

```python
import os
from contextlib import suppress

with suppress(FileNotFoundError):
    os.remove('non-esiste.tmp')
    print('non arrivo qui')
print('nessun errore')
```

```uscita
nessun errore
```

## Chiudere una risorsa con with {#eccezione-risorsa}
sintassi: with apri() as risorsa: …
cosa: `with` chiude la risorsa alla fine del blocco, anche se dentro c’è un errore: file, connessioni, lock.
cerca: with context manager risorsa chiudere automatico close enter exit
concetto: errore.risorsa
livello: base
vedi: py.decoratore-contesto-classe, py.eccezione-finally

```python
import io

with io.StringIO() as buffer:
    buffer.write('ciao')
    print(buffer.getvalue())
print(buffer.closed)
```

```uscita
ciao
True
```

## Riprovare un’operazione che fallisce {#errore-riprova}
sintassi: for tentativo in range(n): try: … except Errore: time.sleep(attesa)
cosa: Un ciclo ripete l’operazione fino a un massimo di tentativi, con una pausa che cresce a ogni errore; all’ultimo tentativo l’errore viene rilanciato.
cerca: retry riprovare tentativi backoff errore temporaneo rete timeout ripetere
concetto: asincrono.riprova
livello: medio
vedi: py.eccezione-rilancia, py.data-pausa

Riprova solo gli errori temporanei (rete, timeout): ripetere un errore di logica non lo risolve.

```python prepara
errori = [ConnectionError('rete assente')] * 2

def scarica():
    if errori:
        raise errori.pop()
    return 'scaricato'
```

```python
import time

def riprova(funzione, tentativi=3):
    for numero in range(1, tentativi + 1):
        try:
            return funzione()
        except ConnectionError as errore:
            if numero == tentativi:
                raise
            print(f'tentativo {numero}: {errore}')
            time.sleep(0.01 * numero)

print(riprova(scarica))
```

```uscita
tentativo 1: rete assente
tentativo 2: rete assente
scaricato
```
