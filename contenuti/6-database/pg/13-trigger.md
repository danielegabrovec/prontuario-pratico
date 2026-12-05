---
argomento: trigger
titolo: Trigger
intro: Funzioni che il database esegue da solo quando le righe cambiano.
---

## Segnare l’ora dell’ultima modifica {#trigger-modificato}
concetto: sql.trigger
sintassi: CREATE TRIGGER nome BEFORE UPDATE ON tabella FOR EACH ROW EXECUTE FUNCTION funzione()
cosa: Un trigger `BEFORE` può cambiare la riga prima che venga scritta: qui imposta la colonna «modificato» a ogni aggiornamento.
cerca: trigger before update modificato updated_at timestamp ora ultima modifica funzione new
livello: base
ex: rp:postgresql/8#4
vedi: pg.trigger-new-old

La funzione trigger restituisce `trigger` e deve terminare con `RETURN NEW`.

```sql
ALTER TABLE gruppi ADD COLUMN modificato TIMESTAMPTZ;
CREATE FUNCTION segna_ora() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.modificato = now();
  RETURN NEW;
END $$;
CREATE TRIGGER gruppi_ora BEFORE UPDATE ON gruppi
  FOR EACH ROW EXECUTE FUNCTION segna_ora();
UPDATE gruppi SET nome = 'Parenti' WHERE id = 1
RETURNING modificato IS NOT NULL AS segnata;
```

```uscita
segnata
true
```

## Correggere i dati prima di salvarli {#trigger-normalizza}
sintassi: CREATE TRIGGER … BEFORE INSERT OR UPDATE ON tabella …
cosa: Un trigger `BEFORE INSERT OR UPDATE` modifica `NEW` prima della scrittura: qui porta l’email in minuscolo.
cerca: trigger normalizzare minuscolo pulire dati prima insert update email lower
livello: medio

Il trigger vale per ogni programma che scrive nella tabella, non solo per la tua applicazione.

```sql
CREATE FUNCTION email_minuscola() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.email = lower(NEW.email);
  RETURN NEW;
END $$;
CREATE TRIGGER contatti_email BEFORE INSERT OR UPDATE ON contatti
  FOR EACH ROW EXECUTE FUNCTION email_minuscola();
INSERT INTO contatti (nome, email) VALUES ('Nico', 'NICO@Example.COM')
RETURNING email;
```

```uscita
email
nico@example.com
```

## Tenere un registro delle modifiche {#trigger-registro}
sintassi: CREATE TRIGGER … AFTER INSERT OR UPDATE OR DELETE …   con TG_OP
cosa: Un trigger `AFTER` scrive in un’altra tabella che cosa è successo: `TG_OP` dice se è un inserimento, una modifica o un’eliminazione.
cerca: registro log audit storico modifiche tg_op after insert update delete tracciare
livello: medio
vedi: pg.trigger-new-old

In un `DELETE` esiste solo `OLD`, in un `INSERT` solo `NEW`.

```sql prepara
CREATE TABLE registro (id SERIAL PRIMARY KEY, azione TEXT, riga_id INTEGER);
```

```sql
CREATE FUNCTION scrivi_registro() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO registro (azione, riga_id)
  VALUES (TG_OP, CASE WHEN TG_OP = 'DELETE' THEN OLD.id ELSE NEW.id END);
  RETURN NULL;
END $$;
CREATE TRIGGER gruppi_registro AFTER INSERT OR UPDATE OR DELETE ON gruppi
  FOR EACH ROW EXECUTE FUNCTION scrivi_registro();
INSERT INTO gruppi (nome) VALUES ('Sport');
UPDATE gruppi SET nome = 'Palestra' WHERE nome = 'Sport';
DELETE FROM gruppi WHERE nome = 'Palestra';
SELECT azione, riga_id FROM registro ORDER BY id;
```

```uscita
azione | riga_id
INSERT | 4
UPDATE | 4
DELETE | 4
```

## NEW e OLD: la riga dopo e prima {#trigger-new-old}
sintassi: NEW.colonna   ·   OLD.colonna
cosa: Nei trigger di riga `OLD` è la riga com’era prima della modifica e `NEW` come sarà dopo: confrontandole si capisce che cosa è cambiato.
cerca: new old riga prima dopo confronto trigger cambiato precedente distinct
livello: medio
vedi: pg.trigger-when

Il confronto con `IS DISTINCT FROM` tratta `NULL` come un valore normale.

```sql prepara
CREATE TABLE cambi_citta (contatto_id INTEGER, prima TEXT, dopo TEXT);
```

```sql
CREATE FUNCTION nota_cambio() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.citta IS DISTINCT FROM OLD.citta THEN
    INSERT INTO cambi_citta VALUES (OLD.id, OLD.citta, NEW.citta);
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER contatti_citta AFTER UPDATE ON contatti
  FOR EACH ROW EXECUTE FUNCTION nota_cambio();
UPDATE contatti SET citta = 'Roma' WHERE id IN (1, 5);
SELECT contatto_id, prima, dopo FROM cambi_citta;
```

```uscita
contatto_id | prima | dopo
5           | NULL  | Roma
```

## Eseguire il trigger solo quando serve con WHEN {#trigger-when}
sintassi: CREATE TRIGGER … FOR EACH ROW WHEN (condizione) EXECUTE FUNCTION …
cosa: La condizione `WHEN` è valutata prima di chiamare la funzione: qui il trigger parte solo se la riga è davvero cambiata.
cerca: trigger when condizione evitare esecuzione inutile versione contatore distinct
livello: avanzato
vedi: pg.trigger-new-old

Più economico di un `IF` nel corpo: la funzione non viene nemmeno chiamata.

```sql
ALTER TABLE gruppi ADD COLUMN versione INTEGER NOT NULL DEFAULT 0;
CREATE FUNCTION alza_versione() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.versione = OLD.versione + 1; RETURN NEW; END $$;
CREATE TRIGGER gruppi_versione BEFORE UPDATE ON gruppi
  FOR EACH ROW WHEN (OLD.* IS DISTINCT FROM NEW.*) EXECUTE FUNCTION alza_versione();
UPDATE gruppi SET nome = nome WHERE id = 1;
UPDATE gruppi SET nome = 'Parenti' WHERE id = 1;
SELECT nome, versione FROM gruppi WHERE id = 1;
```

```uscita
nome    | versione
Parenti | 1
```

## Impedire un’operazione con un trigger {#trigger-blocca}
sintassi: BEFORE DELETE … RAISE EXCEPTION   oppure   RETURN NULL
cosa: In un trigger `BEFORE` si può rifiutare l’operazione con `RAISE EXCEPTION`, oppure ignorarla in silenzio restituendo `NULL`.
cerca: bloccare impedire delete proteggere righe trigger before errore ignorare
livello: medio
atteso: errore
vedi: pg.plpgsql-exception

Con `RETURN NULL` la riga viene saltata e non si vede nessun errore: attenzione alle sorprese.

```sql
CREATE FUNCTION no_eliminazioni() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'I gruppi non si eliminano';
END $$;
CREATE TRIGGER gruppi_protetti BEFORE DELETE ON gruppi
  FOR EACH ROW EXECUTE FUNCTION no_eliminazioni();
DELETE FROM gruppi WHERE id = 3;
```

```uscita
I gruppi non si eliminano
```

## Un trigger per istruzione {#trigger-statement}
sintassi: CREATE TRIGGER … FOR EACH STATEMENT EXECUTE FUNCTION …
cosa: Con `FOR EACH STATEMENT` il trigger parte una volta sola per istruzione, qualunque sia il numero di righe toccate.
cerca: trigger statement istruzione una volta sola for each statement tg_table_name
livello: medio

In questi trigger non esistono `NEW` e `OLD`.

```sql
CREATE FUNCTION avvisa() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE NOTICE 'Modifica a %', TG_TABLE_NAME; RETURN NULL; END $$;
CREATE TRIGGER chiamate_avviso AFTER DELETE ON chiamate
  FOR EACH STATEMENT EXECUTE FUNCTION avvisa();
DELETE FROM chiamate WHERE minuti < 10;
```

```uscita
NOTICE:  Modifica a chiamate
Fatto
```

## Disattivare, riattivare o eliminare un trigger {#trigger-disabilita}
sintassi: ALTER TABLE t DISABLE TRIGGER nome   ·   ENABLE TRIGGER nome   ·   DROP TRIGGER nome ON t
cosa: Si può spegnere un trigger per un caricamento di dati e riaccenderlo dopo; `DROP TRIGGER` lo elimina per sempre.
cerca: disabilitare trigger disable enable drop trigger spegnere caricamento massivo
livello: medio

`DISABLE TRIGGER ALL` spegne anche i trigger che fanno rispettare le chiavi esterne e richiede un superutente.

```sql prepara
CREATE FUNCTION no_eliminazioni() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'vietato'; END $$;
CREATE TRIGGER gruppi_protetti BEFORE DELETE ON gruppi
  FOR EACH ROW EXECUTE FUNCTION no_eliminazioni();
```

```sql
ALTER TABLE gruppi DISABLE TRIGGER gruppi_protetti;
INSERT INTO gruppi (id, nome) VALUES (10, 'Prova');
DELETE FROM gruppi WHERE id = 10;
ALTER TABLE gruppi ENABLE TRIGGER gruppi_protetti;
SELECT count(*) AS gruppi FROM gruppi;
```

```uscita
gruppi
3
```
