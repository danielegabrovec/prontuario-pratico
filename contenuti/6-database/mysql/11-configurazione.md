---
argomento: configurazione
titolo: Configurazione del server
intro: Le variabili che cambiano il comportamento del server: sql_mode, codifica, fuso orario e connessioni.
---

## Leggere sql_mode {#sql-mode}
sintassi: SELECT @@sql_mode
cosa: Mostra le regole attive del server: quanto è severo con i dati sbagliati e quali sintassi accetta, per esempio `STRICT_TRANS_TABLES`.
cerca: sql_mode modalità strict severità regole server only_full_group_by variabile impostazione
livello: medio
uscita: varia
vedi: mysql.sql-mode-sessione, mysql.differenza-group-by

Il valore è un elenco separato da virgole e cambia tra MySQL e MariaDB e tra versioni. `STRICT_TRANS_TABLES` trasforma i dati fuori misura in errori.

```sql
SELECT @@sql_mode AS modo;
```

## Cambiare sql_mode per la sessione {#sql-mode-sessione}
sintassi: SET SESSION sql_mode = 'modalità1,modalità2'
cosa: Cambia le regole solo per la connessione in corso; con la modalità vuota i valori fuori misura vengono tagliati in silenzio.
cerca: set sql_mode strict disattivare modalità tagliato troncamento fuori intervallo sessione
livello: medio
vedi: mysql.sql-mode, mysql.set-global-session

300 non entra in un `TINYINT`: con `STRICT_TRANS_TABLES` sarebbe un errore, qui diventa 127, il massimo. Tieni acceso lo `STRICT` nelle applicazioni.

```sql
SET SESSION sql_mode = '';
CREATE TABLE misure (n TINYINT);
INSERT INTO misure VALUES (300);
SELECT n FROM misure;
```

```uscita
n
127
```

## Codifica e collation del server {#charset-collation}
sintassi: SELECT @@character_set_server, @@collation_server
cosa: Mostra la codifica dei caratteri e la collation (regole di confronto e ordinamento) usate quando non le dichiari.
cerca: charset codifica collation utf8mb4 default server ordinamento confronto caratteri unicode
livello: medio
vedi: mysql.db-crea-utf8mb4, mysql.differenza-collation

MariaDB 12.3 usa `utf8mb4_uca1400_ai_ci`, MySQL 8.4 `utf8mb4_0900_ai_ci`: `ai` e `ci` vogliono dire senza accenti e senza maiuscole.

```sql
SELECT @@character_set_server AS charset,
       @@collation_server AS collation;
```

```uscita
charset | collation
utf8mb4 | utf8mb4_uca1400_ai_ci
```

## Cambiare il fuso orario {#time-zone}
sintassi: SET time_zone = '+02:00'
cosa: Imposta il fuso della sessione: `NOW()` e le colonne `TIMESTAMP` si mostrano in quel fuso; accetta scarti come `+02:00`.
cerca: fuso orario time zone utc offset ora locale convert_tz europe rome sessione
concetto: data.fuso-orario
livello: medio
vedi: mysql.tipo-timestamp-fuso, mysql.now-curdate

I nomi come `'Europe/Rome'` funzionano solo dopo aver caricato le tabelle dei fusi nel server. `CONVERT_TZ` converte un valore da un fuso a un altro.

```sql
SET SESSION time_zone = '+02:00';
SELECT @@session.time_zone AS fuso,
       CONVERT_TZ('2027-03-01 12:00:00', '+00:00', @@session.time_zone) AS locale;
```

```uscita
fuso   | locale
+02:00 | 2027-03-01 14:00:00
```

## Quante connessioni accetta il server {#max-connections}
sintassi: SHOW VARIABLES LIKE 'max_connections'
cosa: Mostra il numero massimo di client collegati insieme; oltre si ottiene «Too many connections».
cerca: connessioni massime limite too many connections client simultanei pool capacità
livello: medio
uscita: varia
vedi: mysql.show-status

Il valore predefinito è 151. `SHOW STATUS LIKE 'Max_used_connections'` dice quante ne hai usate al massimo.

```sql
SHOW VARIABLES LIKE 'max_connections';
```

## Cercare una variabile con SHOW VARIABLES {#show-variables}
sintassi: SHOW VARIABLES LIKE 'modello'
cosa: Elenca le variabili del server il cui nome corrisponde al modello (`%` per qualsiasi testo), con il loro valore.
cerca: variabili configurazione show variables like elenco impostazioni cercare parametro nome
livello: base
vedi: mysql.set-global-session

Senza `LIKE` stampa centinaia di variabili. `SHOW GLOBAL VARIABLES` mostra i valori di partenza, quelli delle nuove connessioni.

```sql
SHOW VARIABLES LIKE '%autocommit%';
```

```uscita
Variable_name | Value
autocommit    | ON
```

## Cambiare una variabile: SESSION o GLOBAL {#set-global-session}
sintassi: SET SESSION variabile = valore · SET GLOBAL variabile = valore
cosa: `SESSION` vale solo per la tua connessione; `GLOBAL` vale per le connessioni nuove e richiede permessi di amministratore.
cerca: set global session variabile cambiare impostazione runtime riavvio persistente group_concat_max_len
livello: medio
vedi: mysql.file-configurazione, mysql.show-variables

Un `SET GLOBAL` si perde al riavvio del server: per renderlo permanente scrivilo nel file di configurazione. Qui `GROUP_CONCAT` taglia il risultato a 10 caratteri.

```sql
SET SESSION group_concat_max_len = 10;
SELECT GROUP_CONCAT(nome ORDER BY id) AS nomi
FROM contatti;
```

```uscita
nomi
Anna,Marco
```

## Il file di configurazione {#file-configurazione}
sintassi: [mysqld] opzione = valore
cosa: Il file `my.ini` (Windows) o `my.cnf` (Linux) contiene le impostazioni lette all’avvio del server, divise in sezioni.
cerca: my.cnf my.ini file configurazione mysqld sezione impostazioni permanenti avvio opzioni
livello: medio
prova: fermo
vedi: mysql.set-global-session

La sezione `[mysqld]` vale per il server, `[client]` per i programmi che si collegano. Dopo la modifica riavvia il servizio.

```ini
[mysqld]
character-set-server = utf8mb4
max_connections = 200
sql_mode = STRICT_TRANS_TABLES,NO_ENGINE_SUBSTITUTION

[client]
default-character-set = utf8mb4
```

## Vedere lo stato del server con SHOW STATUS {#show-status}
sintassi: SHOW STATUS LIKE 'modello'
cosa: Mostra contatori di funzionamento, come le connessioni aperte o i secondi di attività, e non le impostazioni.
cerca: stato contatori statistiche threads_connected uptime connessioni aperte monitoraggio show status
livello: medio
uscita: varia
vedi: mysql.max-connections

`SHOW VARIABLES` mostra le impostazioni, `SHOW STATUS` ciò che il server sta facendo. `Uptime` sono i secondi dall’avvio.

```sql
SHOW STATUS LIKE 'Threads_connected';
```
