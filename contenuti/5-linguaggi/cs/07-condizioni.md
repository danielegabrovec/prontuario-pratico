---
argomento: condizioni
titolo: Condizioni
intro: if, switch e pattern matching per scegliere che cosa eseguire.
---

## Eseguire codice solo se una condizione è vera {#if-semplice}
sintassi: if (condizione) { … }
cosa: La condizione deve essere un `bool`: in C# non esistono i valori «truthy» e un intero non è una condizione. Le graffe sono facoltative con una sola istruzione, ma consigliate.
cerca: if condizione vero falso booleano istruzione condizionale
concetto: condizione.se
livello: base

```csharp
int eta = 20;
if (eta >= 18)
{
    Console.WriteLine("Maggiorenne");
}
```

```uscita
Maggiorenne
```

## Scegliere tra due strade con if … else {#if-else}
sintassi: if (condizione) { … } else { … }
cosa: Il ramo `else` si esegue quando la condizione è falsa. Per assegnare un valore in una riga puoi usare l’operatore condizionale `?:`.
cerca: else altrimenti due rami alternativa scelta
concetto: condizione.se-altrimenti
livello: base
vedi: cs.ternario

```csharp
decimal carrello = 50m;
if (carrello >= 100m)
{
    Console.WriteLine("Spedizione gratuita");
}
else
{
    Console.WriteLine("Spedizione a pagamento");
}
```

```uscita
Spedizione a pagamento
```

## Scegliere tra più condizioni con else if {#else-if}
sintassi: if (a) { … } else if (b) { … } else { … }
cosa: Le condizioni si valutano in ordine e si esegue il primo ramo vero. Metti per prime quelle più restrittive.
cerca: else if catena condizioni multiple fasce scaglioni
concetto: condizione.catena
livello: base

```csharp
int voto = 7;
if (voto >= 9) Console.WriteLine("ottimo");
else if (voto >= 7) Console.WriteLine("buono");
else if (voto >= 6) Console.WriteLine("sufficiente");
else Console.WriteLine("insufficiente");
```

```uscita
buono
```

## Scegliere in base a un valore con switch {#switch-istruzione}
sintassi: switch (valore) { case x: … break; default: … }
cosa: Ogni `case` deve finire con `break`, `return` o `throw`: in C# non c’è il passaggio automatico al caso successivo. Più `case` di fila condividono lo stesso blocco.
cerca: switch case default break fallthrough più casi insieme istruzione
concetto: condizione.switch
livello: base
vedi: cs.switch-espressione

```csharp
string giorno = "sabato";
switch (giorno)
{
    case "sabato":
    case "domenica":
        Console.WriteLine("weekend");
        break;
    default:
        Console.WriteLine("giorno lavorativo");
        break;
}
```

```uscita
weekend
```

## Scegliere un valore con switch expression {#switch-espressione}
sintassi: valore switch { modello => risultato, _ => predefinito }
cosa: Restituisce un valore invece di eseguire istruzioni. Il compilatore avvisa se i casi non coprono tutti i valori: lo scarto `_` copre quelli rimasti.
cerca: switch expression freccia pattern relazionale and or scarto _ espressione
concetto: condizione.switch
livello: base
da: C# 8
vedi: cs.pattern-is, cs.switch-when

I rami si valutano dall’alto e vince il primo che corrisponde: metti prima i casi più stretti. Con `<`, `>=`, `and` e `or` si scrivono anche le fasce.

```csharp
int mese = 4;
string stagione = mese switch
{
    12 or 1 or 2 => "inverno",
    >= 3 and <= 5 => "primavera",
    >= 6 and <= 8 => "estate",
    >= 9 and <= 11 => "autunno",
    _ => "mese non valido",
};
Console.WriteLine(stagione);
```

```uscita
primavera
```

## Aggiungere una condizione extra con when {#switch-when}
sintassi: modello when condizione => risultato
cosa: `when` aggiunge una condizione a un ramo dello `switch`. Il ramo si sceglie solo se il modello corrisponde e la condizione è vera.
cerca: when guard clausola condizione switch espressione filtro ramo
livello: medio

```csharp
int numero = 15;
string esito = numero switch
{
    < 0 => "negativo",
    0 => "zero",
    _ when numero % 2 == 0 => "pari",
    _ => "dispari",
};
Console.WriteLine(esito);
```

```uscita
dispari
```

## Scegliere in base al tipo del valore {#pattern-tipo}
sintassi: valore switch { Tipo nome => …, null => … }
cosa: Il pattern di tipo controlla il tipo e dà un nome già convertito. Si possono mescolare tipi, `null`, e proprietà con `{ … }`.
cerca: type pattern switch tipo oggetto object null pattern matching proprietà
concetto: condizione.pattern-matching
livello: medio
vedi: cs.is-as

```csharp
object? valore = 42;
string tipo = valore switch
{
    null => "niente",
    int n when n < 0 => "intero negativo",
    int => "intero",
    string { Length: 0 } => "testo vuoto",
    string => "testo",
    _ => "altro",
};
Console.WriteLine(tipo);
```

```uscita
intero
```

## Verificare intervalli e valori ammessi con is {#pattern-is}
sintassi: valore is >= 18 and < 65 · valore is 'a' or 'e' · valore is not null
cosa: Dopo `is` puoi combinare confronti con `and`, `or` e `not`. Si evitano le ripetizioni della variabile.
cerca: is pattern intervallo and or not relazionale valore in elenco ammessi range
livello: base
da: C# 9
vedi: cs.switch-espressione

```csharp
int eta = 25;
Console.WriteLine(eta is >= 18 and < 65);
Console.WriteLine(eta is not (< 0 or > 120));
char c = 'x';
Console.WriteLine(c is 'a' or 'e' or 'i' or 'o' or 'u');
string? nome = "Anna";
Console.WriteLine(nome is not null);
```

```uscita
True
True
False
True
```

## Controllare le proprietà di un oggetto {#pattern-proprieta}
sintassi: oggetto is { Proprieta: valore, Altra: >= 18 }
cosa: Il pattern a proprietà controlla più campi insieme. Se l’oggetto è `null` non corrisponde mai, quindi non lancia eccezioni.
cerca: property pattern proprietà oggetto is parentesi graffe controllo campi annidati
livello: medio

```csharp
var contatto = new Contatto("Anna", "Roma", 34);
if (contatto is { Citta: "Roma", Eta: >= 18 })
{
    Console.WriteLine("Maggiorenne di Roma");
}

record Contatto(string Nome, string Citta, int Eta);
```

```uscita
Maggiorenne di Roma
```

## Scegliere con più valori insieme {#pattern-tupla}
sintassi: (a, b) switch { (0, 0) => …, (_, 0) => … }
cosa: Racchiudi più valori in una tupla e fai il pattern matching su tutti insieme. Elimina gli `if` annidati.
cerca: tuple pattern switch coppia più variabili combinazioni matrice decisione
livello: medio
da: C# 8

```csharp
int x = 3, y = 0;
string posto = (x, y) switch
{
    (0, 0) => "origine",
    (_, 0) => "sull'asse x",
    (0, _) => "sull'asse y",
    _ => "altrove",
};
Console.WriteLine(posto);
```

```uscita
sull'asse x
```
