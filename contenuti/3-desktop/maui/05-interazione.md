---
argomento: interazione
titolo: Interazione e disposizione
intro: Organizza i comandi e osserva lo stato prima e dopo ogni gesto.
---

## Contare le pressioni di un pulsante {#contatore}
sintassi: Azione.Clicked += gestore
cosa: Conserva lo stato tra una pressione e la successiva e mostra il totale.
cerca: maui counter button clic clicked contatore incremento
livello: medio
concetto: gui.clic
prova: esegui

Premi Conferma due volte. Se dichiari la variabile dentro il gestore, ogni clic riparte da zero.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label Text="Numero di conferme" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
int n = 0;
Azione.Clicked += (_, _) => Esito.Text = $"Totale: {++n}";
```

```uscita
Totale: 1
Totale: 2
```

## Impedire un secondo salvataggio {#blocca}
sintassi: Azione.Clicked += gestore
cosa: Disabilita il comando dopo la prima registrazione e mostra la conferma.
cerca: maui disabilitare pulsante disabled isenabled salvataggio doppio invio
livello: medio
concetto: gui.pulsante
prova: esegui

Premi Conferma. Controlla che il comando diventi inattivo. Il salvataggio è simulato in memoria.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label Text="Registra una volta" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
{
    Azione.IsEnabled = false;
    Esito.Text = Azione.IsEnabled ? "Attivo" : "Registrato";
};
```

```uscita
Registrato
```

## Mostrare e nascondere un dettaglio {#visibilita}
sintassi: Azione.Clicked += gestore
cosa: Alterna la presenza di un testo in base allo stato del comando.
cerca: maui visibilità nascondere mostrare dettaglio if isvisible
livello: medio
concetto: gui.clic
prova: esegui

Premi due volte. MAUI cambia IsVisible sul controllo esistente, mentre Razor decide se creare l’elemento nel documento.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label x:Name="Dettaglio" Text="Contatto numero 7" IsVisible="False" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
{
    Dettaglio.IsVisible = !Dettaglio.IsVisible;
    Esito.Text = Dettaglio.IsVisible ? "Aperto" : "Chiuso";
};
```

```uscita
Aperto
Chiuso
```

## Mostrare l’avanzamento in percentuale {#avanzamento}
sintassi: Azione.Clicked += gestore
cosa: Avanza di un quarto a ogni pressione usando valori da zero a uno e fermati al completamento.
cerca: maui progressbar percentuale progress avanzamento caricamento
livello: medio
concetto: gui.progresso
prova: esegui

Premi cinque volte. Il valore finale rimane al 100% perché il calcolo applica un limite superiore.

```xml prepara
<VerticalStackLayout Spacing="8">
  <ProgressBar x:Name="Barra" Progress="0" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
{
    Barra.Progress = Math.Min(1, Barra.Progress + 0.25);
    Esito.Text = $"{Barra.Progress * 100:0}%";
};
```

```uscita
25%
50%
75%
100%
100%
```

## Ripristinare i valori di un modulo {#svuota}
sintassi: CheckBox.IsChecked · Azione.Clicked += gestore
cosa: Cancella il testo e disattiva la spunta con un singolo comando.
cerca: maui svuotare form reset modulo azzerare campi
livello: medio
concetto: gui.modulo
prova: esegui

Premi Azzera. Il campo diventa vuoto e il valore booleano torna falso.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Entry x:Name="Campo" Text="Ada" />
  <CheckBox x:Name="Spunta" IsChecked="True" />
  <Button x:Name="Azione" Text="Azzera" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
{
    Campo.Text = "";
    Spunta.IsChecked = false;
    Esito.Text = $"{Campo.Text.Length} {Spunta.IsChecked}";
};
```

```uscita
0 False
```

## Leggere due campi affiancati {#griglia}
sintassi: Grid.Column · Azione.Clicked += gestore
cosa: Distribuisci due campi su colonne di pari larghezza. Unisci i contenuti soltanto quando il lettore conferma.
cerca: maui griglia grid due colonne CSS colonne affiancate
livello: medio
concetto: gui.layout-griglia
prova: esegui

Cambia uno dei due codici e premi Conferma. In XAML la seconda colonna ha indice 1, nel CSS le colonne sono definite sul contenitore.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Grid ColumnDefinitions="*,*" ColumnSpacing="8">
    <Entry x:Name="Zona" Text="A" />
    <Entry x:Name="Numero" Text="12" Grid.Column="1" />
  </Grid>
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
    Esito.Text = $"{Zona.Text}-{Numero.Text}";
```

```uscita
A-12
```

## Affiancare i comandi più e meno {#riga}
sintassi: Aggiungi.Clicked += gestore
cosa: Usa due comandi sulla stessa riga per modificare una sola quantità senza scendere sotto zero.
cerca: maui flex orizzontale horizontalstacklayout pulsanti incremento decremento
livello: medio
concetto: gui.layout-riga
prova: esegui

Premi più, meno e ancora meno. I due pulsanti aggiornano la stessa variabile.

```xml prepara
<VerticalStackLayout Spacing="8">
  <HorizontalStackLayout Spacing="8">
    <Button x:Name="Aggiungi" Text="Più" />
    <Button x:Name="Riduci" Text="Meno" />
  </HorizontalStackLayout>
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
int n = 0;
void Cambia(int delta)
{
    n = Math.Max(0, n + delta);
    Esito.Text = n.ToString();
}
Aggiungi.Clicked += (_, _) => Cambia(1);
Riduci.Clicked += (_, _) => Cambia(-1);
```

```uscita
1
0
0
```

## Aggiornare un campo di sola lettura {#sola-lettura}
sintassi: Entry.Text · Azione.Clicked += gestore
cosa: Mostra un codice che può essere aggiornato dal programma e copiato dall’utente.
cerca: maui readonly sola lettura isreadonly input proteggere
livello: medio
concetto: gui.campo-testo
prova: esegui

Prova a digitare nel campo e poi premi Conferma. L’accesso in sola lettura riguarda il controllo, non modifica i permessi sui dati.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Entry x:Name="Codice" Text="X1" IsReadOnly="True" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
{
    Codice.Text = "X2";
    Esito.Text = Codice.Text;
};
```

```uscita
X2
```

## Dare un nome a un comando con icona {#accessibile}
sintassi: Azione.Clicked += gestore
cosa: Usa un’etichetta accessibile per spiegare l’azione di un pulsante che mostra solo il segno più.
cerca: maui accessibilità semantica aria-label semanticproperties nome lettore schermo
livello: medio
concetto: gui.pulsante
prova: esegui

Il nome comunica cosa accade dopo il clic. Premi il comando e verifica il messaggio, poi prova il lettore di schermo sul dispositivo.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Button x:Name="Azione" Text="+" SemanticProperties.Description="Aggiungi contatto" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
    Esito.Text = SemanticProperties.GetDescription(Azione);
```

```uscita
Aggiungi contatto
```

## Richiedere conferma prima di procedere {#conferma}
sintassi: CheckBox.IsChecked · Azione.Clicked += gestore
cosa: Controlla lo stato della casella nel gestore del comando prima di procedere.
cerca: maui conferma scelta casella validare accettazione
livello: medio
concetto: gui.conferma
prova: esegui

Prova il comando prima e dopo aver selezionato la casella. Solo con il segno di spunta si prosegue.

```xml prepara
<VerticalStackLayout Spacing="8">
  <Label Text="Ho letto il riepilogo" />
  <CheckBox x:Name="Spunta" />
  <Button x:Name="Azione" Text="Conferma" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
    Esito.Text = Spunta.IsChecked ? "Confermato" : "Conferma richiesta";
```

```uscita
Conferma richiesta
Confermato
```
