---
argomento: tipi-affinita
titolo: Tipi e affinità
intro: In SQLite il tipo sta nel valore, non nella colonna: queste voci spiegano che cosa succede davvero.
---

## I cinque tipi di valore {#tipi-classi}
sintassi: typeof(valore)
cosa: Ogni valore è `INTEGER`, `REAL`, `TEXT`, `BLOB` o `NULL`; `typeof()` dice quale. Non esistono tipi per date e booleani.
cerca: storage class classi memorizzazione integer real text blob null tipo dinamico
livello: base
vedi: sqlite.tipi-affinita, sqlite.tipi-date-testo
ex: rp:sqlite/2#3

```sql
SELECT typeof(1) AS a, typeof(1.5) AS b, typeof('x') AS c,
  typeof(x'ff') AS d, typeof(NULL) AS e;
```

```uscita
a       | b    | c    | d    | e
integer | real | text | blob | null
```

## La colonna prova a convertire {#tipi-affinita}
cosa: Il tipo dichiarato è solo un’affinità: SQLite converte il valore se può, altrimenti lo conserva com’è, anche testo in una colonna di interi.
cerca: affinity conversione colonna integer testo numero accetta errore
livello: base
vedi: sqlite.strict-tabella, sqlite.tipi-nomi-affinita

Per ottenere un errore al posto della conversione serve una tabella `STRICT`.

```sql
CREATE TABLE prezzi (euro INTEGER);
INSERT INTO prezzi VALUES ('12'), (3.0), (3.5), ('gratis');
SELECT euro, typeof(euro) AS tipo FROM prezzi ORDER BY rowid;
```

```uscita
euro   | tipo
12     | integer
3      | integer
3.5    | real
gratis | text
```

## Quale affinità ha un tipo dichiarato {#tipi-nomi-affinita}
cosa: SQLite deduce l’affinità dal nome: `INT` dà intero, `CHAR`, `CLOB` o `TEXT` dà testo, `REAL`, `FLOA` o `DOUB` dà reale, nessun tipo dà `BLOB`, il resto `NUMERIC`.
cerca: varchar double boolean decimal numeric nome tipo regole dichiarato
livello: medio
vedi: sqlite.tipi-affinita

Così `BOOLEAN` e `DECIMAL(5,2)` sono accettati ma si comportano come `NUMERIC`.

```sql
CREATE TABLE t (a VARCHAR(10), b DOUBLE, c BOOLEAN, d DECIMAL(5,2), e);
INSERT INTO t VALUES (12, '5', '7', '3.50', '12');
SELECT typeof(a) AS a, typeof(b) AS b, typeof(c) AS c,
  typeof(d) AS d, typeof(e) AS e FROM t;
```

```uscita
a    | b    | c       | d    | e
text | real | integer | real | text
```

## VARCHAR non limita la lunghezza {#tipi-testo-senza-limite}
cosa: Il numero tra parentesi viene ignorato: una colonna `VARCHAR(3)` accetta testi di qualsiasi lunghezza. Per imporre un limite usa `CHECK (length(nome) <= 3)`.
cerca: varchar lunghezza limite massimo char length check troncare
livello: base
vedi: sqlite.tipi-nomi-affinita

```sql
CREATE TABLE t (nome VARCHAR(3));
INSERT INTO t VALUES ('abcdefgh');
SELECT nome, length(nome) AS lunghezza FROM t;
```

```uscita
nome     | lunghezza
abcdefgh | 8
```

## Le date come testo {#tipi-date-testo}
cosa: Il formato consigliato è il testo `AAAA-MM-GG` (o `AAAA-MM-GG HH:MM:SS`): ordinato come testo, risulta ordinato anche nel tempo.
cerca: date testo iso 8601 ordinare formato memorizzare data tipo
livello: base
vedi: sqlite.tipi-date-unix, sqlite.data-modificatori, sql.tipo-date

Evita formati come `12/05/2027`: non si ordinano e le funzioni di data non li capiscono.

```sql
SELECT nome, nato, typeof(nato) AS tipo
FROM contatti
WHERE nato IS NOT NULL
ORDER BY nato
LIMIT 3;
```

```uscita
nome  | nato       | tipo
Paolo | 1965-12-01 | text
Luca  | 1979-07-30 | text
Marco | 1985-11-03 | text
```

## Le date come numeri Unix {#tipi-date-unix}
sintassi: unixepoch(data) · datetime(secondi, 'unixepoch')
cosa: Un intero con i secondi dal 1° gennaio 1970 UTC: occupa poco, si confronta e si somma bene, e si converte in testo quando serve.
cerca: unix timestamp epoch secondi data intero conversione
concetto: data.timestamp
livello: medio
da: SQLite 3.38
vedi: sqlite.tipi-date-testo

```sql
SELECT unixepoch('2027-05-12') AS secondi,
  datetime(1810080000, 'unixepoch') AS testo,
  typeof(unixepoch('2027-05-12')) AS tipo;
```

```uscita
secondi    | testo               | tipo
1810080000 | 2027-05-12 00:00:00 | integer
```

## Vero e falso sono 1 e 0 {#tipi-booleani}
sintassi: TRUE · FALSE
cosa: Non c’è un tipo booleano: `TRUE` e `FALSE` sono scritture di 1 e 0, e i confronti restituiscono 1 o 0.
cerca: boolean booleano vero falso true false flag 0 1
livello: base
da: SQLite 3.23
vedi: sqlite.tipi-classi, sql.tipo-boolean
ex: rp:sqlite/2#4

Una colonna di flag si dichiara `INTEGER NOT NULL DEFAULT 0`, come `preferito` nella rubrica.

```sql
SELECT TRUE AS vero, FALSE AS falso,
  typeof(TRUE) AS tipo, 1 = 1 AS confronto;
```

```uscita
vero | falso | tipo    | confronto
1    | 0     | integer | 1
```

## Confrontare tipi diversi {#tipi-confronto}
cosa: In una colonna con valori misti l’ordine è fisso: prima `NULL`, poi i numeri, poi i testi, infine i `BLOB`.
cerca: ordinamento misto tipi null blob confronto sort order by mescolati
livello: avanzato
vedi: sqlite.tipi-classi

Il numero `1` e il testo `'1'` non sono mai uguali con `=` se nessuna delle due parti ha un’affinità numerica.

```sql
CREATE TABLE misti (v);
INSERT INTO misti VALUES ('b'), (10), (NULL), (x'00'), (2.5), ('a');
SELECT v, typeof(v) AS tipo FROM misti ORDER BY v;
```

```uscita
v    | tipo
NULL | null
2.5  | real
10   | integer
a    | text
b    | text
\x00 | blob
```

## Soldi in centesimi, non in decimali {#tipi-decimali}
cosa: I numeri `REAL` hanno errori di arrotondamento: per gli importi conserva i centesimi in un intero e dividi solo per mostrarli.
cerca: denaro soldi importi decimali float arrotondamento centesimi prezzo
livello: medio
vedi: sqlite.tipi-affinita

```sql
SELECT 0.1 + 0.2 = 0.3 AS uguale,
  0.1 + 0.2 AS somma,
  10 + 20 = 30 AS in_centesimi;
```

```uscita
uguale | somma               | in_centesimi
0      | 0.30000000000000004 | 1
```

## rowid, la colonna nascosta {#tipi-rowid}
sintassi: rowid
cosa: Ogni tabella ordinaria ha un intero nascosto che identifica la riga; una nuova riga prende il valore massimo più uno.
cerca: rowid oid colonna nascosta identificatore riga numerazione
livello: base
vedi: sqlite.tipi-integer-primary-key, sqlite.elimina-doppioni

Senza `SELECT rowid` non lo vedi: `SELECT *` lo salta.

```sql
CREATE TABLE note (testo TEXT);
INSERT INTO note VALUES ('uno'), ('due');
DELETE FROM note WHERE testo = 'uno';
INSERT INTO note VALUES ('tre');
SELECT rowid, testo FROM note ORDER BY rowid;
```

```uscita
rowid | testo
2     | due
3     | tre
```

## INTEGER PRIMARY KEY si numera da sola {#tipi-integer-primary-key}
sintassi: id INTEGER PRIMARY KEY
cosa: Una colonna dichiarata esattamente `INTEGER PRIMARY KEY` è un altro nome di `rowid` e prende da sola il numero successivo; `INT PRIMARY KEY` no.
cerca: chiave primaria autoincrement numerazione automatica id integer int
concetto: sql.contatore-automatico
livello: base
vedi: sqlite.tipi-rowid, sqlite.tipi-autoincrement, sql.vincolo-primary-key
ex: rp:sqlite/2#1

```sql
CREATE TABLE a (id INTEGER PRIMARY KEY, n TEXT);
CREATE TABLE b (id INT PRIMARY KEY, n TEXT);
INSERT INTO a (n) VALUES ('x');
INSERT INTO b (n) VALUES ('x');
SELECT a.id AS con_integer, b.id AS con_int FROM a, b;
```

```uscita
con_integer | con_int
1           | NULL
```

## AUTOINCREMENT e quando non serve {#tipi-autoincrement}
sintassi: id INTEGER PRIMARY KEY AUTOINCREMENT
cosa: Impedisce di riusare i numeri di righe cancellate; costa una tabella in più e quasi mai serve, perché `INTEGER PRIMARY KEY` è già sufficiente.
cerca: autoincrement sqlite_sequence riutilizzo id cancellati monotono
livello: medio
vedi: sqlite.tipi-integer-primary-key

Senza `AUTOINCREMENT` l’id 2 cancellato sarebbe riassegnato alla riga `z`.

```sql
CREATE TABLE t (id INTEGER PRIMARY KEY AUTOINCREMENT, a TEXT);
INSERT INTO t (a) VALUES ('x'), ('y');
DELETE FROM t WHERE id = 2;
INSERT INTO t (a) VALUES ('z');
SELECT id, a FROM t ORDER BY id;
```

```uscita
id | a
1  | x
3  | z
```
