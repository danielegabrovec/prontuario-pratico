---
argomento: net-tipi
titolo: Magazzino · Tipi e collezioni
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Copiare un record con with {#net-record}
sintassi: record with
cosa: Cambia la quantità su una copia.
cerca: csharp magazzino record record with tipi
livello: medio
prova: esegui

Le proprietà che contengono riferimenti restano condivise con la sorgente.

```csharp
public static string Record(Prodotto[] righe)
{
    var copia = righe[0] with { Pezzi = 1 };
    return $"{righe[0].Pezzi} e {copia.Pezzi}";
}
```

```uscita
4 e 1
```

## Scomporre un prodotto {#net-destruttura}
sintassi: Deconstruct
cosa: Estrai due proprietà del record posizionale.
cerca: csharp magazzino destruttura Deconstruct tipi
livello: medio
prova: esegui

Gli scarti sostituiscono codice e prezzo.

```csharp
public static string Destruttura(Prodotto[] righe)
{
    var (_, nome, pezzi, _) = righe[1];
    return $"{nome} {pezzi}";
}
```

```uscita
Penna 2
```

## Restituire due risultati {#net-tupla}
sintassi: ValueTuple
cosa: Crea una tupla con due nomi leggibili.
cerca: csharp magazzino tupla ValueTuple tipi
livello: medio
prova: esegui

Il primo viene dedotto dal nome della proprietà.

```csharp
public static string Tupla(Prodotto[] righe)
{
    var dati = (righe.Length, Totale: righe.Sum(p => p.Pezzi));
    return $"{dati.Length}/{dati.Totale}";
}
```

```uscita
3/6
```

## Riconoscere una scorta bassa {#net-pattern}
sintassi: switch
cosa: Usa un pattern sulle proprietà.
cerca: csharp magazzino pattern switch tipi
livello: medio
prova: esegui

Il caso zero precede quello più generale.

```csharp
public static string Pattern(Prodotto[] righe)
{
    return righe[1] switch
    {
        { Pezzi: 0 } => "esaurito",
        { Pezzi: <= 2 } => "ordina",
        _ => "disponibile"
    };
}
```

```uscita
ordina
```

## Leggere una riga facoltativa {#net-opzione}
sintassi: FirstOrDefault
cosa: Cerca un codice assente senza dereferenziare null.
cerca: csharp magazzino opzione FirstOrDefault tipi
livello: medio
prova: esegui

Il valore alternativo descrive il risultato.

```csharp
public static string Opzione(Prodotto[] righe)
{
    var trovato = righe.FirstOrDefault(p => p.Id == 12);
    return trovato?.Nome ?? "assente";
}
```

```uscita
assente
```

## Unire collezioni con lo spread {#net-lista}
sintassi: List
cosa: Costruisci una lista con un prodotto aggiuntivo.
cerca: csharp magazzino lista List tipi
livello: medio
prova: esegui

L’indice dalla fine restituisce l’ultimo elemento.

```csharp
public static string Lista(Prodotto[] righe)
{
    List<Prodotto> lista = [..righe, new(4, "Agenda", 1, 200)];
    return lista[^1].Nome;
}
```

```uscita
Agenda
```

## Indicizzare per codice {#net-dizionario}
sintassi: ToDictionary
cosa: Prepara un dizionario per molte letture.
cerca: csharp magazzino dizionario ToDictionary tipi
livello: medio
prova: esegui

ToDictionary richiede chiavi univoche.

```csharp
public static string Dizionario(Prodotto[] righe)
{
    var indice = righe.ToDictionary(p => p.Id);
    return indice.TryGetValue(2, out var p) ? p.Nome : "assente";
}
```

```uscita
Penna
```

## Scartare i nomi duplicati {#net-insieme}
sintassi: HashSet
cosa: Confronta i nomi ignorando le maiuscole.
cerca: csharp magazzino insieme HashSet tipi
livello: medio
prova: esegui

Add restituisce false se il nome è già presente.

```csharp
public static string Insieme(Prodotto[] righe)
{
    var nomi = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
    foreach (var p in righe) nomi.Add(p.Nome);
    return nomi.Add("PENNA") ? "nuovo" : "duplicato";
}
```

```uscita
duplicato
```
