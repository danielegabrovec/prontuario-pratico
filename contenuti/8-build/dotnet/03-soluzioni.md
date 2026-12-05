---
argomento: soluzioni
titolo: Soluzioni e riferimenti tra progetti
intro: Raggruppare più progetti in una soluzione, farli dipendere l’uno dall’altro e condividere le impostazioni.
---

## Creare una soluzione {#sln-new}
sintassi: dotnet new sln -n Nome
cosa: Crea il file che raccoglie più progetti. Dal .NET 10 il formato predefinito è `.slnx` (XML); con `--format sln` ottieni il vecchio `.sln`.
cerca: solution sln slnx file soluzione raggruppare progetti multi progetto
concetto: build.workspace
livello: base
vedi: dotnet.sln-add, dotnet.slnx
prova: sintassi

Una soluzione non contiene codice: elenca solo i progetti che fanno parte del lavoro.

```bash
dotnet new sln -n Rubrica
dotnet new sln -n Vecchia --format sln
```

## Aggiungere progetti alla soluzione {#sln-add}
sintassi: dotnet sln add percorso.csproj
cosa: Registra uno o più progetti nel file di soluzione. Con `--solution-folder` li metti in una cartella virtuale dentro la soluzione.
cerca: aggiungere progetto soluzione sln add solution-folder registrare csproj
livello: base
vedi: dotnet.sln-new, dotnet.sln-lista
prova: sintassi

Con più soluzioni nella cartella indica quale usare: `dotnet sln Rubrica.slnx add …`.

```bash
dotnet sln add src/Rubrica/Rubrica.csproj
dotnet sln add src/Rubrica.Core/Rubrica.Core.csproj --solution-folder src
```

## Elencare o togliere i progetti {#sln-lista}
sintassi: dotnet sln list · dotnet sln remove percorso.csproj
cosa: `list` mostra i progetti della soluzione; `remove` ne toglie uno dal file di soluzione senza cancellare nessun file dal disco.
cerca: elenco progetti rimuovere togliere sln list remove soluzione
livello: base
vedi: dotnet.sln-add
prova: sintassi

Togliere un progetto dalla soluzione non lo toglie dai riferimenti degli altri progetti.

```bash
dotnet sln list
dotnet sln remove src/Rubrica.Core/Rubrica.Core.csproj
```

## Far dipendere un progetto da un altro {#add-reference}
sintassi: dotnet add progetto reference altro.csproj
cosa: Aggiunge un `ProjectReference` al `.csproj`: il primo progetto può usare i tipi pubblici del secondo. Il secondo viene compilato per primo.
cerca: riferimento progetto reference projectreference libreria dipendenza locale classlib
concetto: build.dipendenza-locale
livello: base
vedi: dotnet.remove-reference, dotnet.new-classlib, cs.modulo-libreria
prova: sintassi

Il comando va lanciato sul progetto che dipende, non su quello che viene usato.

```bash
dotnet add src/Rubrica reference src/Rubrica.Core
dotnet add src/Rubrica.Test reference src/Rubrica.Core
```

## Togliere o elencare i riferimenti {#remove-reference}
sintassi: dotnet remove progetto reference · dotnet list progetto reference
cosa: `remove reference` cancella un `ProjectReference` dal `.csproj`; `list reference` mostra quelli presenti. Utile per scoprire da chi dipende un progetto.
cerca: rimuovere riferimento projectreference elenco list remove dipendenze locali
livello: medio
vedi: dotnet.add-reference
prova: sintassi

Evita i riferimenti circolari: se A usa B, B non può usare A.

```bash
dotnet list src/Rubrica reference
dotnet remove src/Rubrica reference src/Rubrica.Core/Rubrica.Core.csproj
```

## Leggere il formato .slnx {#slnx}
sintassi: <Solution> <Project Path="…" /> </Solution>
cosa: Il file `.slnx` è un XML corto e leggibile: elenca cartelle e progetti. Si modifica a mano e fa meno conflitti nei merge di Git del vecchio `.sln`.
cerca: slnx xml solution file formato nuovo conflitti git leggibile Folder
livello: medio
vedi: dotnet.sln-migrate
prova: sintassi

Gli SDK recenti lo leggono; gli strumenti molto vecchi possono non riconoscerlo.

```xml
<Solution>
  <Folder Name="/src/">
    <Project Path="src/Rubrica/Rubrica.csproj" />
    <Project Path="src/Rubrica.Core/Rubrica.Core.csproj" />
  </Folder>
  <Folder Name="/tests/">
    <Project Path="tests/Rubrica.Test/Rubrica.Test.csproj" />
  </Folder>
</Solution>
```

## Convertire un .sln in .slnx {#sln-migrate}
sintassi: dotnet sln Nome.sln migrate
cosa: Genera un file `.slnx` con gli stessi progetti del `.sln`. Il vecchio file resta dov’è, così puoi confrontarli prima di toglierlo.
cerca: migrare convertire sln slnx aggiornare formato soluzione vecchia
livello: medio
vedi: dotnet.slnx
prova: sintassi

Dopo la conversione ricordati di aggiornare gli script che citano il vecchio nome del file.

```bash
dotnet sln Rubrica.sln migrate
```

## Compilare e collaudare tutta la soluzione {#sln-build}
sintassi: dotnet build Nome.slnx · dotnet test Nome.slnx
cosa: Passando la soluzione a `build` o `test` operi su tutti i progetti, nell’ordine imposto dai riferimenti. Senza argomento serve un solo file di soluzione nella cartella.
cerca: compilare tutto soluzione build solution test globale intero repository ci
livello: base
vedi: dotnet.build, dotnet.test
prova: sintassi

Con una sola soluzione nella cartella puoi scrivere solo `dotnet build`.

```bash
dotnet build Rubrica.slnx -c Release
dotnet test Rubrica.slnx --no-build -c Release
```

## Condividere impostazioni con Directory.Build.props {#directory-build-props}
sintassi: Directory.Build.props nella cartella radice
cosa: MSBuild legge questo file in automatico per ogni progetto nelle cartelle sottostanti. Ci metti le proprietà comuni, senza ripeterle in ogni `.csproj`.
cerca: directory.build.props proprietà comuni condivise msbuild tutti i progetti nullable langversion
livello: medio
vedi: dotnet.versioni-centrali, dotnet.csproj-minimo
prova: sintassi

Le proprietà scritte nel singolo `.csproj` hanno la precedenza su quelle del file condiviso.

```xml
<Project>
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
  </PropertyGroup>
</Project>
```
