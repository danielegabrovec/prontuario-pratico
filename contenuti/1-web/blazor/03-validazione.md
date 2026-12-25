---
argomento: validazione
titolo: Validazione e formati
intro: Verifica i dati prima di usarli, con errori, date e numeri in formato italiano.
---

## Validare una quantità positiva {#intero}
sintassi: @onclick="Conferma" · @bind
cosa: Distingui uno zero o un testo non numerico da una quantità intera positiva.
cerca: blazor quantità intero numero positivo validare tryparse
livello: medio
concetto: gui.validazione-campo
prova: esegui

Inserisci 12, 0 e abc in quest’ordine e premi Conferma dopo ogni tentativo.

```html prepara
<label>Valore <input id="campo" @bind="campo" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "";
private void Conferma() => esito = Valuta(campo.Trim());
private static string Valuta(string t)
{
    return int.TryParse(t, out int n) && n > 0 ? $"Quantità: {n}" : "Non valida";
}
```

```uscita
Quantità: 12
Non valida
Non valida
```

## Leggere un importo con la virgola {#decimale}
sintassi: @onclick="Conferma" · @bind
cosa: Analizza un decimale in formato italiano senza ammettere separatori delle migliaia.
cerca: blazor decimal virgola prezzo italiano it-IT cultureinfo
livello: medio
concetto: gui.validazione-campo
prova: esegui

Confronta 12,50 con 12.50. Il secondo valore va rifiutato, altrimenti il punto potrebbe essere interpretato come separatore delle migliaia.

```html prepara
<label>Valore <input id="campo" @bind="campo" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "";
private void Conferma() => esito = Valuta(campo.Trim());
private static string Valuta(string t)
{
    var it = CultureInfo.GetCultureInfo("it-IT");
    return decimal.TryParse(t, NumberStyles.AllowDecimalPoint, it, out var prezzo)
        ? prezzo.ToString("F2", it) : "Usa la virgola";
}
```

```uscita
12,50
Usa la virgola
```

## Controllare una data italiana {#data}
sintassi: @onclick="Conferma" · @bind
cosa: Accetta soltanto date esistenti scritte con giorno e mese di due cifre e anno di quattro cifre.
cerca: blazor data calendario giorno mese anno exact dateonly
livello: medio
concetto: gui.validazione-campo
prova: esegui

Verifica il 29 febbraio di un anno bisestile e di uno non bisestile. La data valida viene restituita nel formato ISO.

```html prepara
<label>Valore <input id="campo" @bind="campo" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "";
private void Conferma() => esito = Valuta(campo.Trim());
private static string Valuta(string t)
{
    var cultura = CultureInfo.InvariantCulture;
    return DateOnly.TryParseExact(t, "dd/MM/yyyy", cultura, DateTimeStyles.None, out var data)
        ? data.ToString("yyyy-MM-dd", cultura) : "Data non valida";
}
```

```uscita
2024-02-29
Data non valida
```

## Convalidare ore e minuti {#ora}
sintassi: @onclick="Conferma" · @bind
cosa: Leggi un orario a 24 ore e convertilo nei minuti trascorsi dalla mezzanotte.
cerca: blazor timeonly ora orario minuti ventiquattro ore
livello: medio
concetto: gui.validazione-campo
prova: esegui

Con 09:30 ottieni 570 minuti. Con 24:00 il valore deve essere respinto, perché le ore valide vanno da 00 a 23.

```html prepara
<label>Valore <input id="campo" @bind="campo" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "";
private void Conferma() => esito = Valuta(campo.Trim());
private static string Valuta(string t)
{
    if (t.StartsWith("24:", StringComparison.Ordinal) ||
        !TimeOnly.TryParseExact(t, "HH:mm", CultureInfo.InvariantCulture,
            DateTimeStyles.None, out var ora)) return "Ora non valida";
    return (ora.Hour * 60 + ora.Minute).ToString();
}
```

```uscita
570
Ora non valida
```

## Controllare un codice di quattro cifre {#codice}
sintassi: @onclick="Conferma" · @bind
cosa: Controlla lunghezza e caratteri di un identificatore conservando gli zeri a sinistra.
cerca: blazor codice numerico quattro cifre zeri iniziali formato
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova 0042, 42 e 00A2. Per un identificatore testuale la conversione in intero farebbe perdere gli zeri iniziali.

```html prepara
<label>Valore <input id="campo" @bind="campo" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "";
private void Conferma() => esito = Valuta(campo.Trim());
private static string Valuta(string t)
{
    return t.Length == 4 && t.All(char.IsAsciiDigit) ? t : "Servono quattro cifre";
}
```

```uscita
0042
Servono quattro cifre
Servono quattro cifre
```

## Uniformare gli spazi di un nome {#normalizza}
sintassi: @onclick="Conferma" · @bind
cosa: Ricomponi le parole usando un solo spazio tra una parola e la successiva.
cerca: blazor normalizzare spazi multipli nome trim split string
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova un nome con due spazi interni e poi una stringa vuota. Non alterare accenti, apostrofi o lettere maiuscole.

```html prepara
<label>Valore <input id="campo" @bind="campo" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "";
private void Conferma() => esito = Valuta(campo.Trim());
private static string Valuta(string t)
{
    var parole = t.Split(' ', StringSplitOptions.RemoveEmptyEntries);
    return parole.Length == 0 ? "Nome mancante" : string.Join(" ", parole);
}
```

```uscita
Ada Maria
Nome mancante
```

## Limitare un valore tra minimo e massimo {#intervallo}
sintassi: @onclick="Conferma" · @bind
cosa: Mantieni un valore tra 1 e 10, distinguendo il caso di input non numerico.
cerca: blazor math clamp minimo massimo limite intervallo
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova -3, 5 e 11. Usa questo criterio quando vuoi correggere un valore fuori intervallo mostrando quello effettivamente adottato.

```html prepara
<label>Valore <input id="campo" @bind="campo" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "";
private void Conferma() => esito = Valuta(campo.Trim());
private static string Valuta(string t)
{
    if (!int.TryParse(t, out var n)) return "Numero richiesto";
    return Math.Clamp(n, 1, 10).ToString();
}
```

```uscita
1
5
10
```

## Richiedere almeno tre caratteri {#minimo}
sintassi: @onclick="Conferma" · @bind
cosa: Valida il testo dopo aver eliminato gli spazi esterni e indica quanti caratteri mancano.
cerca: blazor lunghezza minima testo campo obbligatorio trim
livello: medio
concetto: gui.validazione-campo
prova: esegui

Con Ab manca un carattere. Con Ada il campo è valido. Ripeti cancellando il contenuto.

```html prepara
<label>Valore <input id="campo" @bind="campo" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "";
private void Conferma() => esito = Valuta(campo.Trim());
private static string Valuta(string t)
{
    int mancanti = Math.Max(0, 3 - t.Length);
    return mancanti == 0 ? "Valido" : $"Mancanti: {mancanti}";
}
```

```uscita
Mancanti: 1
Valido
Mancanti: 3
```

## Sommare numeri separati da virgole {#lista-numeri}
sintassi: @onclick="Conferma" · @bind
cosa: Scorri i valori, somma gli interi e indica la prima parte non numerica della sequenza.
cerca: blazor somma elenco interi virgola separatore errore
livello: medio
concetto: gui.validazione-campo
prova: esegui

Inserisci 2,3,5 e poi 2,x,5. Al primo errore interrompi il calcolo senza mostrare un totale parziale.

```html prepara
<label>Valore <input id="campo" @bind="campo" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "";
private void Conferma() => esito = Valuta(campo.Trim());
private static string Valuta(string t)
{
    long somma = 0;
    foreach (var elemento in t.Split(','))
    {
        if (!int.TryParse(elemento, out int valore)) return $"Errore: {elemento}";
        somma += valore;
    }
    return somma.ToString();
}
```

```uscita
10
Errore: x
```

## Evitare un nome già presente {#duplicati}
sintassi: @onclick="Conferma" · @bind
cosa: Verifica se il nome inserito compare in un elenco di prova senza distinguere maiuscole e minuscole.
cerca: blazor duplicati univoco confronto maiuscole maiuscolo ignorecase
livello: medio
concetto: gui.validazione-campo
prova: esegui

Prova ada e poi Leo. In un archivio condiviso il controllo nell’interfaccia va accompagnato da un vincolo sui dati persistiti.

```html prepara
<label>Valore <input id="campo" @bind="campo" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "";
private void Conferma() => esito = Valuta(campo.Trim());
private static string Valuta(string t)
{
    string[] presenti = { "Ada", "Luca" };
    if (t.Length == 0) return "Nome richiesto";
    return presenti.Contains(t, StringComparer.OrdinalIgnoreCase) ? "Già presente" : "Disponibile";
}
```

```uscita
Già presente
Disponibile
```
