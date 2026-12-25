---
argomento: controlli
titolo: Campi e selezioni
intro: Leggi testo e selezioni, collega gli eventi e verifica i valori assenti.
---

## Salutare con nome e cognome {#saluto}
sintassi: @onclick="Conferma" · @bind
cosa: Leggi due campi al clic, elimina gli spazi esterni e mostra un messaggio se manca un dato.
cerca: blazor saluto nome cognome spazi obbligatorio
livello: base
concetto: gui.modulo
prova: esegui

Premi Conferma, cancella il cognome e premi di nuovo. La stringa di soli spazi va trattata come un campo vuoto.

```html prepara
<label>Nome <input id="nome" @bind="nome" /></label>
<label>Cognome <input id="cognome" @bind="cognome" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string nome = " Ada ", cognome = "Rossi";
private void Conferma()
{
    string n = nome.Trim(), c = cognome.Trim();
    esito = n.Length == 0 || c.Length == 0
        ? "Completa i campi" : $"Ciao {n} {c}";
}
```

```uscita
Ciao Ada Rossi
Completa i campi
```

## Togliere gli spazi esterni {#testo}
sintassi: @onclick="Conferma" · @bind
cosa: Rimuovi gli spazi iniziali e finali mantenendo quello tra le due parole.
cerca: blazor entry input textbox trim spazi testo
livello: base
concetto: gui.campo-testo
prova: esegui

Premi Conferma e confronta i caratteri racchiusi tra le parentesi quadre con il valore iniziale.

```html prepara
<label>Nome <input id="campo" @bind="campo" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "  Ada Maria  ";
private void Conferma() => esito = $"[{campo.Trim()}]";
```

```uscita
[Ada Maria]
```

## Contare i caratteri mentre si scrive {#lunghezza}
sintassi: @oninput="Conta"
cosa: Aggiorna il conteggio a ogni modifica, anche quando il campo torna vuoto.
cerca: blazor oninput textchanged lunghezza caratteri contatore
livello: base
concetto: gui.campo-testo
prova: esegui

Scrivi Ada e poi cancella tutto. Length conta unità UTF-16, quindi alcuni simboli occupano più di una posizione.

```html prepara
<label>Nome <input id="campo" @oninput="Conta" /></label>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private void Conta(ChangeEventArgs e)
{
    esito = (e.Value?.ToString()?.Length ?? 0).ToString();
}
```

```uscita
3
0
```

## Contare le righe di una nota {#multiriga}
sintassi: @onclick="Conferma" · @bind
cosa: Uniforma i separatori di riga e conta le righe presenti nella nota.
cerca: blazor editor textarea newline testo multiriga a capo
livello: base
concetto: gui.area-testo
prova: esegui

Premi Conferma per contare le due righe, poi svuota il campo. La nota vuota vale zero, un a capo finale aggiunge una riga vuota.

```html prepara
<label>Nota <textarea id="campo" @bind="campo"></textarea></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "Prima\nSeconda";
private void Conferma()
{
    string t = campo.ReplaceLineEndings("\n");
    esito = (t.Length == 0 ? 0 : t.Split('\n').Length).ToString();
}
```

```uscita
2
0
```

## Mostrare i caratteri ancora disponibili {#limite}
sintassi: @oninput="Conta"
cosa: Leggi il limite di sei caratteri e sottrai la lunghezza del testo inserito.
cerca: blazor maxlength limite caratteri residui campo input
livello: base
concetto: gui.campo-testo
prova: esegui

Scrivi AB12 e poi AB1234. Il limite dell’interfaccia va accompagnato da una verifica del dato al salvataggio.

```html prepara
<label>Codice <input id="campo" maxlength="@limite" @oninput="Conta" /></label>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private const int limite = 6;
private void Conta(ChangeEventArgs e)
{
    int usati = e.Value?.ToString()?.Length ?? 0;
    esito = Math.Max(0, limite - usati).ToString();
}
```

```uscita
2
0
```

## Leggere una casella di spunta {#spunta}
sintassi: @onclick="Conferma" · @bind
cosa: Mostra lo stato di una casella al momento della conferma.
cerca: blazor checkbox ischecked checkedchanged casella selezione
livello: base
concetto: gui.casella-spunta
prova: esegui

Premi Conferma con la casella vuota. Selezionala e ripeti per ottenere lo stato opposto.

```html prepara
<label><input id="spunta" type="checkbox" @bind="attivo" /> Promemoria</label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private bool attivo;
private void Conferma() => esito = attivo ? "Attivo" : "Inattivo";
```

```uscita
Inattivo
Attivo
```

## Attivare le notifiche locali {#interruttore}
sintassi: @onchange="Cambia"
cosa: Aggiorna un messaggio quando cambia il selettore, senza richiedere un clic di conferma.
cerca: blazor switch toggled checkbox evento notifiche stato
livello: base
concetto: gui.casella-spunta
prova: esegui

Attiva e disattiva il controllo. L’esempio mostra una preferenza in memoria, senza inviare notifiche al sistema operativo.

```html prepara
<label><input type="checkbox" role="switch" id="attivo" @onchange="Cambia" /> Notifiche</label>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private void Cambia(ChangeEventArgs e)
{
    esito = e.Value is true ? "Notifiche sì" : "Notifiche no";
}
```

```uscita
Notifiche sì
Notifiche no
```

## Scegliere un valore nel menu {#menu}
sintassi: @onclick="Conferma" · @bind
cosa: Collega tre formati e restituisci il valore selezionato.
cerca: blazor picker select menu tendina combobox selectedindex
livello: base
concetto: gui.menu-tendina
prova: esegui

Premi Conferma senza scegliere un formato. Poi scegli CSV e ripeti. La prima opzione ha un valore vuoto.

```html prepara
<label>Formato <select id="scelta" @bind="formato">
  <option value="">Scegli</option>
  @foreach (var tipo in formati) { <option>@tipo</option> }
</select></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private readonly string[] formati = { "PDF", "CSV", "JSON" };
private string formato = "";
private void Conferma()
{
    esito = formato.Length == 0 ? "Scegli un formato" : formato;
}
```

```uscita
Scegli un formato
CSV
```

## Leggere una posizione del cursore {#cursore}
sintassi: @onclick="Conferma" · @bind
cosa: Usa una scala da zero a cento e visualizza il valore scelto in percentuale.
cerca: blazor slider range valore percentuale cursore
livello: base
concetto: gui.cursore
prova: esegui

Premi Conferma per il valore iniziale, sposta il cursore e ripeti. L’arrotondamento riguarda soltanto la scritta.

```html prepara
<label>Scala <input id="scala" type="range" min="0" max="100" @bind="scala" /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private int scala = 75;
private void Conferma() => esito = $"{scala}%";
```

```uscita
75%
25%
```
