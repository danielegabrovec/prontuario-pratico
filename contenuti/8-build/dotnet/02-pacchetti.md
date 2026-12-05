---
argomento: pacchetti
titolo: Pacchetti NuGet
intro: Aggiungere, togliere e aggiornare i pacchetti, bloccare le versioni e gestirle in un punto solo.
---

## Aggiungere un pacchetto NuGet {#add-package}
sintassi: dotnet add package Nome
cosa: Scarica l’ultima versione stabile del pacchetto da `nuget.org` e la scrive nel `.csproj` come `PackageReference`. Va lanciato nella cartella del progetto.
cerca: nuget dipendenza libreria installare packagereference nuget.org
concetto: build.aggiungi-dipendenza
livello: base
vedi: cs.dotnet-add-package, dotnet.add-package-versione, dotnet.package-reference
prova: sintassi

Dal .NET 10 esiste anche la forma `dotnet package add`, con lo stesso effetto.

```bash
dotnet add package Newtonsoft.Json
```

## Aggiungere una versione precisa {#add-package-versione}
sintassi: dotnet add package Nome --version versione
cosa: Con `--version` scegli la versione esatta. Con `--prerelease` accetti anche le anteprime; con `--project` indichi un progetto diverso da quello della cartella.
cerca: versione specifica prerelease anteprima beta pin riproducibilità project
livello: base
vedi: dotnet.add-package, dotnet.versioni-centrali
prova: sintassi

Scrivere la versione rende il progetto riproducibile: senza, ottieni quella uscita il giorno in cui aggiungi il pacchetto.

```bash
dotnet add package Newtonsoft.Json --version 13.0.3
dotnet add src/Rubrica package Serilog --version 4.2.0
```

## Rimuovere un pacchetto {#remove-package}
sintassi: dotnet remove package Nome
cosa: Toglie il `PackageReference` dal `.csproj`. Il pacchetto resta nella cache di NuGet, ma il progetto non lo usa più.
cerca: togliere eliminare disinstallare dipendenza nuget uninstall
concetto: build.rimuovi-dipendenza
livello: base
vedi: cs.modulo-nuget-gestione, dotnet.add-package
prova: sintassi

Dopo la rimozione cancella anche i `using` del pacchetto, o la compilazione fallisce.

```bash
dotnet remove package Newtonsoft.Json
```

## Elencare i pacchetti del progetto {#list-package}
sintassi: dotnet list package [--include-transitive]
cosa: Mostra i pacchetti referenziati con la versione richiesta e quella risolta. Con `--include-transitive` vedi anche le dipendenze dei tuoi pacchetti.
cerca: elenco pacchetti installati versioni transitive albero dipendenze tree
concetto: build.albero-dipendenze
livello: base
vedi: dotnet.list-outdated, cs.modulo-nuget-gestione
prova: sintassi

Con `--format json` ottieni un output leggibile da altri programmi.

```bash
dotnet list package
dotnet list package --include-transitive
```

## Vedere i pacchetti da aggiornare {#list-outdated}
sintassi: dotnet list package --outdated
cosa: Confronta le versioni usate con quelle disponibili su NuGet e mostra solo i pacchetti che hanno una versione più recente. Richiede la rete.
cerca: aggiornamenti obsoleti outdated versioni nuove upgrade controllare highest-minor
concetto: build.dipendenze-obsolete
livello: medio
vedi: dotnet.list-vulnerable, dotnet.add-package-versione
prova: sintassi

Con `--highest-minor` o `--highest-patch` limiti la ricerca agli aggiornamenti meno rischiosi.

```bash
dotnet list package --outdated
dotnet list package --outdated --highest-minor
```

## Cercare pacchetti vulnerabili o deprecati {#list-vulnerable}
sintassi: dotnet list package --vulnerable
cosa: Elenca i pacchetti con vulnerabilità note. Con `--include-transitive` controlla anche le dipendenze indirette; `--deprecated` mostra quelli abbandonati.
cerca: sicurezza vulnerabilità cve audit deprecati advisory transitive
livello: medio
vedi: dotnet.list-outdated
prova: sintassi

Le vulnerabilità più insidiose stanno spesso nelle dipendenze transitive, non in quelle che hai scritto tu.

```bash
dotnet list package --vulnerable --include-transitive
dotnet list package --deprecated
```

## Ripristinare i pacchetti {#restore}
sintassi: dotnet restore
cosa: Scarica i pacchetti elencati nel progetto e scrive `obj/project.assets.json`. `build`, `run` e `test` lo fanno già da soli.
cerca: scaricare pacchetti clone ripristino nuget cache repository setup
concetto: build.installa-dipendenze
livello: base
vedi: cs.dotnet-add-package, dotnet.lock-file, dotnet.nuget-cache
prova: sintassi

Lo lanci a mano in un passo separato delle automazioni, prima di compilare con `--no-restore`.

```bash
git clone https://example.com/rubrica.git
cd rubrica
dotnet restore
```

## Dichiarare un pacchetto con PackageReference {#package-reference}
sintassi: <PackageReference Include="Nome" Version="x.y.z" />
cosa: È la riga del `.csproj` che dice quale pacchetto usare. `PrivateAssets="all"` impedisce che la dipendenza passi ai progetti che usano il tuo.
cerca: csproj xml itemgroup version privateassets pacchetto riferimento sviluppo analyzer
concetto: build.dipendenze-sviluppo
livello: medio
vedi: dotnet.add-package, dotnet.versioni-centrali
prova: sintassi

`PrivateAssets` serve per strumenti di sviluppo, come gli analizzatori di codice.

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <ItemGroup>
    <PackageReference Include="Newtonsoft.Json" Version="13.0.3" />
    <PackageReference Include="Microsoft.CodeAnalysis.NetAnalyzers" Version="9.0.0" PrivateAssets="all" />
  </ItemGroup>
</Project>
```

## Gestire le versioni in un file solo {#versioni-centrali}
sintassi: Directory.Packages.props con ManagePackageVersionsCentrally
cosa: Con la gestione centralizzata le versioni stanno in un solo `Directory.Packages.props`, accanto alla soluzione. I `.csproj` scrivono `PackageReference` senza `Version`.
cerca: central package management cpm PackageVersion versioni centralizzate soluzione directory props
livello: medio
vedi: dotnet.package-reference, dotnet.lock-file
prova: sintassi

Nel `.csproj` scrivi `<PackageReference Include="Serilog" />`; con `VersionOverride` un solo progetto può derogare.

```xml
<Project>
  <PropertyGroup>
    <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>
  </PropertyGroup>
  <ItemGroup>
    <PackageVersion Include="Newtonsoft.Json" Version="13.0.3" />
    <PackageVersion Include="Serilog" Version="4.2.0" />
  </ItemGroup>
</Project>
```

## Bloccare le versioni con packages.lock.json {#lock-file}
sintassi: <RestorePackagesWithLockFile>true</RestorePackagesWithLockFile>
cosa: Fa scrivere a `restore` un file `packages.lock.json` con le versioni risolte, anche transitive. Con `--locked-mode` il ripristino fallisce se qualcosa è cambiato.
cerca: lock file packages.lock.json locked-mode riproducibile ci versioni bloccate
concetto: build.blocca-versioni
livello: avanzato
vedi: dotnet.restore, dotnet.versioni-centrali
prova: sintassi

Il file va nel repository; nelle automazioni usa `dotnet restore --locked-mode`.

```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <RestorePackagesWithLockFile>true</RestorePackagesWithLockFile>
  </PropertyGroup>
</Project>
```

## Svuotare la cache di NuGet {#nuget-cache}
sintassi: dotnet nuget locals all --clear
cosa: Cancella le cache locali dei pacchetti. Serve quando un pacchetto risulta corrotto o quando vuoi forzare un nuovo download.
cerca: cache nuget pulire svuotare locals global-packages http-cache corrotto
livello: avanzato
vedi: dotnet.restore
prova: sintassi

Con `dotnet nuget locals all --list` vedi prima dove stanno le cartelle.

```bash
dotnet nuget locals all --list
dotnet nuget locals all --clear
```
