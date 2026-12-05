---
argomento: strumenti
titolo: Strumenti, segreti e versione dell’SDK
intro: Installare strumenti da riga di comando, formattare, nascondere i segreti, ricompilare in automatico e fissare l’SDK.
---

## Installare uno strumento per tutto il sistema {#tool-globale}
sintassi: dotnet tool install -g nome
cosa: Scarica da NuGet uno strumento da riga di comando (per esempio `dotnet-ef`) e lo rende disponibile in ogni cartella. Ti serve l’SDK installato.
cerca: tool global install strumento globale dotnet-ef cli nuget path
concetto: build.installa-strumento
livello: base
vedi: dotnet.tool-locale, dotnet.tool-gestione
prova: sintassi

Lo strumento finisce in `~/.dotnet/tools`: se non lo trovi, controlla che la cartella sia nel `PATH`.

```bash
dotnet tool install --global dotnet-ef
dotnet ef --version
```

## Installare uno strumento solo per il progetto {#tool-locale}
sintassi: dotnet new tool-manifest · dotnet tool install nome · dotnet tool restore
cosa: Con un manifest `.config/dotnet-tools.json` lo strumento vale solo per il repository, alla versione indicata. Chi clona il progetto lo ripristina con `dotnet tool restore`.
cerca: tool manifest locale dotnet-tools.json versione riproducibile team restore
livello: medio
vedi: dotnet.tool-globale, dotnet.restore
prova: sintassi

Gli strumenti locali evitano che ogni collega abbia versioni diverse.

```bash
dotnet new tool-manifest
dotnet tool install dotnet-ef
dotnet tool restore
```

## Elencare, aggiornare e togliere gli strumenti {#tool-gestione}
sintassi: dotnet tool list · update · uninstall
cosa: `list` mostra gli strumenti installati con la versione; `update` porta all’ultima versione; `uninstall` li toglie. Aggiungi `-g` per quelli globali.
cerca: tool list update uninstall aggiornare rimuovere elenco strumenti installati
livello: base
vedi: dotnet.tool-globale
prova: sintassi

Senza `-g` i comandi lavorano sul manifest locale della cartella.

```bash
dotnet tool list -g
dotnet tool update -g dotnet-ef
dotnet tool uninstall -g dotnet-ef
```

## Formattare il codice {#format}
sintassi: dotnet format [--verify-no-changes]
cosa: Applica al codice le regole di stile del file `.editorconfig`: spazi, rientri, ordine dei `using`. Con `--verify-no-changes` segnala le differenze senza modificare nulla.
cerca: formattare indentazione stile editorconfig analyzers whitespace style ci lint
concetto: build.formatta
livello: medio
vedi: dotnet.new-gitignore
prova: sintassi

Nelle automazioni `--verify-no-changes` fallisce se il codice non è formattato.

```bash
dotnet format
dotnet format --verify-no-changes
```

## Tenere le password di sviluppo fuori da Git {#user-secrets}
sintassi: dotnet user-secrets set "Chiave" "valore"
cosa: Salva chiavi e password di sviluppo in un file del tuo profilo utente, fuori dalla cartella del progetto. Il codice le legge come normale configurazione.
cerca: secrets segreti password chiavi api configurazione sviluppo UserSecretsId appsettings
livello: medio
vedi: dotnet.new-webapi
prova: sintassi

I segreti utente non sono cifrati: valgono solo per lo sviluppo, non per la produzione.

```bash
dotnet user-secrets init
dotnet user-secrets set "Smtp:Password" "prova123"
dotnet user-secrets list
```

## Ricompilare ogni volta che salvi {#watch}
sintassi: dotnet watch [run | test]
cosa: Osserva i file del progetto e, a ogni modifica, ricompila e rilancia il programma. In molti casi applica la modifica senza riavviare (hot reload).
cerca: watch hot reload ricompila automatico osserva modifiche sviluppo live reload
concetto: build.osserva
livello: medio
vedi: dotnet.run, dotnet.test
prova: sintassi

Con `dotnet watch test` rilanci i test a ogni salvataggio.

```bash
dotnet watch run
dotnet watch test
dotnet watch --no-hot-reload run
```

## Vedere le informazioni sull’SDK {#info}
sintassi: dotnet --info
cosa: Stampa la versione dell’SDK in uso, i runtime installati, il sistema operativo e le cartelle. Serve quando segnali un problema o confronti due computer.
cerca: info versione sdk runtime diagnostica ambiente installazione version
livello: base
vedi: dotnet.list-sdks, dotnet.global-json
prova: sintassi

`dotnet --version` stampa solo la versione dell’SDK che userebbe in questa cartella.

```bash
dotnet --info
dotnet --version
```

## Elencare gli SDK e i runtime installati {#list-sdks}
sintassi: dotnet --list-sdks · dotnet --list-runtimes
cosa: Mostra tutte le versioni di SDK o di runtime presenti sul computer, con il percorso. Utile prima di fissare una versione con `global.json`.
cerca: sdk runtime installati elenco versioni list-sdks list-runtimes aspnetcore
livello: base
vedi: dotnet.info, dotnet.global-json
prova: sintassi

Più SDK possono convivere: il comando `dotnet` usa il più recente, salvo `global.json`.

```bash
dotnet --list-sdks
dotnet --list-runtimes
```

## Fissare la versione dell’SDK con global.json {#global-json}
sintassi: global.json con "sdk": { "version": "x.y.z" }
cosa: Un `global.json` nella cartella (o in una sopra) obbliga a usare quell’SDK. `rollForward` dice quanto puoi scostarti: `latestFeature` accetta aggiornamenti dello stesso ramo.
cerca: global.json sdk versione rollForward allowPrerelease fissare bloccare dotnet new globaljson
livello: medio
vedi: dotnet.list-sdks, dotnet.target-framework
prova: sintassi

Se l’SDK richiesto non è installato, i comandi falliscono; lo crei con `dotnet new globaljson --sdk-version 10.0.100`.

```json
{
  "sdk": {
    "version": "10.0.100",
    "rollForward": "latestFeature",
    "allowPrerelease": false
  }
}
```

## Leggere l’aiuto dei comandi {#help}
sintassi: dotnet comando --help
cosa: Ogni comando elenca da solo opzioni e argomenti con `--help` (o `-h`). Per un modello di `dotnet new` l’aiuto mostra anche le sue opzioni.
cerca: aiuto help guida opzioni argomenti manuale comando uso
livello: base
vedi: dotnet.new-opzioni
prova: sintassi

Senza argomenti `dotnet --help` elenca i comandi disponibili.

```bash
dotnet --help
dotnet publish --help
dotnet new webapi --help
```
