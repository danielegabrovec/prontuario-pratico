---
argomento: modificare-eliminare
titolo: Modificare ed eliminare righe
intro: UPDATE e DELETE: come cambiare o togliere righe senza toccare quelle sbagliate.
---

## UPDATE con WHERE {#update-where}
sintassi: UPDATE tabella SET colonna = valore WHERE condizione
cosa: Cambia il valore di una colonna nelle sole righe che soddisfano la condizione.
cerca: modificare aggiornare cambiare valore update set riga correggere
concetto: sql.aggiorna
livello: base
vedi: sql.update-senza-where

Per colpire una sola riga filtra sulla chiave primaria.

```sql
UPDATE contatti SET citta = 'Firenze' WHERE id = 5;
SELECT nome, citta FROM contatti WHERE id = 5;
```

```uscita
nome | citta
Sara | Firenze
```

## UPDATE di più colonne {#update-piu-colonne}
sintassi: UPDATE tabella SET colonna1 = valore1, colonna2 = valore2 WHERE …
cosa: Cambia più colonne della stessa riga in un solo comando, separando le assegnazioni con la virgola.
cerca: modificare più campi insieme set multipli aggiornare colonne contemporaneamente
livello: base

```sql
UPDATE contatti
SET citta = 'Roma', telefono = '333 000 0199'
WHERE id = 5;
SELECT nome, citta, telefono FROM contatti WHERE id = 5;
```

```uscita
nome | citta | telefono
Sara | Roma  | 333 000 0199
```

## UPDATE con un calcolo {#update-calcolo}
sintassi: UPDATE tabella SET colonna = colonna + valore WHERE …
cosa: Il nuovo valore può usare quello vecchio della stessa riga, per esempio per aumentare un numero.
cerca: incrementare aumentare somma espressione calcolo contatore update formula
livello: medio

```sql
UPDATE chiamate SET minuti = minuti + 5 WHERE id = 2;
SELECT id, minuti FROM chiamate WHERE id = 2;
```

```uscita
id | minuti
2  | 9
```

## UPDATE su più righe {#update-piu-righe}
sintassi: UPDATE tabella SET colonna = valore WHERE condizione larga
cosa: Se la condizione vale per molte righe, le cambia tutte: qui diventano preferiti i contatti di Milano.
cerca: aggiornamento massivo molte righe condizione update bulk preferiti
livello: medio

```sql
UPDATE contatti SET preferito = TRUE WHERE citta = 'Milano';
SELECT nome FROM contatti WHERE preferito = TRUE ORDER BY nome;
```

```uscita
nome
Anna
Giulia
Luca
Marco
Paolo
```

## Il pericolo di UPDATE senza WHERE {#update-senza-where}
sintassi: UPDATE tabella SET colonna = valore
cosa: Senza `WHERE` il comando cambia ogni riga della tabella: qui tutti i contatti finiscono a Roma.
cerca: errore classico tutte le righe dimenticato where disastro sovrascrivere
livello: base

Prima di un `UPDATE` importante, scrivi e lancia la `SELECT` con lo stesso `WHERE`: vedi subito quali righe cambierebbero.

```sql
UPDATE contatti SET citta = 'Roma';
SELECT DISTINCT citta FROM contatti;
```

```uscita
citta
Roma
```

## UPDATE con una sottoquery {#update-sottoquery}
sintassi: UPDATE tabella SET colonna = (SELECT …) WHERE …
cosa: Il valore da scrivere può venire da un’altra query, così non devi conoscere in anticipo l’`id`.
cerca: sottoquery subselect valore da altra tabella update lookup set select
livello: avanzato

La sottoquery deve restituire una sola riga e una sola colonna.

```sql
UPDATE contatti
SET gruppo_id = (SELECT id FROM gruppi WHERE nome = 'Amici')
WHERE gruppo_id IS NULL;
SELECT nome, gruppo_id FROM contatti WHERE id = 8;
```

```uscita
nome   | gruppo_id
Davide | 2
```

## UPDATE che restituisce le righe cambiate {#update-returning}
sintassi: UPDATE … SET … WHERE … RETURNING colonne
cosa: Dopo la modifica restituisce i valori nuovi delle righe toccate, senza una `SELECT` successiva.
cerca: returning righe modificate risultato update valori nuovi conferma
livello: medio

MariaDB non ha `RETURNING` per `UPDATE`, MySQL non lo ha affatto.

```sql
UPDATE contatti SET citta = 'Firenze' WHERE id = 5
RETURNING id, nome, citta;
```

```uscita
id | nome | citta
5  | Sara | Firenze
```

## DELETE con WHERE {#delete-where}
sintassi: DELETE FROM tabella WHERE condizione
cosa: Elimina le righe che soddisfano la condizione e lascia intatte le altre.
cerca: cancellare rimuovere righe delete from togliere eliminare record
concetto: sql.elimina
livello: base
vedi: sql.delete-senza-where

Qui scompaiono le chiamate sotto i 5 minuti.

```sql
DELETE FROM chiamate WHERE minuti < 5;
SELECT COUNT(*) AS rimaste FROM chiamate;
```

```uscita
rimaste
5
```

## Il pericolo di DELETE senza WHERE {#delete-senza-where}
sintassi: DELETE FROM tabella
cosa: Senza `WHERE` svuota l’intera tabella: la struttura resta, tutte le righe spariscono.
cerca: svuotare tutto cancellare tutte le righe errore classico disastro truncate
livello: base

Come per `UPDATE`, controlla prima con una `SELECT` che usa la stessa condizione. Per svuotare una tabella di proposito, `DELETE FROM tabella` va bene in ogni motore.

```sql
DELETE FROM chiamate;
SELECT COUNT(*) AS rimaste FROM chiamate;
```

```uscita
rimaste
0
```

## DELETE con una sottoquery {#delete-sottoquery}
sintassi: DELETE FROM tabella WHERE colonna IN (SELECT …)
cosa: Elimina le righe scelte da un’altra query: qui i contatti che non hanno mai chiamato.
cerca: cancellare orfani senza collegamenti subselect not in pulizia dati
livello: avanzato

```sql
DELETE FROM contatti
WHERE id NOT IN (SELECT contatto_id FROM chiamate);
SELECT COUNT(*) AS rimasti FROM contatti;
```

```uscita
rimasti
5
```

## DELETE che restituisce le righe eliminate {#delete-returning}
sintassi: DELETE FROM tabella WHERE … RETURNING colonne
cosa: Restituisce i valori delle righe appena cancellate: utile per registrare che cosa è stato tolto.
cerca: returning righe cancellate log audit conferma delete valori eliminati
livello: medio

```sql
DELETE FROM chiamate WHERE id = 7 RETURNING id, minuti;
```

```uscita
id | minuti
7  | 9
```
