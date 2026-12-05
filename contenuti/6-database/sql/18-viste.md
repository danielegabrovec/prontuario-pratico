---
argomento: viste
titolo: Viste
intro: Dare un nome a una query salvata nel database e usarla come se fosse una tabella.
---

## Creare una vista {#vista-crea}
sintassi: CREATE VIEW nome AS SELECT …
cosa: `CREATE VIEW` salva una query con un nome: da quel momento la interroghi come una tabella.
cerca: create view vista salvare query nome virtuale tabella virtuale
concetto: sql.vista
livello: base
vedi: sql.vista-interroga, sql.vista-elimina

Una vista non contiene dati propri: ogni volta rilancia la query.

```sql
CREATE VIEW chiamate_lunghe AS
  SELECT contatto_id, minuti
  FROM chiamate
  WHERE minuti >= 10;

SELECT * FROM chiamate_lunghe
ORDER BY contatto_id;
```

```uscita
contatto_id | minuti
1           | 12
2           | 18
3           | 25
```

## Nascondere un JOIN dietro una vista {#vista-interroga}
sintassi: SELECT … FROM nome_vista WHERE …
cosa: Una vista che contiene un `JOIN` si interroga con `WHERE`, `ORDER BY` e il resto, senza riscrivere il join.
cerca: vista join semplificare query complessa riutilizzare interrogare
livello: base
vedi: sql.vista-crea

```sql
CREATE VIEW rubrica_gruppi AS
  SELECT c.id, c.nome, g.nome AS gruppo
  FROM contatti c
  JOIN gruppi g ON g.id = c.gruppo_id;

SELECT nome FROM rubrica_gruppi
WHERE gruppo = 'Lavoro'
ORDER BY nome;
```

```uscita
nome
Luca
Marco
```

## Mostrare solo alcune colonne {#vista-colonne-esposte}
sintassi: CREATE VIEW nome AS SELECT colonne_scelte FROM tabella
cosa: Una vista può esporre solo le colonne che servono e lasciare fuori le altre, come telefono ed email.
cerca: vista colonne limitare accesso nascondere dati riservati privacy sottoinsieme
livello: base
vedi: sql.vista-crea

```sql
CREATE VIEW contatti_pubblici AS
  SELECT id, nome, citta FROM contatti;

SELECT * FROM contatti_pubblici
WHERE id <= 2
ORDER BY id;
```

```uscita
id | nome  | citta
1  | Anna  | Roma
2  | Marco | Milano
```

## Dare nomi alle colonne di una vista {#vista-colonne}
sintassi: CREATE VIEW nome (colonna1, colonna2) AS SELECT …
cosa: L’elenco tra parentesi dopo il nome della vista dà un nome alle colonne, anche quando sono calcolate.
cerca: vista nomi colonne alias elenco parentesi rinominare colonne calcolate
livello: medio
vedi: sql.vista-crea

```sql
CREATE VIEW riepilogo (persona, totale) AS
  SELECT c.nome, SUM(h.minuti)
  FROM contatti c
  JOIN chiamate h ON h.contatto_id = c.id
  GROUP BY c.id, c.nome;

SELECT * FROM riepilogo
ORDER BY totale DESC
LIMIT 2;
```

```uscita
persona | totale
Giulia  | 25
Marco   | 22
```

## La vista segue i dati {#vista-aggiornata}
sintassi: INSERT INTO tabella … poi SELECT FROM vista
cosa: La vista legge sempre i dati attuali: dopo un `INSERT` nella tabella di base, la vista mostra già il cambiamento.
cerca: vista aggiornata dati attuali sempre aggiornata tabella di base inserimento
livello: medio
vedi: sql.vista-crea

Luca aveva 9 minuti: con la chiamata aggiunta ne ha 39.

```sql
CREATE VIEW totali AS
  SELECT contatto_id, SUM(minuti) AS totale
  FROM chiamate GROUP BY contatto_id;

INSERT INTO chiamate (contatto_id, giorno, minuti)
VALUES (4, '2027-08-01', 30);

SELECT * FROM totali WHERE contatto_id = 4;
```

```uscita
contatto_id | totale
4           | 39
```

## Costruire una vista su un’altra vista {#vista-su-vista}
sintassi: CREATE VIEW b AS SELECT … FROM vista_a
cosa: Una vista può leggere da un’altra vista: così costruisci query complicate un passo alla volta.
cerca: vista su vista annidata viste concatenate livelli riuso
livello: medio
vedi: sql.vista-crea

```sql
CREATE VIEW totali AS
  SELECT contatto_id, SUM(minuti) AS totale
  FROM chiamate GROUP BY contatto_id;
CREATE VIEW grandi AS
  SELECT contatto_id FROM totali WHERE totale >= 20;

SELECT contatto_id FROM grandi
ORDER BY contatto_id;
```

```uscita
contatto_id
2
3
```

## Creare una vista temporanea {#vista-temporanea}
sintassi: CREATE TEMPORARY VIEW nome AS SELECT …
cosa: Una vista `TEMPORARY` esiste solo finché dura la connessione e non viene salvata nel database.
cerca: vista temporanea temp sessione connessione provvisoria non persistente
livello: medio
vedi: sql.vista-crea

```sql
CREATE TEMPORARY VIEW preferiti AS
  SELECT nome FROM contatti WHERE preferito = TRUE;

SELECT nome FROM preferiti
ORDER BY nome;
```

```uscita
nome
Anna
Giulia
Paolo
```

## Sostituire una vista {#vista-sostituisci}
sintassi: DROP VIEW nome; CREATE VIEW nome AS SELECT …
cosa: Per cambiare la query di una vista elimina la vecchia e creane una nuova con lo stesso nome.
cerca: modificare vista sostituire ricreare alter view create or replace
livello: medio
vedi: sql.vista-elimina

`CREATE OR REPLACE VIEW` esiste in PostgreSQL, MySQL e MariaDB ma non in SQLite; il `DROP` seguito da `CREATE` funziona ovunque.

```sql
CREATE VIEW elenco AS SELECT nome FROM contatti;

DROP VIEW elenco;
CREATE VIEW elenco AS SELECT nome, cognome FROM contatti;

SELECT * FROM elenco
ORDER BY nome
LIMIT 2;
```

```uscita
nome   | cognome
Anna   | Bianchi
Davide | Marini
```

## Eliminare una vista {#vista-elimina}
sintassi: DROP VIEW nome
cosa: `DROP VIEW` cancella la vista; le tabelle da cui legge non vengono toccate.
cerca: drop view elimina cancellare vista rimuovere
livello: base
vedi: sql.vista-crea

Con `DROP VIEW IF EXISTS` non ottieni errore se la vista non c’è.

```sql
CREATE VIEW provvisoria AS SELECT 1 AS uno;
DROP VIEW provvisoria;
```

```uscita
Fatto
```
