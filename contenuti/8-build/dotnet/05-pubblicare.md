---
argomento: pubblicare
titolo: Pubblicare e distribuire l’app
intro: Preparare i file da consegnare: app autonoma, file singolo, trimming e compilazione nativa.
---

## Preparare i file da distribuire {#publish}
sintassi: dotnet publish -c Release -o cartella
cosa: Compila e raccoglie in una cartella tutto ciò che serve per eseguire l’app. Senza `-r` l’app richiede il runtime .NET installato sul computer di destinazione.
cerca: publish distribuire consegnare output release cartella deploy framework-dependent
concetto: build.distribuisci
livello: base
vedi: cs.dotnet-build-release, dotnet.publish-autonoma, dotnet.build-release
prova: sintassi

Dal .NET 8 `publish` usa già la configurazione `Release`; non produce un installer.

```bash
dotnet publish -c Release -o pubblicato
```

## Includere il runtime nell’app {#publish-autonoma}
sintassi: dotnet publish -c Release -r identificatore --self-contained
cosa: Aggiunge alla cartella il runtime .NET: l’app gira anche dove .NET non è installato. Serve un identificatore di sistema (`win-x64`, `linux-x64`, `osx-arm64`…) con `-r`.
cerca: self-contained autonoma runtime rid win-x64 linux-x64 osx-arm64 identificatore portabile
livello: base
vedi: dotnet.publish, dotnet.publish-file-singolo, dotnet.rid
prova: sintassi

Dal .NET 8 `-r` da solo non include il runtime: devi aggiungere `--self-contained`.

```bash
dotnet publish -c Release -r win-x64 --self-contained -o dist/win
dotnet publish -c Release -r linux-x64 --self-contained -o dist/linux
```

## Scegliere il sistema con l’identificatore RID {#rid}
sintassi: -r sistema-architettura
cosa: Il RID unisce sistema e processore. I più usati: `win-x64`, `win-arm64`, `linux-x64`, `linux-arm64`, `linux-musl-x64` (Alpine), `osx-x64`, `osx-arm64`.
cerca: rid runtime identifier piattaforma windows linux mac arm64 x64 alpine musl
livello: medio
vedi: dotnet.publish-autonoma
prova: sintassi

Con `--os` e `--arch` ottieni lo stesso risultato senza scrivere il RID intero.

```bash
dotnet publish -c Release -r osx-arm64 --self-contained
dotnet publish -c Release --os linux --arch arm64 --self-contained
```

## Creare un eseguibile in un solo file {#publish-file-singolo}
sintassi: dotnet publish -p:PublishSingleFile=true -r rid --self-contained
cosa: Impacchetta app e dipendenze in un solo file eseguibile, comodo da copiare. Con `EnableCompressionInSingleFile` il file occupa meno spazio.
cerca: PublishSingleFile singolo file exe unico eseguibile compressione self-extract nativo
livello: medio
vedi: dotnet.publish-autonoma, dotnet.file-singolo-csproj, cs.modulo-direttive
prova: sintassi

Le librerie native possono richiedere `IncludeNativeLibrariesForSelfExtract`: il file le estrae all’avvio in una cartella temporanea.

```bash
dotnet publish -c Release -r win-x64 --self-contained -p:PublishSingleFile=true
dotnet publish -c Release -r win-x64 --self-contained -p:PublishSingleFile=true -p:EnableCompressionInSingleFile=true
```

## Ridurre la dimensione con il trimming {#publish-trimmed}
sintassi: dotnet publish -p:PublishTrimmed=true
cosa: Toglie dall’app autonoma il codice del framework che nessuno usa. Il file diventa molto più piccolo, ma il codice che usa la reflection può rompersi.
cerca: trim trimming riduce dimensione avvisi IL2026 IL3050 reflection linker
livello: avanzato
vedi: dotnet.publish-aot, dotnet.publish-file-singolo
prova: sintassi

Gli avvisi `IL2026` e `IL3050` segnalano i punti rischiosi: provane l’app dopo ogni pubblicazione con il trimming.

```bash
dotnet publish -c Release -r win-x64 --self-contained -p:PublishTrimmed=true
```

## Compilare in codice nativo con AOT {#publish-aot}
sintassi: dotnet publish -p:PublishAot=true -r rid
cosa: Native AOT produce un eseguibile nativo, senza runtime né compilatore JIT: parte subito e pesa poco. Non ammette il codice che genera tipi o metodi a runtime.
cerca: native aot ahead of time PublishAot nativo avvio veloce compilatore c++ toolchain
livello: avanzato
vedi: dotnet.publish-trimmed, cs.direttiva-property
prova: sintassi

Servono gli strumenti C++ del sistema (Visual Studio Build Tools su Windows, `clang` su Linux), e si pubblica per il sistema su cui compili.

```bash
dotnet publish -c Release -r win-x64 -p:PublishAot=true
```

## Accelerare l’avvio con ReadyToRun {#publish-r2r}
sintassi: dotnet publish -p:PublishReadyToRun=true -r rid
cosa: Include nell’app una versione già compilata in codice nativo: l’avvio è più rapido, a prezzo di file più grandi. Il codice resta comunque .NET normale.
cerca: readytorun r2r avvio startup precompilato jit prestazioni
livello: avanzato
vedi: dotnet.publish-aot
prova: sintassi

A differenza di AOT, ReadyToRun non limita reflection e codice dinamico.

```bash
dotnet publish -c Release -r win-x64 --self-contained -p:PublishReadyToRun=true
```

## Fissare le opzioni di pubblicazione nel .csproj {#file-singolo-csproj}
sintassi: <PublishSingleFile>true</PublishSingleFile>
cosa: Le stesse opzioni dei comandi possono stare nel `.csproj`: poi lanci solo `dotnet publish`. Così ogni collega e l’automazione ottengono lo stesso risultato.
cerca: csproj proprietà publish SelfContained RuntimeIdentifier PublishTrimmed configurazione fissa
livello: medio
vedi: dotnet.publish-file-singolo, dotnet.csproj-minimo
prova: sintassi

Con `RuntimeIdentifier` nel progetto anche `dotnet build` produce file per quel sistema.

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <RuntimeIdentifier>win-x64</RuntimeIdentifier>
    <SelfContained>true</SelfContained>
    <PublishSingleFile>true</PublishSingleFile>
  </PropertyGroup>
</Project>
```
