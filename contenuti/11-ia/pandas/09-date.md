---
argomento: date
titolo: Date e serie temporali
intro: Convertire testi in date, usare l’accessore .dt, calcolare differenze, creare intervalli, ricampionare e gestire i fusi orari.
---

## Convertire un testo in data {#data-to-datetime}
sintassi: pd.to_datetime(serie, format='%Y-%m-%d', errors='raise')
cosa: Trasforma testi in date (`datetime64`). Con un formato esplicito è più rapido e non lascia dubbi su giorno e mese.
cerca: to_datetime convertire colonna data testo datetime64 parse date stringa timestamp
concetto: dati.data-converti
livello: base

```python
import pandas as pd

testo = pd.Series(['2027-05-03', '2027-06-10'])
date = pd.to_datetime(testo)
print(date.dtype, date.iloc[0])
```

```uscita
datetime64[us] 2027-05-03 00:00:00
```

## Leggere date scritte all’italiana {#data-formato-it}
sintassi: pd.to_datetime(serie, format='%d/%m/%Y')
cosa: `%d/%m/%Y` dice che il giorno viene prima del mese; senza formato `03/05/2027` verrebbe letto come 5 marzo.
cerca: gg/mm/aaaa dayfirst format italiano giorno mese anno strptime formato data europeo
livello: base

```python
import pandas as pd

testo = pd.Series(['03/05/2027', '31/12/2027'])
date = pd.to_datetime(testo, format='%d/%m/%Y')
print(date.dt.month.tolist())
print(pd.to_datetime(testo, dayfirst=True).dt.day.tolist())
```

```uscita
[5, 12]
[3, 31]
```

## Gestire date non valide {#data-errori}
sintassi: pd.to_datetime(serie, errors='coerce')
cosa: Con `errors='coerce'` le date impossibili diventano `NaT` (la data mancante) invece di fermare il programma.
cerca: coerce NaT errors date non valide 30 febbraio errore parsing ParserError ValueError
livello: base

```python
import pandas as pd

testo = pd.Series(['2027-05-03', '2027-02-30', 'boh'])
date = pd.to_datetime(testo, format='%Y-%m-%d', errors='coerce')
print(date.isna().tolist())
```

```uscita
[False, True, True]
```

## Leggere anno, mese e giorno di una data {#data-dt}
sintassi: s.dt.year · .month · .day · .hour · .day_of_week · .quarter
cosa: L’accessore `.dt` estrae le parti di ogni data. Il giorno della settimana va da 0 (lunedì) a 6 (domenica).
cerca: dt year month day hour weekday day_of_week quarter settimana estrarre parti data
concetto: dati.date-parti
livello: base

```python
import pandas as pd

giorno = pd.Series(pd.to_datetime(['2027-05-03', '2027-07-02']))
print(giorno.dt.year.tolist(), giorno.dt.month.tolist(), giorno.dt.day.tolist())
print(giorno.dt.day_of_week.tolist(), giorno.dt.quarter.tolist())
print(giorno.dt.isocalendar().week.tolist())
```

```uscita
[2027, 2027] [5, 7] [3, 2]
[0, 4] [2, 3]
[18, 26]
```

## Ottenere i nomi di giorno e mese {#data-nomi}
sintassi: s.dt.day_name() · s.dt.month_name()
cosa: Restituiscono i nomi in inglese; per l’italiano traducili con `map` o con un dizionario, senza dipendere dalle impostazioni del computer.
cerca: day_name month_name nome giorno nome mese lunedì italiano locale traduzione
livello: base

```python
import pandas as pd

giorno = pd.Series(pd.to_datetime(['2027-05-03', '2027-05-08']))
italiano = {'Monday': 'lunedì', 'Saturday': 'sabato'}
print(giorno.dt.day_name().tolist())
print(giorno.dt.day_name().map(italiano).tolist())
```

```uscita
['Monday', 'Saturday']
['lunedì', 'sabato']
```

## Calcolare la differenza tra due date {#data-differenza}
sintassi: (data2 - data1).dt.days
cosa: La sottrazione di due date dà un intervallo (`timedelta`); `.dt.days` lo trasforma in giorni interi, `.dt.total_seconds()` in secondi.
cerca: differenza date giorni timedelta sottrarre intervallo days total_seconds trascorsi
livello: base
vedi: numpy.data-differenza, pandas.data-somma

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
giorni = (chiamate['giorno'] - chiamate['giorno'].min()).dt.days
print(giorni.tolist())
```

```uscita
[0, 1, 38, 39, 40, 59, 60]
```

## Calcolare l’età {#data-eta}
sintassi: (riferimento - nato).dt.days // 365.25
cosa: Si sottrae la data di nascita a una data di riferimento e si dividono i giorni per 365,25. La data di riferimento si scrive nel codice, non con `today()`.
cerca: età anni nascita compleanno calcolare età from birthdate giorni 365.25
livello: medio
vedi: numpy.data-eta

```python
import pandas as pd

df = pd.read_csv('rubrica.csv', parse_dates=['nato'])
riferimento = pd.Timestamp('2027-06-01')
df['eta'] = ((riferimento - df['nato']).dt.days // 365.25)
print(df['eta'].tolist())
```

```uscita
[37.0, 41.0, 29.0, 47.0, nan, 61.0, 25.0, 34.0]
```

## Sommare giorni, ore e mesi a una data {#data-somma}
sintassi: s + pd.Timedelta(days=n) · s + pd.DateOffset(months=n)
cosa: `Timedelta` somma un intervallo esatto; `DateOffset` segue il calendario (mesi, anni) e gestisce i mesi di lunghezza diversa.
cerca: aggiungere giorni sommare mesi Timedelta DateOffset scadenza fra 30 giorni calendario
livello: medio

```python
import pandas as pd

giorno = pd.Series(pd.to_datetime(['2027-01-31', '2027-05-03']))
print((giorno + pd.Timedelta(days=30)).dt.strftime('%Y-%m-%d').tolist())
print((giorno + pd.DateOffset(months=1)).dt.strftime('%Y-%m-%d').tolist())
```

```uscita
['2027-03-02', '2027-06-02']
['2027-02-28', '2027-06-03']
```

## Creare una sequenza di date {#data-range}
sintassi: pd.date_range(start, end=None, periods=n, freq='D')
cosa: Genera date a intervalli regolari: `D` giorni, `W` settimane, `MS` inizio mese, `ME` fine mese, `h` ore.
cerca: date_range sequenza date intervallo freq periodi calendario generare giorni mesi
livello: base

```python
import pandas as pd

print(pd.date_range('2027-05-01', periods=3, freq='D').strftime('%d/%m').tolist())
print(pd.date_range('2027-01-31', periods=3, freq='ME').strftime('%d/%m').tolist())
print(len(pd.date_range('2027-01-01', '2027-12-31', freq='W')))
```

```uscita
['01/05', '02/05', '03/05']
['31/01', '28/02', '31/03']
52
```

## Generare solo i giorni lavorativi {#data-lavorativi}
sintassi: pd.bdate_range(start, periods=n) · freq='B'
cosa: Salta sabato e domenica; con `freq='C'` e `holidays=[…]` puoi escludere anche le festività.
cerca: bdate_range giorni lavorativi feriali business day weekend festivi holidays freq B
livello: avanzato
vedi: numpy.data-lavorativi

```python
import pandas as pd

lavorativi = pd.bdate_range('2027-05-03', periods=6)
print(lavorativi.strftime('%a %d').tolist())
```

```uscita
['Mon 03', 'Tue 04', 'Wed 05', 'Thu 06', 'Fri 07', 'Mon 10']
```

## Filtrare un intervallo di date {#data-filtra}
sintassi: df[df['data'].between(inizio, fine)] · df.loc['2027-06']
cosa: Con una colonna usa una maschera; con le date nell’indice `loc` accetta anche fette e anni o mesi parziali (`'2027-06'`).
cerca: filtrare date intervallo periodo mese anno between loc DatetimeIndex tra due date
livello: base

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
giugno = chiamate[chiamate['giorno'].between('2027-06-01', '2027-06-30')]
print(giugno['minuti'].tolist())
per_data = chiamate.set_index('giorno')
print(per_data.loc['2027-05'].shape[0], per_data.loc['2027-06-11':'2027-07-01'].shape[0])
```

```uscita
[7, 25, 3]
2 3
```

## Ricampionare una serie nel tempo {#data-resample}
sintassi: df.resample('ME')['colonna'].sum()
cosa: Raggruppa le righe per periodo (settimana, mese, anno) e applica una somma, una media o un conteggio. Serve una data come indice, oppure `on='colonna'`.
cerca: resample mensile settimanale ricampionare serie temporale aggregare per mese somma periodo
livello: medio
vedi: pandas.data-periodo, pandas.applica-rolling-date

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
per_mese = chiamate.set_index('giorno').resample('ME')['minuti'].sum()
print(per_mese.index.strftime('%Y-%m').tolist(), per_mese.tolist())
```

```uscita
['2027-05', '2027-06', '2027-07'] [16, 35, 27]
```

## Raggruppare per mese senza indice di date {#data-periodo}
sintassi: df['data'].dt.to_period('M') · df.groupby(pd.Grouper(key='data', freq='ME'))
cosa: `to_period` trasforma ogni data nel suo mese (o trimestre, anno): comoda come chiave per `groupby`.
cerca: to_period Grouper freq mese trimestre anno raggruppare per mese chiave period
livello: avanzato

```python
import pandas as pd

chiamate = pd.read_excel('rubrica.xlsx', sheet_name='Chiamate', skipfooter=1)
mese = chiamate['giorno'].dt.to_period('M')
print(chiamate.groupby(mese)['minuti'].sum().to_dict())
```

```uscita
{Period('2027-05', 'M'): 16, Period('2027-06', 'M'): 35, Period('2027-07', 'M'): 27}
```

## Scrivere una data come testo {#data-strftime}
sintassi: s.dt.strftime('%d/%m/%Y')
cosa: Trasforma le date in testi con il formato scelto: `%d` giorno, `%m` mese, `%Y` anno a quattro cifre, `%H:%M` ore e minuti.
cerca: strftime formato data testo formattare gg/mm/aaaa stampare data italiano
livello: base

```python
import pandas as pd

giorno = pd.Series(pd.to_datetime(['2027-05-03 09:30', '2027-12-25 18:05']))
print(giorno.dt.strftime('%d/%m/%Y').tolist())
print(giorno.dt.strftime('%d/%m/%Y %H:%M').tolist())
```

```uscita
['03/05/2027', '25/12/2027']
['03/05/2027 09:30', '25/12/2027 18:05']
```

## Togliere l’ora da una data {#data-normalize}
sintassi: s.dt.normalize() · s.dt.floor('h') · s.dt.date
cosa: `normalize` porta l’ora a mezzanotte e resta una data di pandas; `floor` arrotonda per difetto a ora, giorno o altro; `dt.date` dà oggetti `date` di Python, più lenti.
cerca: normalize floor ceil togliere ora orario mezzanotte solo data arrotondare timestamp
livello: medio
vedi: pandas.data-strftime, pandas.data-dt

Per confrontare solo i giorni e ignorare l’ora, `normalize` è la scelta più semplice.

```python
import pandas as pd

ora = pd.Series(pd.to_datetime(['2027-05-03 09:30', '2027-05-03 18:45']))
print(ora.dt.normalize().dt.strftime('%d/%m/%Y %H:%M').tolist())
print(ora.dt.floor('h').dt.strftime('%H:%M').tolist())
print(ora.dt.normalize().nunique())
```

```uscita
['03/05/2027 00:00', '03/05/2027 00:00']
['09:00', '18:00']
1
```

## Gestire i fusi orari {#data-fusi}
sintassi: s.dt.tz_localize('Europe/Rome') · s.dt.tz_convert('UTC')
cosa: `tz_localize` assegna un fuso a date «ingenue»; `tz_convert` le porta in un altro fuso senza cambiare l’istante.
cerca: fuso orario timezone tz_localize tz_convert UTC Europe/Rome ora legale offset aware naive
livello: avanzato

```python
import pandas as pd

ora = pd.Series(pd.to_datetime(['2027-07-01 12:00', '2027-12-01 12:00']))
roma = ora.dt.tz_localize('Europe/Rome')
utc = roma.dt.tz_convert('UTC')
print(utc.dt.strftime('%H:%M').tolist())
```

```uscita
['10:00', '11:00']
```
