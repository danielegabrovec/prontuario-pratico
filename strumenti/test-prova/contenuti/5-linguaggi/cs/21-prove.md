---
argomento: prove
titolo: Prove dell’adattatore C#
---

## Istruzioni di primo livello {#t-lista-ok}
cosa: Deve passare: app a file singolo con un record in fondo.
cerca: prova collaudo csharp record lista

```csharp
var contatti = new List<Contatto> { new("Anna", "Roma"), new("Marco", "Milano") };
Console.WriteLine(string.Join(", ", contatti.Select(c => c.Nome)));

record Contatto(string Nome, string Citta);
```

```uscita
Anna, Marco
```

## Eccezione {#t-eccezione-ko}
cosa: Deve fallire: indice fuori dall’elenco.
cerca: prova collaudo csharp eccezione

```csharp
var nomi = new List<string> { "Anna" };
Console.WriteLine(nomi[3]);
```
