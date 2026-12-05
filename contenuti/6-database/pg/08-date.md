---
argomento: date
titolo: Date e orari
intro: Data e ora attuali, calcoli con le date, formati e fusi orari.
---

## Data e ora attuali {#data-adesso}
sintassi: now()   ·   current_timestamp   ·   clock_timestamp()
cosa: `now()` restituisce l’istante in cui è iniziata la transazione; `clock_timestamp()` l’ora reale, che cambia a ogni chiamata.
cerca: adesso ora attuale timestamp now current_timestamp clock_timestamp oggi
concetto: data.adesso
livello: base
uscita: varia
vedi: pg.data-oggi

Dentro una transazione `now()` non cambia: ogni riga inserita riceve lo stesso orario.

```sql
SELECT now() AS adesso,
       current_timestamp AS stesso,
       clock_timestamp() AS reale;
```

## La data di oggi {#data-oggi}
sintassi: current_date
cosa: Restituisce la data di oggi come tipo `date`, senza l’ora; con `+ 1` si ottiene domani.
cerca: oggi data corrente current_date domani ieri giorno attuale
concetto: data.oggi
livello: base
uscita: varia
vedi: pg.data-adesso

La data dipende dal fuso orario della sessione.

```sql
SELECT current_date AS oggi,
       current_date + 1 AS domani;
```

## Aggiungere giorni o mesi a una data {#data-aggiungi}
ex: rp:postgresql/3#3
sintassi: data + intero   ·   data + INTERVAL '1 month'
cosa: Sommare un intero a una `date` aggiunge giorni; sommare un `INTERVAL` aggiunge mesi, ore e altro, e dà un timestamp.
cerca: aggiungere giorni mesi sommare data scadenza interval dateadd più
concetto: data.aggiungi
livello: base
vedi: pg.data-intervallo

Il 31 gennaio più un mese dà l’ultimo giorno di febbraio, non un errore.

```sql
SELECT DATE '2027-05-12' + 20 AS giorni,
       DATE '2027-01-31' + INTERVAL '1 month' AS mese;
```

```uscita
giorni     | mese
2027-06-01 | 2027-02-28 00:00:00
```

## Giorni tra due date {#data-differenza}
ex: rp:postgresql/3#4
sintassi: data2 - data1
cosa: Sottrarre due `date` dà il numero di giorni, un intero; sottrarre due timestamp dà un `INTERVAL`.
cerca: differenza giorni tra due date sottrarre datediff quanti giorni mancano
concetto: data.differenza
livello: base
vedi: pg.data-age

Per i mesi e gli anni compiuti usa `age()`.

```sql
SELECT DATE '2027-06-01' - DATE '2027-05-12' AS giorni;
```

```uscita
giorni
20
```

## Anni, mesi e giorni con age {#data-age}
sintassi: age(data_fine, data_inizio)   ·   age(data)
cosa: Restituisce un intervallo «umano» tra due date, in anni, mesi e giorni; con un solo argomento calcola da oggi.
cerca: età anni mesi giorni intervallo age differenza calendario compleanno
livello: medio
vedi: pg.ricetta-eta

Per ottenere solo gli anni: `date_part('year', age(…))`.

```sql
SELECT age(DATE '2027-06-01', DATE '1990-05-12') AS eta;
```

```uscita
eta
37 years 20 days
```

## Arrotondare una data con date_trunc {#data-trunc}
ex: rp:postgresql/3#5
sintassi: date_trunc('unità', valore)
cosa: Azzera tutto ciò che è più piccolo dell’unità scelta: `month` porta al primo del mese, `week` al lunedì.
cerca: troncare inizio mese settimana anno ora date_trunc arrotondare raggruppare periodo
livello: base
vedi: sql.agg-per-mese

È il modo più comodo per raggruppare per mese: `GROUP BY date_trunc('month', giorno)`.

```sql
SELECT date_trunc('month', TIMESTAMP '2027-05-12 15:30') AS mese,
       date_trunc('week', DATE '2027-05-12')::date AS settimana;
```

```uscita
mese                | settimana
2027-05-01 00:00:00 | 2027-05-10
```

## Estrarre anno, mese o giorno della settimana {#data-extract}
ex: rp:postgresql/3#6
sintassi: EXTRACT(parte FROM valore)
cosa: Estrae una parte di una data: `YEAR`, `MONTH`, `DAY`, `ISODOW` (giorno della settimana, lunedì = 1), `DOY` (giorno dell’anno).
cerca: estrarre anno mese giorno settimana extract date_part isodow parte
livello: base
vedi: pg.ricetta-compleanni-mese

Dalla versione 14 `EXTRACT` restituisce un `NUMERIC`.

```sql
SELECT EXTRACT(YEAR FROM DATE '2027-05-12') AS anno,
       EXTRACT(MONTH FROM DATE '2027-05-12') AS mese,
       EXTRACT(ISODOW FROM DATE '2027-05-12') AS giorno_settimana,
       EXTRACT(DOY FROM DATE '2027-05-12') AS giorno_anno;
```

```uscita
anno | mese | giorno_settimana | giorno_anno
2027 | 5    | 3                | 132
```

## Scrivere una data in un formato {#data-to-char}
ex: rp:postgresql/3#2
sintassi: to_char(valore, 'formato')
cosa: Trasforma una data o un’ora in un testo con il formato scelto: `DD` giorno, `MM` mese, `YYYY` anno, `HH24:MI` ora.
cerca: formattare data testo formato to_char all italiana dd/mm/yyyy ora stringa
concetto: data.formatta
livello: base
vedi: pg.data-to-date

I nomi dei mesi con `Month` escono in inglese, a meno che il server sia configurato in italiano.

```sql
SELECT to_char(DATE '2027-05-12', 'DD/MM/YYYY') AS italiano,
       to_char(TIMESTAMP '2027-05-12 15:30', 'HH24:MI') AS ora;
```

```uscita
italiano   | ora
12/05/2027 | 15:30
```

## Leggere una data da un testo {#data-to-date}
sintassi: to_date(testo, 'formato')
cosa: Trasforma un testo in una `date` seguendo il formato indicato: serve quando la data non è nella forma ISO `AAAA-MM-GG`.
cerca: leggere data testo parse to_date convertire stringa formato italiano
concetto: data.leggi
livello: base
vedi: pg.data-to-char

Per un orario completo usa `to_timestamp(testo, formato)`.

```sql
SELECT to_date('12/05/2027', 'DD/MM/YYYY') AS a,
       to_date('20270512', 'YYYYMMDD') AS b;
```

```uscita
a          | b
2027-05-12 | 2027-05-12
```

## Costruire una data dai numeri {#data-make-date}
sintassi: make_date(anno, mese, giorno)   ·   make_timestamp(anno, mese, giorno, ora, minuti, secondi)
cosa: Crea una data o un timestamp da numeri separati: più sicuro che comporre un testo.
cerca: creare data numeri anno mese giorno make_date make_timestamp costruire
concetto: data.crea
livello: base

Una data inesistente, come il 31 febbraio, dà errore.

```sql
SELECT make_date(2027, 5, 12) AS giorno,
       make_timestamp(2027, 5, 12, 15, 30, 0) AS momento;
```

```uscita
giorno     | momento
2027-05-12 | 2027-05-12 15:30:00
```

## Mostrare un orario in un altro fuso {#data-fuso-orario}
sintassi: timestamptz AT TIME ZONE 'Europe/Rome'
cosa: Converte un istante nell’ora locale di un fuso e restituisce un timestamp senza fuso.
cerca: fuso orario timezone convertire at time zone utc roma new york locale
concetto: data.fuso-orario
livello: medio
vedi: pg.tipo-timestamptz

I nomi dei fusi sono quelli del database IANA, come `Europe/Rome`; l’ora legale è gestita da sola.

```sql
SELECT TIMESTAMPTZ '2027-05-12 10:00+00' AT TIME ZONE 'Europe/Rome' AS roma,
       TIMESTAMPTZ '2027-05-12 10:00+00' AT TIME ZONE 'America/New_York' AS new_york;
```

```uscita
roma                | new_york
2027-05-12 12:00:00 | 2027-05-12 06:00:00
```

## Ultimo giorno del mese {#data-ultimo-giorno-mese}
sintassi: date_trunc('month', d) + INTERVAL '1 month - 1 day'
cosa: Si porta la data al primo del mese, si aggiunge un mese e si toglie un giorno: funziona anche con gli anni bisestili.
cerca: ultimo giorno mese quanti giorni ha febbraio bisestile fine mese calendario
concetto: data.ultimo-giorno-mese
livello: medio
vedi: pg.data-trunc

Per sapere quanti giorni ha il mese, estrai `DAY` dal risultato.

```sql
SELECT (date_trunc('month', TIMESTAMP '2027-02-10') + INTERVAL '1 month - 1 day')::date AS ultimo,
       EXTRACT(DAY FROM date_trunc('month', TIMESTAMP '2027-02-10') + INTERVAL '1 month - 1 day') AS giorni;
```

```uscita
ultimo     | giorni
2027-02-28 | 28
```

## Calcolare con gli intervalli {#data-intervallo}
sintassi: make_interval(days => n, hours => n)   ·   timestamp + INTERVAL '2 hours'
cosa: Un `INTERVAL` si crea da un testo o con `make_interval` e si somma a date e orari; ore e minuti si accumulano senza problemi.
cerca: intervallo make_interval ore minuti giorni sommare durata calcolo tempo
livello: medio
vedi: pg.tipo-interval

`make_interval` accetta i nomi `years`, `months`, `weeks`, `days`, `hours`, `mins`, `secs`.

```sql
SELECT make_interval(days => 10, hours => 3) AS durata,
       TIMESTAMP '2027-05-12 10:00' + INTERVAL '2 hours 30 minutes' AS dopo;
```

```uscita
durata           | dopo
10 days 03:00:00 | 2027-05-12 12:30:00
```

## Intervalli di date con daterange {#data-daterange}
sintassi: daterange(inizio, fine)   ·   range @> valore   ·   range1 && range2
cosa: Il tipo `daterange` rappresenta un periodo: l’inizio è incluso, la fine esclusa. Si controlla contenimento e sovrapposizione.
cerca: periodo range intervallo date sovrapposizione prenotazioni overlap contiene daterange
livello: avanzato
vedi: pg.array-contiene

Con un vincolo `EXCLUDE USING gist` il database può impedire periodi sovrapposti.

```sql
SELECT daterange('2027-05-01', '2027-06-01') @> DATE '2027-05-15' AS dentro,
       daterange('2027-05-01', '2027-06-01')
       && daterange('2027-05-20', '2027-07-01') AS si_sovrappongono;
```

```uscita
dentro | si_sovrappongono
true   | true
```
