---
argomento: condizioni
titolo: Condizioni
intro: if, elif, else, i valori veri e falsi e il costrutto match con i suoi pattern.
---

## Eseguire codice solo se una condizione è vera {#cond-if}
sintassi: if condizione:
cosa: Il blocco rientrato sotto `if` viene eseguito solo quando la condizione vale `True`; l’indentazione fa parte della sintassi.
cerca: if se condizione blocco indentazione IndentationError expected indented block controllo
concetto: condizione.se
livello: base

Non servono parentesi attorno alla condizione, ma serve il `:` finale.

```python
eta = 20
if eta >= 18:
    print('Maggiorenne')
print('Fine')
```

```uscita
Maggiorenne
Fine
```

## Scegliere tra due strade con if e else {#cond-if-else}
sintassi: if condizione: … else: …
cosa: Se la condizione è vera esegue il primo blocco, altrimenti il blocco di `else`.
cerca: else altrimenti due strade alternativa se non binario scelta
concetto: condizione.se-altrimenti
livello: base

```python
eta = 16
if eta >= 18:
    print('Può entrare')
else:
    print('Ingresso vietato')
```

```uscita
Ingresso vietato
```

## Scegliere tra più condizioni con elif {#cond-elif}
sintassi: if a: … elif b: … else: …
cosa: Le condizioni sono provate in ordine e si esegue solo il primo blocco che risulta vero; `else` raccoglie tutto il resto.
cerca: elif else if catena più condizioni scala voti fasce ordine controllo
concetto: condizione.catena
livello: base

Metti per prima la condizione più restrittiva: appena una è vera, le successive non vengono guardate.

```python
voto = 7
if voto >= 9:
    giudizio = 'ottimo'
elif voto >= 6:
    giudizio = 'sufficiente'
else:
    giudizio = 'insufficiente'
print(giudizio)
```

```uscita
sufficiente
```

## Sapere quali valori contano come veri o falsi {#cond-veri-falsi}
sintassi: if valore: · bool(valore)
cosa: Falsi sono `False`, `None`, `0`, `0.0`, il testo vuoto e le collezioni vuote; tutto il resto è vero.
cerca: truthy falsy vero falso bool lista vuota zero None condizione implicita
livello: base

Per controllare se una lista ha elementi scrivi `if lista:`, non `if len(lista) > 0:`.

```python
for v in [0, 1, '', 'a', [], [0], None, 0.0]:
    print(repr(v), bool(v))
```

```uscita
0 False
1 True
'' False
'a' True
[] False
[0] True
None False
0.0 False
```

## Controllare più valori con in {#cond-in}
sintassi: if valore in (a, b, c):
cosa: Evita una catena di `or`: controlla se il valore è uno di quelli elencati in una tupla, lista o insieme.
cerca: in tupla più valori uno tra or lista scelte appartenenza condizione breve
livello: base
vedi: py.op-in

```python
citta = 'Milano'
if citta in ('Roma', 'Milano', 'Torino'):
    print('Città grande')
if citta not in ('Napoli', 'Bologna'):
    print('Non è in lista')
```

```uscita
Città grande
Non è in lista
```

## Scegliere in base a un valore con match {#cond-match}
sintassi: match valore: case modello: …
cosa: Confronta il valore con una serie di `case`; `|` unisce alternative e `_` è il caso finale per tutto il resto.
cerca: match case switch scelta valore costante comando alternativa underscore 3.10
concetto: condizione.switch
livello: medio
da: Python 3.10
vedi: py.cond-match-pattern, py.match-costanti

Non c’è «caduta» nel caso successivo: si esegue un solo `case`, senza `break`.

```python
comando = 'stop'
match comando:
    case 'avvia' | 'start':
        print('Avvio')
    case 'stop':
        print('Arresto')
    case _:
        print('Sconosciuto')
```

```uscita
Arresto
```

## Scegliere in base alla forma del valore {#cond-match-pattern}
sintassi: case [x, y] · case {'chiave': v} · case int(n) if n < 0
cosa: I pattern controllano la struttura (liste, dizionari, classi) ed estraggono i pezzi in variabili; un `if` finale aggiunge una condizione.
cerca: match pattern structural pattern matching destrutturare guardia sequenza dizionario classe
concetto: condizione.pattern-matching
livello: avanzato
da: Python 3.10
vedi: py.match-cattura, py.match-mappa, py.match-classe

```python
def descrivi(dato):
    match dato:
        case [x, y]:
            return f'coppia {x},{y}'
        case {'nome': nome}:
            return f'persona {nome}'
        case int(n) if n < 0:
            return 'negativo'
        case _:
            return 'altro'

print(descrivi([1, 2]), descrivi({'nome': 'Anna'}), descrivi(-4), descrivi('x'))
```

```uscita
coppia 1,2 persona Anna negativo altro
```

## Verificare che almeno uno rispetti la regola {#cond-any}
sintassi: any(condizione for x in iterabile)
cosa: Restituisce `True` appena trova un elemento che soddisfa la condizione; su una collezione vuota dà `False`.
cerca: any almeno uno qualcuno esiste some contiene condizione generatore
concetto: condizione.qualcuno
livello: base

```python
eta = [12, 17, 25]
print(any(e >= 18 for e in eta))
print(any([]))
```

```uscita
True
False
```

## Verificare che tutti rispettino la regola {#cond-all}
sintassi: all(condizione for x in iterabile)
cosa: Restituisce `True` solo se tutti gli elementi soddisfano la condizione; su una collezione vuota dà `True`.
cerca: all tutti ogni every verificare regola condizione generatore validazione
concetto: condizione.tutti
livello: base

```python
eta = [18, 25, 41]
print(all(e >= 18 for e in eta))
print(all([]))
```

```uscita
True
True
```

## Lasciare un blocco vuoto con pass {#cond-pass}
sintassi: pass
cosa: `pass` è un’istruzione che non fa niente: serve dove la sintassi richiede un blocco, ma non sai ancora che scrivere.
cerca: pass vuoto segnaposto blocco vuoto da fare placeholder niente stub
livello: base

```python
def da_scrivere():
    pass

voto = 5
if voto < 6:
    pass
else:
    print('Promosso')
print(da_scrivere())
```

```uscita
None
```
