---
argomento: database-utenti
titolo: Database, utenti e permessi
intro: Creare un database con la codifica giusta, gli utenti che lo usano e i permessi che hanno.
---

## Creare un database con utf8mb4 {#db-crea-utf8mb4}
sintassi: CREATE DATABASE nome CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
cosa: Crea un database che accetta ogni carattere Unicode, emoji comprese, e fissa come confrontare i testi.
cerca: crea database charset codifica unicode emoji collation create database schema utf8
concetto: sql.crea-database
livello: base
vedi: mysql.db-crea-se-manca, mysql.charset-collation

Scrivi sempre `utf8mb4`: il vecchio `utf8` di MySQL tiene solo 3 byte per carattere e rifiuta le emoji.

```sql prepara
DROP DATABASE IF EXISTS negozio;
```

```sql
CREATE DATABASE negozio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
SELECT schema_name AS database_creato, default_character_set_name AS charset, default_collation_name AS collation
FROM information_schema.schemata
WHERE schema_name = 'negozio';
```

```uscita
database_creato | charset | collation
negozio         | utf8mb4 | utf8mb4_unicode_ci
```

## Creare un database solo se manca {#db-crea-se-manca}
sintassi: CREATE DATABASE IF NOT EXISTS nome
cosa: Non dà errore se il database esiste già: lo lascia com’è e prosegue, utile negli script di installazione.
cerca: se non esiste idempotente script installazione if not exists già presente
livello: base
vedi: mysql.db-crea-utf8mb4

Se esiste già, `IF NOT EXISTS` non ne cambia la codifica.

```sql prepara
DROP DATABASE IF EXISTS libreria;
```

```sql
CREATE DATABASE IF NOT EXISTS libreria CHARACTER SET utf8mb4;
CREATE DATABASE IF NOT EXISTS libreria CHARACTER SET utf8mb4;
SELECT COUNT(*) AS quanti FROM information_schema.schemata WHERE schema_name = 'libreria';
```

```uscita
quanti
1
```

## Eliminare un database {#db-elimina}
sintassi: DROP DATABASE [IF EXISTS] nome
cosa: Cancella il database con tutte le sue tabelle e i suoi dati, senza possibilità di annullare.
cerca: cancellare rimuovere database drop schema eliminare tutto distruggere
livello: base

Non c’è nessuna richiesta di conferma: fai prima un backup. `IF EXISTS` evita l’errore se il database non c’è.

```sql prepara
DROP DATABASE IF EXISTS vecchio;
CREATE DATABASE vecchio;
```

```sql
DROP DATABASE vecchio;
SELECT COUNT(*) AS rimasti FROM information_schema.schemata WHERE schema_name = 'vecchio';
```

```uscita
rimasti
0
```

## Creare un utente {#utente-crea}
sintassi: CREATE USER 'nome'@'host' IDENTIFIED BY 'password'
cosa: Aggiunge un utente del server; la parte dopo la chiocciola dice da quale host può collegarsi.
cerca: nuovo utente account login create user password credenziali accesso
concetto: sql.crea-utente
livello: base
vedi: mysql.utente-host, mysql.permessi-concedi

Un utente appena creato non può fare niente sui tuoi dati finché non gli dai dei permessi con `GRANT`.

```sql prepara
DROP USER IF EXISTS 'ana'@'localhost';
```

```sql
CREATE USER 'ana'@'localhost' IDENTIFIED BY 'password-di-prova';
SELECT user, host FROM mysql.user WHERE user = 'ana';
```

```uscita
User | Host
ana  | localhost
```

## Utente che si collega da qualunque host {#utente-host}
sintassi: CREATE USER 'nome'@'%' IDENTIFIED BY 'password'
cosa: Il segno `%` come host vale «da qualsiasi indirizzo»; `'localhost'` invece limita alla stessa macchina.
cerca: host remoto percentuale accesso da rete wildcard indirizzo ip utente remoto
livello: medio
vedi: mysql.utente-crea

`'ana'@'localhost'` e `'ana'@'%'` sono due utenti diversi, con password e permessi propri. Aprire a `%` espone il server: limita la rete con un indirizzo preciso o un firewall.

```sql prepara
DROP USER IF EXISTS 'bruno'@'%';
```

```sql
CREATE USER 'bruno'@'%' IDENTIFIED BY 'password-di-prova';
SELECT user, host FROM mysql.user WHERE user = 'bruno';
```

```uscita
User  | Host
bruno | %
```

## Cambiare la password di un utente {#utente-password}
sintassi: ALTER USER 'nome'@'host' IDENTIFIED BY 'nuova_password'
cosa: Sostituisce la password di un utente esistente; le connessioni già aperte non vengono chiuse.
cerca: password modifica reimposta alter user set password cambio credenziali
livello: medio

Anche `SET PASSWORD FOR 'nome'@'host' = PASSWORD('…')` funziona in MariaDB, ma `ALTER USER` vale in entrambi.

```sql prepara
DROP USER IF EXISTS 'carla'@'localhost';
CREATE USER 'carla'@'localhost' IDENTIFIED BY 'vecchia';
```

```sql
ALTER USER 'carla'@'localhost' IDENTIFIED BY 'nuova-password';
SELECT user, host FROM mysql.user WHERE user = 'carla';
```

```uscita
User  | Host
carla | localhost
```

## Dare dei permessi {#permessi-concedi}
sintassi: GRANT permessi ON database.tabella TO 'nome'@'host'
cosa: Concede all’utente le operazioni indicate; `database.*` vale per tutte le tabelle di quel database.
cerca: grant privilegi autorizzare accesso select insert tutti permessi concedere
concetto: sql.permessi
livello: base
vedi: mysql.permessi-mostra, mysql.permessi-revoca

`GRANT ALL PRIVILEGES ON negozio.* TO …` dà ogni permesso su un database. Dai agli utenti dell’applicazione solo quelli che servono, non `ALL` su `*.*`.

```sql prepara
DROP USER IF EXISTS 'dario'@'localhost';
CREATE USER 'dario'@'localhost';
```

```sql
GRANT SELECT, INSERT ON negozio.* TO 'dario'@'localhost';
SELECT privilege_type
FROM information_schema.schema_privileges
WHERE grantee = '''dario''@''localhost'''
ORDER BY privilege_type;
```

```uscita
privilege_type
INSERT
SELECT
```

## Togliere un permesso {#permessi-revoca}
sintassi: REVOKE permessi ON database.tabella FROM 'nome'@'host'
cosa: Ritira un permesso già concesso, lasciando gli altri; l’utente resta e può ancora collegarsi.
cerca: revoke revocare togliere privilegi negare rimuovere permesso restringere
livello: base
vedi: mysql.permessi-concedi

Devi indicare lo stesso livello del `GRANT`: se lo hai dato su `negozio.*` non puoi togliere un solo permesso su una tabella.

```sql prepara
DROP USER IF EXISTS 'elisa'@'localhost';
CREATE USER 'elisa'@'localhost';
GRANT SELECT, INSERT, UPDATE ON negozio.* TO 'elisa'@'localhost';
```

```sql
REVOKE UPDATE ON negozio.* FROM 'elisa'@'localhost';
SHOW GRANTS FOR 'elisa'@'localhost';
```

```uscita
Grants for elisa@localhost
GRANT USAGE ON *.* TO `elisa`@`localhost`
GRANT SELECT, INSERT ON `negozio`.* TO `elisa`@`localhost`
```

## Vedere i permessi di un utente {#permessi-mostra}
sintassi: SHOW GRANTS FOR 'nome'@'host'
cosa: Elenca i comandi `GRANT` che ricreerebbero i permessi dell’utente; senza `FOR` mostra quelli di chi è collegato.
cerca: show grants privilegi elenco controllare che permessi ha utente verifica
livello: base

`GRANT USAGE` significa «nessun permesso»: è la riga che compare per ogni utente. Le virgolette inverse intorno ai nomi sono quelle che il server stampa.

```sql prepara
DROP USER IF EXISTS 'fabio'@'localhost';
CREATE USER 'fabio'@'localhost';
GRANT ALL PRIVILEGES ON negozio.* TO 'fabio'@'localhost';
```

```sql
SHOW GRANTS FOR 'fabio'@'localhost';
```

```uscita
Grants for fabio@localhost
GRANT USAGE ON *.* TO `fabio`@`localhost`
GRANT ALL PRIVILEGES ON `negozio`.* TO `fabio`@`localhost`
```

## Eliminare un utente {#utente-elimina}
sintassi: DROP USER [IF EXISTS] 'nome'@'host'
cosa: Cancella l’utente e i suoi permessi; le sessioni già aperte continuano fino alla chiusura.
cerca: cancellare rimuovere utente drop user account elimina accesso revoca tutto
livello: base

I dati creati dall’utente restano nelle tabelle: si perde solo l’account.

```sql prepara
DROP USER IF EXISTS 'gianna'@'localhost';
CREATE USER 'gianna'@'localhost';
```

```sql
DROP USER 'gianna'@'localhost';
SELECT COUNT(*) AS rimasti FROM mysql.user WHERE user = 'gianna';
```

```uscita
rimasti
0
```
