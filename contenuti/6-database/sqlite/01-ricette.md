---
argomento: ricette
titolo: Ricette pronte
intro: Le cose più cercate in SQLite, ognuna completa e da copiare.
---

## Cercare senza distinguere maiuscole {#cerca-senza-maiuscole}
sintassi: colonna = valore COLLATE NOCASE
cosa: Confronta due testi ignorando maiuscole e minuscole, per le lettere senza accento.
cerca: case insensitive nocase uguale confronto minuscole collation
livello: base
vedi: sqlite.like-glob, sqlite.indice-nocase, sql.where-like
ex: rp:sqlite/4#2

`NOCASE` conosce solo le lettere ASCII: «è» e «È» restano diverse. Per ottenere lo stesso effetto in ogni query, dichiara la colonna con `COLLATE NOCASE`.

```sql
SELECT nome, cognome FROM contatti
WHERE nome = 'anna' COLLATE NOCASE
ORDER BY nome;
```

```uscita
nome | cognome
Anna | Bianchi
```

## Data e ora di oggi {#data-di-oggi}
sintassi: date('now', 'localtime')
cosa: Restituisce la data di oggi come testo `AAAA-MM-GG`; senza `localtime` è l’ora UTC, non quella del tuo fuso.
cerca: oggi adesso now current date timestamp fuso utc
concetto: data.oggi
livello: base
uscita: varia
vedi: sqlite.data-locale, sqlite.data-modificatori

Le date di SQLite sono testi: non esiste un tipo data.

```sql
SELECT date('now') AS oggi_utc,
  date('now', 'localtime') AS oggi,
  datetime('now', 'localtime') AS adesso;
```

## Calcolare l’età da una data di nascita {#eta-da-nascita}
cosa: Sottrae gli anni e toglie uno se il compleanno non è ancora passato; al posto della data fissa usa `date('now')`.
cerca: anni compleanno nato età birthday age differenza
concetto: data.eta
livello: base
vedi: sqlite.data-differenza, sql.funzione-current-date

Il confronto `%m-%d` tra due testi dà 1 o 0: è il «meno uno» del compleanno non ancora arrivato.

```sql
SELECT nome,
  strftime('%Y', '2027-06-01') - strftime('%Y', nato)
  - (strftime('%m-%d', '2027-06-01') < strftime('%m-%d', nato)) AS eta
FROM contatti
WHERE nato IS NOT NULL
ORDER BY nome;
```

```uscita
nome   | eta
Anna   | 37
Davide | 34
Elena  | 25
Giulia | 29
Luca   | 47
Marco  | 41
Paolo  | 61
```

## Importare un CSV in una tabella nuova {#importa-csv}
sintassi: .import file.csv tabella
cosa: Il programma `sqlite3` crea la tabella dalla riga di intestazione e carica le righe; se la tabella esiste già, la prima riga diventa un dato.
cerca: csv import caricare file tabella delimitato virgola sqlite3
concetto: sql.importa-csv
livello: base
prova: fermo
vedi: sqlite.cli-import, sqlite.import-saltare-intestazione

Le colonne create così non hanno tipo: i valori restano testo. Per avere i tipi giusti crea prima la tabella e poi importa.

```text
sqlite3 rubrica.db
.mode csv
.import nuovi.csv nuovi
.schema nuovi
```

## Esportare una tabella in JSON {#esporta-json}
sintassi: json_group_array(json_object(chiave, valore, …))
cosa: Trasforma le righe in un unico testo JSON con un elenco di oggetti, pronto da mandare a un server.
cerca: json array object serializzare api export rest
livello: base
vedi: sqlite.json-aggrega, sqlite.cli-modi
ex: rp:sqlite/5#3

`ORDER BY` dentro la funzione (da SQLite 3.44) fissa l’ordine degli oggetti nell’elenco.

```sql
SELECT json_group_array(
  json_object('id', id, 'nome', nome) ORDER BY id
) AS dati
FROM gruppi;
```

```uscita
dati
[{"id":1,"nome":"Famiglia"},{"id":2,"nome":"Amici"},{"id":3,"nome":"Lavoro"}]
```

## Un contatore con UPSERT {#contatore-upsert}
tipo: ricetta
cosa: Una tabella di contatori: la prima volta inserisce 1, le volte dopo aggiunge 1, tutto con un solo comando.
cerca: counter incremento visite conteggio on conflict statistiche
livello: base
vedi: sqlite.upsert-aggiorna, sqlite.upsert-mantiene, sql.insert-upsert

Serve una chiave unica, qui il nome del contatore: è quella che fa scattare il conflitto.

### 1. Creare la tabella
cosa: La chiave primaria rende unico il nome del contatore.

```sql
CREATE TABLE contatori (
  chiave TEXT PRIMARY KEY,
  valore INTEGER NOT NULL
);
```

### 2. Incrementare
cosa: `ON CONFLICT … DO UPDATE` somma 1 se la chiave esiste già.

```sql
INSERT INTO contatori (chiave, valore) VALUES ('visite', 1)
  ON CONFLICT (chiave) DO UPDATE SET valore = valore + 1;
```

### Completo

```sql
CREATE TABLE contatori (chiave TEXT PRIMARY KEY, valore INTEGER NOT NULL);
INSERT INTO contatori (chiave, valore) VALUES ('visite', 1)
  ON CONFLICT (chiave) DO UPDATE SET valore = valore + 1;
INSERT INTO contatori (chiave, valore) VALUES ('visite', 1)
  ON CONFLICT (chiave) DO UPDATE SET valore = valore + 1;
INSERT INTO contatori (chiave, valore) VALUES ('accessi', 1)
  ON CONFLICT (chiave) DO UPDATE SET valore = valore + 1;
SELECT chiave, valore FROM contatori ORDER BY chiave;
```

```uscita
chiave  | valore
accessi | 1
visite  | 2
```

## Ricerca a testo pieno {#ricerca-testo-pieno}
tipo: ricetta
cosa: Una tabella FTS5 con titolo e testo degli appunti: si cerca per parola e i risultati escono dal più pertinente.
cerca: fts5 full text search match cercare parole appunti indice
concetto: sql.ricerca-testo
livello: medio
vedi: sqlite.fts5-crea, sqlite.fts5-ordina
ex: rp:sqlite/4#4

FTS5 è una tabella virtuale: dentro tiene un indice di tutte le parole. Si interroga con `MATCH` e si ordina con `rank`.

### 1. Creare la tabella
cosa: Le colonne elencate sono quelle in cui si cerca.

```sql
CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
```

### 2. Cercare
cosa: `MATCH` accetta parole, frasi tra virgolette e operatori; `ORDER BY rank` mette in cima i più pertinenti.

```sql
SELECT titolo FROM appunti
WHERE appunti MATCH 'pane' ORDER BY rank;
```

### Completo

```sql
CREATE VIRTUAL TABLE appunti USING fts5(titolo, testo);
INSERT INTO appunti (titolo, testo) VALUES
  ('Spesa', 'comprare il pane e il latte'),
  ('Telefonate', 'chiamare Anna per la cena'),
  ('Idee', 'pane fatto in casa con lievito');
SELECT titolo FROM appunti
WHERE appunti MATCH 'pane' ORDER BY rank;
```

```uscita
titolo
Spesa
Idee
```

## Fare una copia di sicurezza {#backup-database}
sintassi: VACUUM INTO 'file.db'
cosa: Scrive in un file nuovo una copia compatta e coerente del database, anche mentre altri lo stanno leggendo.
cerca: backup copia salvataggio vacuum into dump snapshot
concetto: sql.backup
livello: medio
prova: fermo
vedi: sqlite.cli-backup, sqlite.cli-dump
ex: rp:sqlite/6#6

Il file di destinazione non deve esistere già. Non copiare mai a mano un file `.db` mentre un programma lo usa: la copia può risultare rotta.

```sql
VACUUM INTO 'copia.db';
```

## Sommare i minuti per mese {#minuti-per-mese}
sintassi: strftime('%Y-%m', data)
cosa: Estrae anno e mese da un testo data e lo usa come chiave di raggruppamento.
cerca: group by mese anno totali report strftime mensile
livello: base
vedi: sqlite.data-formato-it, sql.agg-per-mese
ex: rp:sqlite/3#5

```sql
SELECT strftime('%Y-%m', giorno) AS mese,
  SUM(minuti) AS minuti
FROM chiamate
GROUP BY mese
ORDER BY mese;
```

```uscita
mese    | minuti
2027-05 | 16
2027-06 | 35
2027-07 | 27
```

## Eliminare i doppioni {#elimina-doppioni}
cosa: Tiene la riga con il `rowid` più piccolo per ogni email e cancella le altre.
cerca: duplicati duplicate delete rowid ripulire righe uguali
livello: medio
vedi: sqlite.tipi-rowid, sql.delete-sottoquery

Ogni tabella ordinaria ha una colonna nascosta `rowid`: è il modo più rapido per distinguere righe identiche.

```sql prepara
CREATE TABLE iscritti (email TEXT, nome TEXT);
INSERT INTO iscritti VALUES
  ('a@example.com', 'Anna'), ('b@example.com', 'Marco'), ('a@example.com', 'Anna bis');
```

```sql
DELETE FROM iscritti
WHERE rowid NOT IN (SELECT MIN(rowid) FROM iscritti GROUP BY email);
SELECT rowid, email, nome FROM iscritti ORDER BY rowid;
```

```uscita
rowid | email         | nome
1     | a@example.com | Anna
2     | b@example.com | Marco
```

## Leggere l’id appena inserito {#ultimo-id}
sintassi: last_insert_rowid()
cosa: Restituisce il `rowid` dell’ultima riga inserita su questa connessione.
cerca: autoincrement identity lastrowid chiave generata insert id
concetto: sql.ultimo-id
livello: base
vedi: sqlite.returning-insert, sql.insert-returning

Con SQLite 3.35 o successivo è più chiaro `INSERT … RETURNING id`.

```sql
INSERT INTO gruppi (nome) VALUES ('Vicini');
SELECT last_insert_rowid() AS id;
```

```uscita
id
4
```

## Salvare le impostazioni come JSON {#impostazioni-json}
cosa: Una colonna di testo con un oggetto JSON: si modifica un campo con `json_set` e si legge con `->>`.
cerca: json colonna configurazione settings preferenze json_set
livello: medio
vedi: sqlite.json-estrai, sqlite.json-modifica

```sql
CREATE TABLE utenti (id INTEGER PRIMARY KEY, impostazioni TEXT);
INSERT INTO utenti (impostazioni) VALUES ('{"tema":"scuro","corpo":14}');
UPDATE utenti SET impostazioni = json_set(impostazioni, '$.tema', 'chiaro');
SELECT impostazioni ->> 'tema' AS tema,
  impostazioni ->> 'corpo' AS corpo
FROM utenti;
```

```uscita
tema   | corpo
chiaro | 14
```

## Estrarre una riga a caso {#riga-casuale}
sintassi: ORDER BY random() LIMIT 1
cosa: `random()` dà un numero diverso a ogni riga: ordinando per quello e prendendo la prima si ottiene un contatto a caso.
cerca: random casuale sorteggio campione shuffle mescolare
livello: base
uscita: varia
vedi: sqlite.matematica, sql.limit-n

Su tabelle grandi è lento, perché ordina tutto.

```sql
SELECT nome FROM contatti
ORDER BY random()
LIMIT 1;
```

## Cambiare la struttura ricreando la tabella {#ricrea-tabella}
cosa: Per le modifiche che `ALTER TABLE` non sa fare: crei la tabella nuova, copi i dati, elimini la vecchia e rinomini.
cerca: migrazione alter table cambiare vincolo colonna rename drop copiare
livello: avanzato
vedi: sqlite.pragma-foreign-keys, sql.alter-rename-table, sql.alter-drop-column
ex: rp:sqlite/2#6

Fallo dentro una transazione e con le chiavi esterne spente, altrimenti `DROP TABLE` può fallire o cancellare righe collegate.

```sql
CREATE TABLE gruppi_nuova (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  colore TEXT DEFAULT 'grigio');
INSERT INTO gruppi_nuova (id, nome) SELECT id, nome FROM gruppi;
DROP TABLE gruppi;
ALTER TABLE gruppi_nuova RENAME TO gruppi;
SELECT id, nome, colore FROM gruppi ORDER BY id;
```

```uscita
id | nome     | colore
1  | Famiglia | grigio
2  | Amici    | grigio
3  | Lavoro   | grigio
```
