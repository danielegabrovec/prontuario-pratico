---
argomento: casuali
titolo: Numeri casuali
intro: Il generatore moderno (default_rng): seme, interi, decimali, distribuzioni, scelta e mescolamento.
---

## Creare un generatore di numeri casuali {#rng-crea}
sintassi: rng = np.random.default_rng(seme)
cosa: Crea un oggetto `Generator` da cui chiedere numeri casuali; con un seme fisso la sequenza è sempre la stessa.
cerca: default_rng generatore random seme seed riproducibile Generator casuale
concetto: dati.casuale-generatore
livello: base

Il seme è un intero qualsiasi; senza seme (`default_rng()`) la sequenza cambia a ogni esecuzione.

```python
import numpy as np

rng = np.random.default_rng(42)
print(type(rng).__name__)
print(rng.random(3))
```

```uscita
Generator
[0.77395605 0.43887844 0.85859792]
```

## Estrarre numeri decimali tra 0 e 1 {#rng-random}
sintassi: rng.random(forma)
cosa: Restituisce numeri decimali uniformi nell’intervallo da 0 incluso a 1 escluso; la forma è un intero o una tupla.
cerca: random decimali casuali tra 0 e 1 float rand matrice casuale
concetto: dati.casuali-uniformi
livello: base

```python
import numpy as np

rng = np.random.default_rng(7)
print(rng.random(3))
print(rng.random((2, 2)).shape)
```

```uscita
[0.62509547 0.8972138  0.77568569]
(2, 2)
```

## Estrarre numeri interi casuali {#rng-integers}
sintassi: rng.integers(basso, alto, size=forma, endpoint=False)
cosa: Estrae interi da `basso` incluso ad `alto` escluso; con `endpoint=True` anche `alto` può uscire.
cerca: integers randint intero casuale dado intervallo estremo escluso lancio
concetto: numero.casuale-intervallo
livello: base

Un dado a sei facce è `rng.integers(1, 7)`.

```python
import numpy as np

rng = np.random.default_rng(1)
print(rng.integers(1, 7, size=5))
print(rng.integers(0, 10, size=(2, 3)))
print(rng.integers(1, 3, size=6, endpoint=True))
```

```uscita
[3 4 5 6 1]
[[1 8 9]
 [2 3 8]]
[2 1 3 1 2 2]
```

## Estrarre numeri in un intervallo {#rng-uniform}
sintassi: rng.uniform(basso, alto, size)
cosa: Estrae decimali con probabilità uguale in tutto l’intervallo `[basso, alto)`.
cerca: uniform intervallo decimali casuali tra a e b distribuzione uniforme
concetto: dati.casuali-uniformi
livello: base

```python
import numpy as np

rng = np.random.default_rng(3)
print(rng.uniform(10, 20, size=3))
```

```uscita
[10.85649167 12.36810507 18.01274465]
```

## Estrarre numeri con distribuzione normale {#rng-normal}
sintassi: rng.normal(media, deviazione, size)
cosa: Estrae valori a campana attorno alla media; `standard_normal` ha media 0 e deviazione 1.
cerca: normal gaussiana distribuzione normale campana media deviazione standard_normal rumore
concetto: dati.casuali-normali
livello: medio

Con molti campioni media e deviazione dei dati si avvicinano a quelle richieste.

```python
import numpy as np

rng = np.random.default_rng(0)
altezze = rng.normal(loc=170, scale=10, size=10000)
print(round(float(altezze.mean()), 1), round(float(altezze.std()), 1))
print(rng.standard_normal(3))
```

```uscita
170.1 10.0
[ 0.48940762 -1.33654639 -1.11383088]
```

## Scegliere elementi a caso {#rng-choice}
sintassi: rng.choice(a, size=None, replace=True, p=None)
cosa: Estrae elementi da un array o elenco; `replace=False` non ripete mai lo stesso, `p` dà una probabilità a ogni elemento.
cerca: choice scegliere a caso campione senza ripetizioni probabilità pesi estrazione sample
concetto: lista.elemento-casuale
livello: base

```python
import numpy as np

rng = np.random.default_rng(5)
nomi = np.array(['Anna', 'Marco', 'Giulia', 'Luca', 'Sara'])
print(rng.choice(nomi))
print(rng.choice(nomi, size=3, replace=False))
print(rng.choice(['testa', 'croce'], size=5, p=[0.8, 0.2]))
```

```uscita
Luca
['Giulia' 'Sara' 'Anna']
['testa' 'testa' 'testa' 'testa' 'testa']
```

## Mescolare un array {#rng-shuffle}
sintassi: rng.shuffle(a), rng.permutation(a)
cosa: `shuffle` mescola l’array sul posto senza restituire nulla; `permutation` restituisce un nuovo array mescolato (o una permutazione di `0…n-1`).
cerca: shuffle permutation mescolare rimescolare ordine casuale permutazione
concetto: lista.mescola
livello: base

```python
import numpy as np

rng = np.random.default_rng(9)
a = np.arange(8)
rng.shuffle(a)
print(a)
print(rng.permutation(5))
```

```uscita
[3 7 5 2 4 0 6 1]
[1 2 4 0 3]
```

## Ottenere sempre gli stessi numeri {#rng-riproducibile}
sintassi: np.random.default_rng(seme)
cosa: Due generatori con lo stesso seme producono la stessa sequenza: serve per risultati ripetibili e test.
cerca: riproducibilità seed seme ripetibile deterministico test stessi numeri reproducible
concetto: dati.seme
livello: base

Crea il generatore una volta sola e passalo alle funzioni che ne hanno bisogno.

```python
import numpy as np

r1 = np.random.default_rng(123)
r2 = np.random.default_rng(123)
print(np.array_equal(r1.random(5), r2.random(5)))
print(np.array_equal(r1.random(5), r1.random(5)))
```

```uscita
True
False
```

## Usare più generatori indipendenti {#rng-spawn}
sintassi: rng.spawn(n), np.random.SeedSequence(seme).spawn(n)
cosa: Da un seme ricava più generatori le cui sequenze non si sovrappongono: servono per processi o thread paralleli.
cerca: spawn SeedSequence generatori indipendenti parallelo multiprocessing thread flussi
livello: avanzato

```python
import numpy as np

figli = np.random.default_rng(10).spawn(2)
print(figli[0].random(2))
print(figli[1].random(2))
semi = np.random.SeedSequence(10).spawn(3)
print([int(np.random.default_rng(s).integers(0, 100)) for s in semi])
```

```uscita
[0.9888176  0.34255496]
[0.02566593 0.3781236 ]
[50, 33, 17]
```

## Riconoscere la vecchia API random {#rng-vecchia}
sintassi: np.random.seed(n), np.random.rand(), np.random.randint()
cosa: Le funzioni globali `np.random.*` esistono ancora ma usano uno stato condiviso; nel codice nuovo si usa `default_rng`.
cerca: np.random.seed rand randint randn legacy vecchia api RandomState stato globale
livello: medio

Le due API non producono gli stessi numeri a parità di seme.

```python
import numpy as np

np.random.seed(0)
print(np.random.rand(2))
print(np.random.randint(0, 10, 3))
```

```uscita
[0.5488135  0.71518937]
[3 3 7]
```

## Estrarre da una distribuzione discreta {#rng-binomiale}
sintassi: rng.binomial(n, p, size), rng.poisson(lam, size)
cosa: `binomial` conta i successi su `n` tentativi con probabilità `p`; `poisson` simula eventi che arrivano a un ritmo medio `lam`.
cerca: binomial poisson distribuzione discreta successi tentativi eventi lancio moneta
livello: avanzato

```python
import numpy as np

rng = np.random.default_rng(2)
print(rng.binomial(10, 0.5, size=5))
print(rng.poisson(3, size=5))
```

```uscita
[4 4 6 3 5]
[2 3 6 2 6]
```

## Simulare mille lanci di un dado {#rng-simulazione}
sintassi: np.bincount(rng.integers(1, 7, n))
cosa: Estrae i lanci in un colpo solo e conta le facce con `bincount`: nessun ciclo, anche con milioni di lanci.
cerca: simulazione dado monte carlo lanci frequenza facce bincount probabilità
livello: medio

```python
import numpy as np

rng = np.random.default_rng(11)
lanci = rng.integers(1, 7, size=600)
print(np.bincount(lanci, minlength=7)[1:])
print(round(float(lanci.mean()), 2))
```

```uscita
[116  90  96  95  99 104]
3.47
```
