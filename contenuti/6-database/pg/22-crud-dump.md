---
argomento: crud-dump
titolo: Dati · Backup PostgreSQL
intro: Apri il progetto Dati avanzati per provare il frammento nel suo file e verificare il risultato su un archivio locale nuovo.
---

## Esportare e ripristinare con pg_dump {#crud-dump}
sintassi: pg_restore
cosa: Produci un archivio custom della tabella articoli.
cerca: pg python crud backup dump pg_restore
livello: medio
prova: esegui

createdb crea una destinazione separata e pg_restore interrompe l’importazione al primo errore.

```python
def postgres(file, nuova):
    opzioni = ["-h","127.0.0.1","-p",env["ATLANTE_PORTA"],"-U",env["ATLANTE_UTENTE"],"-w"]
    accesso = {"PGPASSWORD": env.get("ATLANTE_PASSWORD","")}
    comando(["pg_dump", *opzioni, "-Fc","--no-owner","-t","public.articoli","-f",str(file),origine], accesso)
    comando(["createdb", *opzioni, nuova], accesso)
    comando(["pg_restore", *opzioni, "--exit-on-error","--no-owner","--no-acl",
             "--single-transaction","-d",nuova,str(file)], accesso)
    env["ATLANTE_DB"] = nuova
```

## Avviare i programmi senza shell {#crud-processo}
sintassi: subprocess.run
cosa: Passa il comando come elenco di argomenti e controlla il codice di uscita.
cerca: pg python crud backup processo subprocess run dump
livello: medio
prova: esegui

Il test locale usa una connessione effimera e non conserva credenziali nel dump.

```python
def comando(args, variabili, contenuto=None):
    ambiente = {k: v for k,v in os.environ.items()
                if k.upper() in ("PATH","SYSTEMROOT","TEMP","TMP","WINDIR")}
    subprocess.run(args, input=contenuto, env={**ambiente,**variabili},
                   check=True, timeout=60, capture_output=True)
```

## Confrontare i dati dopo pg_restore {#crud-verifica}
sintassi: backup verifica
cosa: Ordina le righe per identificativo e confronta anche la versione.
cerca: pg python crud backup verifica dump
livello: medio
prova: esegui

In presenza di scritture concorrenti serve una strategia coerente per il riferimento.

```python
args.cartella.mkdir(exist_ok=False)
prima = righe("articoli")
if motore == "pg":
    postgres(args.cartella/"articoli.dump",args.destinazione)
    risultato = righe("articoli")
else:
    mysql(args.cartella/"articoli.sql",args.destinazione)
    risultato = righe("articoli")
if prima != risultato:
    raise ValueError("Ripristino diverso dalla sorgente")
print("Copia verificata",len(risultato))
```
