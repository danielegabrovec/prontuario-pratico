---
argomento: trigger
titolo: Trigger
intro: Un trigger è un’azione che SQLite esegue da sola quando una tabella cambia; dentro, NEW è la riga nuova e OLD quella vecchia.
---

## Un’azione dopo ogni inserimento {#trigger-after-insert}
sintassi: CREATE TRIGGER nome AFTER INSERT ON tabella BEGIN … END
cosa: Dopo ogni `INSERT` sulla tabella esegue le istruzioni del corpo; `NEW` contiene i valori della riga appena inserita.
cerca: trigger after insert new azione automatica registro log evento
concetto: sql.trigger
livello: base
vedi: sqlite.trigger-after-update, sqlite.trigger-elenca
ex: rp:sqlite/6#7

Ogni istruzione nel corpo finisce con il punto e virgola, anche l’ultima, prima di `END`.

```sql
CREATE TABLE registro (cosa TEXT);
CREATE TRIGGER nuovo_gruppo AFTER INSERT ON gruppi
BEGIN
  INSERT INTO registro VALUES ('aggiunto ' || NEW.nome);
END;
INSERT INTO gruppi (nome) VALUES ('Vicini');
SELECT cosa FROM registro;
```

```uscita
cosa
aggiunto Vicini
```

## Tenere un registro delle modifiche {#trigger-after-update}
sintassi: CREATE TRIGGER nome AFTER UPDATE OF colonna ON tabella BEGIN … END
cosa: Con `UPDATE` si possono usare insieme `OLD` (prima) e `NEW` (dopo): serve per scrivere chi era e chi è diventato.
cerca: trigger after update old new cronologia audit storico modifiche cambiamenti
livello: medio
vedi: sqlite.trigger-modificato

Con `OF nome` il trigger parte solo se l’`UPDATE` tocca quella colonna.

```sql
CREATE TABLE registro (cosa TEXT);
CREATE TRIGGER cambio_nome AFTER UPDATE OF nome ON contatti
BEGIN
  INSERT INTO registro VALUES (OLD.nome || ' diventa ' || NEW.nome);
END;
UPDATE contatti SET nome = 'Anna Maria' WHERE id = 1;
SELECT cosa FROM registro;
```

```uscita
cosa
Anna diventa Anna Maria
```

## Archiviare le righe cancellate {#trigger-after-delete}
sintassi: CREATE TRIGGER nome AFTER DELETE ON tabella BEGIN … END
cosa: Dopo un `DELETE` solo `OLD` esiste: contiene la riga eliminata e si può copiare in una tabella di archivio.
cerca: trigger after delete old archivio cestino backup riga cancellata
livello: medio
vedi: sqlite.trigger-after-update

```sql
CREATE TABLE cancellati (id INTEGER, nome TEXT);
CREATE TRIGGER archivia AFTER DELETE ON contatti
BEGIN
  INSERT INTO cancellati VALUES (OLD.id, OLD.nome);
END;
DELETE FROM contatti WHERE id = 8;
SELECT id, nome FROM cancellati;
```

```uscita
id | nome
8  | Davide
```

## Aggiornare un campo «modificato» {#trigger-modificato}
sintassi: CREATE TRIGGER nome AFTER UPDATE OF colonne ON tabella BEGIN UPDATE … END
cosa: Un trigger che scrive la data nella colonna `modificato` ogni volta che cambiano i dati; l’elenco `OF` evita che scatti per l’aggiornamento di `modificato` stessa.
cerca: modificato updated_at timestamp data ultima modifica trigger automatico recursive_triggers nested too deep
livello: medio
vedi: sqlite.trigger-after-update

Di norma SQLite non richiama un trigger da sé stesso (`recursive_triggers` è spento), ma con `PRAGMA recursive_triggers = ON` un trigger senza `OF` ripartirebbe fino all’errore «triggers nested too deep».

```sql
ALTER TABLE contatti ADD COLUMN modificato TEXT;
CREATE TRIGGER aggiorna_modificato AFTER UPDATE OF nome, telefono, email ON contatti
BEGIN
  UPDATE contatti SET modificato = datetime('now') WHERE id = NEW.id;
END;
UPDATE contatti SET telefono = '333 000 0199' WHERE id = 1;
SELECT nome, modificato IS NOT NULL AS aggiornato
FROM contatti WHERE id IN (1, 2) ORDER BY id;
```

```uscita
nome  | aggiornato
Anna  | 1
Marco | 0
```

## Rifiutare un dato con RAISE {#trigger-before-raise}
sintassi: SELECT RAISE(ABORT, 'messaggio')
cosa: Un trigger `BEFORE` con `WHEN` controlla la riga prima che entri; `RAISE(ABORT, …)` annulla il comando e restituisce il messaggio come errore.
cerca: raise abort validazione controllo errore messaggio before insert rifiutare
livello: avanzato
atteso: errore
vedi: sqlite.trigger-when, sql.vincolo-check

Per i controlli semplici un vincolo `CHECK` è più chiaro; il trigger serve quando il controllo guarda altre tabelle.

```sql
CREATE TRIGGER minuti_positivi BEFORE INSERT ON chiamate
WHEN NEW.minuti <= 0
BEGIN
  SELECT RAISE(ABORT, 'minuti deve essere positivo');
END;
INSERT INTO chiamate (contatto_id, giorno, minuti)
VALUES (1, '2027-07-05', 0);
```

```uscita
minuti deve essere positivo
```

## Far scattare il trigger solo se serve {#trigger-when}
sintassi: CREATE TRIGGER … WHEN condizione BEGIN … END
cosa: La clausola `WHEN` è una condizione sulla riga: se è falsa il corpo non viene eseguito.
cerca: trigger when condizione filtro solo se cambia is not distinct
livello: medio
vedi: sqlite.trigger-before-raise

`IS NOT` confronta anche i `NULL`, a differenza di `<>`.

```sql
CREATE TABLE registro (cosa TEXT);
CREATE TRIGGER telefono_cambiato AFTER UPDATE ON contatti
WHEN OLD.telefono IS NOT NEW.telefono
BEGIN
  INSERT INTO registro VALUES ('telefono di ' || NEW.nome);
END;
UPDATE contatti SET citta = 'Roma' WHERE id = 2;
UPDATE contatti SET telefono = '333 000 0199' WHERE id = 2;
SELECT cosa FROM registro;
```

```uscita
cosa
telefono di Marco
```

## Rendere scrivibile una vista {#trigger-instead-of}
sintassi: CREATE TRIGGER nome INSTEAD OF INSERT ON vista BEGIN … END
cosa: Una vista non accetta scritture; un trigger `INSTEAD OF` intercetta il comando e lo traduce in modifiche alle tabelle vere.
cerca: instead of vista view scrivere insert update delete tabelle sottostanti
livello: avanzato
vedi: sqlite.trigger-after-insert

```sql
CREATE VIEW nomi_gruppi AS SELECT id, nome FROM gruppi;
CREATE TRIGGER inserisci_nome INSTEAD OF INSERT ON nomi_gruppi
BEGIN
  INSERT INTO gruppi (nome) VALUES (NEW.nome);
END;
INSERT INTO nomi_gruppi (nome) VALUES ('Vicini');
SELECT id, nome FROM gruppi ORDER BY id;
```

```uscita
id | nome
1  | Famiglia
2  | Amici
3  | Lavoro
4  | Vicini
```

## Tenere un totale sempre aggiornato {#trigger-totale}
cosa: Un trigger sulle chiamate somma i minuti nella tabella dei totali a ogni inserimento, così non devi ricalcolarli con una `SUM`.
cerca: totale contatore denormalizzato somma aggiornata trigger cache conteggio
livello: medio
vedi: sqlite.trigger-after-insert

È una copia dei dati: se la tabella cambia in altri modi (`UPDATE`, `DELETE`) servono anche i trigger corrispondenti.

```sql
CREATE TABLE totali (contatto_id INTEGER PRIMARY KEY, minuti INTEGER NOT NULL DEFAULT 0);
INSERT INTO totali (contatto_id) SELECT id FROM contatti;
CREATE TRIGGER somma_minuti AFTER INSERT ON chiamate
BEGIN
  UPDATE totali SET minuti = minuti + NEW.minuti WHERE contatto_id = NEW.contatto_id;
END;
INSERT INTO chiamate (contatto_id, giorno, minuti) VALUES (5, '2027-07-05', 10);
SELECT minuti FROM totali WHERE contatto_id = 5;
```

```uscita
minuti
10
```

## Elencare ed eliminare i trigger {#trigger-elenca}
sintassi: DROP TRIGGER [IF EXISTS] nome
cosa: I trigger sono righe di `sqlite_schema` con `type = 'trigger'`; per toglierne uno si usa `DROP TRIGGER`.
cerca: elencare eliminare drop trigger sqlite_schema trigger esistenti lista
livello: medio
vedi: sqlite.trigger-after-insert

I trigger di una tabella spariscono con la tabella.

```sql prepara
CREATE TABLE registro (cosa TEXT);
```

```sql
CREATE TRIGGER nuova_chiamata AFTER INSERT ON chiamate
BEGIN INSERT INTO registro VALUES ('chiamata'); END;
SELECT name, tbl_name FROM sqlite_schema
WHERE type = 'trigger' ORDER BY name;
```

```uscita
name           | tbl_name
nuova_chiamata | chiamate
```
