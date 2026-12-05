---
argomento: inserire
titolo: Inserire righe
intro: INSERT in tutte le sue forme: una riga, più righe, da una query, con valori predefiniti.
---

## INSERT con l’elenco delle colonne {#insert-colonne}
sintassi: INSERT INTO tabella (colonna1, colonna2) VALUES (valore1, valore2)
cosa: Aggiunge una riga indicando in quali colonne mettere i valori; le altre ricevono il valore predefinito o `NULL`.
cerca: inserire aggiungere nuova riga record insert into values creare
concetto: sql.inserisci
livello: base
vedi: sql.insert-piu-righe

Non indicare `id` lascia al database il compito di numerare la riga.

```sql
INSERT INTO gruppi (nome) VALUES ('Scuola');
SELECT id, nome FROM gruppi ORDER BY id;
```

```uscita
id | nome
1  | Famiglia
2  | Amici
3  | Lavoro
4  | Scuola
```

## INSERT senza elenco di colonne {#insert-tutte-colonne}
sintassi: INSERT INTO tabella VALUES (valore1, valore2, …)
cosa: Fornisce un valore per ogni colonna, nell’ordine in cui la tabella le ha create.
cerca: inserire tutte le colonne ordine posizione values forma breve
livello: base

Funziona finché la tabella non cambia: se aggiungi una colonna, il comando si rompe. Meglio elencare sempre le colonne.

```sql
INSERT INTO gruppi VALUES (4, 'Scuola');
SELECT id, nome FROM gruppi ORDER BY id;
```

```uscita
id | nome
1  | Famiglia
2  | Amici
3  | Lavoro
4  | Scuola
```

## Inserire più righe con un solo comando {#insert-piu-righe}
sintassi: INSERT INTO tabella (colonne) VALUES (…), (…), (…)
cosa: Aggiunge molte righe insieme: i gruppi di valori si separano con una virgola.
cerca: multiplo bulk batch inserimento massivo molte righe values elenco
concetto: sql.inserisci-molte
livello: base

Un solo comando è più veloce di tanti `INSERT` e riesce o fallisce per intero.

```sql
INSERT INTO gruppi (nome) VALUES ('Scuola'), ('Sport');
SELECT id, nome FROM gruppi ORDER BY id;
```

```uscita
id | nome
1  | Famiglia
2  | Amici
3  | Lavoro
4  | Scuola
5  | Sport
```

## Inserire il risultato di una query {#insert-select}
sintassi: INSERT INTO tabella (colonne) SELECT …
cosa: Copia in una tabella le righe prodotte da una `SELECT`, anche di un’altra tabella.
cerca: copiare righe tra tabelle insert select travasare archiviare duplicare
livello: avanzato
vedi: sql.create-table-as

L’elenco delle colonne della `SELECT` deve avere lo stesso ordine e gli stessi tipi di quello dell’`INSERT`.

```sql
CREATE TABLE romani (nome TEXT, cognome TEXT);
INSERT INTO romani (nome, cognome)
SELECT nome, cognome FROM contatti WHERE citta = 'Roma';
SELECT nome, cognome FROM romani ORDER BY nome;
```

```uscita
nome   | cognome
Anna   | Bianchi
Davide | Marini
```

## Colonne omesse: i valori predefiniti {#insert-default}
sintassi: INSERT INTO tabella (colonne essenziali) VALUES (…)
cosa: Le colonne non nominate prendono il loro `DEFAULT` o `NULL`: qui Irene non ha città e non è preferita.
cerca: omettere colonne default predefinito null valori automatici inserimento parziale
livello: base
vedi: sql.vincolo-default

```sql
INSERT INTO contatti (nome, cognome) VALUES ('Irene', 'Rossi');
SELECT nome, citta,
  CASE WHEN preferito = TRUE THEN 'sì' ELSE 'no' END AS preferito
FROM contatti
WHERE cognome = 'Rossi';
```

```uscita
nome  | citta | preferito
Irene | NULL  | no
```

## Inserire una riga fatta solo di valori predefiniti {#insert-default-values}
sintassi: INSERT INTO tabella DEFAULT VALUES
cosa: Crea una riga in cui ogni colonna assume il suo valore predefinito.
cerca: default values riga vuota tutti predefiniti inserimento senza dati
livello: avanzato

```sql
CREATE TABLE segnali (tipo TEXT DEFAULT 'avviso', livello INTEGER DEFAULT 1);
INSERT INTO segnali DEFAULT VALUES;
SELECT tipo, livello FROM segnali;
```

```uscita
tipo   | livello
avviso | 1
```

## Farsi restituire le righe inserite {#insert-returning}
sintassi: INSERT INTO … VALUES (…) RETURNING colonne
cosa: Restituisce subito i valori della riga appena creata, come l’`id` assegnato, senza una `SELECT` a parte.
cerca: returning id generato ultimo id last insert rowid nuova riga restituire
concetto: sql.restituisci-righe
livello: medio

`RETURNING` esiste in SQLite (da 3.35) e in PostgreSQL, anche per `UPDATE` e `DELETE`; MySQL non lo ha e MariaDB lo ha solo per `INSERT` e `DELETE`.

```sql
INSERT INTO gruppi (nome) VALUES ('Scuola') RETURNING id, nome;
```

```uscita
id | nome
4  | Scuola
```

## Inserire un testo con l’apice {#insert-apice}
sintassi: 'L''Aquila'
cosa: Dentro un testo, un apice si scrive raddoppiandolo: `''`.
cerca: apostrofo virgolette singole escape carattere speciale quote testo
livello: medio

Non usare la barra rovesciata `\`: nello SQL standard, in SQLite e in PostgreSQL non fa da escape (in MySQL e MariaDB sì).

```sql
INSERT INTO contatti (nome, cognome, citta) VALUES ('Irene', 'Rossi', 'L''Aquila');
SELECT citta FROM contatti WHERE cognome = 'Rossi';
```

```uscita
citta
L'Aquila
```

## Ignorare un inserimento duplicato {#insert-do-nothing}
sintassi: INSERT … ON CONFLICT (colonna) DO NOTHING
cosa: Se la riga violerebbe un vincolo di unicità, viene saltata senza dare errore.
cerca: on conflict duplicato ignora unique evita errore insert se non esiste
livello: avanzato

Il nome `Amici` esiste già, quindi la tabella resta con tre righe. In MySQL e MariaDB si scrive `INSERT IGNORE`.

```sql
INSERT INTO gruppi (id, nome) VALUES (4, 'Amici')
ON CONFLICT (nome) DO NOTHING;
SELECT COUNT(*) AS gruppi FROM gruppi;
```

```uscita
gruppi
3
```

## Inserire o aggiornare (upsert) {#insert-upsert}
sintassi: INSERT … ON CONFLICT (colonna) DO UPDATE SET colonna = excluded.colonna
cosa: Inserisce la riga; se esiste già una riga con la stessa chiave, aggiorna quella esistente.
cerca: upsert on conflict do update merge excluded inserisci o aggiorna
concetto: sql.inserisci-o-aggiorna
livello: avanzato
vedi: mysql.differenza-upsert

`excluded` indica i valori che l’`INSERT` voleva scrivere. MySQL e MariaDB non hanno `ON CONFLICT`: usano `ON DUPLICATE KEY UPDATE`.

```sql
INSERT INTO gruppi (id, nome) VALUES (3, 'Colleghi')
ON CONFLICT (id) DO UPDATE SET nome = excluded.nome;
SELECT id, nome FROM gruppi WHERE id = 3;
```

```uscita
id | nome
3  | Colleghi
```
