---
argomento: insiemi
titolo: Insiemi · set
intro: Valori distinti, senza un ordine garantito.
---

## Creare un insieme {#insieme-crea}
sintassi: {elemento, …} · set(iterabile)
cosa: Un insieme contiene valori senza ripetizioni e verifica l’appartenenza in modo velocissimo.
cerca: set insieme unici appartenenza in contiene
concetto: insieme.crea
livello: base

`{}` crea un dizionario vuoto: per un insieme vuoto scrivi `set()`.

```python
amici = {'Giulia', 'Sara', 'Elena'}
print('Sara' in amici, 'Marco' in amici)
```

```uscita
True False
```

## Aggiungere un valore a un insieme {#insieme-add}
sintassi: insieme.add(valore)
cosa: Inserisce il valore; se c’è già non succede niente. L’ordine degli elementi di un insieme non è garantito.
cerca: add aggiungere inserire insieme set elemento unico
concetto: insieme.aggiungi
livello: base

```python
amici = {'Giulia', 'Sara'}
amici.add('Elena')
amici.add('Sara')
print(sorted(amici))
```

```uscita
['Elena', 'Giulia', 'Sara']
```

## Rimuovere un valore da un insieme {#insieme-remove}
sintassi: insieme.discard(valore) · insieme.remove(valore)
cosa: `discard` toglie il valore se c’è e non dà errore se manca; `remove` solleva `KeyError` se manca.
cerca: remove discard rimuovere togliere insieme set eliminare elemento KeyError
concetto: insieme.rimuovi
livello: base

```python
amici = {'Giulia', 'Sara'}
amici.discard('Zoe')
amici.remove('Sara')
print(amici)
```

```uscita
{'Giulia'}
```

## Unire due insiemi {#insieme-unione}
sintassi: a | b · a.union(b)
cosa: Restituisce un insieme con gli elementi presenti in almeno uno dei due.
cerca: unione union unire insiemi set combinare pipe
concetto: insieme.unione
livello: base

```python
a = {'Anna', 'Marco', 'Giulia'}
b = {'Giulia', 'Luca'}
print(sorted(a | b))
```

```uscita
['Anna', 'Giulia', 'Luca', 'Marco']
```

## Trovare gli elementi in comune tra due insiemi {#insieme-intersezione}
sintassi: a & b · a.intersection(b)
cosa: Restituisce solo gli elementi presenti in entrambi gli insiemi.
cerca: intersezione intersection comuni in comune insiemi set condivisi
concetto: insieme.intersezione
livello: base

```python
a = {'Anna', 'Marco', 'Giulia'}
b = {'Giulia', 'Luca'}
print(a & b)
```

```uscita
{'Giulia'}
```

## Trovare gli elementi presenti solo in un insieme {#insieme-differenza}
sintassi: a - b · a.difference(b)
cosa: Restituisce gli elementi di `a` che non sono in `b`; `a ^ b` dà quelli presenti in uno solo dei due.
cerca: differenza difference sottrarre insiemi set esclusivi solo in a simmetrica
concetto: insieme.differenza
livello: base

```python
a = {'Anna', 'Marco', 'Giulia'}
b = {'Giulia', 'Luca'}
print(sorted(a - b), sorted(a ^ b))
```

```uscita
['Anna', 'Marco'] ['Anna', 'Luca', 'Marco']
```

## Togliere un valore senza errore {#insieme-discard}
sintassi: gruppo.discard(x)
cosa: Se il valore manca non viene sollevata alcuna eccezione, a differenza di remove.
cerca: set.discard insieme discard
livello: base

```python
gruppo = {4, 7}
gruppo.discard(9)
print(sorted(gruppo))
```

```uscita
[4, 7]
```

## Verificare un sottoinsieme {#insieme-issubset}
sintassi: gruppo.issubset(altro)
cosa: Controlla se tutti gli elementi del primo insieme appartengono anche al secondo.
cerca: set.issubset insieme issubset
livello: base

```python
gruppo = {4, 7}
print(gruppo.issubset({4, 7, 9}))
```

```uscita
True
```

## Verificare un sovrainsieme {#insieme-issuperset}
sintassi: gruppo.issuperset(altro)
cosa: Controlla se il gruppo contiene tutti i valori richiesti, anche se ne contiene altri.
cerca: set.issuperset insieme issuperset
livello: base

```python
gruppo = {4, 7}
print(gruppo.issuperset({4}))
```

```uscita
True
```

## Verificare se due insiemi sono disgiunti {#insieme-isdisjoint}
sintassi: gruppo.isdisjoint(altro)
cosa: Restituisce True se non esistono elementi in comune.
cerca: set.isdisjoint insieme isdisjoint
livello: base

```python
gruppo = {4, 7}
print(gruppo.isdisjoint({1, 3}))
```

```uscita
True
```

## Aggiungere più elementi a un insieme {#insieme-update}
sintassi: gruppo.update(valori)
cosa: Accetta un iterabile, scarta i duplicati e modifica l’insieme esistente.
cerca: set.update insieme update
livello: base

```python
gruppo = {4, 7}
gruppo.update([7, 8])
print(sorted(gruppo))
```

```uscita
[4, 7, 8]
```

## Calcolare la differenza simmetrica {#insieme-simmetrica}
sintassi: gruppo.symmetric_difference(altro)
cosa: Ottiene i valori presenti in uno solo dei due insiemi.
cerca: set.symmetric_difference insieme simmetrica
livello: base

```python
gruppo = {4, 7}
print(sorted(gruppo.symmetric_difference({7, 8})))
```

```uscita
[4, 8]
```

## Tenere solo gli elementi comuni {#insieme-intersection-update}
sintassi: gruppo.intersection_update(altro)
cosa: Restringe l’insieme esistente ai valori condivisi.
cerca: set.intersection_update insieme intersection update
livello: base

```python
gruppo = {4, 7}
gruppo.intersection_update({7, 8})
print(sorted(gruppo))
```

```uscita
[7]
```

## Eliminare tutti i valori indicati {#insieme-difference-update}
sintassi: gruppo.difference_update(altro)
cosa: Rimuove i valori presenti anche nel secondo insieme.
cerca: set.difference_update insieme difference update
livello: base

```python
gruppo = {4, 7}
gruppo.difference_update({7, 8})
print(sorted(gruppo))
```

```uscita
[4]
```

## Aggiornare con la differenza simmetrica {#insieme-symmetric-update}
sintassi: gruppo.symmetric_difference_update(altro)
cosa: Conserva i valori esclusivi di ciascun insieme modificando il primo.
cerca: set.symmetric_difference_update insieme symmetric update
livello: base

```python
gruppo = {4, 7}
gruppo.symmetric_difference_update({7, 8})
print(sorted(gruppo))
```

```uscita
[4, 8]
```

## Estrarre un elemento arbitrario {#insieme-pop}
sintassi: gruppo.pop()
cosa: Rimuove un elemento senza garantire quale. A insieme vuoto genera KeyError.
cerca: set.pop insieme pop
livello: base

```python
gruppo = {4, 7}
estratto = gruppo.pop()
print(estratto not in gruppo, len(gruppo))
```

```uscita
True 1
```

## Svuotare un insieme {#insieme-clear}
sintassi: gruppo.clear()
cosa: Rimuove tutti gli elementi senza sostituire l’oggetto.
cerca: set.clear insieme clear
livello: base

```python
gruppo = {4, 7}
gruppo.clear()
print(len(gruppo))
```

```uscita
0
```

## Copiare un insieme {#insieme-copy}
sintassi: gruppo.copy()
cosa: Una copia superficiale permette di aggiungere elementi senza modificare il gruppo iniziale.
cerca: set.copy insieme copy
livello: base

```python
gruppo = {4, 7}
copia = gruppo.copy()
copia.add(9)
print(9 in gruppo)
```

```uscita
False
```
