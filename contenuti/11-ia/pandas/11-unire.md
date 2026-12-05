---
argomento: unire
titolo: Unire tabelle
intro: Combinare tabelle per chiave con merge e join, o incollarle con concat; la rubrica con i suoi gruppi e le sue chiamate.
---

## Unire due tabelle per chiave {#unisci-merge}
sintassi: pd.merge(sinistra, destra, on='chiave', how='inner')
cosa: Affianca le righe delle due tabelle che hanno lo stesso valore nella colonna chiave: l’equivalente di `JOIN` in SQL.
cerca: merge join unire due tabelle chiave inner sql combinare dataframe vlookup cerca.vert
concetto: dati.unisci-tabelle
livello: base

```python
import json

import pandas as pd

with open('dati.json', encoding='utf-8') as f:
    dati = json.load(f)
contatti = pd.DataFrame(dati['contatti'])[['id', 'nome']]
chiamate = pd.DataFrame(dati['chiamate'])[['contatto_id', 'minuti']]
unita = contatti.merge(chiamate, left_on='id', right_on='contatto_id')
print(unita.shape)
print(unita[['nome', 'minuti']].head(3).values.tolist())
```

```uscita
(7, 4)
[['Anna', 12], ['Anna', 7], ['Marco', 4]]
```

## Scegliere il tipo di unione {#unisci-how}
sintassi: df.merge(altra, on='chiave', how='inner' | 'left' | 'right' | 'outer' | 'cross')
cosa: `inner` tiene le chiavi presenti in entrambe, `left` tutte quelle della prima, `right` della seconda, `outer` tutte; dove manca la corrispondenza arriva `NaN`.
cerca: left join right outer inner cross how unione tipo senza corrispondenza
livello: base

```python
import json

import pandas as pd

with open('dati.json', encoding='utf-8') as f:
    dati = json.load(f)
contatti = pd.DataFrame(dati['contatti'])[['id', 'nome']]
chiamate = pd.DataFrame(dati['chiamate'])[['contatto_id', 'minuti']]
for modo in ['inner', 'left', 'right', 'outer']:
    unita = contatti.merge(chiamate, left_on='id', right_on='contatto_id', how=modo)
    print(modo, len(unita))
```

```uscita
inner 7
left 10
right 7
outer 10
```

## Unire colonne con nomi diversi {#unisci-chiavi-diverse}
sintassi: df.merge(altra, left_on='colonna_a', right_on='colonna_b')
cosa: Quando la chiave ha nomi diversi nelle due tabelle si indicano entrambi; si ottengono due colonne chiave, e una si può togliere.
cerca: left_on right_on nomi diversi chiave foreign key gruppo_id id unire colonne diverse
livello: base

```python
import json

import pandas as pd

with open('dati.json', encoding='utf-8') as f:
    dati = json.load(f)
contatti = pd.DataFrame(dati['contatti'])[['nome', 'gruppo_id']]
gruppi = pd.DataFrame(dati['gruppi']).rename(columns={'nome': 'gruppo'})
con_gruppo = contatti.merge(gruppi, left_on='gruppo_id', right_on='id', how='left')
print(con_gruppo['gruppo'].tolist())
print(con_gruppo.drop(columns=['gruppo_id', 'id']).columns.tolist())
```

```uscita
['Famiglia', 'Lavoro', 'Amici', 'Lavoro', 'Amici', 'Famiglia', 'Amici', nan]
['nome', 'gruppo']
```

## Gestire colonne con lo stesso nome {#unisci-suffissi}
sintassi: df.merge(altra, on='chiave', suffixes=('_sx', '_dx'))
cosa: Se le due tabelle hanno una colonna con lo stesso nome (non chiave), pandas aggiunge i suffissi `_x` e `_y`: scegli tu quelli leggibili.
cerca: suffixes _x _y colonne duplicate stesso nome conflitto nomi merge sufissi
livello: medio

```python
import pandas as pd

a = pd.DataFrame({'id': [1, 2], 'nome': ['Anna', 'Marco']})
b = pd.DataFrame({'id': [1, 2], 'nome': ['Anna B.', 'Marco C.']})
print(a.merge(b, on='id').columns.tolist())
print(a.merge(b, on='id', suffixes=('_rubrica', '_azienda')).columns.tolist())
```

```uscita
['id', 'nome_x', 'nome_y']
['id', 'nome_rubrica', 'nome_azienda']
```

## Unire usando l’indice {#unisci-join}
sintassi: df.join(altra, on='colonna', how='left')
cosa: `join` è una scorciatoia di `merge` che unisce sull’indice dell’altra tabella: comodo quando la chiave è già l’indice.
cerca: join indice index unire sull'indice lsuffix rsuffix scorciatoia merge left_index
livello: avanzato

```python
import pandas as pd

minuti = pd.Series({'Anna': 19, 'Marco': 22}, name='minuti')
citta = pd.DataFrame({'citta': ['Roma', 'Milano', 'Torino']}, index=['Anna', 'Marco', 'Giulia'])
unita = citta.join(minuti)
print(unita['minuti'].tolist())
```

```uscita
[19.0, 22.0, nan]
```

## Trovare le righe senza corrispondenza {#unisci-indicator}
sintassi: df.merge(altra, on='chiave', how='left', indicator=True)
cosa: `indicator=True` aggiunge la colonna `_merge`, che dice se la riga viene da una tabella sola: con `left_only` trovi chi non ha corrispondenze.
cerca: indicator _merge left_only anti join senza corrispondenza orfani non presenti esclusione
livello: medio

```python
import json

import pandas as pd

with open('dati.json', encoding='utf-8') as f:
    dati = json.load(f)
contatti = pd.DataFrame(dati['contatti'])[['id', 'nome']]
chiamate = pd.DataFrame(dati['chiamate'])[['contatto_id']].drop_duplicates()
prova = contatti.merge(chiamate, left_on='id', right_on='contatto_id', how='left', indicator=True)
print(prova[prova['_merge'] == 'left_only']['nome'].tolist())
```

```uscita
['Sara', 'Elena', 'Davide']
```

## Controllare che l’unione sia del tipo atteso {#unisci-validate}
sintassi: df.merge(altra, on='chiave', validate='one_to_many')
cosa: `validate` fa fallire l’unione (`MergeError`) se le chiavi non hanno la molteplicità prevista: protegge dalle righe che si moltiplicano per sbaglio.
cerca: validate one_to_one one_to_many many_to_one MergeError chiavi duplicate righe moltiplicate controllo
livello: avanzato

```python
import pandas as pd

contatti = pd.DataFrame({'id': [1, 2], 'nome': ['Anna', 'Marco']})
chiamate = pd.DataFrame({'id': [1, 1, 2], 'minuti': [12, 7, 4]})
print(len(contatti.merge(chiamate, on='id', validate='one_to_many')))
try:
    contatti.merge(chiamate, on='id', validate='one_to_one')
except pd.errors.MergeError as errore:
    print(type(errore).__name__)
```

```uscita
3
MergeError
```

## Incollare tabelle una sotto l’altra {#unisci-concat}
sintassi: pd.concat([tabella1, tabella2], ignore_index=True)
cosa: Mette in fila le righe di più tabelle con le stesse colonne; `ignore_index=True` rinumera le righe da 0.
cerca: concat incollare accodare unire righe append union sotto stesse colonne
concetto: dati.concatena
livello: base
vedi: pandas.riga-aggiungi, pandas.unisci-concat-colonne, numpy.unisci-concatenate

```python
import pandas as pd

anna = pd.DataFrame({'nome': ['Anna'], 'citta': ['Roma']})
altri = pd.DataFrame({'nome': ['Marco', 'Giulia'], 'citta': ['Milano', 'Torino']})
tutti = pd.concat([anna, altri], ignore_index=True)
print(tutti['nome'].tolist(), tutti.index.tolist())
```

```uscita
['Anna', 'Marco', 'Giulia'] [0, 1, 2]
```

## Aggiungere una riga a una tabella {#riga-aggiungi}
sintassi: df.loc[len(df)] = [valori] · pd.concat([df, nuove], ignore_index=True)
cosa: Con `loc` su un’etichetta nuova la riga va in fondo; per aggiungere righe con nomi di colonna o più righe insieme si usa `concat`.
cerca: aggiungere append add row nuova fondo inserire loc concat accodare record
livello: base
vedi: pandas.unisci-concat, pandas.csv-aggiungi, pandas.riga-drop

`DataFrame.append` non esiste più. In un ciclo non aggiungere una riga alla volta: raccogli i record in una lista e crea la tabella alla fine.

```python
import pandas as pd

chiamate = pd.DataFrame({'nome': ['Anna'], 'minuti': [12]})
chiamate.loc[len(chiamate)] = ['Marco', 4]
nuova = pd.DataFrame([{'nome': 'Giulia', 'minuti': 25}])
chiamate = pd.concat([chiamate, nuova], ignore_index=True)
print(chiamate.values.tolist())
```

```uscita
[['Anna', 12], ['Marco', 4], ['Giulia', 25]]
```

## Affiancare tabelle e riconoscere l’origine {#unisci-concat-colonne}
sintassi: pd.concat([a, b], axis=1) · pd.concat({'etichetta': a, …})
cosa: Con `axis=1` affianca le colonne allineando gli indici; con un dizionario aggiunge un livello di indice che ricorda da dove vengono le righe.
cerca: concat axis affiancare colonne keys origine unire più file indice livelli
livello: medio

```python
import pandas as pd

nomi = pd.DataFrame({'nome': ['Anna', 'Marco']})
minuti = pd.DataFrame({'minuti': [19, 22]})
print(pd.concat([nomi, minuti], axis=1).columns.tolist())
mesi = pd.concat({'maggio': minuti, 'giugno': minuti * 2})
print(mesi.index.tolist())
```

```uscita
['nome', 'minuti']
[('maggio', 0), ('maggio', 1), ('giugno', 0), ('giugno', 1)]
```
