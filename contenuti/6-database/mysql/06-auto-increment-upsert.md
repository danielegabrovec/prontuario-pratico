---
argomento: auto-increment-upsert
titolo: AUTO_INCREMENT e upsert
intro: Numerare le righe da soli e inserire o aggiornare in un solo comando.
---

## AUTO_INCREMENT: chiavi numerate dal server {#auto-increment}
sintassi: id INT AUTO_INCREMENT PRIMARY KEY
cosa: La colonna riceve da sola il numero successivo a ogni inserimento: non devi indicare `id` nell’`INSERT`.
cerca: autoincrement numerazione automatica chiave id progressivo seriale identity contatore
concetto: sql.contatore-automatico
livello: base
vedi: mysql.last-insert-id, mysql.differenza-auto-increment

Serve un indice sulla colonna, di solito la `PRIMARY KEY`; ogni tabella ne ha al massimo una.

```sql
CREATE TABLE note (
  id INT AUTO_INCREMENT PRIMARY KEY,
  testo VARCHAR(50)
);
INSERT INTO note (testo) VALUES ('uno'), ('due');
SELECT id, testo FROM note ORDER BY id;
```

```uscita
id | testo
1  | uno
2  | due
```

## Leggere l’id appena creato {#last-insert-id}
sintassi: SELECT LAST_INSERT_ID()
cosa: Restituisce l’`AUTO_INCREMENT` generato dall’ultimo `INSERT` di questa connessione; un’altra connessione non lo cambia.
cerca: ultimo id inserito nuovo id insertid chiave generata last_insert_id recuperare
concetto: sql.ultimo-id
livello: base
vedi: sql.ricetta-inserisci-id, mysql.insert-returning

Dopo un `INSERT` di più righe restituisce l’id della prima, non dell’ultima.

```sql
INSERT INTO gruppi (nome) VALUES ('Scuola');
SELECT LAST_INSERT_ID() AS id;
```

```uscita
id
4
```

## Cambiare il prossimo numero {#auto-increment-imposta}
sintassi: ALTER TABLE tabella AUTO_INCREMENT = numero
cosa: Fissa il valore che avrà la prossima riga inserita; non può scendere sotto il massimo già presente.
cerca: partire da contatore reset iniziale prossimo valore alter table auto_increment 1000
livello: medio

Utile per iniziare da un numero tondo, come 1000. Il database rifiuta o ignora valori che creerebbero doppioni.

```sql
ALTER TABLE gruppi AUTO_INCREMENT = 100;
INSERT INTO gruppi (nome) VALUES ('Scuola');
SELECT id, nome FROM gruppi ORDER BY id;
```

```uscita
id  | nome
1   | Famiglia
2   | Amici
3   | Lavoro
100 | Scuola
```

## Inserire o aggiornare con ON DUPLICATE KEY UPDATE {#upsert-duplicate-key}
sintassi: INSERT INTO tabella (…) VALUES (…) ON DUPLICATE KEY UPDATE colonna = VALUES(colonna)
cosa: Inserisce la riga; se esiste già una riga con la stessa chiave primaria o `UNIQUE`, aggiorna le colonne indicate.
cerca: upsert insert update duplicate key chiave duplicata aggiorna se esiste merge
concetto: sql.inserisci-o-aggiorna
livello: base
vedi: sql.insert-upsert, mysql.ricetta-contatore-upsert

`VALUES(colonna)` è il valore che avresti inserito. MySQL 8.4 lo sconsiglia a favore di un alias, che MariaDB non conosce.

```sql
INSERT INTO gruppi (id, nome) VALUES (1, 'Famiglia stretta')
ON DUPLICATE KEY UPDATE nome = VALUES(nome);
SELECT id, nome FROM gruppi ORDER BY id;
```

```uscita
id | nome
1  | Famiglia stretta
2  | Amici
3  | Lavoro
```

## Capire se è stato inserito o aggiornato {#upsert-conta-righe}
sintassi: SELECT ROW_COUNT()
cosa: Dopo un upsert vale 1 se la riga è stata inserita e 2 se ne è stata modificata una esistente.
cerca: row_count righe interessate inserita aggiornata esito affected rows upsert risultato
livello: avanzato
vedi: mysql.upsert-duplicate-key

Se l’aggiornamento non cambia nessun valore, con il client `mysql` il conteggio è 0; alcuni driver, in modalità «found rows», contano comunque la riga.

```sql
INSERT INTO gruppi (id, nome) VALUES (1, 'Parenti')
ON DUPLICATE KEY UPDATE nome = VALUES(nome);
SELECT ROW_COUNT() AS esito;
```

```uscita
esito
2
```

## Ottenere l’id anche quando la riga esiste già {#upsert-ottieni-id}
sintassi: ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)
cosa: Con questo trucco `LAST_INSERT_ID()` restituisce l’id giusto sia se la riga è nuova sia se c’era già.
cerca: id esistente trova o crea get or create last_insert_id trucco upsert identificatore
livello: avanzato
vedi: mysql.last-insert-id

`gruppi.nome` è `UNIQUE`: inserire «Famiglia» una seconda volta non crea una riga e restituisce l’id 1.

```sql
INSERT INTO gruppi (nome) VALUES ('Famiglia')
ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id);
SELECT LAST_INSERT_ID() AS id;
```

```uscita
id
1
```

## Ignorare i doppioni con INSERT IGNORE {#insert-ignore}
sintassi: INSERT IGNORE INTO tabella (…) VALUES (…)
cosa: Salta le righe che violerebbero una chiave unica invece di fermarsi con un errore; le altre vengono inserite.
cerca: ignora errori duplicati insert ignore salta righe esistenti ER_DUP_ENTRY 1062
livello: medio
vedi: sql.insert-do-nothing

`IGNORE` nasconde anche altri errori, trasformati in avvisi: usalo solo se sai cosa stai ignorando.

```sql
INSERT IGNORE INTO gruppi (nome) VALUES ('Famiglia'), ('Scuola');
SELECT id, nome FROM gruppi ORDER BY id;
```

```uscita
id | nome
1  | Famiglia
2  | Amici
3  | Lavoro
4  | Scuola
```

## REPLACE: cancellare e reinserire {#replace-into}
sintassi: REPLACE INTO tabella (…) VALUES (…)
cosa: Come `INSERT`, ma se la chiave esiste già cancella la vecchia riga e ne inserisce una nuova.
cerca: replace sostituisci riga esistente sovrascrivi chiave duplicata cancella reinserisci
livello: medio
vedi: mysql.upsert-duplicate-key

Cancella davvero la riga: le colonne non indicate tornano al valore predefinito e una chiave esterna che punta a essa può impedire l’operazione. Per aggiornare è più sicuro `ON DUPLICATE KEY UPDATE`.

```sql
CREATE TABLE impostazioni (chiave VARCHAR(30) PRIMARY KEY, valore VARCHAR(30));
INSERT INTO impostazioni VALUES ('tema', 'chiaro'), ('lingua', 'it');
REPLACE INTO impostazioni VALUES ('tema', 'scuro');
SELECT chiave, valore FROM impostazioni ORDER BY chiave;
```

```uscita
chiave | valore
lingua | it
tema   | scuro
```

## Farsi restituire le righe inserite con RETURNING {#insert-returning}
sintassi: INSERT INTO tabella (…) VALUES (…) RETURNING colonne
cosa: In MariaDB l’`INSERT` stessa restituisce le righe create, con gli id generati, senza una seconda query.
cerca: returning mariadb restituisce righe inserite id generati insert returning delete returning
concetto: sql.restituisci-righe
livello: medio
vedi: sql.insert-returning, mysql.last-insert-id

`RETURNING` esiste in MariaDB (da 10.5, per `INSERT`, `REPLACE` e `DELETE`, non per `UPDATE`) ma non in MySQL 8.4: lì si usa `LAST_INSERT_ID()`.

```sql
INSERT INTO gruppi (nome) VALUES ('Scuola'), ('Sport')
RETURNING id, nome;
```

```uscita
id | nome
4  | Scuola
5  | Sport
```

## Svuotare una tabella e ripartire da 1 {#truncate-azzera}
sintassi: TRUNCATE TABLE tabella
cosa: Cancella tutte le righe in un colpo e azzera il contatore `AUTO_INCREMENT`; `DELETE FROM` invece non lo azzera.
cerca: svuotare truncate azzera contatore ripartire da 1 cancella tutto reset auto_increment
livello: medio
vedi: sql.delete-senza-where

`TRUNCATE` non si può annullare con un `ROLLBACK` e fallisce se una chiave esterna punta alla tabella.

```sql
CREATE TABLE prove (id INT AUTO_INCREMENT PRIMARY KEY, v INT);
INSERT INTO prove (v) VALUES (1), (2), (3);
TRUNCATE TABLE prove;
INSERT INTO prove (v) VALUES (9);
SELECT id, v FROM prove;
```

```uscita
id | v
1  | 9
```
