# Magazzino · C#, ASP.NET Core e FastAPI

Estrai tutti i file in una nuova cartella. Apri PowerShell dove trovi Directory.Build.props. Nel file ESEMPI.md sono elencate le schede con i rispettivi intervalli di righe. Le quantità iniziali sono quattro quaderni, due penne e una gomma esaurita. Totale 12,40 euro.

## Preparazione

Per compilare tutti i progetti usa l’SDK .NET 11, i runtime .NET e ASP.NET Core 10 e 11, i pacchetti dei provider e, solo per MAUI Windows, il relativo workload. Il primo ripristino NuGet richiede rete o pacchetti già disponibili. Per le prove automatiche serve Node.js 24. Per la variante Python usa Python 3.13 con un ambiente virtuale. L’archivio non include ambienti, database o binari.

```powershell
dotnet --list-sdks
dotnet --list-runtimes
dotnet run --project Esercizi -- join
dotnet run --project Esercizi
```

Il primo esercizio stampa Penna B3. Il secondo comando confronta quaranta risultati. Leggi i file in Esercizi per i gruppi e Modello/Prodotto.cs per il campione e le regole.

## Primo avvio in sola lettura HTTP

```powershell
dotnet run --project Servizio -f net10.0
```

Apri [Razor Pages](http://127.0.0.1:5188/) e [Blazor](http://127.0.0.1:5188/blazor). Scrivi PEN e premi Invio. Rimangono due penne per 2,40 euro. In Razor Pages ricarica la pagina per ritrovare il filtro nella URL. In Blazor il componente conserva lo stato solo durante l’interazione. Seleziona Solo disponibili e cerca Gomma. Azzera per recuperare la lista.

Per la variante .NET 11 sostituisci net10.0 con net11.0. EF Core resta alla versione 10 in entrambe le configurazioni per usare gli stessi provider. Interrompi il servizio con Ctrl+C prima di cambiare variante. Non avviare due processi sulla stessa porta.

## Letture da un secondo terminale

```powershell
Invoke-RestMethod http://127.0.0.1:5188/stato
Invoke-RestMethod 'http://127.0.0.1:5188/prodotti?q=PEN&minimo=2'
Invoke-RestMethod http://127.0.0.1:5188/riepilogo
```

Il riepilogo è un controller. Le altre rotte sono Minimal API. La validazione rifiuta nomi vuoti, codici non positivi e quantità o prezzi fuori intervallo. Il filtro del nome opera sui risultati già caricati per il piccolo campione. Su tabelle grandi pianifica paginazione e filtri nel database.

## Accesso e modifiche controllate

Solo per dati sintetici su loopback. Il gestore e il lettore usano due chiavi casuali differenti, limitate alla sessione. Le letture sono pubbliche sul computer. Questa configurazione dimostra la distinzione tra accesso e permessi e non è adatta a un servizio esposto. Non inserire chiavi personali nel codice.

In una nuova cartella di prova con i sorgenti, esegui le righe seguenti da PowerShell. Le chiavi sono ereditate dai processi figli. Per conservare le stesse chiavi nel terminale di prova, avvia il server da una seconda finestra PowerShell figlia di quella corrente.

```powershell
$env:Chiavi__gestore = [guid]::NewGuid().ToString()
$env:Chiavi__lettore = [guid]::NewGuid().ToString()
Start-Process powershell.exe -WorkingDirectory $PWD -ArgumentList '-NoExit','-Command','dotnet run --project Servizio -f net10.0'
```

Attendi il messaggio di ascolto. Nel primo terminale, con il campione intatto, usa il test seguente. Lo script controlla l’intero campione prima delle modifiche, usa solo loopback e ripristina le quantità a fine prova. Se si interrompe durante la scrittura, riparti da una nuova copia isolata.

```powershell
node Prove/contratto.mjs http://127.0.0.1:5188 --campione
```

Attendi 40 richieste verificate. Senza chiave una scrittura restituisce 401, con il ruolo lettore 403. Fra due richieste da tre quaderni una ha successo e l’altra restituisce 409. Dopo il prelievo restano 4,90 euro. Il test copre anche un’importazione annullata per duplicato.

Per provare una singola scrittura dopo il test usa il primo terminale. La prima richiesta crea la riga 4, la seconda la rimuove.

```powershell
$h = @{'X-Laboratorio'=$env:Chiavi__gestore}
$uri = 'http://127.0.0.1:5188/prodotti'
$corpo = @{id=4; nome='Agenda'; pezzi=10; centesimi=99} | ConvertTo-Json
Invoke-RestMethod $uri -Method Post -Headers $h -ContentType application/json -Body $corpo
Invoke-RestMethod "$uri/4" -Method Delete -Headers $h
```

Chiudi le due sessioni dopo le prove. Il campione viene creato soltanto quando il database è nuovo.

## Variante FastAPI e confronto Axum

Nello stesso terminale che possiede le chiavi, avvia il servizio Python con i comandi seguenti. La variante usa un file SQLite separato nella cartella corrente.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r Python/requirements.txt
Start-Process powershell.exe -WorkingDirectory $PWD -ArgumentList '-NoExit','-Command','.\.venv\Scripts\python.exe Python/server.py'
```

Quando Uvicorn è pronto, esegui `node Prove/contratto.mjs http://127.0.0.1:5189 --campione`. Per Axum estrai a parte laboratori-rust.zip e avvia `cargo run --locked -p servizio -- --esempio` dalla radice di quel progetto, in una copia nuova. Torna nella cartella .NET ed esegui `node Prove/contratto.mjs http://127.0.0.1:8181 --campione --axum`.

Le 36 richieste comuni confrontano i casi documentati. Solo .NET e Python aggiungono quattro controlli di accesso e integrità. Axum del ciclo precedente non richiede chiavi. Le risposte per errori di deserializzazione e i limiti di trasporto possono differire. Ferma ogni server con Ctrl+C.

## Database EF Core

SQLite usa un file locale nuovo se non specifichi altro. Per gli altri provider prepara un database di laboratorio vuoto, con permessi di creazione delle tabelle. Usa un solo motore per esecuzione. Imposta `$env:Motore` su `postgres`, `mysql` o `sqlserver` e `$env:ConnectionStrings__Magazzino` sulla connessione dedicata. Non usare dati di produzione. Esempi di formato da adattare al proprio ambiente locale senza registrare password nella cronologia.

| Provider | Esempio |
|---|---|
| SQLite | `Data Source=campione.sqlite` |
| PostgreSQL | `Host=127.0.0.1;Port=5432;Database=magazzino_prova;Username=prova` |
| MySQL | `Server=127.0.0.1;Port=3306;Database=magazzino_prova;User ID=prova` |
| SQL Server | `Server=(localdb)\istanza_prova;Database=magazzino_prova;Integrated Security=true;TrustServerCertificate=true` |

Ripeti il primo avvio. Il servizio usa EnsureCreated solo per il laboratorio. Non aggiorna schemi esistenti. I criteri di confronto dei nomi possono variare con la collation. Il nome univoco e il prelievo condizionato sono applicati nel database. L’importazione usa una singola transazione. Per i test con chiavi ripeti la procedura di accesso dopo aver impostato il motore nel terminale padre.

## Client

Con il servizio in ascolto apri un altro terminale. La porta predefinita è 5188. Per interrogare Python o Rust imposta rispettivamente `$env:Porta='5189'` o `$env:Porta='8181'` nel solo terminale del client. Avvia un progetto alla volta.

```powershell
dotnet run --project ProveClient
dotnet run --project Wpf
dotnet run --project Avalonia
dotnet run --project Maui
```

WPF e il progetto MAUI richiedono Windows. Premi Aggiorna per leggere GET /prodotti. Filtra PEN e prova Azzera. I filtri operano sulla copia in memoria, le finestre non scrivono nel database. Ferma il servizio e premi nuovamente Aggiorna per vedere il messaggio di errore senza perdere l’ultima lista valida.

## Distribuzione locale

```powershell
dotnet publish Servizio -f net10.0 -c Release -o pubblicato
Set-Location pubblicato
dotnet Servizio.dll
```

Mantieni tutti i file, compresa la cartella wwwroot. Il runtime deve essere installato. Verifica sia la pagina iniziale sia il filtro interattivo di Blazor prima di considerare riuscita la pubblicazione locale.

## Riferimenti

- [Provider di Entity Framework Core](https://learn.microsoft.com/ef/core/providers/)
- [Aggiornamenti condizionati](https://learn.microsoft.com/ef/core/saving/execute-insert-update-delete)
- [Autenticazione e autorizzazione nelle Minimal API](https://learn.microsoft.com/aspnet/core/fundamentals/minimal-apis/security)
- [Modalità di rendering di Blazor](https://learn.microsoft.com/aspnet/core/blazor/components/render-modes)
