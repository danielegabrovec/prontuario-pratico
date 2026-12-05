---
argomento: colonne
titolo: Colonne larghe: Cassandra e CQL
intro: Cassandra e ScyllaDB si interrogano con CQL, un linguaggio simile a SQL ma senza join, con la chiave di partizione al centro. I blocchi sono marcati `sql`: è CQL.
---

## Collegarsi con cqlsh {#cql-cqlsh}
sintassi: cqlsh indirizzo porta
cosa: `cqlsh` è la shell dei comandi CQL di Cassandra e ScyllaDB. Senza argomenti si collega al nodo locale sulla porta 9042.
cerca: cqlsh cassandra scylladb cql shell connessione 9042 terminale
concetto: sql.connetti
livello: base
vedi: nosql.cql-keyspace
prova: fermo

Dentro `cqlsh` il comando `DESCRIBE KEYSPACES` elenca i keyspace.

```bash
cqlsh 127.0.0.1 9042
```

## Creare un keyspace {#cql-keyspace}
sintassi: CREATE KEYSPACE nome WITH replication = { … }
cosa: Il keyspace è l’equivalente del database: contiene le tabelle e dice quante copie dei dati tenere (il fattore di replicazione). `USE` lo seleziona.
cerca: cql keyspace create replication simplestrategy networktopologystrategy cassandra database
concetto: sql.crea-database
livello: base
vedi: nosql.cql-crea-tabella

`SimpleStrategy` va bene per le prove su un nodo; in produzione si usa `NetworkTopologyStrategy`. Questo è CQL, non SQL standard.

```sql
CREATE KEYSPACE IF NOT EXISTS rubrica
WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 1};

USE rubrica;
```

## Creare una tabella con partizione e clustering {#cql-crea-tabella}
sintassi: CREATE TABLE nome (colonne, PRIMARY KEY ((partizione), clustering))
cosa: La chiave primaria ha due parti: la chiave di partizione (tra parentesi) decide su quali nodi stanno le righe, le colonne di clustering le ordinano dentro la partizione.
cerca: cql create table primary key partition key clustering order cassandra tabella
concetto: sql.crea-tabella
livello: base
vedi: nosql.cql-modellare-query, nosql.cql-insert

Qui tutte le chiamate di un contatto stanno nella stessa partizione, dalla più recente.

```sql
CREATE TABLE chiamate (
  contatto_id int,
  giorno date,
  minuti int,
  PRIMARY KEY ((contatto_id), giorno)
) WITH CLUSTERING ORDER BY (giorno DESC);
```

## Modellare le tabelle per le query {#cql-modellare-query}
sintassi: una tabella per ogni query, con la chiave di partizione = il filtro usato
cosa: In Cassandra non si disegnano le tabelle sui dati ma sulle domande: per cercare i contatti per città serve una tabella con `citta` come chiave di partizione.
cerca: cql modellazione query first denormalizzazione duplicare dati tabella per query cassandra
concetto: sql.chiave-primaria
livello: medio
vedi: nosql.cql-crea-tabella, nosql.cql-select

Non ci sono join: scrivi lo stesso contatto in più tabelle, una per ogni modo di cercarlo. I dati si duplicano di proposito.

```sql
CREATE TABLE contatti_per_citta (
  citta text,
  cognome text,
  id int,
  nome text,
  PRIMARY KEY ((citta), cognome, id)
);
```

## Inserire una riga {#cql-insert}
sintassi: INSERT INTO tabella (colonne) VALUES (valori) [IF NOT EXISTS]
cosa: Scrive una riga. Se la chiave primaria esiste già la riga viene sovrascritta, perché in Cassandra `INSERT` e `UPDATE` sono entrambi upsert.
cerca: cql insert into values if not exists upsert scrivere riga cassandra
concetto: sql.inserisci
livello: base
vedi: nosql.cql-update, nosql.cql-ttl

`IF NOT EXISTS` evita la sovrascrittura ma costa molto di più: usalo solo quando serve davvero.

```sql
INSERT INTO chiamate (contatto_id, giorno, minuti)
VALUES (1, '2027-05-03', 12);
```

## Leggere le righe di una partizione {#cql-select}
sintassi: SELECT colonne FROM tabella WHERE chiave_partizione = valore
cosa: La lettura efficiente indica sempre la chiave di partizione intera. Le righe tornano nell’ordine di clustering della tabella.
cerca: cql select where partition key leggere righe allow filtering cassandra query
concetto: sql.filtra
livello: base
vedi: nosql.cql-intervallo, nosql.cql-modellare-query

Senza la chiave di partizione CQL rifiuta la query, a meno di `ALLOW FILTERING`, che legge tutto il cluster e va evitato.

```sql
SELECT giorno, minuti FROM chiamate
WHERE contatto_id = 1;
```

## Leggere un intervallo di righe {#cql-intervallo}
sintassi: WHERE chiave_partizione = valore AND colonna_clustering >= valore
cosa: Sulle colonne di clustering puoi usare `<`, `<=`, `>`, `>=` e `IN`, dopo aver fissato la partizione. È il modo per prendere un periodo di tempo.
cerca: cql intervallo range clustering between date maggiore limit order by cassandra
livello: medio
vedi: nosql.cql-select

`ORDER BY` accetta solo l’ordine di clustering o il suo inverso.

```sql
SELECT giorno, minuti FROM chiamate
WHERE contatto_id = 1
  AND giorno >= '2027-06-01'
LIMIT 10;
```

## Modificare una riga {#cql-update}
sintassi: UPDATE tabella SET colonna = valore WHERE chiave_primaria_completa
cosa: Cambia le colonne indicate di una riga. Il `WHERE` deve contenere tutta la chiave primaria, e le colonne della chiave non si possono modificare.
cerca: cql update set modificare aggiornare riga chiave primaria cassandra
concetto: sql.aggiorna
livello: base
vedi: nosql.cql-insert

Se la riga non esiste, `UPDATE` la crea.

```sql
UPDATE chiamate SET minuti = 15
WHERE contatto_id = 1 AND giorno = '2027-05-03';
```

## Eliminare una riga {#cql-delete}
sintassi: DELETE FROM tabella WHERE chiave_primaria
cosa: Elimina una riga, oppure una sola colonna se la nomini dopo `DELETE`. Con la sola chiave di partizione elimina l’intera partizione.
cerca: cql delete eliminare cancellare riga partizione tombstone lapide cassandra
concetto: sql.elimina
livello: medio
vedi: nosql.cql-ttl

Cassandra non cancella subito: scrive una lapide (tombstone) che resta per `gc_grace_seconds`, di norma 10 giorni. Molte lapidi rallentano le letture.

```sql
DELETE FROM chiamate
WHERE contatto_id = 1 AND giorno = '2027-05-03';
```

## Far scadere i dati con il TTL {#cql-ttl}
sintassi: INSERT … USING TTL secondi · SELECT TTL(colonna)
cosa: `USING TTL` fa sparire i dati scritti dopo i secondi indicati. `TTL(colonna)` dice quanti secondi mancano.
cerca: cql ttl scadenza using ttl secondi expire cassandra scaduto tempo
concetto: sql.scadenza
livello: medio
vedi: nosql.cql-insert, redis.expire

Il TTL vale per le colonne scritte con quel comando: riscrivere una colonna senza TTL lo toglie. 86400 secondi sono un giorno.

```sql
INSERT INTO chiamate (contatto_id, giorno, minuti)
VALUES (3, '2027-06-11', 25)
USING TTL 86400;

SELECT TTL(minuti) FROM chiamate
WHERE contatto_id = 3 AND giorno = '2027-06-11';
```

## Scegliere il livello di consistenza {#cql-consistenza}
sintassi: CONSISTENCY livello
cosa: Dice a quante repliche chiedere risposta: `ONE` è veloce, `QUORUM` richiede la maggioranza, `ALL` le richiede tutte. In `cqlsh` vale per le query seguenti.
cerca: cql consistency quorum one all livello repliche consistenza lettura scrittura cassandra
livello: avanzato
vedi: nosql.consistenza-eventuale

Se leggi e scrivi entrambi con `QUORUM`, la lettura vede sempre l’ultima scrittura. Nei driver il livello si imposta per singola istruzione.

```sql
CONSISTENCY QUORUM;

SELECT minuti FROM chiamate
WHERE contatto_id = 1 AND giorno = '2027-05-03';
```
