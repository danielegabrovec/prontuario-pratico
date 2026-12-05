---
argomento: operatori
titolo: Operatori
intro: Calcoli, confronti, operatori logici e le scorciatoie tipiche di Python.
---

## Fare calcoli con gli operatori aritmetici {#op-aritmetici}
sintassi: a + b · a - b · a * b · a / b
cosa: Somma, sottrazione, moltiplicazione e divisione; la divisione `/` restituisce sempre un numero decimale.
cerca: calcoli matematica somma differenza prodotto quoziente float operazioni
concetto: operatore.aritmetici
livello: base
vedi: py.op-divisione-intera, py.op-resto, py.op-potenza

```python
a, b = 7, 2
print(a + b, a - b, a * b, a / b)
```

```uscita
9 5 14 3.5
```

## Dividere per interi con // {#op-divisione-intera}
sintassi: a // b
cosa: Divisione intera: restituisce il quoziente arrotondato per difetto, cioè verso l’infinito negativo.
cerca: floor division quoziente intero divisione senza decimali arrotondamento negativo
livello: base

Con i numeri negativi `-7 // 2` dà `-4`, non `-3`.

```python
print(7 // 2, -7 // 2, 7.5 // 2)
```

```uscita
3 -4 3.0
```

## Calcolare il resto di una divisione {#op-resto}
sintassi: a % b
cosa: Restituisce il resto; il segno del risultato è quello del divisore, quindi con `b` positivo il resto non è mai negativo.
cerca: modulo modulus resto divisione pari dispari ciclico rimanente
concetto: operatore.resto
livello: base

```python
print(17 % 5, -17 % 5)
print(10 % 2 == 0)
```

```uscita
2 3
True
```

## Quoziente e resto insieme con divmod {#op-divmod}
sintassi: divmod(a, b)
cosa: Restituisce la tupla `(quoziente, resto)` con un solo calcolo; comoda per convertire minuti in ore e minuti.
cerca: divmod quoziente resto coppia ore minuti conversione unità
livello: base

```python
ore, minuti = divmod(135, 60)
print(ore, minuti)
```

```uscita
2 15
```

## Elevare a potenza con ** {#op-potenza}
sintassi: base ** esponente
cosa: Eleva la base all’esponente; con esponente `0.5` calcola la radice quadrata e con esponente negativo il reciproco.
cerca: potenza esponente power pow quadrato radice elevare
concetto: numero.potenza
livello: base

```python
print(2 ** 10, 9 ** 0.5, 2 ** -1)
```

```uscita
1024 3.0 0.5
```

## Aumentare o diminuire una variabile {#op-incrementa}
sintassi: x += 1 · x -= 1 · x *= 2
cosa: Gli operatori composti modificano la variabile con il suo stesso valore. Python non ha `++` e `--`.
cerca: incremento decremento += -= contatore plus plus aumentare accumulare
concetto: operatore.incrementa
livello: base

```python
contatore = 0
contatore += 1
contatore *= 5
contatore -= 2
print(contatore)
```

```uscita
3
```

## Confrontare due valori {#op-confronto}
sintassi: a == b · a != b · a < b · a <= b · a > b · a >= b
cosa: Restituiscono `True` o `False`. L’uguaglianza `==` confronta i contenuti, anche di liste e dizionari.
cerca: uguale diverso maggiore minore confronto comparazione equals booleano
concetto: operatore.confronto
livello: base

```python
print(3 == 3.0, 'a' < 'b', 5 != 5, [1, 2] == [1, 2])
```

```uscita
True True False True
```

## Concatenare i confronti {#op-confronto-catena}
sintassi: a < b < c
cosa: Python permette di scrivere un intervallo come in matematica; è equivalente a `a < b and b < c`.
cerca: intervallo range tra compreso confronto multiplo catena between
livello: base

```python
eta = 25
print(18 <= eta < 65)
print(1 < 2 < 3 < 2)
```

```uscita
True
False
```

## Differenza tra == e is {#op-is-uguale}
sintassi: a == b · a is b
cosa: `==` chiede se due valori hanno lo stesso contenuto; `is` chiede se sono proprio lo stesso oggetto in memoria.
cerca: identità uguaglianza contenuto riferimento id is not stesso oggetto
concetto: operatore.uguaglianza-profonda
livello: base

Usa `is` solo con `None`, `True` e `False`; per tutto il resto usa `==`.

```python
a = [1, 2]
b = [1, 2]
c = a
print(a == b, a is b, a is c)
```

```uscita
True False True
```

## Verificare l’appartenenza con in {#op-in}
sintassi: valore in collezione · valore not in collezione
cosa: Dice se il valore è presente in una lista, tupla, insieme, testo o fra le chiavi di un dizionario.
cerca: contiene appartenenza membership in not in presente cercare elemento contains
concetto: insieme.contiene
livello: base
vedi: py.lista-contiene, py.dizionario-in

Su insiemi e dizionari la ricerca è molto più veloce che su una lista lunga.

```python
print('Anna' in ['Anna', 'Marco'], 3 not in (1, 2, 3))
print('ar' in 'Marco', 'a' in {'a': 1})
```

```uscita
True False
True True
```

## Combinare condizioni con and, or e not {#op-logici}
sintassi: a and b · a or b · not a
cosa: Gli operatori logici sono parole. `and` richiede entrambe vere, `or` almeno una, `not` inverte.
cerca: logica booleani condizioni combinare AND OR NOT congiunzione
concetto: operatore.logici
livello: base

```python
eta, socio = 20, False
print(eta >= 18 and socio)
print(eta >= 18 or socio)
print(not socio)
```

```uscita
False
True
True
```

## Usare un valore di riserva con or {#op-or-riserva}
sintassi: valore or riserva
cosa: `and` e `or` restituiscono uno dei due operandi, non un booleano; `a or b` dà `b` quando `a` è falso, e il secondo operando non viene calcolato se non serve.
cerca: cortocircuito short circuit default riserva predefinito vuoto or and valore fallback
concetto: variabile.valore-riserva
livello: base

Attenzione: `0` e `''` contano come falsi, quindi `or` li sostituisce. Per sostituire solo `None` scrivi `x if x is not None else riserva`.

```python
nome = ''
print(nome or 'anonimo')
print('Anna' or 'anonimo')
print(0 and 5, 3 and 5)
```

```uscita
anonimo
Anna
0 5
```

## Assegnare e usare un valore con := {#op-tricheco}
sintassi: (nome := espressione)
cosa: L’operatore tricheco assegna un valore a una variabile dentro un’espressione, evitando di calcolarlo due volte.
cerca: walrus tricheco assegnazione espressione := condizione while lettura 3.8
livello: medio
da: Python 3.8

Metti le parentesi attorno all’assegnazione: senza, in molti punti è un errore di sintassi.

```python
nomi = ['Anna', 'Marco', 'Giulia']
if (n := len(nomi)) > 2:
    print(f'Troppi nomi: {n}')
```

```uscita
Troppi nomi: 3
```

## Scegliere un valore in una riga {#op-ternario}
sintassi: valore_se_vero if condizione else valore_se_falso
cosa: Espressione condizionale: restituisce uno dei due valori a seconda della condizione, in una sola riga.
cerca: ternario operatore condizionale if else inline una riga scelta ?:
concetto: operatore.ternario
livello: base

```python
eta = 20
stato = 'maggiorenne' if eta >= 18 else 'minorenne'
print(stato)
```

```uscita
maggiorenne
```

## Lavorare sui bit {#op-bit}
sintassi: a & b · a | b · a ^ b · ~a · a << n · a >> n
cosa: Operazioni bit per bit su interi: AND, OR, XOR, NOT e scorrimento a sinistra e a destra.
cerca: bitwise and or xor shift binario maschera flag bit operazioni
concetto: operatore.bit
livello: avanzato

```python
print(6 & 3, 6 | 3, 6 ^ 3)
print(1 << 4, 32 >> 2, ~5)
print(bin(10), 0b1010 == 10)
```

```uscita
2 7 5
16 8 -6
0b1010 True
```
