---
argomento: ricette
titolo: Ricette pronte
intro: Le richieste più comuni scritte alla maniera di MySQL e MariaDB, sulla rubrica.
---

## Un contatore che si aggiorna da solo {#ricetta-contatore-upsert}
sintassi: INSERT INTO tabella (chiave, n) VALUES (valore, 1) ON DUPLICATE KEY UPDATE n = n + 1
cosa: Conta le visite di una pagina: la prima volta inserisce la riga con 1, le volte dopo aggiunge 1 al valore esistente.
cerca: contatore visite incrementa upsert statistiche click counter chiave duplicata
livello: medio
vedi: mysql.upsert-duplicate-key

Serve una `PRIMARY KEY` o un indice `UNIQUE` sulla colonna chiave, altrimenti ogni comando inserisce una riga nuova.

```sql prepara
CREATE TABLE visite (pagina VARCHAR(50) PRIMARY KEY, n INT NOT NULL);
```

```sql
INSERT INTO visite (pagina, n) VALUES ('home', 1)
ON DUPLICATE KEY UPDATE n = n + 1;
INSERT INTO visite (pagina, n) VALUES ('home', 1)
ON DUPLICATE KEY UPDATE n = n + 1;
SELECT pagina, n FROM visite;
```

```uscita
pagina | n
home   | 2
```

## Cercare senza badare agli accenti {#ricetta-cerca-senza-accenti}
sintassi: SELECT … WHERE colonna = 'testo' COLLATE utf8mb4_general_ci
cosa: Confronta i testi ignorando accenti e maiuscole, scegliendo la collation nel punto in cui serve.
cerca: accenti diacritici collation case insensitive ricerca tolleranza é è unicode confronto
livello: medio
vedi: mysql.charset-collation, mysql.differenza-collation

Con `utf8mb4_bin` il confronto torna esatto, accenti compresi.

```sql prepara
INSERT INTO contatti (nome, cognome) VALUES ('José', 'Pérez');
```

```sql
SELECT nome, cognome
FROM contatti
WHERE nome = 'Jose' COLLATE utf8mb4_general_ci;
```

```uscita
nome | cognome
José | Pérez
```

## Paginare con la forma breve di LIMIT {#ricetta-paginare}
sintassi: SELECT … ORDER BY colonna LIMIT da_saltare, quante
cosa: MySQL e MariaDB accettano `LIMIT saltate, quante` senza la parola `OFFSET`: qui la seconda pagina da tre righe.
cerca: pagina paginazione offset limit pagination saltare righe elenco lungo
concetto: sql.impagina
livello: base
vedi: sql.limit-offset

`LIMIT 3, 3` vale `LIMIT 3 OFFSET 3`: nella forma breve prima c’è l’offset, poi il numero di righe.

```sql
SELECT id, nome
FROM contatti
ORDER BY id
LIMIT 3, 3;
```

```uscita
id | nome
4  | Luca
5  | Sara
6  | Paolo
```

## Trovare le righe di oggi {#ricetta-oggi}
sintassi: WHERE colonna >= CURDATE() AND colonna < CURDATE() + INTERVAL 1 DAY
cosa: Per prendere i record di un giorno confronta la colonna con un intervallo che parte da mezzanotte: non perde le righe con l’ora e può usare un indice.
cerca: oggi giornata righe di oggi data odierna filtro giorno corrente datetime curdate
concetto: data.oggi
livello: base
prova: esegui
vedi: mysql.now-curdate

Con `DATE(colonna) = CURDATE()` il risultato è lo stesso, ma l’indice sulla colonna non viene usato.

```sql prepara
CREATE TABLE accessi (id INT AUTO_INCREMENT PRIMARY KEY, quando DATETIME NOT NULL);
INSERT INTO accessi (quando) VALUES (NOW()), (NOW() - INTERVAL 1 DAY);
```

```sql
SELECT COUNT(*) AS di_oggi
FROM accessi
WHERE quando >= CURDATE() AND quando < CURDATE() + INTERVAL 1 DAY;
```

```uscita
di_oggi
1
```

## Calcolare l’età dalla data di nascita {#ricetta-eta}
sintassi: TIMESTAMPDIFF(YEAR, nato, CURDATE())
cosa: Conta gli anni compiuti tra la nascita e una data; per un risultato che non cambia qui il riferimento è scritto a mano.
cerca: età anni compiuti compleanno nascita differenza anni calcolo eta
concetto: data.eta
livello: medio
vedi: mysql.timestampdiff

Al posto di `'2027-06-15'` metti `CURDATE()` per avere l’età di oggi. Un contatto senza data di nascita darebbe `NULL`.

```sql
SELECT nome, TIMESTAMPDIFF(YEAR, nato, '2027-06-15') AS eta
FROM contatti
WHERE nato IS NOT NULL
ORDER BY eta DESC, nome;
```

```uscita
nome   | eta
Paolo  | 61
Luca   | 47
Marco  | 41
Anna   | 37
Davide | 34
Giulia | 29
Elena  | 25
```

## Esportare righe in JSON {#ricetta-esporta-json}
sintassi: SELECT JSON_ARRAYAGG(JSON_OBJECT('chiave', colonna, …) ORDER BY colonna) FROM tabella
cosa: Costruisce con una sola query un array JSON di oggetti, uno per riga, pronto da mandare a un’API.
cerca: json array oggetto api serializzare json_arrayagg json_object esportare rest
livello: medio
vedi: mysql.json-extract

Il `ORDER BY` dentro `JSON_ARRAYAGG` è di MariaDB; in MySQL 8.4 ordina prima in una sottoquery.

```sql
SELECT JSON_ARRAYAGG(JSON_OBJECT('nome', nome, 'citta', citta) ORDER BY id) AS contatti
FROM contatti
WHERE gruppo_id = 1;
```

```uscita
contatti
[{"nome":"Anna","citta":"Roma"},{"nome":"Paolo","citta":"Napoli"}]
```

## Un elenco di nomi in una sola cella {#ricetta-elenco-per-gruppo}
sintassi: GROUP_CONCAT(colonna ORDER BY colonna SEPARATOR ', ')
cosa: Per ogni gruppo mette tutti i nomi in un solo testo separato da virgole, in ordine alfabetico.
cerca: elenco unire valori riga cella group_concat lista virgola aggregare testo
livello: medio
vedi: mysql.group-concat

```sql
SELECT g.nome AS gruppo, GROUP_CONCAT(c.nome ORDER BY c.nome SEPARATOR ', ') AS persone
FROM gruppi AS g
JOIN contatti AS c ON c.gruppo_id = g.id
GROUP BY g.id, g.nome
ORDER BY g.nome;
```

```uscita
gruppo   | persone
Amici    | Elena, Giulia, Sara
Famiglia | Anna, Paolo
Lavoro   | Luca, Marco
```

## Copiare una tabella con alcune righe {#ricetta-copia-tabella}
sintassi: CREATE TABLE copia LIKE originale; INSERT INTO copia SELECT * FROM originale WHERE …
cosa: Crea una tabella con la stessa struttura di un’altra, indici compresi, e vi copia le righe scelte.
cerca: duplicare clonare copia struttura like backup tabella insert select
livello: medio
vedi: sql.create-table-as

`LIKE` copia colonne e indici ma non le chiavi esterne né i dati: per quelli serve l’`INSERT … SELECT`.

```sql
CREATE TABLE contatti_copia LIKE contatti;
INSERT INTO contatti_copia SELECT * FROM contatti WHERE citta = 'Roma';
SELECT id, nome FROM contatti_copia ORDER BY id;
```

```uscita
id | nome
1  | Anna
8  | Davide
```

## Mettere i valori NULL in fondo {#ricetta-null-in-fondo}
sintassi: ORDER BY colonna IS NULL, colonna
cosa: Ordina per città lasciando per ultimi i contatti senza città, perché MySQL non ha `NULLS LAST`.
cerca: null ultimi nulls last ordinamento valori mancanti fondo elenco vuoti
livello: medio
vedi: sql.order-by-nulls

`colonna IS NULL` vale 0 per i valori presenti e 1 per i mancanti, quindi i `NULL` vengono dopo.

```sql
SELECT nome, citta
FROM contatti
ORDER BY citta IS NULL, citta, nome;
```

```uscita
nome   | citta
Elena  | Bologna
Luca   | Milano
Marco  | Milano
Paolo  | Napoli
Anna   | Roma
Davide | Roma
Giulia | Torino
Sara   | NULL
```

## Modificare le righe usando un’altra tabella {#ricetta-update-join}
sintassi: UPDATE tabella1 AS a JOIN tabella2 AS b ON … SET a.colonna = valore WHERE …
cosa: Cambia le righe di una tabella scegliendole con una condizione che sta in un’altra tabella.
cerca: update join aggiornare con join più tabelle modifica collegata set
livello: medio
vedi: sql.update-where

Questa forma è propria di MySQL e MariaDB: in PostgreSQL si scrive `UPDATE … FROM`.

```sql
UPDATE contatti AS c
JOIN gruppi AS g ON g.id = c.gruppo_id
SET c.citta = 'Roma'
WHERE g.nome = 'Famiglia';
SELECT nome, citta FROM contatti WHERE gruppo_id = 1 ORDER BY id;
```

```uscita
nome  | citta
Anna  | Roma
Paolo | Roma
```

## Eliminare le righe usando un’altra tabella {#ricetta-delete-join}
sintassi: DELETE alias FROM tabella1 AS alias JOIN tabella2 AS b ON … WHERE …
cosa: Cancella le righe di una tabella scegliendole in base ai dati di un’altra; l’alias dopo `DELETE` dice da quale tabella cancellare.
cerca: delete join cancellare con join più tabelle eliminazione collegata
livello: medio
vedi: sql.delete-where

Se scrivi un’altra tabella dopo `DELETE`, cancelli da quella e non dalla prima.

```sql
DELETE h FROM chiamate AS h
JOIN contatti AS c ON c.id = h.contatto_id
WHERE c.nome = 'Anna';
SELECT COUNT(*) AS rimaste FROM chiamate;
```

```uscita
rimaste
5
```

## Contare per mese includendo i mesi vuoti {#ricetta-mesi-vuoti}
sintassi: FROM (SELECT … FROM seq_0_to_n) AS m LEFT JOIN … ON DATE_FORMAT(data, '%Y-%m') = m.mese
cosa: Genera tutti i mesi di un periodo con la tabella virtuale `seq_0_to_4` di MariaDB e li unisce ai dati: i mesi senza chiamate compaiono con zero.
cerca: mesi mancanti zero calendario serie numeri seq_1_to_n sequence engine left join generare
livello: avanzato
vedi: sql.join-sinistro-conta, mysql.differenza-sequence

Le tabelle `seq_N_to_M` sono del motore `SEQUENCE` di MariaDB; in MySQL 8.4 la serie si ottiene con una CTE ricorsiva.

```sql
SELECT m.mese, COUNT(h.id) AS chiamate
FROM (SELECT DATE_FORMAT(DATE_ADD('2027-04-01', INTERVAL seq MONTH), '%Y-%m') AS mese
      FROM seq_0_to_4) AS m
LEFT JOIN chiamate AS h ON DATE_FORMAT(h.giorno, '%Y-%m') = m.mese
GROUP BY m.mese
ORDER BY m.mese;
```

```uscita
mese    | chiamate
2027-04 | 0
2027-05 | 2
2027-06 | 3
2027-07 | 2
2027-08 | 0
```
