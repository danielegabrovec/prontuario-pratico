---
argomento: insiemi
titolo: Operazioni sugli insiemi
intro: UNION, UNION ALL, INTERSECT ed EXCEPT: combinare i risultati di due query una sotto l’altra.
---

## Unire due risultati senza doppioni {#insiemi-union}
sintassi: SELECT … UNION SELECT …
cosa: `UNION` mette in fila i risultati di due query e toglie le righe uguali. Le colonne devono essere lo stesso numero, di tipo compatibile.
cerca: union unire risultati concatenare due query insieme doppioni distinti
concetto: sql.unione
livello: base
vedi: sql.insiemi-union-all, sql.insiemi-ordine

Le città dei contatti di Famiglia e di Lavoro: Milano compare due volte nei dati ma una sola nel risultato.

```sql
SELECT citta FROM contatti WHERE gruppo_id = 1
UNION
SELECT citta FROM contatti WHERE gruppo_id = 3
ORDER BY citta;
```

```uscita
citta
Milano
Napoli
Roma
```

## Unire due risultati tenendo i doppioni {#insiemi-union-all}
sintassi: SELECT … UNION ALL SELECT …
cosa: `UNION ALL` accoda i risultati senza togliere niente: è più veloce di `UNION` perché non cerca i doppioni.
cerca: union all accodare doppioni duplicati tenere tutte le righe veloce
livello: base
vedi: sql.insiemi-union

Usalo quando sai che i doppioni non ci sono o quando ti servono.

```sql
SELECT citta FROM contatti WHERE gruppo_id = 1
UNION ALL
SELECT citta FROM contatti WHERE gruppo_id = 3
ORDER BY citta;
```

```uscita
citta
Milano
Milano
Napoli
Roma
```

## Unire tabelle diverse con un’etichetta {#insiemi-union-etichetta}
sintassi: SELECT colonna, 'etichetta' AS tipo FROM a UNION ALL SELECT colonna, 'altra' FROM b
cosa: Con una colonna costante aggiungi a ogni riga la sua origine: utile per un elenco unico da più tabelle.
cerca: union tabelle diverse colonna costante origine tipo elenco unico etichetta
livello: medio
vedi: sql.insiemi-union-all

I nomi delle colonne del risultato vengono dalla prima `SELECT`.

```sql
SELECT nome, 'contatto' AS tipo FROM contatti WHERE id <= 2
UNION ALL
SELECT nome, 'gruppo' FROM gruppi
ORDER BY tipo, nome;
```

```uscita
nome     | tipo
Anna     | contatto
Marco    | contatto
Amici    | gruppo
Famiglia | gruppo
Lavoro   | gruppo
```

## Tenere solo le righe in comune {#insiemi-intersect}
sintassi: SELECT … INTERSECT SELECT …
cosa: `INTERSECT` restituisce solo le righe presenti in entrambi i risultati, senza doppioni.
cerca: intersect intersezione in comune presenti entrambi insieme
livello: medio
vedi: sql.insiemi-except

I contatti che sono preferiti e hanno anche telefonato.

```sql
SELECT id FROM contatti WHERE preferito = TRUE
INTERSECT
SELECT contatto_id FROM chiamate
ORDER BY id;
```

```uscita
id
1
3
6
```

## Togliere le righe presenti nell’altro risultato {#insiemi-except}
sintassi: SELECT … EXCEPT SELECT …
cosa: `EXCEPT` restituisce le righe del primo risultato che non compaiono nel secondo.
cerca: except differenza sottrazione minus togliere insiemi non presenti
livello: medio
vedi: sql.insiemi-intersect

Gli id dei contatti che non hanno mai telefonato. In Oracle lo stesso operatore si chiama `MINUS`.

```sql
SELECT id FROM contatti
EXCEPT
SELECT contatto_id FROM chiamate
ORDER BY id;
```

```uscita
id
5
7
8
```

## Ordinare e limitare il risultato di una UNION {#insiemi-ordine}
sintassi: SELECT … UNION SELECT … ORDER BY colonna LIMIT n
cosa: `ORDER BY` e `LIMIT` vanno una volta sola, in fondo, e valgono per tutto il risultato. Usa il nome di colonna della prima `SELECT`.
cerca: union order by limit ordinare risultato finale alias colonna prime righe
livello: medio
vedi: sql.insiemi-union

```sql
SELECT nome AS etichetta FROM gruppi
UNION ALL
SELECT cognome FROM contatti WHERE id <= 2
ORDER BY etichetta DESC
LIMIT 3;
```

```uscita
etichetta
Lavoro
Famiglia
Conti
```

## Unire query con colonne diverse {#insiemi-colonne-diverse}
sintassi: SELECT a, b … UNION SELECT a …
cosa: Le due query devono avere lo stesso numero di colonne, di tipi compatibili: altrimenti il database dà errore.
cerca: union errore colonne diverso each query must have same number result columns
livello: base
atteso: errore
vedi: sql.insiemi-union

Per riempire la colonna che manca scrivi `NULL` oppure un valore costante.

```sql
SELECT nome, cognome FROM contatti
UNION
SELECT nome FROM gruppi;
```
