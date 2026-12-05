---
argomento: differenze
titolo: Differenze con gli altri database
intro: Le abitudini di MySQL e MariaDB che sorprendono chi viene da PostgreSQL o SQLite, e viceversa.
---

## Backtick e doppi apici per i nomi {#differenza-backtick}
sintassi: `nome_colonna`
cosa: MySQL e MariaDB proteggono i nomi con le virgolette inverse (backtick); PostgreSQL e SQLite usano i doppi apici.
cerca: backtick virgolette inverse identificatori nomi riservati parola riservata quote escape
livello: base
vedi: mysql.differenza-apici

Servono quando un nome coincide con una parola riservata, come `group` o `desc`. Con la modalità `ANSI_QUOTES` i doppi apici valgono anche qui.

```sql
CREATE TABLE `esame` (`group` INT, `desc` VARCHAR(20));
INSERT INTO `esame` VALUES (1, 'prova');
SELECT `group`, `desc` FROM `esame`;
```

```uscita
group | desc
1     | prova
```

## I doppi apici contengono testo {#differenza-apici}
sintassi: "testo" · 'testo'
cosa: In MySQL e MariaDB un testo tra doppi apici è una stringa, come tra apici singoli; in PostgreSQL sarebbe il nome di una colonna.
cerca: virgolette doppie apici stringa letterale ansi_quotes identificatore errore colonna inesistente
livello: base
vedi: mysql.differenza-backtick

Per scrivere codice che funzioni dappertutto usa sempre gli apici singoli per i testi.

```sql
SELECT "ciao" AS saluto;
```

```uscita
saluto
ciao
```

## UPDATE e DELETE con ORDER BY e LIMIT {#differenza-limit-delete}
sintassi: DELETE FROM tabella ORDER BY colonna LIMIT n
cosa: MySQL e MariaDB permettono di limitare quante righe modificare o cancellare, scegliendo l’ordine; altri database no.
cerca: delete limit update limit cancellare prime righe più vecchie order by
livello: medio
vedi: sql.limit-n

In PostgreSQL e SQLite serve una sottoquery sull’`id`. Con `LIMIT` ricordati sempre anche l’`ORDER BY`, altrimenti le righe toccate sono imprevedibili.

```sql
DELETE FROM chiamate ORDER BY giorno LIMIT 2;
SELECT COUNT(*) AS rimaste, MIN(giorno) AS prima
FROM chiamate;
```

```uscita
rimaste | prima
5       | 2027-06-10
```

## Vero e falso sono 1 e 0 {#differenza-booleani}
sintassi: TRUE = 1 · FALSE = 0
cosa: MySQL e MariaDB non hanno un tipo booleano: `TRUE` e `FALSE` sono i numeri 1 e 0, e si possono sommare.
cerca: booleano true false numeri intero confronto differenza tinyint postgresql boolean
livello: base
vedi: mysql.tipo-boolean

Un numero diverso da 0 è «vero» in una condizione, ma `5 = TRUE` è falso perché `TRUE` vale 1.

```sql
SELECT TRUE AS vero, FALSE AS falso,
       TRUE + TRUE AS somma,
       5 = TRUE AS cinque_e_vero;
```

```uscita
vero | falso | somma | cinque_e_vero
1    | 0     | 2     | 0
```

## L’operatore || non unisce i testi {#differenza-concat}
sintassi: CONCAT(a, b) invece di a || b
cosa: In MySQL e MariaDB `||` è un `OR` logico; per unire testi si usa `CONCAT()`, mentre PostgreSQL e SQLite usano `||`.
cerca: concatenare pipe doppia barra or logico stringhe unire pipes_as_concat differenza operatore
livello: base
vedi: mysql.concat

Con `SET sql_mode = CONCAT(@@sql_mode, ',PIPES_AS_CONCAT')` anche `||` unisce i testi.

```sql
SELECT 'a' || 'b' AS operatore_or,
       CONCAT('a', 'b') AS concat;
```

```uscita
operatore_or | concat
0            | ab
```

## GROUP BY: MySQL è severo, MariaDB tollerante {#differenza-group-by}
sintassi: sql_mode = 'ONLY_FULL_GROUP_BY'
cosa: Con `ONLY_FULL_GROUP_BY` una colonna fuori dal `GROUP BY` è un errore, come in PostgreSQL; MySQL 8 la tiene accesa, MariaDB no.
cerca: group by errore colonna non aggregata only_full_group_by incompatible 1055 postgresql
livello: medio
vedi: mysql.sql-mode

In MySQL 8.4 l’esempio dà 1. Dove la modalità è spenta, una query come `SELECT nome … GROUP BY gruppo_id` passa e restituisce un valore a caso del gruppo.

```sql
SELECT @@sql_mode LIKE '%ONLY_FULL_GROUP_BY%' AS attivo;
```

```uscita
attivo
0
```

## Maiuscole e accenti non contano nei confronti {#differenza-collation}
sintassi: colonna = 'testo' COLLATE collation
cosa: Con le collation predefinite, che finiscono per `_ci`, `'Anna' = 'anna'` è vero; PostgreSQL e SQLite confrontano esattamente.
cerca: maiuscole minuscole case insensitive accenti collation confronto testo uguale sensibile
livello: medio
vedi: mysql.charset-collation, mysql.ricetta-cerca-senza-accenti

Per un confronto esatto usa una collation `_bin` oppure la parola chiave `BINARY`. Cambia anche l’ordinamento.

```sql
SELECT 'Anna' = 'anna' AS maiuscole,
       'Jose' = 'José' AS accenti,
       'Jose' = 'José' COLLATE utf8mb4_bin AS esatto;
```

```uscita
maiuscole | accenti | esatto
1         | 1       | 0
```

## Upsert: ON DUPLICATE KEY o ON CONFLICT {#differenza-upsert}
sintassi: ON DUPLICATE KEY UPDATE colonna = VALUES(colonna)
cosa: MySQL e MariaDB scrivono l’upsert con `ON DUPLICATE KEY UPDATE`; PostgreSQL e SQLite con `ON CONFLICT … DO UPDATE`.
cerca: upsert confronto on conflict excluded postgresql sqlite inserisci o aggiorna differenza sintassi
livello: medio
vedi: mysql.upsert-duplicate-key, sql.insert-upsert

Il costrutto di MySQL non nomina la chiave in conflitto: scatta per qualsiasi indice univoco.

```sql
-- PostgreSQL e SQLite: ON CONFLICT (id) DO UPDATE SET nome = EXCLUDED.nome
INSERT INTO gruppi (id, nome) VALUES (1, 'Parenti')
ON DUPLICATE KEY UPDATE nome = VALUES(nome);
SELECT id, nome FROM gruppi ORDER BY id;
```

```uscita
id | nome
1  | Parenti
2  | Amici
3  | Lavoro
```

## Contatore automatico: tre nomi diversi {#differenza-auto-increment}
sintassi: AUTO_INCREMENT · AUTOINCREMENT · GENERATED AS IDENTITY
cosa: MySQL e MariaDB usano `AUTO_INCREMENT`; SQLite `AUTOINCREMENT`; PostgreSQL `GENERATED … AS IDENTITY` o `SERIAL`.
cerca: auto increment serial identity autoincrement chiave primaria numerazione confronto database
livello: base
vedi: mysql.auto-increment

Nel risultato, `EXTRA` contiene `auto_increment`. MariaDB 12.3 scrive `int(11)`; MySQL 8.4 scrive `int`.

```sql
SELECT column_type AS tipo, extra
FROM information_schema.columns
WHERE table_schema = DATABASE() AND table_name = 'gruppi' AND column_name = 'id';
```

```uscita
tipo    | extra
int(11) | auto_increment
```

## Dividere per zero dà NULL {#differenza-divisione-zero}
sintassi: 1 / 0
cosa: Una `SELECT` con divisione per zero restituisce `NULL` senza errore; PostgreSQL invece si ferma con un errore.
cerca: divisione per zero null errore division by zero div modulo intero risultato
livello: medio

In `INSERT` e `UPDATE`, con `STRICT` e `ERROR_FOR_DIVISION_BY_ZERO` accesi, la divisione per zero diventa un errore. `DIV` dà la divisione intera.

```sql
SELECT 1 / 0 AS divisione,
       10 DIV 3 AS intera,
       7 / 2 AS decimale;
```

```uscita
divisione | intera | decimale
NULL      | 3      | 3.5000
```

## SEQUENCE: un contatore solo di MariaDB {#differenza-sequence}
sintassi: CREATE SEQUENCE nome START WITH n
cosa: MariaDB ha le sequenze come PostgreSQL: un contatore indipendente da una tabella, letto con `NEXTVAL`.
cerca: sequence sequenza nextval contatore mariadb numero ordine progressivo create sequence
livello: avanzato
vedi: mysql.auto-increment

MySQL 8.4 non ha `CREATE SEQUENCE`: lì si usa `AUTO_INCREMENT`. Una sequenza serve quando il numero non appartiene a una sola tabella.

```sql
CREATE SEQUENCE numero_ordine START WITH 1000;
SELECT NEXTVAL(numero_ordine) AS a, NEXTVAL(numero_ordine) AS b;
```

```uscita
a    | b
1000 | 1001
```

## I nomi dei programmi in MySQL e MariaDB {#differenza-nomi-programmi}
sintassi: mysql = mariadb · mysqldump = mariadb-dump · mysqld = mariadbd
cosa: MariaDB ha rinominato i programmi con il prefisso `mariadb`; i vecchi nomi `mysql…` funzionano ancora come alternativa.
cerca: nomi programmi mariadb-dump mariadbd mariadb-admin mysqladmin comandi rinominati alias
livello: base
prova: fermo
vedi: mysql.client-mariadb, mysql.backup-mariadb-dump

Altre coppie: `mysqladmin` e `mariadb-admin`, `mysqlcheck` e `mariadb-check`. In un servizio di Windows o Linux il nome del servizio è `mariadb`.

```bash
mariadb --version
mariadb-dump --version
```
