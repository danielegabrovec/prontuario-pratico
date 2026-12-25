---
argomento: interazione
titolo: Interazione e disposizione
intro: Organizza i comandi e osserva lo stato prima e dopo ogni gesto.
---

## Contare le pressioni di un pulsante {#contatore}
sintassi: @onclick="Conferma"
cosa: Conserva lo stato tra una pressione e la successiva e mostra il totale.
cerca: blazor counter button clic clicked contatore incremento
livello: medio
concetto: gui.clic
prova: esegui

Premi Conferma due volte. Se dichiari la variabile dentro il gestore, ogni clic riparte da zero.

```html prepara
<p>Numero di conferme</p>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private int n;
private void Conferma() => esito = $"Totale: {++n}";
```

```uscita
Totale: 1
Totale: 2
```

## Impedire un secondo salvataggio {#blocca}
sintassi: @onclick="Salva"
cosa: Disabilita il comando dopo la prima registrazione e mostra la conferma.
cerca: blazor disabilitare pulsante disabled isenabled salvataggio doppio invio
livello: medio
concetto: gui.pulsante
prova: esegui

Premi Conferma. Controlla che il comando diventi inattivo. Il salvataggio è simulato in memoria.

```html prepara
<button id="azione" disabled="@salvato" @onclick="Salva">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private bool salvato;
private void Salva()
{
    salvato = true;
    esito = "Registrato";
}
```

```uscita
Registrato
```

## Mostrare e nascondere un dettaglio {#visibilita}
sintassi: @onclick="Conferma"
cosa: Alterna la presenza di un testo in base allo stato del comando.
cerca: blazor visibilità nascondere mostrare dettaglio if isvisible
livello: medio
concetto: gui.clic
prova: esegui

Premi due volte. MAUI cambia IsVisible sul controllo esistente, mentre Razor decide se creare l’elemento nel documento.

```html prepara
@if (aperto) { <p id="dettaglio">Contatto numero 7</p> }
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private bool aperto;
private void Conferma()
{
    aperto = !aperto;
    esito = aperto ? "Aperto" : "Chiuso";
}
```

```uscita
Aperto
Chiuso
```

## Mostrare l’avanzamento in percentuale {#avanzamento}
sintassi: @onclick="Conferma"
cosa: Avanza di un quarto a ogni pressione usando valori da zero a uno e fermati al completamento.
cerca: blazor progressbar percentuale progress avanzamento caricamento
livello: medio
concetto: gui.progresso
prova: esegui

Premi cinque volte. Il valore finale rimane al 100% perché il calcolo applica un limite superiore.

```html prepara
<progress max="1" value="@quota.ToString(CultureInfo.InvariantCulture)">Avanzamento</progress>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private double quota;
private void Conferma()
{
    quota = Math.Min(1, quota + 0.25);
    esito = $"{quota * 100:0}%";
}
```

```uscita
25%
50%
75%
100%
100%
```

## Ripristinare i valori di un modulo {#svuota}
sintassi: @bind="campo"
cosa: Cancella il testo e disattiva la spunta con un singolo comando.
cerca: blazor svuotare form reset modulo azzerare campi
livello: medio
concetto: gui.modulo
prova: esegui

Premi Azzera. Il campo diventa vuoto e il valore booleano torna falso.

```html prepara
<label>Nome <input id="campo" @bind="campo" /></label>
<label><input id="spunta" type="checkbox" @bind="attivo" /> Attivo</label>
<button id="azione" @onclick="Azzera">Azzera</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string campo = "Ada";
private bool attivo = true;
private void Azzera()
{
    campo = "";
    attivo = false;
    esito = $"{campo.Length} {attivo}";
}
```

```uscita
0 False
```

## Leggere due campi affiancati {#griglia}
sintassi: @onclick="Conferma" · @bind
cosa: Distribuisci due campi su colonne di pari larghezza. Unisci i contenuti soltanto quando il lettore conferma.
cerca: blazor griglia grid due colonne CSS colonne affiancate
livello: medio
concetto: gui.layout-griglia
prova: esegui

Cambia uno dei due codici e premi Conferma. In XAML la seconda colonna ha indice 1, nel CSS le colonne sono definite sul contenitore.

```html prepara
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
  <label>Zona <input @bind="zona" /></label>
  <label>Numero <input @bind="numero" /></label>
</div>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string zona = "A", numero = "12";
private void Conferma() => esito = $"{zona}-{numero}";
```

```uscita
A-12
```

## Affiancare i comandi più e meno {#riga}
sintassi: @onclick="()
cosa: Usa due comandi sulla stessa riga per modificare una sola quantità senza scendere sotto zero.
cerca: blazor flex orizzontale horizontalstacklayout pulsanti incremento decremento
livello: medio
concetto: gui.layout-riga
prova: esegui

Premi più, meno e ancora meno. I due pulsanti aggiornano la stessa variabile.

```html prepara
<div style="display:flex;gap:8px">
  <button id="aggiungi" @onclick="() => Cambia(1)">Più</button>
  <button id="riduci" @onclick="() => Cambia(-1)">Meno</button>
</div>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private int n;
private void Cambia(int delta)
{
    n = Math.Max(0, n + delta);
    esito = n.ToString();
}
```

```uscita
1
0
0
```

## Aggiornare un campo di sola lettura {#sola-lettura}
sintassi: @onclick="Conferma"
cosa: Mostra un codice che può essere aggiornato dal programma e copiato dall’utente.
cerca: blazor readonly sola lettura isreadonly input proteggere
livello: medio
concetto: gui.campo-testo
prova: esegui

Prova a digitare nel campo e poi premi Conferma. L’accesso in sola lettura riguarda il controllo, non modifica i permessi sui dati.

```html prepara
<label>Codice <input id="codice" value="@codice" readonly /></label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private string codice = "X1";
private void Conferma()
{
    codice = "X2";
    esito = codice;
}
```

```uscita
X2
```

## Dare un nome a un comando con icona {#accessibile}
sintassi: @onclick="Aggiungi"
cosa: Usa un’etichetta accessibile per spiegare l’azione di un pulsante che mostra solo il segno più.
cerca: blazor accessibilità semantica aria-label semanticproperties nome lettore schermo
livello: medio
concetto: gui.pulsante
prova: esegui

Il nome comunica cosa accade dopo il clic. Premi il comando e verifica il messaggio, poi prova il lettore di schermo sul dispositivo.

```html prepara
<button id="azione" aria-label="@nome" @onclick="Aggiungi">+</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private const string nome = "Aggiungi contatto";
private void Aggiungi() => esito = nome;
```

```uscita
Aggiungi contatto
```

## Richiedere conferma prima di procedere {#conferma}
sintassi: @onclick="Conferma" · @bind
cosa: Controlla lo stato della casella nel gestore del comando prima di procedere.
cerca: blazor conferma scelta casella validare accettazione
livello: medio
concetto: gui.conferma
prova: esegui

Prova il comando prima e dopo aver selezionato la casella. Solo con il segno di spunta si prosegue.

```html prepara
<label><input id="spunta" type="checkbox" @bind="ok" /> Ho letto il riepilogo</label>
<button id="azione" @onclick="Conferma">Conferma</button>
<output aria-live="polite">@esito</output>
```

```csharp
private string esito = "";
private bool ok;
private void Conferma() => esito = ok ? "Confermato" : "Conferma richiesta";
```

```uscita
Conferma richiesta
Confermato
```
