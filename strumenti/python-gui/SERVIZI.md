# FastAPI, Razor Pages e SQL Server

Estrai lo ZIP. Esegui i tre percorsi in terminali separati dalla radice estratta. ESEMPI.md descrive i file e i risultati previsti.

## FastAPI

Servono Python 3.13 e le dipendenze in requirements.txt. La prima installazione richiede l’accesso ai pacchetti.

```powershell
Set-Location fastapi
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe sqlite/verifica.py
.\.venv\Scripts\python.exe -m uvicorn server:app --app-dir sqlite --host 127.0.0.1 --port 8015
```

La prova in memoria stampa Ada e 404. Con il server attivo apri [il contatto 1](http://127.0.0.1:8015/rubrica/1) e poi [il contatto assente](http://127.0.0.1:8015/rubrica/2). Premi Ctrl+C per fermare il server. Ogni cartella contiene server.py e la sua richiesta di verifica indipendente.

## Razor Pages

Occorre l’SDK .NET 11. Il primo ripristino può richiedere NuGet.

```powershell
Set-Location razor
dotnet run -- verifica
dotnet run
```

Il primo comando esegue 10 richieste di prova e stampa una riga JSON per pagina. Il secondo avvia il sito su loopback. Segui l’indirizzo stampato nel terminale e scegli una pagina. Per ogni esempio, il file .cshtml descrive la vista e il file .cshtml.cs calcola i valori da mostrare. Premi Ctrl+C per arrestarlo.

## SQL Server

Gli esempi sono per SQL Server 2025. Ogni file .sql contiene un batch autonomo con valori di prova. Usa una connessione di laboratorio, apri il file in SQL Server Management Studio, seleziona tempdb e premi F5. Per esempio, join.sql produce Ada con 2 ordini e Leo con 0.

Se hai già una tua istanza di laboratorio LocalDB attiva e sqlcmd, puoi eseguire il file anche da PowerShell. Sostituisci NOME_PROVA con il nome dell’istanza locale di prova.

```powershell
sqlcmd -S "(localdb)\NOME_PROVA" -E -d tempdb -b -W -h -1 -s "|" -i sqlserver/join.sql
```

Nessuna query del pacchetto richiede tabelle permanenti o dati personali.
