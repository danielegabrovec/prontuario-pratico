# Due laboratori con .NET MAUI e Blazor

Estrai tutto lo ZIP in una cartella con un percorso breve, per esempio `C:\Lab\Interfacce`. Apri PowerShell in quella cartella. I comandi seguenti partono sempre dalla radice estratta. La guida ESEMPI.md riporta i file, i gesti e le uscite attese per ogni operazione.

## Prima di cominciare

Servono l’SDK .NET 11 e i workload delle sole piattaforme che vuoi compilare. Il primo ripristino delle dipendenze può richiedere Internet. Le schede nel Prontuario funzionano anche senza installare gli strumenti di sviluppo.

```powershell
dotnet --list-sdks
dotnet workload list
```

## MAUI su Windows

Il progetto App richiede Windows e il workload maui-windows. Con Visual Studio puoi aprire `maui\App\Laboratorio.csproj` e scegliere la macchina locale. Da PowerShell usa:

```powershell
dotnet run --project maui/App/Laboratorio.csproj
```

Nel menu scegli **saluto** e premi Conferma. Leggi «Ciao Ada Rossi». Svuota il cognome e premi ancora. Il testo cambia in «Completa i campi».

Modifica il valore iniziale nella vista `maui/App/Viste/Vista_saluto.xaml` e la regola per gli spazi nel file `Vista_saluto.xaml.cs`. Il progetto Android condivide queste viste, quindi tieni insieme le cartelle.

## MAUI su Android

Per compilare usa il workload Android con SDK Android e JDK compatibili.

```powershell
dotnet build maui/Android/Android.csproj
```

Per una prova visiva apri il progetto in Visual Studio e seleziona un emulatore o un dispositivo autorizzato. La compilazione da sola non verifica il tocco o la tastiera a schermo.

## Controllare le uscite MAUI senza avviare finestre

```powershell
dotnet run --project maui/Prove/Prove.csproj
```

Il programma carica le viste XAML, invoca gli eventi sui controlli e restituisce una riga JSON per esercizio. Con i sorgenti originali sono previste 40 righe con errore nullo e codice di uscita zero. Se modifichi i nomi dei campi, aggiorna anche le procedure di verifica in Prove.

## Blazor nel browser

```powershell
dotnet publish blazor/AtlanteBlazor.csproj -c Release -o ./sito-locale
Set-Location sito-locale
dotnet AtlanteBlazor.dll --urls http://127.0.0.1:5187
```

Apri [la pagina iniziale](http://127.0.0.1:5187/) e seleziona **Salutare con nome e cognome**. Ripeti i gesti dell’esempio MAUI. Il server deve rimanere attivo per elaborare gli eventi. Usa Ctrl+C per fermarlo e `Set-Location ..` per tornare alla radice. Se la porta è occupata, usa un’altra porta locale sia nel comando sia nel browser.

La pagina `/saluto` è definita da `blazor/Viste/Vista_saluto.razor` e dalla classe parziale `Vista_saluto.razor.cs`. Dopo una modifica ripeti la pubblicazione locale. Il progetto usa dati dimostrativi in memoria e chiavi temporanee per la sessione.
