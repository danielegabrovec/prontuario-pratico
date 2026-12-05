---
argomento: concetti
titolo: Concetti di base
intro: Le parole che servono per leggere ogni altra voce: tabella, chiave, NULL, schema e le famiglie di comandi.
---

## Tabella, riga e colonna {#concetto-tabella}
sintassi: SELECT * FROM tabella
cosa: Una tabella è una griglia: ogni colonna ha un nome e un tipo, ogni riga è un record con un valore per colonna.
cerca: record campo relazione entità griglia struttura dati concetto
livello: base

La tabella `gruppi` ha due colonne (`id`, `nome`) e tre righe.

```sql
SELECT * FROM gruppi ORDER BY id;
```

```uscita
id | nome
1  | Famiglia
2  | Amici
3  | Lavoro
```

## Chiave primaria {#concetto-chiave-primaria}
sintassi: id INTEGER PRIMARY KEY
cosa: È la colonna che identifica una sola riga: non si ripete e non è mai vuota, quindi `WHERE id = n` trova un solo contatto.
cerca: identificatore univoco id pk riga unica identità concetto
livello: base
vedi: sql.vincolo-primary-key

```sql
SELECT id, nome FROM contatti WHERE id = 3;
```

```uscita
id | nome
3  | Giulia
```

## Chiave esterna {#concetto-chiave-esterna}
sintassi: gruppo_id INTEGER REFERENCES gruppi (id)
cosa: È una colonna che contiene la chiave primaria di un’altra tabella: così una riga rimanda a una riga collegata.
cerca: relazione collegamento riferimento fk foreign key legame tabelle concetto
livello: base
vedi: sql.vincolo-foreign-key

Qui `gruppo_id` vale 1 per Anna e 3 per Marco: sono gli `id` della tabella `gruppi`.

```sql
SELECT id, nome, gruppo_id
FROM contatti
WHERE id IN (1, 2)
ORDER BY id;
```

```uscita
id | nome  | gruppo_id
1  | Anna  | 1
2  | Marco | 3
```

## NULL: il valore mancante {#concetto-null}
sintassi: colonna IS NULL
cosa: `NULL` significa «non si sa» o «non c’è»: non è zero e non è un testo vuoto.
cerca: vuoto mancante nullo assenza valore sconosciuto concetto
livello: base
vedi: sql.where-is-null

Si confronta con `IS NULL`, mai con `= NULL`.

```sql
SELECT nome, citta FROM contatti WHERE id = 5;
```

```uscita
nome | citta
Sara | NULL
```

## Schema {#concetto-schema}
sintassi: CREATE TABLE nome (colonna tipo, …)
cosa: Lo schema è la struttura del database: l’insieme di tabelle, colonne, tipi e vincoli, senza i dati.
cerca: struttura modello database progetto definizione concetto tabelle vuote
livello: base

Una tabella appena creata ha lo schema ma nessuna riga.

```sql
CREATE TABLE etichette (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
SELECT COUNT(*) AS righe FROM etichette;
```

```uscita
righe
0
```

## DDL: definire la struttura {#concetto-ddl}
sintassi: CREATE · ALTER · DROP
cosa: Il Data Definition Language crea, cambia ed elimina tabelle e altri oggetti: lavora sulla struttura, non sui dati.
cerca: data definition language create alter drop comandi struttura famiglia
livello: base
vedi: sql.create-table

Un comando senza risultato mostra «Fatto».

```sql
CREATE TABLE etichette (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
```

```uscita
Fatto
```

## DML: modificare i dati {#concetto-dml}
sintassi: INSERT · UPDATE · DELETE
cosa: Il Data Manipulation Language aggiunge, cambia ed elimina righe nelle tabelle esistenti.
cerca: data manipulation language insert update delete comandi dati famiglia
livello: base
vedi: sql.update-where

```sql
UPDATE gruppi SET nome = 'Colleghi' WHERE id = 3;
```

```uscita
Fatto
```

## DQL: leggere i dati {#concetto-dql}
sintassi: SELECT
cosa: Il Data Query Language è il solo comando `SELECT`: legge le righe e non cambia niente nel database.
cerca: data query language select interrogazione lettura query famiglia
livello: base
vedi: sql.select-colonne

```sql
SELECT nome FROM gruppi ORDER BY nome;
```

```uscita
nome
Amici
Famiglia
Lavoro
```
