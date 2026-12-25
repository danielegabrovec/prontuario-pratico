---
argomento: net-linq
titolo: Magazzino · LINQ e aggregazioni
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Filtrare le scorte disponibili {#net-where}
sintassi: Where
cosa: Filtra prima di selezionare i nomi.
cerca: csharp magazzino where Where linq
livello: medio
prova: esegui

La query viene eseguita durante la lettura.

```csharp
public static string Where(Prodotto[] righe)
{
    var disponibili = righe.Where(p => p.Pezzi > 0);
    return string.Join(", ", disponibili.Select(p => p.Nome));
}
```

```uscita
Quaderno, Penna
```

## Proiettare nome e valore {#net-select}
sintassi: Select
cosa: Calcola il valore in centesimi per ogni riga.
cerca: csharp magazzino select Select linq
livello: medio
prova: esegui

Il tipo anonimo contiene solo i dati della proiezione.

```csharp
public static string Select(Prodotto[] righe)
{
    var valori = righe.Select(p => new { p.Nome, Costo = p.Importo() });
    return valori.First().Costo.ToString();
}
```

```uscita
1000
```

## Raggruppare per disponibilità {#net-gruppi}
sintassi: GroupBy
cosa: Raggruppa per una chiave booleana.
cerca: csharp magazzino gruppi GroupBy linq
livello: medio
prova: esegui

Single segnala un errore se il campione non ha esattamente un articolo esaurito.

```csharp
public static string Gruppi(Prodotto[] righe)
{
    var gruppi = righe.GroupBy(p => p.Pezzi > 0);
    return gruppi.Single(g => !g.Key).Single().Nome;
}
```

```uscita
Gomma
```

## Abbinare il nome allo scaffale {#net-join}
sintassi: Join
cosa: Collega due sequenze tramite il codice.
cerca: csharp magazzino join Join linq
livello: medio
prova: esegui

Il join interno include solo le chiavi presenti in entrambe.

```csharp
public static string Join(Prodotto[] righe)
{
    var posti = new[] { (Id: 2L, Codice: "B3") };
    var unione = righe.Join(posti, p => p.Id, x => x.Id,
        (p, x) => $"{p.Nome} {x.Codice}");
    return unione.Single();
}
```

```uscita
Penna B3
```

## Ordinare per due criteri {#net-ordina}
sintassi: OrderByDescending
cosa: Ordina per disponibilità decrescente.
cerca: csharp magazzino ordina OrderByDescending linq
livello: medio
prova: esegui

ThenBy rende deterministico l’ordine in caso di parità.

```csharp
public static string Ordina(Prodotto[] righe)
{
    var ordine = righe.OrderByDescending(p => p.Pezzi).ThenBy(p => p.Id);
    return ordine.First().Nome;
}
```

```uscita
Quaderno
```

## Sommare il valore del magazzino {#net-aggregato}
sintassi: Aggregate
cosa: Accumula partendo da zero decimale.
cerca: csharp magazzino aggregato Aggregate linq
livello: medio
prova: esegui

Anche la sequenza vuota restituisce un totale.

```csharp
public static string Aggregato(Prodotto[] righe)
{
    var c = righe.Aggregate(0m, (totale, p) => totale + p.Importo());
    return c.ToString();
}
```

```uscita
1240
```

## Estrarre una pagina di risultati {#net-pagina}
sintassi: Skip
cosa: Stabilizza l’ordine prima della paginazione.
cerca: csharp magazzino pagina Skip linq
livello: medio
prova: esegui

Salta un elemento e leggine uno solo.

```csharp
public static string Pagina(Prodotto[] righe)
{
    var pagina = righe.OrderBy(p => p.Id).Skip(1).Take(1);
    return pagina.Single().Nome;
}
```

```uscita
Penna
```

## Distinguere query e fotografia {#net-ritardo}
sintassi: ToArray
cosa: Confronta esecuzione differita e materializzazione.
cerca: csharp magazzino ritardo ToArray linq
livello: medio
prova: esegui

Svuotare la sorgente modifica la prossima enumerazione della query.

```csharp
public static string Ritardo(Prodotto[] righe)
{
    var lista = righe.ToList();
    var query = lista.Where(p => p.Pezzi > 0);
    var copia = query.ToArray();
    lista.Clear();
    return $"{query.Count()} e {copia.Length}";
}
```

```uscita
0 e 2
```
