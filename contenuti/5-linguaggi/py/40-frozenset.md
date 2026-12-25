---
argomento: frozenset
titolo: Insiemi immutabili · frozenset
intro: Valori distinti da usare anche come chiave di un dizionario.
---

## Creare un insieme immutabile {#frozenset-crea}
sintassi: frozenset(valori)
cosa: Elimina i duplicati. Non puoi aggiungere o eliminare elementi sul posto.
cerca: frozenset insieme immutabile
livello: base

```python
print(sorted(frozenset([4, 7, 4])))
```

```uscita
[4, 7]
```

## Usare un insieme come chiave {#frozenset-chiave}
sintassi: dati[frozenset(valori)]
cosa: L’ordine degli elementi non cambia la chiave. Gli elementi devono essere hashable.
cerca: frozenset dizionario chiave
livello: base

```python
dati = {frozenset([4, 7]): 'coppia'}
print(dati[frozenset([7, 4])])
```

```uscita
coppia
```

## Estendere un insieme immutabile {#frozenset-unione}
sintassi: base.union(valori)
cosa: Restituisce un nuovo frozenset lasciando intatto quello originale.
cerca: frozenset.union frozenset unione
livello: base

```python
base = frozenset([4, 7])
print(sorted(base.union([9])))
```

```uscita
[4, 7, 9]
```

## Copiare un frozenset {#frozenset-copy}
sintassi: base.copy()
cosa: Restituisce una copia superficiale. Il valore è immutabile e non richiede una struttura modificabile separata.
cerca: frozenset.copy insieme immutabile copy
livello: base

Non basare la logica sull’identità della copia. Se vuoi aggiungere un elemento sul posto, crea invece un set con set(base).

```python
base = frozenset([1, 2, 3])
copia = base.copy()
print(copia == base)
```

```uscita
True
```

## Trovare i valori condivisi {#frozenset-intersection}
sintassi: base.intersection(altro)
cosa: Ottiene un nuovo insieme immutabile con i valori comuni.
cerca: frozenset.intersection insieme immutabile intersection
livello: base

Il metodo accetta anche una lista. L’operatore & richiede due operandi compatibili con le operazioni tra insiemi.

```python
base = frozenset([1, 2, 3])
comuni = base.intersection([2, 4])
print(sorted(comuni))
```

```uscita
[2]
```

## Rimuovere valori da un insieme immutabile {#frozenset-difference}
sintassi: base.difference(altro)
cosa: Costruisce il risultato senza cambiare la base.
cerca: frozenset.difference insieme immutabile difference
livello: base

Usalo per escludere più valori contemporaneamente. I valori già assenti non causano errori.

```python
base = frozenset([1, 2, 3])
resto = base.difference([2, 3])
print(sorted(resto))
```

```uscita
[1]
```

## Confrontare gli elementi esclusivi {#frozenset-symmetric-difference}
sintassi: base.symmetric_difference(altro)
cosa: Seleziona i valori che appartengono a uno solo dei due gruppi.
cerca: frozenset.symmetric_difference insieme immutabile symmetric_difference
livello: base

Il 2 non compare perché è presente in entrambi i gruppi. Puoi usare il risultato per rilevare cambiamenti fra due fotografie dei dati.

```python
base = frozenset([1, 2, 3])
cambiati = base.symmetric_difference([2, 4])
print(sorted(cambiati))
```

```uscita
[1, 3, 4]
```

## Verificare gruppi senza elementi comuni {#frozenset-isdisjoint}
sintassi: base.isdisjoint(altro)
cosa: Restituisce un booleano senza dover costruire l’intersezione.
cerca: frozenset.isdisjoint insieme immutabile isdisjoint
livello: base

Anche un insieme vuoto è disgiunto da qualsiasi insieme.

```python
base = frozenset([1, 2, 3])
print(base.isdisjoint([4, 5]))
```

```uscita
True
```

## Controllare se tutti i valori sono ammessi {#frozenset-issubset}
sintassi: base.issubset(ammessi)
cosa: Verifica l’inclusione della base nel gruppo dei valori ammessi.
cerca: frozenset.issubset insieme immutabile issubset
livello: base

L’uguaglianza è ammessa. Per un sottoinsieme proprio usa base < ammessi.

```python
base = frozenset([1, 2, 3])
ammessi = {1, 2, 3, 4}
print(base.issubset(ammessi))
```

```uscita
True
```

## Verificare i requisiti di un gruppo {#frozenset-issuperset}
sintassi: base.issuperset(richiesti)
cosa: Controlla se tutti i valori richiesti sono già disponibili.
cerca: frozenset.issuperset insieme immutabile issuperset
livello: base

Manca il 4. Per ottenere i requisiti mancanti calcola richiesti.difference(base).

```python
base = frozenset([1, 2, 3])
richiesti = {2, 4}
print(base.issuperset(richiesti))
```

```uscita
False
```
