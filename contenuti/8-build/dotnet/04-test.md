---
argomento: test
titolo: Eseguire i test
intro: Lanciare, filtrare e misurare i test di una soluzione con dotnet test.
---

## Eseguire tutti i test {#test}
sintassi: dotnet test [progetto o soluzione]
cosa: Compila i progetti di test, li esegue e riassume quanti test sono passati, falliti o saltati. Esce con un codice diverso da zero se qualcuno fallisce.
cerca: test unitari xunit nunit mstest eseguire passati falliti exit code no-build
concetto: build.esegui-test
livello: base
vedi: cs.test-esegui, dotnet.new-xunit, dotnet.test-filtro
prova: sintassi

Con `--no-build` salti la compilazione quando l’hai appena fatta.

```bash
dotnet test
dotnet test Rubrica.slnx -c Release --no-build
```

## Eseguire solo alcuni test {#test-filtro}
sintassi: dotnet test --filter "espressione"
cosa: Il filtro seleziona i test per nome (`~` significa «contiene»), per classe o per categoria. È il modo per rilanciare un test solo mentre lo correggi.
cerca: filter FullyQualifiedName Trait Category singolo test selezionare classe nome
concetto: test.esegui-uno
livello: base
vedi: cs.test-filtro, dotnet.test-lista
prova: sintassi

Metti il filtro tra virgolette, o la shell spezza l’espressione.

```bash
dotnet test --filter "FullyQualifiedName~ContattoTest"
dotnet test --filter "Category=Lento"
```

## Elencare i test senza eseguirli {#test-lista}
sintassi: dotnet test --list-tests
cosa: Mostra i nomi di tutti i test trovati, senza lanciarli. Serve a controllare che un test sia stato scoperto e a scrivere il nome giusto per un filtro.
cerca: elenco test scoperti discovery list-tests nomi filtro verificare
livello: medio
vedi: dotnet.test-filtro
prova: sintassi

Se un test non compare nell’elenco, di solito manca l’attributo `[Fact]` o il metodo non è pubblico.

```bash
dotnet test --list-tests
```

## Vedere l’output dei test {#test-log}
sintassi: dotnet test --logger "console;verbosity=detailed"
cosa: Per ogni test mostra nome ed esito, con il testo che ha stampato. Il livello predefinito mostra solo il riepilogo e i fallimenti.
cerca: logger verbosity detailed output stampa console risultati dettaglio ITestOutputHelper
livello: medio
vedi: dotnet.test
prova: sintassi

Con xUnit il testo stampato con `Console.WriteLine` non arriva: usa `ITestOutputHelper`.

```bash
dotnet test --logger "console;verbosity=detailed"
```

## Salvare i risultati in un file TRX {#test-trx}
sintassi: dotnet test --logger trx --results-directory cartella
cosa: Scrive l’esito dei test in un file `.trx`, formato letto da Visual Studio e da molti sistemi di integrazione continua.
cerca: trx report risultati file junit ci integrazione continua results-directory logger
livello: medio
vedi: dotnet.test-copertura
prova: sintassi

Il file va nella cartella `TestResults` accanto al progetto, se non indichi altro.

```bash
dotnet test --logger trx --results-directory risultati
dotnet test --logger "trx;LogFileName=esito.trx"
```

## Misurare la copertura dei test {#test-copertura}
sintassi: dotnet test --collect:"XPlat Code Coverage"
cosa: Il raccoglitore `coverlet`, incluso nei modelli di test, scrive un file `coverage.cobertura.xml` con le righe di codice toccate dai test.
cerca: coverage coverlet cobertura copertura collect xplat report righe
concetto: test.copertura
livello: avanzato
vedi: cs.test-copertura, dotnet.test-trx
prova: sintassi

Il file sta in `TestResults/<guid>/`; per leggerlo come pagina web si usa lo strumento `reportgenerator`.

```bash
dotnet test --collect:"XPlat Code Coverage"
```

## Usare Microsoft Testing Platform {#test-mtp}
sintassi: "test": { "runner": "Microsoft.Testing.Platform" } in global.json
cosa: Dal .NET 10 `dotnet test` può usare il nuovo motore di test al posto di VSTest. Si attiva nel `global.json`; le opzioni dipendono poi dal framework di test.
cerca: mtp testing platform runner vstest global.json nuovo motore test avanzato
livello: avanzato
da: .NET 10
vedi: dotnet.global-json, dotnet.test
prova: sintassi

Il progetto di test deve essere compatibile con il nuovo motore: controlla la documentazione del framework che usi.

```json
{
  "sdk": {
    "version": "10.0.100",
    "rollForward": "latestFeature"
  },
  "test": {
    "runner": "Microsoft.Testing.Platform"
  }
}
```
