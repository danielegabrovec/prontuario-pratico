---
argomento: dizionari
titolo: Dizionari · dict
intro: Coppie di chiavi e valori in ordine di inserimento.
---

## Creare un dizionario {#dizionario-crea}
sintassi: {chiave: valore, …} · dict(chiave=valore)
cosa: Un dizionario associa chiavi a valori; le chiavi devono essere immutabili (testi, numeri, tuple).
cerca: dict dizionario mappa hash map oggetto chiave valore creare
concetto: mappa.crea
livello: base

```python
contatto = {'nome': 'Anna', 'citta': 'Roma'}
vuoto = {}
print(contatto, len(vuoto))
print(dict(nome='Anna', eta=34))
```

```uscita
{'nome': 'Anna', 'citta': 'Roma'} 0
{'nome': 'Anna', 'eta': 34}
```

## Leggere il valore di una chiave {#dizionario-leggi}
sintassi: dizionario[chiave]
cosa: Restituisce il valore associato alla chiave; se la chiave non esiste solleva `KeyError`.
cerca: leggere chiave valore accesso KeyError dict parentesi quadre
concetto: mappa.leggi
livello: base
vedi: py.dizionario-get

```python
contatto = {'nome': 'Anna'}
print(contatto['nome'])
try:
    contatto['citta']
except KeyError as errore:
    print('manca', errore)
```

```uscita
Anna
manca 'citta'
```

## Leggere un valore con un predefinito {#dizionario-get}
sintassi: dizionario.get(chiave, predefinito)
cosa: Restituisce il valore della chiave o il predefinito se la chiave manca, senza errori.
cerca: dict dizionario mappa chiave mancante KeyError default get
concetto: mappa.leggi-riserva
livello: base

```python
telefoni = {'Anna': '333 000 0101'}
print(telefoni.get('Anna'))
print(telefoni.get('Zoe', 'sconosciuto'))
```

```uscita
333 000 0101
sconosciuto
```

## Aggiungere o cambiare una voce {#dizionario-scrivi}
sintassi: dizionario[chiave] = valore
cosa: Se la chiave esiste ne sostituisce il valore, altrimenti la crea in fondo.
cerca: aggiungere modificare impostare chiave valore set put inserire dict
concetto: mappa.scrivi
livello: base

```python
contatto = {'nome': 'Anna'}
contatto['citta'] = 'Roma'
contatto['nome'] = 'Anna Maria'
print(contatto)
```

```uscita
{'nome': 'Anna Maria', 'citta': 'Roma'}
```

## Rimuovere una voce da un dizionario {#dizionario-rimuovi}
sintassi: dizionario.pop(chiave, predefinito) · del dizionario[chiave]
cosa: `pop` toglie la voce e restituisce il valore (con il predefinito non sbaglia se manca); `del` la toglie e solleva `KeyError` se manca.
cerca: rimuovere eliminare cancellare chiave pop del dict voce delete
concetto: mappa.rimuovi
livello: base

```python
d = {'a': 1, 'b': 2, 'c': 3}
valore = d.pop('a')
del d['b']
print(valore, d, d.pop('z', None))
```

```uscita
1 {'c': 3} None
```

## Verificare se esiste una chiave {#dizionario-in}
sintassi: chiave in dizionario
cosa: Controlla le chiavi, non i valori, ed è molto veloce.
cerca: esiste chiave contiene in has haskey presente dict controllo
concetto: mappa.contiene-chiave
livello: base

```python
d = {'nome': 'Anna'}
print('nome' in d, 'citta' in d)
print('Anna' in d.values())
```

```uscita
True False
True
```

## Elencare le chiavi {#dizionario-chiavi}
sintassi: dizionario.keys()
cosa: Restituisce una vista sulle chiavi, nell’ordine di inserimento; `list()` la trasforma in lista.
cerca: chiavi keys elencare nomi dict lista di chiavi
concetto: mappa.chiavi
livello: base

```python
d = {'nome': 'Anna', 'citta': 'Roma'}
print(list(d.keys()))
print(list(d))
```

```uscita
['nome', 'citta']
['nome', 'citta']
```

## Elencare i valori {#dizionario-valori}
sintassi: dizionario.values()
cosa: Restituisce una vista sui valori, nell’ordine di inserimento.
cerca: valori values elencare contenuti dict lista di valori
concetto: mappa.valori
livello: base

```python
voti = {'Anna': 8, 'Marco': 6}
print(list(voti.values()))
print(sum(voti.values()))
```

```uscita
[8, 6]
14
```

## Scorrere chiavi e valori insieme {#dizionario-items}
sintassi: for chiave, valore in dizionario.items():
cosa: `items()` restituisce le coppie (chiave, valore): si scompattano direttamente nel `for`.
cerca: items iterare scorrere chiavi valori coppie dict ciclo entries
concetto: mappa.scorri
livello: base

```python
voti = {'Anna': 8, 'Marco': 6}
for nome, voto in voti.items():
    print(f'{nome}: {voto}')
```

```uscita
Anna: 8
Marco: 6
```

## Aggiornare un dizionario con altre voci {#dizionario-update}
sintassi: dizionario.update(altro)
cosa: Copia nel dizionario tutte le voci di un altro, sovrascrivendo le chiavi già presenti; restituisce `None`.
cerca: update aggiornare unire modificare sul posto sovrascrivere dict estendere
livello: base

```python
d = {'a': 1}
d.update({'a': 2, 'b': 3})
d.update(c=4)
print(d)
```

```uscita
{'a': 2, 'b': 3, 'c': 4}
```

## Unire due dizionari {#dizionario-merge}
sintassi: a | b · {**a, **b}
cosa: Crea un nuovo dizionario con le voci di entrambi; se una chiave è in tutti e due vince il valore di destra.
cerca: unire merge combinare due dizionari operatore pipe spread sovrascrivere unire due dict
concetto: mappa.unisci
livello: medio
da: Python 3.9

```python
base = {'tema': 'chiaro', 'lingua': 'it'}
utente = {'tema': 'scuro'}
print(base | utente)
print({**base, **utente})
```

```uscita
{'tema': 'scuro', 'lingua': 'it'}
{'tema': 'scuro', 'lingua': 'it'}
```

## Aggiungere un valore solo se la chiave manca {#dizionario-setdefault}
sintassi: dizionario.setdefault(chiave, valore)
cosa: Restituisce il valore della chiave; se manca la crea con il valore dato. Con una lista permette di accumulare elementi.
cerca: setdefault predefinito inserire se manca raggruppare liste dict inizializzare
livello: medio
vedi: py.dizionario-defaultdict

```python
gruppi = {}
gruppi.setdefault('Amici', []).append('Giulia')
gruppi.setdefault('Amici', []).append('Sara')
print(gruppi)
```

```uscita
{'Amici': ['Giulia', 'Sara']}
```

## Contare con un valore iniziale automatico {#dizionario-defaultdict}
sintassi: defaultdict(funzione)
cosa: Un `defaultdict` crea da solo il valore delle chiavi mancanti con la funzione data: `int` parte da 0, `list` da una lista vuota.
cerca: defaultdict collections valore iniziale automatico contatore raggruppare chiave mancante
livello: medio

```python
from collections import defaultdict

conteggio = defaultdict(int)
for lettera in 'banana':
    conteggio[lettera] += 1
print(dict(conteggio))
```

```uscita
{'b': 1, 'a': 3, 'n': 2}
```

## Creare un dizionario da coppie {#dizionario-da-coppie}
sintassi: dict(coppie) · {k: v for k, v in coppie}
cosa: Costruisce un dizionario da una sequenza di coppie (chiave, valore); la comprensione permette di trasformare le voci.
cerca: dict coppie tuple fromkeys comprehension convertire lista in dizionario costruire
concetto: mappa.da-coppie
livello: base
vedi: py.ricetta-unisci-in-dizionario

```python
coppie = [('Anna', 'Roma'), ('Marco', 'Milano')]
print(dict(coppie))
print({nome: len(nome) for nome, _ in coppie})
```

```uscita
{'Anna': 'Roma', 'Marco': 'Milano'}
{'Anna': 4, 'Marco': 5}
```

## Estrarre l’ultima coppia inserita {#dizionario-popitem}
sintassi: dati.popitem()
cosa: Restituisce e rimuove la coppia più recente. Su un dizionario vuoto genera KeyError.
cerca: dict.popitem estrarre ultima chiave
livello: base

```python
dati = {'mele': 2, 'pere': 3}
print(dati.popitem())
```

```uscita
('pere', 3)
```

## Svuotare un dizionario {#dizionario-clear}
sintassi: dati.clear()
cosa: Rimuove tutte le coppie mantenendo lo stesso oggetto.
cerca: dict.clear azzerare dizionario clear
livello: base

```python
dati = {'mele': 2, 'pere': 3}
dati.clear()
print(dati)
```

```uscita
{}
```

## Copiare un dizionario {#dizionario-copy}
sintassi: dati.copy()
cosa: Crea una copia superficiale. I valori annidati rimangono condivisi.
cerca: dict.copy dizionario copy
livello: base

```python
dati = {'mele': 2, 'pere': 3}
copia = dati.copy()
copia['mele'] = 5
print(dati['mele'])
```

```uscita
2
```

## Inizializzare le chiavi con un valore comune {#dizionario-fromkeys}
sintassi: dict.fromkeys(chiavi, valore)
cosa: Ogni chiave riceve lo stesso oggetto. Per liste distinte usa una comprensione.
cerca: dict.fromkeys dizionario fromkeys
livello: base

```python
print(dict.fromkeys(['mele', 'pere'], 0))
```

```uscita
{'mele': 0, 'pere': 0}
```

## Filtrare con una comprensione di dizionario {#dizionario-comprensione}
sintassi: {k: v for k, v in dati.items() if v > 2}
cosa: Costruisce un nuovo dizionario con le coppie che superano la soglia.
cerca: dict comprehension dizionario comprensione
livello: base

```python
dati = {'mele': 2, 'pere': 3}
print({k: v for k, v in dati.items() if v > 2})
```

```uscita
{'pere': 3}
```

## Contare le chiavi del dizionario {#dizionario-len}
sintassi: len(dati)
cosa: Conta le coppie presenti, anche quando due valori coincidono.
cerca: dict dimensione dizionario len
livello: base

```python
dati = {'mele': 2, 'pere': 3}
print(len(dati))
```

```uscita
2
```
