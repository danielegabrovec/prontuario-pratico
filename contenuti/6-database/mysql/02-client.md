---
argomento: client
titolo: Il client da terminale
intro: Collegarsi al server con mysql o mariadb e muoversi tra database, tabelle e colonne.
---

## Collegarsi al server {#client-connetti}
sintassi: mysql -u utente -p -h host -P porta
cosa: Apre il client interattivo: `-u` è l’utente, `-p` chiede la password, `-h` l’indirizzo del server e `-P` la porta (3306 se manca).
cerca: connessione login accedere terminale prompt mysql client password host porta
concetto: sql.connetti
livello: base
prova: fermo
vedi: mysql.client-mariadb, mysql.client-database-subito

Non scrivere la password attaccata a `-p`: resterebbe nella cronologia della shell. Per uscire digita `exit`.

```bash
mysql -u daniele -p -h 127.0.0.1 -P 3306
```

## Collegarsi con il comando mariadb {#client-mariadb}
sintassi: mariadb -u utente -p
cosa: Nelle versioni recenti di MariaDB il client si chiama `mariadb`; `mysql` resta come nome alternativo.
cerca: mariadb client comando nome alias mysql terminale login root
livello: base
prova: fermo
vedi: mysql.client-connetti

Le opzioni sono identiche a quelle di `mysql`. Su MariaDB 12 il server si chiama `mariadbd`.

```bash
mariadb -u root -p
```

## Aprire subito un database {#client-database-subito}
sintassi: mysql -u utente -p nome_database
cosa: Aggiunge il nome del database in fondo: il client parte già dentro di esso, senza bisogno di `USE`.
cerca: database iniziale selezionare avvio default schema connessione diretta
livello: base
prova: fermo
vedi: mysql.client-use

```bash
mysql -u daniele -p rubrica
```

## Eseguire un comando senza entrare {#client-esegui-e-esci}
sintassi: mysql -u utente -p database -e "comando SQL"
cosa: Lancia un solo comando SQL, ne stampa il risultato e torna alla shell: comodo negli script.
cerca: script batch riga di comando execute one liner non interattivo opzione e
livello: medio
prova: fermo

Con `-B -N` l’output è separato da tabulazioni e senza intestazioni, facile da elaborare con altri programmi.

```bash
mysql -u daniele -p rubrica -e "SELECT COUNT(*) FROM contatti"
```

## Scegliere il database con USE {#client-use}
sintassi: USE nome_database
cosa: Dice al server con quale database lavorare: da lì in poi i nomi di tabella si intendono dentro di esso.
cerca: selezionare cambiare database corrente schema usa database
concetto: sql.usa-database
livello: base
vedi: mysql.client-database-subito

`SELECT DATABASE()` mostra quello attivo; vale `NULL` se non ne hai scelto nessuno.

```sql prepara
DROP DATABASE IF EXISTS agenda;
CREATE DATABASE agenda;
```

```sql
USE agenda;
SELECT DATABASE() AS corrente;
```

```uscita
corrente
agenda
```

## Elencare i database {#client-show-databases}
sintassi: SHOW DATABASES [LIKE 'modello']
cosa: Mostra i database che l’utente può vedere; con `LIKE` si filtra per nome.
cerca: elenco lista database presenti schemi mostrare show databases schemas
concetto: sql.elenca-database
livello: base
uscita: varia

Ci sono sempre i database di servizio `information_schema`, `mysql` e `performance_schema`; la lista dipende dai tuoi permessi.

```sql
SHOW DATABASES;
```

## Elencare le tabelle {#client-show-tables}
sintassi: SHOW TABLES [LIKE 'modello']
cosa: Mostra le tabelle del database corrente; `SHOW FULL TABLES` aggiunge la colonna che distingue tabelle e viste.
cerca: elenco lista tabelle mostrare show tables viste catalogo
concetto: sql.elenca-tabelle
livello: base
uscita: varia

L’intestazione della colonna contiene il nome del database, per esempio `Tables_in_rubrica`.

```sql
SHOW TABLES;
```

## Vedere la struttura di una tabella {#client-describe}
sintassi: DESCRIBE tabella
cosa: Elenca colonne, tipi, se accettano `NULL`, le chiavi e i valori predefiniti; `DESC` e `EXPLAIN tabella` sono sinonimi.
cerca: struttura colonne tipi schema desc describe campi chiave descrivere
concetto: sql.descrivi-tabella
livello: base
vedi: mysql.client-show-columns

In MySQL 8.4 il tipo intero si legge `int`; MariaDB 12.3 scrive `int(11)`.

```sql
DESCRIBE gruppi;
```

```uscita
Field | Type         | Null | Key | Default | Extra
id    | int(11)      | NO   | PRI | NULL    | auto_increment
nome  | varchar(100) | NO   | UNI | NULL    |
```

## Filtrare le colonne con SHOW COLUMNS {#client-show-columns}
sintassi: SHOW COLUMNS FROM tabella [LIKE 'modello']
cosa: Fa lo stesso di `DESCRIBE`, ma accetta `LIKE` per vedere solo le colonne il cui nome corrisponde al modello.
cerca: colonne filtro show columns campi nome colonna elenco
livello: medio
vedi: mysql.client-describe

`SHOW FULL COLUMNS` aggiunge collation, privilegi e commento di ogni colonna.

```sql
SHOW COLUMNS FROM contatti LIKE 'c%';
```

```uscita
Field   | Type         | Null | Key | Default | Extra
cognome | varchar(100) | YES  |     | NULL    |
citta   | varchar(100) | YES  |     | NULL    |
```

## Leggere il comando che ha creato una tabella {#client-show-create-table}
sintassi: SHOW CREATE TABLE tabella
cosa: Restituisce il `CREATE TABLE` completo, con motore, charset, indici e chiavi esterne: utile per copiare una struttura.
cerca: ddl definizione ricreare struttura sorgente create table mostrare script
livello: medio
uscita: varia

La definizione include il motore e il valore corrente di `AUTO_INCREMENT`, che cambiano con l’uso.

```sql
SHOW CREATE TABLE gruppi;
```

## Eseguire un file SQL dal client {#client-source}
sintassi: SOURCE percorso/del/file.sql
cosa: Legge un file e ne esegue i comandi uno dopo l’altro, dentro la sessione già aperta.
cerca: script file eseguire importare sql caricare dump comando source backslash
livello: medio
prova: fermo
vedi: mysql.ripristina-dump

`SOURCE` è un comando del client, non del server: non funziona dentro uno script SQL né da un linguaggio di programmazione.

```sql
SOURCE C:/dati/rubrica.sql
```

## Leggere i risultati in verticale con \G {#client-verticale}
sintassi: SELECT … \G
cosa: Chiude il comando con `\G` al posto di `;`: ogni riga diventa un blocco con una colonna per riga, utile quando le colonne sono molte.
cerca: verticale righe larghe formato colonne vertical output backslash leggibile
livello: medio
prova: fermo

Anche `\G` è del client e va scritto senza `;`: dentro un programma darebbe errore.

```sql
SELECT * FROM contatti WHERE id = 1\G
```

## Vedere la versione del server {#client-versione}
sintassi: SELECT VERSION()
cosa: Restituisce la versione del server; in MariaDB il testo contiene la parola `MariaDB`, in MySQL è solo il numero.
cerca: versione release server quale mariadb mysql controllare edizione
livello: base
uscita: varia

Dentro il client, il comando `STATUS` mostra anche utente, porta e codifica della connessione.

```sql
SELECT VERSION() AS versione;
```
