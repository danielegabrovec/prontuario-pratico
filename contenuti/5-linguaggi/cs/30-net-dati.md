---
argomento: net-dati
titolo: Magazzino · Validazione e dati
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Ripulire il nome {#net-normalizza}
sintassi: Trim
cosa: Elimina gli spazi esterni prima del controllo.
cerca: csharp magazzino normalizza Trim dati
livello: medio
prova: esegui

Il record originale resta invariato.

```csharp
public static string Normalizza(Prodotto[] righe)
{
    var p = righe[0] with { Nome = "  Agenda  " };
    return p.Normalizza().Nome;
}
```

```uscita
Agenda
```

## Rifiutare una quantità negativa {#net-valida}
sintassi: ArgumentException
cosa: Verifica la regola del modello prima del salvataggio.
cerca: csharp magazzino valida ArgumentException dati
livello: medio
prova: esegui

La stessa regola viene invocata dal servizio.

```csharp
public static string Valida(Prodotto[] righe)
{
    try { return (righe[0] with { Pezzi = -1 }).Normalizza().Nome; }
    catch (ArgumentException e) { return e.Message; }
}
```

```uscita
Quantità non valida
```

## Formattare il totale in euro {#net-totale}
sintassi: decimal
cosa: Somma in centesimi prima della conversione.
cerca: csharp magazzino totale decimal dati
livello: medio
prova: esegui

Il formato del contratto ha sempre due decimali.

```csharp
public static string Totale(Prodotto[] righe)
{
    return Riepilogo.Calcola(righe).Valore;
}
```

```uscita
12,40 EUR
```

## Serializzare una richiesta JSON {#net-json}
sintassi: JsonSerializer.Serialize
cosa: Usa le opzioni web per i nomi in camel case.
cerca: csharp magazzino json JsonSerializer Serialize dati
livello: medio
prova: esegui

Il corpo richiesto dal servizio ha un solo campo.

```csharp
public static string Json(Prodotto[] righe)
{
    var dati = new Prelievo(3);
    return JsonSerializer.Serialize(dati, JsonSerializerOptions.Web);
}
```

```uscita
{"pezzi":3}
```

## Leggere una risposta JSON {#net-deserializza}
sintassi: JsonSerializer.Deserialize
cosa: Ricostruisci i record a partire dal testo.
cerca: csharp magazzino deserializza JsonSerializer Deserialize dati
livello: medio
prova: esegui

Il campione contiene almeno due elementi.

```csharp
public static string Deserializza(Prodotto[] righe)
{
    var testo = JsonSerializer.Serialize(righe);
    var prodotti = JsonSerializer.Deserialize<Prodotto[]>(testo);
    return prodotti?[1].Nome ?? "assente";
}
```

```uscita
Penna
```

## Usare un flusso in memoria {#net-memoria}
sintassi: MemoryStream
cosa: Scrivi e rileggi senza file temporanei.
cerca: csharp magazzino memoria MemoryStream dati
livello: medio
prova: esegui

Riporta il cursore all’inizio prima della lettura.

```csharp
public static async Task<string> Memoria(Prodotto[] righe)
{
    await using var buffer = new MemoryStream();
    await JsonSerializer.SerializeAsync(buffer, righe);
    buffer.Position = 0;
    var dati = await JsonSerializer.DeserializeAsync<Prodotto[]>(buffer);
    return dati!.Length.ToString();
}
```

```uscita
3
```

## Controllare il limite del prezzo {#net-limite}
sintassi: checked
cosa: Moltiplica usando interi a 64 bit.
cerca: csharp magazzino limite checked dati
livello: medio
prova: esegui

checked segnala un eventuale superamento della capacità del tipo.

```csharp
public static string Limite(Prodotto[] righe)
{
    long prezzo = 100_000_000;
    return checked(prezzo * 1_000_000L).ToString();
}
```

```uscita
100000000000000
```

## Calcolare un riepilogo vuoto {#net-vuoto}
sintassi: Array.Empty
cosa: Passa una raccolta senza elementi.
cerca: csharp magazzino vuoto Array Empty dati
livello: medio
prova: esegui

La somma restituisce zero e il formato resta coerente.

```csharp
public static string Vuoto(Prodotto[] righe)
{
    return Riepilogo.Calcola(Array.Empty<Prodotto>()).Valore;
}
```

```uscita
0,00 EUR
```
