---
argomento: grafici
titolo: Grafici con plot
intro: Disegnare barre, torte, linee, istogrammi e grafici a dispersione con df.plot e matplotlib, salvando l’immagine su file.
---

## Disegnare un grafico a barre {#grafico-barre}
sintassi: s.plot.bar() · df.plot(kind='bar', x='colonna', y='colonna')
cosa: Un conteggio o una somma per categoria diventa un grafico a barre. Si salva con `savefig`; con il backend `Agg` non si apre nessuna finestra.
cerca: plot bar barre grafico matplotlib savefig png categorie istogramma barre conteggio
concetto: dati.grafico
livello: base
vedi: pandas.grafico-barre-gruppi, pandas.grafico-torta, pandas.raggr-value-counts

Fuori dagli esempi, `plt.show()` apre la finestra del grafico; nei programmi senza schermo si usa `savefig`.

```python
import os

import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv('rubrica.csv')
ax = df['citta'].value_counts().plot.bar(title='Contatti per città', ylabel='contatti')
ax.figure.tight_layout()
ax.figure.savefig('barre.png', dpi=100)
plt.close(ax.figure)
print('barre.png', os.path.getsize('barre.png') > 0)
```

```uscita
barre.png True
```

## Disegnare una linea nel tempo {#grafico-linee}
sintassi: df.plot(x='data', y='valore', kind='line', marker='o')
cosa: Con una colonna di date sull’asse x il grafico a linee mostra l’andamento nel tempo; matplotlib sceglie da solo le etichette delle date.
cerca: plot line linee serie temporale andamento nel tempo marker date asse
livello: base
vedi: pandas.applica-rolling, pandas.data-resample

```python
import os

import matplotlib.pyplot as plt
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
ax = chiamate.plot(x='giorno', y='minuti', marker='o', legend=False,
                   title='Minuti per chiamata')
ax.figure.savefig('linee.png')
plt.close(ax.figure)
print('linee.png', os.path.getsize('linee.png') > 0)
```

```uscita
linee.png True
```

## Disegnare un istogramma {#grafico-istogramma}
sintassi: s.plot.hist(bins=n) · s.plot.box()
cosa: L’istogramma conta quanti valori cadono in ogni fascia; `bins` ne stabilisce il numero. `plot.box()` mostra invece mediana e quartili.
cerca: hist istogramma distribuzione bins box plot boxplot frequenze fasce
livello: medio
vedi: pandas.grafico-dispersione, pandas.grafico-torta

```python
import os

import matplotlib.pyplot as plt
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
ax = chiamate['minuti'].plot.hist(bins=4, title='Durata delle chiamate')
ax.figure.savefig('istogramma.png')
plt.close(ax.figure)
print('istogramma.png', os.path.getsize('istogramma.png') > 0)
```

```uscita
istogramma.png True
```

## Disegnare un grafico a torta {#grafico-torta}
sintassi: s.plot.pie(autopct='%1.0f%%', ylabel='')
cosa: Ogni valore diventa una fetta proporzionale al totale; `autopct` scrive la percentuale su ogni fetta.
cerca: pie torta grafico a torta quote percentuali fette autopct proporzioni spicchi
livello: base
vedi: pandas.grafico-barre, pandas.raggr-value-counts

Con più di cinque o sei fette un grafico a barre si legge meglio.

```python
import os

import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv('rubrica.csv')
ax = df['gruppo'].value_counts().plot.pie(autopct='%1.0f%%', ylabel='',
                                          title='Contatti per gruppo')
ax.figure.savefig('torta.png')
plt.close(ax.figure)
print('torta.png', os.path.getsize('torta.png') > 0)
```

```uscita
torta.png True
```

## Disegnare barre affiancate o impilate {#grafico-barre-gruppi}
sintassi: df.plot.bar(stacked=False, rot=0) · df.plot.barh()
cosa: Con una tabella di più colonne ogni colonna diventa una serie di barre; `stacked=True` le impila, `rot=0` raddrizza le etichette.
cerca: barre raggruppate affiancate impilate stacked bar barh orizzontali più serie crosstab
livello: medio
vedi: pandas.grafico-barre, pandas.crosstab

```python
import os

import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv('rubrica.csv')
tabella = pd.crosstab(df['gruppo'], df['preferito'])
ax = tabella.plot.bar(rot=0, title='Preferiti per gruppo')
ax.figure.savefig('barre-gruppi.png')
plt.close(ax.figure)
ax = tabella.plot.bar(stacked=True, rot=0)
ax.figure.savefig('barre-impilate.png')
plt.close(ax.figure)
print(tabella.shape, os.path.getsize('barre-impilate.png') > 0)
```

```uscita
(3, 2) True
```

## Disegnare un grafico a dispersione {#grafico-dispersione}
sintassi: df.plot.scatter(x='colonna', y='colonna', c=…, s=…)
cosa: Ogni riga è un punto con coordinate prese da due colonne: mostra se due grandezze sono legate. `c` e `s` colorano e ingrandiscono i punti.
cerca: scatter dispersione punti nuvola xy correlazione grafico due variabili plot.scatter
livello: medio
vedi: pandas.raggr-correlazione

```python
import os

import matplotlib.pyplot as plt
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
ax = chiamate.plot.scatter(x='contatto_id', y='minuti', title='Durata per contatto')
ax.figure.savefig('dispersione.png')
plt.close(ax.figure)
print('dispersione.png', os.path.getsize('dispersione.png') > 0)
```

```uscita
dispersione.png True
```

## Mettere più grafici nella stessa figura {#grafico-subplots}
sintassi: fig, assi = plt.subplots(righe, colonne) · df.plot(ax=assi[0])
cosa: Crei la figura con `plt.subplots` e dici a ogni `plot` su quale asse disegnare con `ax=`.
cerca: subplots più grafici stessa figura ax assi layout figsize affiancati pannelli
livello: medio

```python
import os

import matplotlib.pyplot as plt
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
fig, assi = plt.subplots(1, 2, figsize=(8, 3))
chiamate.groupby('contatto')['minuti'].sum().plot.barh(ax=assi[0], title='Totale')
chiamate['minuti'].plot.hist(ax=assi[1], bins=4, title='Distribuzione')
fig.tight_layout()
fig.savefig('doppio.png')
plt.close(fig)
print('doppio.png', os.path.getsize('doppio.png') > 0)
```

```uscita
doppio.png True
```
