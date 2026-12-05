---
argomento: tabelle
titolo: Creare e cambiare le tabelle
intro: CREATE TABLE, ALTER TABLE e DROP TABLE: la struttura del database.
---

## CREATE TABLE {#create-table}
sintassi: CREATE TABLE nome (colonna tipo vincoli, …)
cosa: Crea una tabella nuova con le colonne indicate; ogni colonna ha un nome, un tipo e, se serve, dei vincoli.
cerca: creare nuova tabella ddl colonne definire schema struttura
concetto: sql.crea-tabella
livello: base
vedi: sql.create-table-if-not-exists, sql.vincolo-primary-key

Scegli nomi diversi da `gruppi`, `contatti` e `chiamate`, che esistono già.

```sql
CREATE TABLE etichette (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL
);
INSERT INTO etichette (id, nome) VALUES (1, 'scuola');
SELECT * FROM etichette;
```

```uscita
id | nome
1  | scuola
```

## Creare una tabella solo se manca {#create-table-if-not-exists}
sintassi: CREATE TABLE IF NOT EXISTS nome (…)
cosa: Crea la tabella solo se non esiste già; se c’è, il comando non fa niente e non dà errore.
cerca: esiste già duplicato errore already exists idempotente script ripetibile
livello: medio

Utile negli script che si lanciano più volte. PostgreSQL, se la tabella c’è già, scrive un avviso (NOTICE) ma prosegue.

```sql
CREATE TABLE IF NOT EXISTS etichette (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
SELECT COUNT(*) AS righe FROM etichette;
```

```uscita
righe
0
```

## Creare una tabella dal risultato di una query {#create-table-as}
sintassi: CREATE TABLE nome AS SELECT …
cosa: Crea una tabella nuova con le colonne e le righe prodotte da una `SELECT`, in un solo passo.
cerca: copia tabella duplicare risultato query select into snapshot salvare
livello: avanzato
vedi: sql.insert-select

La copia non porta con sé chiavi, vincoli e valori predefiniti: sono solo colonne e dati.

```sql
CREATE TABLE preferiti AS
SELECT id, nome, cognome FROM contatti WHERE preferito = TRUE;
SELECT * FROM preferiti ORDER BY id;
```

```uscita
id | nome   | cognome
1  | Anna   | Bianchi
3  | Giulia | Amato
6  | Paolo  | Galli
```

## Creare una tabella temporanea {#create-temp-table}
sintassi: CREATE TEMPORARY TABLE nome (…)
cosa: Crea una tabella che esiste solo durante la connessione e sparisce alla chiusura.
cerca: temp temporary appoggio provvisoria sessione risultato intermedio
livello: avanzato

Va bene per risultati intermedi; gli altri utenti non la vedono.

```sql
CREATE TEMPORARY TABLE milanesi AS
SELECT nome FROM contatti WHERE citta = 'Milano';
SELECT nome FROM milanesi ORDER BY nome;
```

```uscita
nome
Luca
Marco
```

## Aggiungere una colonna {#alter-add-column}
sintassi: ALTER TABLE tabella ADD COLUMN colonna tipo
cosa: Aggiunge una colonna a una tabella che ha già dei dati; nelle righe esistenti vale `NULL`.
cerca: nuova colonna alter table add column estendere schema modificare struttura
concetto: sql.aggiungi-colonna
livello: base

```sql
ALTER TABLE gruppi ADD COLUMN colore TEXT;
SELECT * FROM gruppi ORDER BY id;
```

```uscita
id | nome     | colore
1  | Famiglia | NULL
2  | Amici    | NULL
3  | Lavoro   | NULL
```

## Aggiungere una colonna con un valore iniziale {#alter-add-column-default}
sintassi: ALTER TABLE tabella ADD COLUMN colonna tipo NOT NULL DEFAULT valore
cosa: Aggiunge una colonna obbligatoria dando un valore predefinito, che riempie anche le righe già presenti.
cerca: not null default colonna obbligatoria riempire righe esistenti alter
livello: medio

Senza `DEFAULT`, una colonna `NOT NULL` non si può aggiungere a una tabella con dati.

```sql
ALTER TABLE gruppi ADD COLUMN attivo INTEGER NOT NULL DEFAULT 1;
SELECT nome, attivo FROM gruppi ORDER BY id;
```

```uscita
nome     | attivo
Famiglia | 1
Amici    | 1
Lavoro   | 1
```

## Rinominare una colonna {#alter-rename-column}
sintassi: ALTER TABLE tabella RENAME COLUMN vecchio TO nuovo
cosa: Cambia il nome di una colonna senza toccare i dati; le query già scritte con il vecchio nome vanno aggiornate.
cerca: rinomina colonna cambiare nome rename alter intestazione
concetto: sql.rinomina-colonna
livello: medio

```sql
ALTER TABLE gruppi RENAME COLUMN nome TO titolo;
SELECT titolo FROM gruppi ORDER BY id;
```

```uscita
titolo
Famiglia
Amici
Lavoro
```

## Rinominare una tabella {#alter-rename-table}
sintassi: ALTER TABLE vecchio RENAME TO nuovo
cosa: Cambia il nome di una tabella; le chiavi esterne che la richiamano continuano a funzionare.
cerca: rinomina tabella cambiare nome rename to alter
livello: medio

```sql
ALTER TABLE gruppi RENAME TO categorie;
SELECT COUNT(*) AS righe FROM categorie;
```

```uscita
righe
3
```

## Eliminare una colonna {#alter-drop-column}
sintassi: ALTER TABLE tabella DROP COLUMN colonna
cosa: Toglie una colonna e tutti i suoi dati; l’operazione non si può annullare.
cerca: rimuovere cancellare colonna drop column alter eliminare campo
livello: avanzato

SQLite rifiuta di eliminare una colonna che fa parte di una chiave, di un indice o di un vincolo.

```sql
ALTER TABLE chiamate DROP COLUMN giorno;
SELECT * FROM chiamate WHERE id = 1;
```

```uscita
id | contatto_id | minuti
1  | 1           | 12
```

## Eliminare una tabella {#drop-table}
sintassi: DROP TABLE nome
cosa: Elimina la tabella con tutte le sue righe; se non esiste, il comando dà errore.
cerca: cancellare rimuovere tabella drop distruggere ddl
concetto: sql.elimina-tabella
livello: base
vedi: sql.drop-table-if-exists

Non c’è conferma e non c’è annullamento: controlla il nome prima di inviare il comando.

```sql
CREATE TABLE prova (id INTEGER PRIMARY KEY);
DROP TABLE prova;
```

```uscita
Fatto
```

## Eliminare una tabella solo se esiste {#drop-table-if-exists}
sintassi: DROP TABLE IF EXISTS nome
cosa: Elimina la tabella se c’è e non dà errore se manca, così lo script si può rilanciare.
cerca: if exists idempotente script pulizia no such table does not exist
livello: medio

Qui la tabella `prova` viene creata in un blocco di preparazione. PostgreSQL, se la tabella non esiste, scrive un avviso e prosegue.

```sql prepara
CREATE TABLE prova (id INTEGER PRIMARY KEY);
```

```sql
DROP TABLE IF EXISTS prova;
```

```uscita
Fatto
```

## Vedere i nomi delle colonne di una tabella {#colonne-di-tabella}
sintassi: SELECT * FROM tabella WHERE 1 = 0
cosa: Con una condizione sempre falsa la query non restituisce righe, ma mostra l’intestazione con i nomi delle colonne.
cerca: describe struttura elenco colonne intestazione campi schema tabella
concetto: sql.descrivi-tabella
livello: medio

I comandi per descrivere una tabella (`\d`, `.schema`, `DESCRIBE`) cambiano da motore a motore; questo trucco funziona ovunque.

```sql
SELECT * FROM contatti WHERE 1 = 0;
```

```uscita
id | nome | cognome | telefono | email | citta | gruppo_id | preferito | nato
(nessuna riga)
```
