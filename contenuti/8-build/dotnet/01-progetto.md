---
argomento: progetto
titolo: Creare, compilare ed eseguire un progetto
intro: I modelli di dotnet new, i comandi di ogni giorno e i campi principali del file .csproj.
---

## Creare un progetto console {#new-console}
sintassi: dotnet new console -n Nome
cosa: Crea una cartella con il file `.csproj` e un `Program.cs` già pronto. È il punto di partenza per qualunque programma da terminale.
cerca: nuovo progetto template scaffolding csproj program.cs inizializzare
concetto: build.crea-progetto
livello: base
vedi: cs.dotnet-new-console, dotnet.new-list, dotnet.run
prova: sintassi

Il nome della cartella e quello del progetto coincidono, salvo `-o`.

```bash
dotnet new console -n Rubrica
cd Rubrica
```

## Creare una libreria di classi {#new-classlib}
sintassi: dotnet new classlib -n Nome
cosa: Crea un progetto senza punto di ingresso, pensato per contenere codice riusabile da altri progetti. Produce una `.dll`, non un eseguibile.
cerca: libreria dll class library riusabile modulo condiviso assembly
livello: base
vedi: dotnet.add-reference, cs.modulo-libreria
prova: sintassi

Una libreria non si avvia con `dotnet run`: la usi da un altro progetto con un riferimento.

```bash
dotnet new classlib -n Rubrica.Core
```

## Creare un’API web {#new-webapi}
sintassi: dotnet new webapi -n Nome
cosa: Crea un’applicazione ASP.NET Core con gli endpoint minimi. Con `--use-controllers` ottieni invece la versione a controller.
cerca: api rest asp.net server http endpoint minimal controllers web
livello: base
vedi: dotnet.run, dotnet.watch
prova: sintassi

Con `dotnet run` il server resta in ascolto: lo fermi con `Ctrl+C`.

```bash
dotnet new webapi -n Rubrica.Api
dotnet new webapi -n Rubrica.Controller --use-controllers
```

## Creare un progetto di test {#new-xunit}
sintassi: dotnet new xunit -n Nome
cosa: Crea un progetto di test con xUnit e il runner già configurati. I modelli `nunit` e `mstest` fanno lo stesso con gli altri framework.
cerca: test unitari xunit nunit mstest progetto di test framework
livello: base
vedi: dotnet.test, dotnet.add-reference, cs.test-esegui
prova: sintassi

Poi colleghi il progetto di test al codice da provare con `dotnet add reference`.

```bash
dotnet new xunit -n Rubrica.Test
```

## Elencare i modelli disponibili {#new-list}
sintassi: dotnet new list [filtro]
cosa: Mostra i modelli installati con nome breve e linguaggio. Con un filtro cerchi per nome, per esempio `web` o `test`.
cerca: template elenco modelli installati nome breve catalogo search
livello: base
vedi: dotnet.new-console
prova: sintassi

I modelli di terze parti si cercano con `dotnet new search` e si installano con `dotnet new install`.

```bash
dotnet new list
dotnet new list test
```

## Scegliere nome, cartella e framework {#new-opzioni}
sintassi: dotnet new modello -n Nome -o cartella -f framework
cosa: `-n` dà il nome al progetto, `-o` sceglie la cartella di destinazione e `-f` il framework. Ogni modello ha poi opzioni sue, visibili con `--help`.
cerca: output name framework opzioni template help use-program-main
livello: medio
vedi: dotnet.new-console, dotnet.target-framework
prova: sintassi

Il modello console accetta `--use-program-main` per avere una classe con `Main` al posto delle istruzioni di primo livello.

```bash
dotnet new console -n Rubrica -o src/Rubrica -f net10.0
dotnet new console --help
```

## Aggiungere .gitignore e .editorconfig {#new-gitignore}
sintassi: dotnet new gitignore · dotnet new editorconfig
cosa: Crea nella cartella corrente i file di configurazione consueti: un `.gitignore` pensato per .NET e un `.editorconfig` con le regole di stile.
cerca: git ignora bin obj stile formattazione file configurazione repository
livello: base
vedi: dotnet.clean, dotnet.format
prova: sintassi

Il `.gitignore` esclude le cartelle `bin/` e `obj/`, che non vanno nel repository.

```bash
dotnet new gitignore
dotnet new editorconfig
```

## Eseguire il progetto {#run}
sintassi: dotnet run [--project percorso] [-- argomenti]
cosa: Compila se serve e avvia il programma. Quello che scrivi dopo `--` arriva al programma, non a `dotnet`.
cerca: avviare lanciare eseguire compilare argomenti project args
concetto: build.esegui
livello: base
vedi: cs.dotnet-run, dotnet.build, dotnet.run-file
prova: sintassi

Con più progetti nella cartella devi indicare quale avviare con `--project`.

```bash
dotnet run
dotnet run --project src/Rubrica -- Anna
```

## Compilare il progetto {#build}
sintassi: dotnet build
cosa: Ripristina i pacchetti, compila e segnala errori e avvisi senza avviare il programma. I file prodotti finiscono in `bin/Debug/`.
cerca: build compilazione errori avvisi bin obj restore debug
concetto: build.compila
livello: base
vedi: cs.dotnet-build, dotnet.build-release
prova: sintassi

Con `--no-restore` salti il ripristino dei pacchetti, utile quando li hai già scaricati.

```bash
dotnet build
dotnet build --no-restore
```

## Compilare in modalità Release {#build-release}
sintassi: dotnet build -c Release
cosa: La configurazione `Release` attiva le ottimizzazioni e scrive in `bin/Release/`. La predefinita è `Debug`, più lenta ma comoda per il debug.
cerca: release debug configurazione ottimizzazioni configuration produzione
concetto: build.compila-release
livello: base
vedi: cs.dotnet-build-release, dotnet.publish
prova: sintassi

Per ottenere i file da distribuire usa `dotnet publish`, non `build`.

```bash
dotnet build -c Release
dotnet run -c Release
```

## Eliminare i file generati {#clean}
sintassi: dotnet clean
cosa: Cancella i file prodotti dalla compilazione in `bin/` e `obj/`. Serve quando la compilazione si comporta in modo strano e vuoi ripartire da zero.
cerca: pulire cancellare bin obj rimuovere output ricompilare da capo
concetto: build.pulisci
livello: base
vedi: dotnet.build, dotnet.restore
prova: sintassi

Se qualcosa non torna anche dopo `dotnet clean`, cancella a mano le cartelle `bin` e `obj`.

```bash
dotnet clean
dotnet clean -c Release
```

## Leggere un file .csproj minimo {#csproj-minimo}
sintassi: <Project Sdk="Microsoft.NET.Sdk"> … </Project>
cosa: Il `.csproj` è un file XML che descrive il progetto: tipo di output, framework e opzioni del compilatore. I file `.cs` della cartella entrano da soli.
cerca: csproj msbuild xml configurazione progetto OutputType PropertyGroup sdk
concetto: build.configurazione
livello: base
vedi: cs.modulo-csproj, dotnet.target-framework
prova: sintassi

`OutputType` vale `Exe` per un programma e manca nelle librerie.

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
```

## Scegliere il framework con TargetFramework {#target-framework}
sintassi: <TargetFramework>net10.0</TargetFramework>
cosa: Indica la versione di .NET per cui compili. Per più versioni insieme usa `TargetFrameworks` (al plurale) con i valori separati da punto e virgola.
cerca: net10.0 net9.0 netstandard2.0 versione dotnet framework multitarget TargetFrameworks
livello: medio
vedi: dotnet.csproj-minimo, dotnet.global-json
prova: sintassi

Le librerie che devono funzionare anche su vecchi progetti puntano a `netstandard2.0`.

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFrameworks>net10.0;net8.0</TargetFrameworks>
  </PropertyGroup>
</Project>
```

## Attivare i controlli sui nulli con Nullable {#nullable}
sintassi: <Nullable>enable</Nullable>
cosa: Il compilatore segnala con un avviso (CS8600 e simili) i punti in cui un riferimento potrebbe essere `null`. I modelli recenti lo attivano già.
cerca: null nullable reference types avvisi CS8600 CS8602 sicurezza csproj
livello: medio
vedi: dotnet.csproj-minimo, dotnet.warnings-errori
prova: sintassi

Il tipo `string?` dichiara che il valore può mancare; `string` promette che non è nullo.

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
  </PropertyGroup>
</Project>
```

## Evitare i using con ImplicitUsings {#implicit-usings}
sintassi: <ImplicitUsings>enable</ImplicitUsings>
cosa: Aggiunge in automatico i `using` più comuni (`System`, `System.Linq`, `System.IO`…) a ogni file del progetto, così non li scrivi in cima.
cerca: using impliciti global using namespace System.Linq csproj comodità
livello: medio
vedi: cs.using-impliciti, dotnet.csproj-minimo
prova: sintassi

Con le istruzioni di primo livello senza questo campo ti serve `using System;` per `Console`.

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
```

## Trattare gli avvisi come errori {#warnings-errori}
sintassi: <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
cosa: Ogni avviso del compilatore blocca la compilazione. Con `WarningsAsErrors` limiti la regola ad alcuni codici, per esempio quelli sui nulli.
cerca: warnings errors avvisi bloccare compilazione CS8602 qualità ci
livello: avanzato
vedi: dotnet.nullable
prova: sintassi

Nelle automazioni è comodo; in locale può rallentarti quando vuoi solo provare qualcosa.

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <WarningsAsErrors>nullable</WarningsAsErrors>
  </PropertyGroup>
</Project>
```
