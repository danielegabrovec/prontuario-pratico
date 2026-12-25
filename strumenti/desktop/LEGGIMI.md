# Due laboratori per confrontare WPF e Avalonia

Estrai tutto lo ZIP. Apri PowerShell nella cartella estratta. Occorrono l'SDK .NET 10 e Windows per WPF. Per Avalonia il progetto usa i pacchetti 12.2.2. Il primo ripristino richiede NuGet se i pacchetti non sono già installati. La consultazione del Prontuario resta indipendente da questi prerequisiti.

## Prova il saluto

```powershell
dotnet --list-sdks
Set-Location wpf
dotnet run -- apri saluto
```

Premi **Conferma**. Leggi «Ciao Ada Rossi». Cancella il cognome e premi ancora. Deve comparire «Completa i campi». Chiudi la finestra e prova gli stessi gesti nell'altro laboratorio.

```powershell
Set-Location ../avalonia
dotnet run -- apri saluto
```

In ciascun progetto, `dotnet run` elenca gli esempi. Scegli un nome e usa `dotnet run -- apri nome`. Il percorso di ciascun esercizio si trova anche in ESEMPI.md.

## Leggi e cambia un esercizio

- **Vista_saluto.xaml** o **Vista_saluto.axaml** contiene i controlli, i nomi e la disposizione. Cambia il testo iniziale del nome.
- **Vista_saluto.xaml.cs** o **Vista_saluto.axaml.cs** collega il clic e gestisce i valori. Il metodo Prova simula i gesti soltanto nel collaudo.
- **Program.cs** avvia la finestra richiesta e confronta le uscite. Usa la cultura invariante per rendere stabili i numeri decimali.
- **Laboratorio.csproj** dichiara il framework e le dipendenze. Puoi aprirlo nel tuo IDE.

## Controlla il risultato

Esegui `dotnet run -- verifica` in ciascuna cartella di progetto. Ogni riga JSON contiene l'identificatore, l'uscita catturata e l'eventuale errore. Con le sorgenti originali devono esserci 40 righe per progetto con errore nullo e codice di uscita zero.

Se cambi il testo iniziale, la prova del saluto segnala uno scarto. Ripristina il testo originale o aggiorna consapevolmente anche il risultato atteso. In modalità verifica Avalonia usa una piattaforma senza schermo e WPF crea finestre senza mostrarle.
