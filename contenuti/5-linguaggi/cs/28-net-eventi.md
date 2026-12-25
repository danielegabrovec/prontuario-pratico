---
argomento: net-eventi
titolo: Magazzino · Generics, delegate ed eventi
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Leggere il primo elemento generico {#net-generica}
sintassi: generics
cosa: Parametrizza il tipo restituito.
cerca: csharp magazzino generica generics eventi
livello: medio
prova: esegui

Il chiamante deve fornire almeno un elemento.

```csharp
public static string Generica(Prodotto[] righe)
{
    static T Primo<T>(IReadOnlyList<T> valori) => valori[0];
    return Primo(righe).Nome;
}
```

```uscita
Quaderno
```

## Usare un vincolo di confronto {#net-vincolo}
sintassi: IComparable
cosa: Vincola i tipi che accettano il confronto.
cerca: csharp magazzino vincolo IComparable eventi
livello: medio
prova: esegui

Il compilatore rende disponibile CompareTo nel metodo generico.

```csharp
public static string Vincolo(Prodotto[] righe)
{
    static T Massimo<T>(T a, T b) where T : IComparable<T> =>
        a.CompareTo(b) >= 0 ? a : b;
    return Massimo(righe[0].Pezzi, righe[1].Pezzi).ToString();
}
```

```uscita
4
```

## Passare un calcolo come delegate {#net-funzione}
sintassi: Func
cosa: Assegna una funzione a una variabile.
cerca: csharp magazzino funzione Func eventi
livello: medio
prova: esegui

Sum la applica a ciascuna riga.

```csharp
public static string Funzione(Prodotto[] righe)
{
    Func<Prodotto, decimal> costo = p => p.Importo();
    return righe.Sum(costo).ToString();
}
```

```uscita
1240
```

## Comporre due azioni {#net-azione}
sintassi: Action
cosa: Accoda due gestori allo stesso delegate.
cerca: csharp magazzino azione Action eventi
livello: medio
prova: esegui

Una chiamata li invoca in ordine.

```csharp
public static string Azione(Prodotto[] righe)
{
    var log = new List<string>();
    Action<Prodotto> scrivi = p => log.Add(p.Nome);
    scrivi += p => log.Add(p.Pezzi.ToString());
    scrivi(righe[0]);
    return string.Join(" ", log);
}
```

```uscita
Quaderno 4
```

## Cercare con un predicato {#net-predicato}
sintassi: Predicate
cosa: Descrivi una condizione riutilizzabile.
cerca: csharp magazzino predicato Predicate eventi
livello: medio
prova: esegui

Find si ferma alla prima corrispondenza.

```csharp
public static string Predicato(Prodotto[] righe)
{
    Predicate<Prodotto> manca = p => p.Pezzi == 0;
    return Array.Find(righe, manca)?.Nome ?? "nessuno";
}
```

```uscita
Gomma
```

## Sottoscrivere un evento di modifica {#net-evento}
sintassi: PropertyChanged
cosa: Osserva le notifiche del modello di vista.
cerca: csharp magazzino evento PropertyChanged eventi
livello: medio
prova: esegui

Aggiornando il filtro cambiano anche le due proprietà calcolate.

```csharp
public static string Evento(Prodotto[] righe)
{
    var vm = new Catalogo();
    var log = new List<string?>();
    vm.PropertyChanged += (_, e) => log.Add(e.PropertyName);
    vm.Filtro = "pen";
    return string.Join(", ", log);
}
```

```uscita
Filtro, Righe, Totale
```

## Rimuovere il gestore di un evento {#net-rimuovi}
sintassi: PropertyChangedEventHandler
cosa: Rimuovi lo stesso gestore registrato in precedenza.
cerca: csharp magazzino rimuovi PropertyChangedEventHandler eventi
livello: medio
prova: esegui

La modifica successiva non lo richiama.

```csharp
public static string Rimuovi(Prodotto[] righe)
{
    var vm = new Catalogo();
    int chiamate = 0;
    void Leggi(object? mittente, PropertyChangedEventArgs dati) => chiamate++;
    vm.PropertyChanged += Leggi;
    vm.PropertyChanged -= Leggi;
    vm.Filtro = "pen";
    return chiamate.ToString();
}
```

```uscita
0
```

## Azzerare i filtri con un comando {#net-comando}
sintassi: ICommand
cosa: Invoca il comando associato al pulsante Azzera.
cerca: csharp magazzino comando ICommand eventi
livello: medio
prova: esegui

La prova non richiede una finestra.

```csharp
public static string Comando(Prodotto[] righe)
{
    var vm = new Catalogo { Filtro = "abc", Disponibili = true };
    vm.Azzera.Execute(null);
    return vm.Filtro == "" && !vm.Disponibili ? "pulito" : "attivo";
}
```

```uscita
pulito
```
