---
argomento: plpgsql
titolo: Funzioni, procedure e PL/pgSQL
intro: Scrivere funzioni e procedure dentro il database, con SQL semplice o con il linguaggio PL/pgSQL.
---

## Creare una funzione in SQL {#funzione-sql}
concetto: sql.crea-funzione
sintassi: CREATE FUNCTION nome(param tipo) RETURNS tipo LANGUAGE sql AS $$ SELECT … $$
cosa: Una funzione SQL contiene una sola query e restituisce il suo risultato: la forma più semplice, e spesso la più veloce.
cerca: funzione sql create function dollaro corpo parametri restituisce stored function
livello: base
vedi: pg.funzione-plpgsql

Il corpo sta tra `$$` per non dover raddoppiare gli apici.

```sql
CREATE FUNCTION con_iva(prezzo NUMERIC) RETURNS NUMERIC
LANGUAGE sql IMMUTABLE AS $$ SELECT round(prezzo * 1.22, 2) $$;
SELECT con_iva(10) AS totale;
```

```uscita
totale
12.20
```

## Una funzione con logica in PL/pgSQL {#funzione-plpgsql}
sintassi: LANGUAGE plpgsql AS $$ BEGIN … IF … THEN … END IF; END $$
cosa: PL/pgSQL aggiunge variabili, condizioni e cicli al SQL: serve quando una sola query non è sufficiente.
cerca: plpgsql if elsif condizione funzione logica procedurale begin end return
livello: medio
vedi: pg.funzione-sql, pg.plpgsql-variabili

Ogni percorso della funzione deve terminare con un `RETURN`.

```sql
CREATE FUNCTION fascia(minuti INTEGER) RETURNS TEXT LANGUAGE plpgsql AS $$
BEGIN
  IF minuti < 5 THEN RETURN 'breve';
  ELSIF minuti < 15 THEN RETURN 'media';
  ELSE RETURN 'lunga';
  END IF;
END $$;
SELECT minuti, fascia(minuti) AS fascia FROM chiamate ORDER BY id;
```

```uscita
minuti | fascia
12     | media
4      | breve
7      | media
25     | lunga
3      | breve
18     | lunga
9      | media
```

## Parametri con valore predefinito e nomi {#funzione-default-nomi}
sintassi: CREATE FUNCTION f(a tipo, b tipo DEFAULT valore)   ·   f(b => valore)
cosa: Un parametro con `DEFAULT` si può omettere; con la notazione `nome => valore` si passano gli argomenti per nome.
cerca: parametri default opzionale argomenti nominati named notation valore predefinito
livello: base

I parametri con valore predefinito devono stare in fondo all’elenco.

```sql
CREATE FUNCTION saluta(nome TEXT, saluto TEXT DEFAULT 'Ciao') RETURNS TEXT
LANGUAGE sql AS $$ SELECT saluto || ', ' || nome $$;
SELECT saluta('Anna') AS a,
       saluta('Anna', saluto => 'Buongiorno') AS b;
```

```uscita
a          | b
Ciao, Anna | Buongiorno, Anna
```

## Una funzione che restituisce una tabella {#funzione-returns-table}
sintassi: RETURNS TABLE (col tipo, …)   con   RETURN QUERY SELECT …
cosa: La funzione restituisce più righe e più colonne: si usa nel `FROM` come una tabella. `RETURN QUERY` accoda le righe di una query.
cerca: returns table return query funzione righe tabella set returning ritorna colonne
livello: medio
vedi: pg.funzione-setof

Nel corpo, qualifica le colonne con un alias: i nomi delle colonne restituite sono anche variabili.

```sql
CREATE FUNCTION chiamate_di(id_contatto INTEGER)
RETURNS TABLE (giorno DATE, minuti INTEGER) LANGUAGE plpgsql AS $$
BEGIN
  RETURN QUERY SELECT c.giorno, c.minuti FROM chiamate AS c
    WHERE c.contatto_id = id_contatto ORDER BY c.giorno;
END $$;
SELECT * FROM chiamate_di(1);
```

```uscita
giorno     | minuti
2027-05-03 | 12
2027-06-10 | 7
```

## Una funzione che restituisce righe di una tabella {#funzione-setof}
sintassi: RETURNS SETOF tabella
cosa: `SETOF tabella` restituisce zero o più righe con la stessa forma di una tabella esistente.
cerca: setof tabella funzione righe riga set returning tipo composito
livello: medio
vedi: pg.funzione-returns-table

Si usa nel `FROM`, e si può filtrare e ordinare come una tabella.

```sql
CREATE FUNCTION contatti_di(citta_cercata TEXT) RETURNS SETOF contatti
LANGUAGE sql AS $$ SELECT * FROM contatti WHERE citta = citta_cercata $$;
SELECT nome, citta FROM contatti_di('Roma') ORDER BY nome;
```

```uscita
nome   | citta
Anna   | Roma
Davide | Roma
```

## Eseguire un blocco di codice senza creare funzioni {#plpgsql-do}
sintassi: DO $$ BEGIN … END $$
cosa: Esegue al volo un blocco PL/pgSQL anonimo: pratico per operazioni una tantum, come una migrazione dei dati.
cerca: do blocco anonimo script una tantum migrazione plpgsql eseguire codice
livello: base

Un blocco `DO` non restituisce valori: per mostrare qualcosa usa `RAISE NOTICE`.

```sql
DO $$
BEGIN
  UPDATE contatti SET preferito = true WHERE citta = 'Roma';
  RAISE NOTICE 'Preferiti ora: %', (SELECT count(*) FROM contatti WHERE preferito);
END $$;
```

```uscita
NOTICE:  Preferiti ora: 4
Fatto
```

## Creare e chiamare una procedura {#procedura-call}
sintassi: CREATE PROCEDURE nome(…) LANGUAGE sql AS $$ … $$   poi   CALL nome(…)
cosa: Una procedura non restituisce un valore e si chiama con `CALL`; a differenza di una funzione può anche eseguire `COMMIT`.
cerca: procedure call stored procedure procedura chiamare create procedure commit
livello: medio
da: PostgreSQL 11

Per operazioni che modificano i dati una procedura è più chiara di una funzione.

```sql
CREATE PROCEDURE segna_preferito(id_contatto INTEGER) LANGUAGE sql AS $$
  UPDATE contatti SET preferito = true WHERE id = id_contatto
$$;
CALL segna_preferito(2);
SELECT nome, preferito FROM contatti WHERE id = 2;
```

```uscita
nome  | preferito
Marco | true
```

## Scrivere messaggi con RAISE {#plpgsql-notice}
sintassi: RAISE NOTICE 'testo %', valore   ·   RAISE WARNING …
cosa: `RAISE` manda un messaggio al client: ogni `%` viene sostituito dall’argomento successivo. I livelli sono `DEBUG`, `INFO`, `NOTICE`, `WARNING`.
cerca: raise notice warning messaggio log debug stampare plpgsql output
livello: base
vedi: pg.plpgsql-exception

Un `RAISE` di livello `NOTICE` o inferiore non interrompe la funzione.

```sql
DO $$
DECLARE totale INTEGER;
BEGIN
  SELECT count(*) INTO totale FROM chiamate;
  RAISE NOTICE 'Chiamate: %', totale;
  RAISE WARNING 'Controlla % righe', totale;
END $$;
```

```uscita
NOTICE:  Chiamate: 7
WARNING:  Controlla 7 righe
Fatto
```

## Fermare tutto con RAISE EXCEPTION {#plpgsql-exception}
sintassi: RAISE EXCEPTION 'messaggio %', valore
cosa: Interrompe la funzione con un errore e annulla la transazione: serve a rifiutare dati non validi.
cerca: raise exception errore interrompere validazione abort messaggio rollback
livello: medio
atteso: errore
vedi: pg.plpgsql-eccezione-when

Il messaggio arriva al client come errore.

```sql
CREATE FUNCTION controlla_minuti(m INTEGER) RETURNS INTEGER LANGUAGE plpgsql AS $$
BEGIN
  IF m < 0 THEN RAISE EXCEPTION 'minuti non validi: %', m; END IF;
  RETURN m;
END $$;
SELECT controlla_minuti(-3);
```

```uscita
minuti non validi: -3
```

## Variabili e SELECT INTO {#plpgsql-variabili}
sintassi: DECLARE nome tipo; … SELECT colonna INTO nome FROM …
cosa: Le variabili si dichiarano in `DECLARE`; `SELECT … INTO` salva il risultato di una query in una o più variabili.
cerca: variabile declare select into assegnare plpgsql valore locale colonna
livello: medio

Con `:=` si assegna un valore calcolato: `totale := totale + 1`.

```sql
CREATE FUNCTION media_minuti() RETURNS NUMERIC LANGUAGE plpgsql AS $$
DECLARE
  totale INTEGER;
  quante INTEGER;
BEGIN
  SELECT sum(minuti), count(*) INTO totale, quante FROM chiamate;
  RETURN round(totale::numeric / quante, 2);
END $$;
SELECT media_minuti() AS media;
```

```uscita
media
11.14
```

## Un ciclo FOR sulle righe di una query {#plpgsql-ciclo}
sintassi: FOR r IN SELECT … LOOP … END LOOP
cosa: Scorre il risultato di una query riga per riga; `r` è una variabile `RECORD` con le colonne.
cerca: ciclo for loop righe cursore record iterare query plpgsql
livello: medio

Per un ciclo su numeri: `FOR i IN 1..10 LOOP … END LOOP`.

```sql
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT nome FROM gruppi ORDER BY id LOOP
    RAISE NOTICE 'Gruppo: %', r.nome;
  END LOOP;
END $$;
```

```uscita
NOTICE:  Gruppo: Famiglia
NOTICE:  Gruppo: Amici
NOTICE:  Gruppo: Lavoro
Fatto
```

## Gestire un errore con EXCEPTION {#plpgsql-eccezione-when}
sintassi: BEGIN … EXCEPTION WHEN condizione THEN … END
cosa: Intercetta un errore del blocco, per nome o codice, ed esegue un’alternativa: le modifiche del blocco vengono annullate.
cerca: exception when errore catch try gestire division_by_zero unique_violation plpgsql
livello: medio
vedi: pg.plpgsql-exception

Un blocco con `EXCEPTION` è più lento: usalo solo dove serve.

```sql
DO $$
BEGIN
  PERFORM 1 / 0;
EXCEPTION WHEN division_by_zero THEN
  RAISE NOTICE 'Divisione per zero evitata';
END $$;
```

```uscita
NOTICE:  Divisione per zero evitata
Fatto
```

## Sostituire o eliminare una funzione {#funzione-sostituisci}
sintassi: CREATE OR REPLACE FUNCTION …   ·   DROP FUNCTION nome(tipi)
cosa: `CREATE OR REPLACE` aggiorna il corpo senza cambiare nome e firma; `DROP FUNCTION` la elimina.
cerca: sostituire modificare eliminare funzione or replace drop function aggiornare
livello: base
vedi: pg.psql-elenca-funzioni

Se cambi i parametri o il tipo restituito devi prima eliminare la funzione.

```sql
CREATE FUNCTION versione_app() RETURNS TEXT LANGUAGE sql AS $$ SELECT '1.0' $$;
CREATE OR REPLACE FUNCTION versione_app() RETURNS TEXT LANGUAGE sql AS $$ SELECT '1.1' $$;
SELECT versione_app() AS versione;
```

```uscita
versione
1.1
```

## IMMUTABLE, STABLE, VOLATILE e STRICT {#funzione-volatilita}
sintassi: CREATE FUNCTION … IMMUTABLE | STABLE | VOLATILE  [STRICT]
cosa: Dichiarano come si comporta la funzione: `IMMUTABLE` dà sempre lo stesso risultato per gli stessi argomenti, e `STRICT` restituisce `NULL` se un argomento lo è.
cerca: immutable stable volatile strict volatilità ottimizzazione indice espressione null funzione
livello: avanzato
vedi: pg.indice-espressione

Solo una funzione `IMMUTABLE` può essere usata in un indice su espressione.

```sql
CREATE FUNCTION doppio(x INTEGER) RETURNS INTEGER
LANGUAGE sql IMMUTABLE STRICT AS $$ SELECT x * 2 $$;
SELECT doppio(21) AS risultato, doppio(NULL) AS con_null;
```

```uscita
risultato | con_null
42        | NULL
```
