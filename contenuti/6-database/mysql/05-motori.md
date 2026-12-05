---
argomento: motori
titolo: Motori di archiviazione
intro: Ogni tabella ha un motore che decide come salva i dati: InnoDB per quasi tutto.
---

## InnoDB, il motore predefinito {#motore-innodb}
sintassi: CREATE TABLE … ENGINE=InnoDB
cosa: Il motore che si usa quasi sempre: supporta transazioni, chiavi esterne, blocchi per riga e il recupero dopo un arresto improvviso.
cerca: innodb motore storage engine predefinito transazioni acid default tabelle
livello: base
vedi: mysql.motore-engine-create, mysql.motore-chiavi-esterne

Senza indicare niente, una nuova tabella è `InnoDB`. Questa query controlla il motore delle tabelle del database corrente.

```sql
SELECT table_name, engine
FROM information_schema.tables
WHERE table_schema = DATABASE()
ORDER BY table_name;
```

```uscita
table_name | engine
chiamate   | InnoDB
contatti   | InnoDB
gruppi     | InnoDB
```

## Scegliere il motore alla creazione {#motore-engine-create}
sintassi: CREATE TABLE nome (…) ENGINE=motore
cosa: La clausola `ENGINE=` dopo le colonne sceglie un motore diverso; `MEMORY` tiene i dati solo nella RAM e li perde al riavvio.
cerca: engine memory myisam aria scegliere motore tabella cache temporanea ram
livello: medio
vedi: mysql.motore-innodb

Usa `MEMORY` solo per dati ricreabili, come una cache. `MyISAM` non ha transazioni né chiavi esterne.

```sql
CREATE TABLE sessioni (
  id INT PRIMARY KEY,
  utente VARCHAR(30)
) ENGINE=MEMORY;
SELECT table_name, engine
FROM information_schema.tables
WHERE table_schema = DATABASE() AND table_name = 'sessioni';
```

```uscita
table_name | engine
sessioni   | MEMORY
```

## Vedere i motori disponibili {#motore-show-engines}
sintassi: SHOW ENGINES
cosa: Elenca i motori installati sul server e quale è quello predefinito, segnato con `DEFAULT`; questa forma ne mostra tre.
cerca: motori disponibili elenco engines support default installati supporto transazioni
livello: base

`SHOW ENGINES` senza filtri mostra anche commento, supporto alle transazioni e agli `XA`. L’elenco dipende dal server: MariaDB ha anche `Aria` e `SEQUENCE`.

```sql
SELECT engine, support
FROM information_schema.engines
WHERE engine IN ('InnoDB', 'MyISAM', 'MEMORY')
ORDER BY engine;
```

```uscita
engine | support
InnoDB | DEFAULT
MEMORY | YES
MyISAM | YES
```

## Le chiavi esterne con InnoDB {#motore-chiavi-esterne}
sintassi: FOREIGN KEY (colonna) REFERENCES tabella (colonna)
cosa: InnoDB rifiuta le righe che puntano a un padre inesistente; con `MyISAM` la stessa dichiarazione viene ignorata.
cerca: chiave esterna foreign key integrità errore 1452 constraint fails child row orfana
livello: medio
atteso: errore
vedi: sql.vincolo-foreign-key

Il gruppo 99 non esiste, quindi l’inserimento fallisce con «Cannot add or update a child row».

```sql
INSERT INTO contatti (nome, cognome, gruppo_id)
VALUES ('Fabio', 'Neri', 99);
```

## Cambiare il motore di una tabella {#motore-cambia}
sintassi: ALTER TABLE tabella ENGINE=InnoDB
cosa: Ricostruisce la tabella con un altro motore, copiando tutte le righe; serve per migrare vecchie tabelle `MyISAM`.
cerca: convertire migrare myisam innodb alter table engine cambio motore conversione
livello: medio

Su tabelle grandi l’operazione può durare a lungo e blocca le scritture: fai prima un backup.

```sql
CREATE TABLE vecchia (id INT PRIMARY KEY) ENGINE=MyISAM;
ALTER TABLE vecchia ENGINE=InnoDB;
SELECT engine
FROM information_schema.tables
WHERE table_schema = DATABASE() AND table_name = 'vecchia';
```

```uscita
engine
InnoDB
```
