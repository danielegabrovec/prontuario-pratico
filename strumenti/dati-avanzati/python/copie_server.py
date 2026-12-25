"""Copia della tabella di laboratorio e ripristino in una destinazione nuova."""
import argparse
from contextlib import closing
import os
from pathlib import Path
import re
import subprocess

from connessioni import connessione

env = os.environ
motore = env["ATLANTE_MOTORE"]
origine = env["ATLANTE_DB"]


def comando(args, variabili, contenuto=None):
    ambiente = {k: v for k,v in os.environ.items()
                if k.upper() in ("PATH","SYSTEMROOT","TEMP","TMP","WINDIR")}
    subprocess.run(args, input=contenuto, env={**ambiente,**variabili},
                   check=True, timeout=60, capture_output=True)


def postgres(file, nuova):
    opzioni = ["-h","127.0.0.1","-p",env["ATLANTE_PORTA"],"-U",env["ATLANTE_UTENTE"],"-w"]
    accesso = {"PGPASSWORD": env.get("ATLANTE_PASSWORD","")}
    comando(["pg_dump", *opzioni, "-Fc","--no-owner","-t","public.articoli","-f",str(file),origine], accesso)
    comando(["createdb", *opzioni, nuova], accesso)
    comando(["pg_restore", *opzioni, "--exit-on-error","--no-owner","--no-acl",
             "--single-transaction","-d",nuova,str(file)], accesso)
    env["ATLANTE_DB"] = nuova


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
        comando(["mysqldump", *opzioni, "--single-transaction","--no-tablespaces",
                 "--skip-triggers","--skip-add-drop-table","--set-gtid-purged=OFF",
                 "--result-file="+str(file),origine,"articoli"], {})
        # Importa il dump originale in un database di prova predisposto e vuoto.
        comando(["mysql", *opzioni,nuova], {}, file.read_bytes())
        env["ATLANTE_DB"] = nuova


def righe(tabella):
    with connessione(motore) as db, closing(db.cursor()) as c:
        c.execute("SELECT id,nome,pezzi,centesimi,versione FROM "+tabella+" ORDER BY id")
        return [tuple(r) for r in c.fetchall()]


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("cartella", type=Path)
    parser.add_argument("destinazione")
    args = parser.parse_args()
    if not re.fullmatch("lab_[a-z0-9_]{1,30}", args.destinazione) or motore not in ("pg","mysql"):
        raise ValueError("Usa pg o mysql e una destinazione nuova lab_...")
    if motore == "mysql":
        env["ATLANTE_DB"] = args.destinazione
        with connessione(motore) as db, closing(db.cursor()) as c:
            c.execute("SHOW TABLES")
            if c.fetchall():
                raise ValueError("Scegli una destinazione vuota")
        env["ATLANTE_DB"] = origine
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
