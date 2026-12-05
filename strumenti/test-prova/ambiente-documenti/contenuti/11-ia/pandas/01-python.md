---
argomento: 01-python
titolo: Prova 01-python
---

## pandas {#c-pandas}
cosa: Base.
cerca: pandas

```python
import matplotlib.pyplot as plt
import pandas as pd

df = pd.read_csv('rubrica.csv')
print(df.groupby('citta').size().to_dict())
df['citta'].value_counts().plot.bar()
plt.savefig('g.png')
df.to_parquet('r.parquet')
print(pd.read_parquet('r.parquet').shape, pd.read_json('dati.json', typ='series').index.tolist())
```
