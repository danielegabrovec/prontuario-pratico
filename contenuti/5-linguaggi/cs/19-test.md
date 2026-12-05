---
argomento: test
titolo: Test con xUnit
intro: Fact, Theory, Assert, eccezioni, test asincroni, preparazione e comandi per eseguire i test.
---

## Scrivere un test con Fact {#test-fact}
sintassi: [Fact] public void NomeTest() { Assert.Equal(atteso, ottenuto); }
cosa: In xUnit un metodo pubblico con l’attributo `[Fact]` è un test; passa se non lancia eccezioni, e `Assert` ne lancia una quando la verifica fallisce.
cerca: xUnit Fact test unitario Assert.Equal attributo metodo di test dotnet test
concetto: test.crea
livello: base
prova: compila
vedi: cs.test-theory, cs.test-esegui

Ordine di `Assert.Equal`: prima il valore atteso, poi quello ottenuto. Nel file singolo serve `OutputType=Library`; in un progetto di test lo imposta il modello.

```csharp
#:property OutputType=Library
#:package xunit@2.9.3

using Xunit;

public class CalcoloTest
{
    [Fact]
    public void Somma_DueNumeri_DaLaSomma() => Assert.Equal(5, Calcolo.Somma(2, 3));
}

static class Calcolo
{
    public static int Somma(int a, int b) => a + b;
}
```

## Provare più casi con Theory e InlineData {#test-theory}
sintassi: [Theory] [InlineData(valore1, valore2)]
cosa: Un test `[Theory]` gira una volta per ogni riga `[InlineData]`, con i valori passati come parametri del metodo.
cerca: Theory InlineData test parametrici più casi dati MemberData ClassData xUnit parametri
concetto: test.parametrici
livello: base
prova: compila
vedi: cs.test-fact

Per dati lunghi o calcolati usa `[MemberData]` che punta a una proprietà statica.

```csharp
#:property OutputType=Library
#:package xunit@2.9.3

using Xunit;

public class SalutoTest
{
    [Theory]
    [InlineData("Anna", "Ciao Anna")]
    [InlineData("Marco", "Ciao Marco")]
    public void Saluto(string nome, string atteso) => Assert.Equal(atteso, $"Ciao {nome}");
}
```

## Verificare che due valori siano uguali {#test-uguale}
sintassi: Assert.Equal(atteso, ottenuto) · Assert.Equal(atteso, ottenuto, decimali)
cosa: `Assert.Equal` confronta il valore atteso con quello ottenuto; con due raccolte confronta gli elementi uno per uno. Per i `double` il terzo argomento è il numero di decimali da confrontare.
cerca: Assert.Equal Assert.NotEqual uguali atteso ottenuto precisione double raccolte confronto xUnit
concetto: test.uguale
livello: base
prova: compila
vedi: cs.test-fact, cs.test-assert

Metti per primo il valore atteso: se il test fallisce, il messaggio d’errore lo mostra al posto giusto.

```csharp
#:property OutputType=Library
#:package xunit@2.9.3
using Xunit;

public class ConfrontiTest
{
    [Fact]
    public void Valori()
    {
        Assert.Equal(4, 2 + 2);
        Assert.Equal(0.3, 0.1 + 0.2, 10);
        Assert.Equal(new[] { 1, 2, 3 }, new List<int> { 1, 2, 3 });
        Assert.NotEqual("Anna", "Marco");
    }
}
```

## Usare le verifiche di Assert {#test-assert}
sintassi: Assert.True(condizione) · Assert.Contains(valore, raccolta)
cosa: La classe `Assert` ha una verifica per ogni caso: uguaglianza, condizioni, valori nulli, contenuto di raccolte, intervalli.
cerca: Assert True False Contains Null NotNull Single NotEmpty InRange verifiche xUnit asserzioni
concetto: test.vero
livello: base
prova: compila
vedi: cs.test-fact, cs.test-eccezione

```csharp
#:property OutputType=Library
#:package xunit@2.9.3

using Xunit;

public class VerificheTest
{
    [Fact]
    public void Elenco()
    {
        var nomi = new List<string> { "Anna", "Marco" };
        Assert.Contains("Anna", nomi);
        Assert.True(nomi.Count == 2);
    }
}
```

## Verificare che venga lanciata un’eccezione {#test-eccezione}
sintassi: Assert.Throws<TipoEccezione>(() => codice)
cosa: `Assert.Throws<T>` passa solo se il codice lancia esattamente quel tipo; restituisce l’eccezione per controllarne il messaggio.
cerca: Assert.Throws ThrowsAny eccezione test errore atteso exception xUnit ThrowsAsync
concetto: test.errore
livello: base
prova: compila
vedi: cs.test-asincrono

`Assert.Throws` richiede il tipo esatto; per accettare anche i derivati usa `Assert.ThrowsAny<T>`.

```csharp
#:property OutputType=Library
#:package xunit@2.9.3

using Xunit;

public class DivisioneTest
{
    [Fact]
    public void DivisioneConZero()
    {
        var errore = Assert.Throws<DivideByZeroException>(() => 10 / int.Parse("0"));
        Assert.NotNull(errore.Message);
    }
}
```

## Testare un metodo asincrono {#test-asincrono}
sintassi: [Fact] public async Task Nome() { await … }
cosa: Un test asincrono restituisce `Task` (mai `async void`) e usa `await`; per le eccezioni c’è `Assert.ThrowsAsync<T>`.
cerca: async Task test asincrono await ThrowsAsync xUnit codice asincrono async void
concetto: test.asincrono
livello: medio
prova: compila
vedi: cs.test-eccezione

```csharp
#:property OutputType=Library
#:package xunit@2.9.3

using Xunit;

public class AsincronoTest
{
    [Fact]
    public async Task Risultato()
    {
        int valore = await Task.FromResult(42);
        Assert.Equal(42, valore);
    }
}
```

## Preparare e pulire prima di ogni test {#test-prepara}
sintassi: costruttore della classe · IDisposable.Dispose()
cosa: xUnit crea una nuova istanza della classe per ogni test: il costruttore fa la preparazione e `Dispose` la pulizia, così i test non si influenzano.
cerca: setup teardown costruttore IDisposable IClassFixture fixture prepara pulizia xUnit BeforeEach
concetto: test.prima-dopo
livello: medio
prova: compila
vedi: cs.test-fact

Per condividere una risorsa costosa tra tutti i test di una classe usa `IClassFixture<T>`.

```csharp
#:property OutputType=Library
#:package xunit@2.9.3

using Xunit;

public class ListaTest : IDisposable
{
    private readonly List<string> _nomi = ["Anna"];

    [Fact]
    public void HaUnElemento() => Assert.Single(_nomi);

    public void Dispose() => _nomi.Clear();
}
```

## Sostituire una dipendenza con un finto {#test-finto}
sintassi: Substitute.For<IInterfaccia>() · finto.Metodo().Returns(valore)
cosa: Una libreria come NSubstitute crea al volo un oggetto che implementa l’interfaccia e restituisce i valori decisi dal test.
cerca: mock stub fake NSubstitute Moq Substitute.For Returns dipendenza interfaccia finto
concetto: test.finto
livello: avanzato
vedi: cs.test-fact

Serve un’interfaccia: fai dipendere il codice da testare da un’interfaccia, non da una classe concreta. Nel file singolo serve `PublishAot=false`: NSubstitute genera codice a runtime.

```csharp
#:property PublishAot=false
#:package NSubstitute@5.3.0

using NSubstitute;

var orologio = Substitute.For<IOrologio>();
orologio.Anno().Returns(2027);
Console.WriteLine(orologio.Anno());

public interface IOrologio { int Anno(); }
```

```uscita
2027
```

## Creare ed eseguire il progetto di test {#test-esegui}
sintassi: dotnet new xunit · dotnet test
cosa: Il modello `xunit` crea un progetto di test pronto; `dotnet add reference` lo collega al codice da provare e `dotnet test` compila ed esegue tutto.
cerca: dotnet test dotnet new xunit progetto di test eseguire test runner riferimento
concetto: test.esegui
livello: base
prova: fermo
vedi: cs.test-filtro, cs.test-copertura

Il progetto di test sta accanto a quello principale, per esempio in una cartella `Rubrica.Test`.

```bash
dotnet new xunit -n Rubrica.Test
dotnet add Rubrica.Test reference Rubrica/Rubrica.csproj
dotnet test
```

## Eseguire un solo test {#test-filtro}
sintassi: dotnet test --filter "FullyQualifiedName~testo"
cosa: Il filtro seleziona i test per nome (`~` significa «contiene»), per classe o per categoria `[Trait]`.
cerca: dotnet test filter FullyQualifiedName DisplayName Trait eseguire un test singolo selezionare
concetto: test.esegui-uno
livello: medio
prova: fermo
vedi: cs.test-esegui

```bash
dotnet test --filter "FullyQualifiedName~CalcoloTest.Somma"
```

## Misurare la copertura dei test {#test-copertura}
sintassi: dotnet test --collect:"XPlat Code Coverage"
cosa: Il raccoglitore `coverlet` incluso nel modello scrive un file `coverage.cobertura.xml` con le righe del codice toccate dai test.
cerca: code coverage coverlet cobertura copertura XPlat collect ReportGenerator test
concetto: test.copertura
livello: avanzato
prova: fermo
vedi: cs.test-esegui

Il report si trova in `TestResults/<guid>/`; per leggerlo come pagina web si usa lo strumento `reportgenerator`.

```bash
dotnet test --collect:"XPlat Code Coverage"
```
