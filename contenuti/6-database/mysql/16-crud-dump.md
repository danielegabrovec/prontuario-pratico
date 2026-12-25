---
argomento: crud-dump
titolo: Dati · Backup MySQL
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Passare i parametri a mysqldump {#crud-accesso}
sintassi: defaults-file
cosa: Il client di prova usa un file temporaneo per la password.
cerca: mysql python crud backup accesso defaults file dump
livello: medio
prova: esegui

In un ambiente condiviso limita i permessi della cartella e usa la gestione credenziali del servizio.

```python
def mysql(file, nuova):
    # Il client legge la password da un file temporaneo, mai dalla riga di comando.
    import tempfile
    password = env["ATLANTE_PASSWORD"]
    if any(c in password for c in "\r\n"):
        raise ValueError("Credenziale non valida per il file di configurazione")
    with tempfile.TemporaryDirectory() as cartella:
        config = Path(cartella)/"client.cnf"
        sicura = password.replace("\\","\\\\").replace('"','\\"')
        config.write_text('[client]\npassword="'+sicura+'"\n', encoding="utf8")
        opzioni = ["--defaults-file="+str(config),"-h127.0.0.1","-P"+env["ATLANTE_PORTA"],
                   "-u"+env["ATLANTE_UTENTE"],"--default-character-set=utf8mb4"]
```

## Ripristinare una tabella con mysqldump {#crud-dump}
sintassi: single-transaction
cosa: Crea il dump della tabella InnoDB senza istruzioni DROP.
cerca: mysql python crud backup dump single transaction
livello: medio
prova: esegui

Importa in un altro database vuoto e controlla l’uscita del client.

```python
comando(["mysqldump", *opzioni, "--single-transaction","--no-tablespaces",
         "--skip-triggers","--skip-add-drop-table","--set-gtid-purged=OFF",
         "--result-file="+str(file),origine,"articoli"], {})
# Importa il dump originale in un database di prova predisposto e vuoto.
comando(["mysql", *opzioni,nuova], {}, file.read_bytes())
env["ATLANTE_DB"] = nuova
```

## Evitare il ripristino su un archivio usato {#crud-destinazione}
sintassi: SHOW TABLES
cosa: Limita i nomi delle destinazioni e verifica l’assenza di tabelle.
cerca: mysql python crud backup destinazione show tables dump
livello: medio
prova: esegui

La connessione alla sorgente viene ripristinata prima dell’esportazione.

```python
if not re.fullmatch("lab_[a-z0-9_]{1,30}", args.destinazione) or motore not in ("pg","mysql"):
    raise ValueError("Usa pg o mysql e una destinazione nuova lab_...")
if motore == "mysql":
    env["ATLANTE_DB"] = args.destinazione
    with connessione(motore) as db, closing(db.cursor()) as c:
        c.execute("SHOW TABLES")
        if c.fetchall():
            raise ValueError("Scegli una destinazione vuota")
    env["ATLANTE_DB"] = origine
```
