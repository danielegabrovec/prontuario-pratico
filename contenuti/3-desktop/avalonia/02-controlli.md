---
argomento: controlli
titolo: Campi e controlli
intro: Leggi i valori, reagisci ai comandi e gestisci gli stati vuoti.
---

## Leggere il testo senza spazi esterni {#testo}
sintassi: Nome.Text?.Trim()
cosa: Legge il contenuto del campo Nome e rimuove gli spazi iniziali e finali mantenendo quelli fra le parole.
cerca: avalonia TextBox Trim spazi leggere stringa vuota
livello: base
concetto: gui.campo-testo
prova: esegui

Sostituisci il valore di Text con soli spazi e ripeti. Il risultato è una stringa vuota, che puoi rifiutare prima del salvataggio.

```xml prepara
<TextBox x:Name="Nome" Text="  Anna Maria  " Margin="16" />
```

```csharp
var pulito = (Nome.Text ?? "").Trim();
Console.WriteLine(pulito);
```

```uscita
Anna Maria
```

## Accettare e contare più righe {#multiriga}
sintassi: AcceptsReturn="True"
cosa: Permette di andare a capo nel campo e conta le righe senza dipendere dal separatore del sistema operativo.
cerca: avalonia TextBox AcceptsReturn a capo righe testo multilinea
livello: base
concetto: gui.area-testo
prova: esegui

Cambia la seconda riga e osserva che il conteggio resta 2. Un a capo finale aggiunge una riga vuota.

```xml prepara
<TextBox x:Name="Note" AcceptsReturn="True" TextWrapping="Wrap" Height="96" />
```

```csharp
Note.Text = "Prima riga" + Environment.NewLine + "Seconda riga";
string contenuto = (Note.Text ?? "").ReplaceLineEndings("\n");
Console.WriteLine(contenuto.Split('\n').Length);
```

```uscita
2
```

## Selezionare parte di un testo {#seleziona}
sintassi: Campo.SelectionStart e Campo.SelectionEnd
cosa: Imposta gli estremi dell’intervallo da selezionare. L’indice finale indica il primo carattere escluso, non la lunghezza.
cerca: avalonia TextBox evidenziare parte testo selezione SelectedText
livello: base
concetto: gui.campo-testo
prova: esegui

Il trattino occupa l’indice 2. Per mostrare una selezione attiva anche all’utente assegna il focus al campo quando la finestra è aperta.

```xml prepara
<TextBox x:Name="Campo" Text="IT-428" />
```

```csharp
Campo.SelectionStart = 3;
Campo.SelectionEnd = 6;
Console.WriteLine(Campo.SelectedText);
```

```uscita
428
```

## Mostrare i caratteri ancora disponibili {#limite}
sintassi: Codice.MaxLength
cosa: Legge il limite impostato nella vista e sottrae la lunghezza del testo già presente.
cerca: avalonia TextBox MaxLength contatore caratteri residui
livello: base
concetto: gui.campo-testo
prova: esegui

MaxLength limita la digitazione. Verifica anche i valori assegnati dal codice e tratta 0 come assenza di limite.

```xml prepara
<TextBox x:Name="Codice" Text="AB12" MaxLength="6" />
```

```csharp
int usati = Codice.Text?.Length ?? 0;
int limite = Codice.MaxLength;
Console.WriteLine(limite == 0 ? "Nessun limite" : Math.Max(0, limite - usati).ToString());
```

```uscita
2
```

## Leggere una casella a tre stati {#spunta}
sintassi: Accetto.IsChecked
cosa: Distingue sì, no e scelta non effettuata usando un booleano che può avere anche valore null.
cerca: avalonia CheckBox spunta booleano null tre stati
livello: base
concetto: gui.casella-spunta
prova: esegui

Con IsThreeState attivo il terzo stato ha un significato autonomo. Non convertirlo automaticamente in consenso.

```xml prepara
<CheckBox x:Name="Accetto" IsThreeState="True" Content="Promemoria" />
```

```csharp
Accetto.IsChecked = null;
string esito = Accetto.IsChecked switch
{
    true => "Attivo",
    false => "Disattivo",
    null => "Da decidere"
};
Console.WriteLine(esito);
```

```uscita
Da decidere
```

## Scegliere una sola modalità {#radio}
sintassi: GroupName="Formato"
cosa: Raggruppa due pulsanti di opzione. Attivando il secondo si disattiva il primo.
cerca: avalonia RadioButton scelta esclusiva gruppo opzioni
livello: base
concetto: gui.scelta-singola
prova: esegui

Usa un GroupName diverso per le opzioni indipendenti. La prova passa dal formato iniziale PDF a CSV.

```xml prepara
<StackPanel>
  <RadioButton x:Name="Pdf" GroupName="Formato" Content="PDF" IsChecked="True" />
  <RadioButton x:Name="Csv" GroupName="Formato" Content="CSV" />
</StackPanel>
```

```csharp
Csv.IsChecked = true;
Console.WriteLine($"PDF={Pdf.IsChecked} CSV={Csv.IsChecked}");
```

```uscita
PDF=False CSV=True
```

## Leggere il valore di un cursore {#cursore}
sintassi: Scala.Value
cosa: Sceglie un valore numerico compreso tra un minimo e un massimo e lo formatta senza decimali.
cerca: avalonia Slider RangeBase cursore percentuale
livello: base
concetto: gui.cursore
prova: esegui

La formattazione modifica soltanto il testo. Se vuoi usare un intero anche nei calcoli, scegli esplicitamente come arrotondare.

```xml prepara
<Slider x:Name="Scala" Minimum="0" Maximum="100" Value="75" />
```

```csharp
double valore = Scala.Value;
Console.WriteLine($"{valore:0}%");
```

```uscita
75%
```

## Calcolare la percentuale di avanzamento {#avanzamento}
sintassi: Barra.Value = completati
cosa: Imposta il numero di passi conclusi e ricava la percentuale rispetto al totale.
cerca: avalonia ProgressBar avanzamento percentuale completamento
livello: base
concetto: gui.progresso
prova: esegui

Il totale deve essere positivo. Se il lavoro ha una durata ignota, imposta IsIndeterminate senza inventare una percentuale.

```xml prepara
<ProgressBar x:Name="Barra" Minimum="0" Maximum="8" Height="20" />
```

```csharp
Barra.Value = 3;
double quota = 100 * Barra.Value / Barra.Maximum;
Console.WriteLine($"{quota:0.0}%");
```

```uscita
37.5%
```
