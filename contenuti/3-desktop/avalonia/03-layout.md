---
argomento: layout
titolo: Disposizione e dimensioni
intro: Organizza i controlli con pannelli, griglie, margini e schede.
---

## Disporre i campi in colonna {#colonna}
sintassi: <StackPanel Orientation="Vertical">
cosa: Colloca un’etichetta sopra il campo al quale si riferisce. L’ordine nel pannello segue quello del file della vista.
cerca: avalonia StackPanel verticale pannello colonna
livello: base
concetto: gui.layout-colonna
prova: esegui

Controlla il numero dei figli diretti. Un pannello inserito al loro posto varrebbe come un singolo figlio.

```xml prepara
<StackPanel x:Name="Modulo" Orientation="Vertical" Margin="16">
  <TextBlock Text="Cognome" />
  <TextBox />
</StackPanel>
```

```csharp
Console.WriteLine(Modulo.Orientation);
Console.WriteLine(Modulo.Children.Count);
```

```uscita
Vertical
2
```

## Affiancare i pulsanti di comando {#riga}
sintassi: Orientation="Horizontal"
cosa: Dispone due pulsanti in orizzontale, lasciando uno spazio dopo il primo tramite Margin.
cerca: avalonia StackPanel orizzontale affiancare pulsanti
livello: base
concetto: gui.layout-riga
prova: esegui

Il margine appartiene al pulsante, non modifica la sua area interna. Per spostare il testo all’interno usa Padding.

```xml prepara
<StackPanel x:Name="Azioni" Orientation="Horizontal">
  <Button x:Name="Salva" Content="Salva" Margin="0,0,8,0" />
  <Button Content="Annulla" />
</StackPanel>
```

```csharp
Console.WriteLine(Azioni.Orientation);
Console.WriteLine(Salva.Margin.Right);
```

```uscita
Horizontal
8
```

## Mettere un campo nella seconda colonna {#griglia}
sintassi: Grid.Column="1"
cosa: Assegna alla descrizione lo spazio necessario e lascia il resto al campo modificabile.
cerca: avalonia Grid colonne righe automatiche Auto layout griglia
livello: base
concetto: gui.layout-griglia
prova: esegui

Gli indici partono da zero. Grid.GetColumn legge la proprietà impostata sul figlio, non la coordinata in pixel.

```xml prepara
<Grid>
  <Grid.ColumnDefinitions>
    <ColumnDefinition Width="Auto" />
    <ColumnDefinition Width="*" />
  </Grid.ColumnDefinitions>
  <TextBlock Text="Nome" />
  <TextBox x:Name="Campo" Grid.Column="1" />
</Grid>
```

```csharp
Console.WriteLine(Grid.GetColumn(Campo));
```

```uscita
1
```

## Estendere un titolo su due colonne {#estendi}
sintassi: Grid.ColumnSpan="2"
cosa: Fa occupare a un elemento più celle contigue della stessa riga.
cerca: avalonia Grid ColumnSpan unire colonne celle griglia
livello: base
concetto: gui.layout-griglia
prova: esegui

Il valore di ColumnSpan è un conteggio. Per coprire le prime due colonne imposta Column a 0 e ColumnSpan a 2.

```xml prepara
<Grid>
  <Grid.ColumnDefinitions>
    <ColumnDefinition Width="*" />
    <ColumnDefinition Width="*" />
  </Grid.ColumnDefinitions>
  <TextBlock x:Name="Testata" Grid.ColumnSpan="2" Text="Rubrica" />
</Grid>
```

```csharp
Console.WriteLine(Grid.GetColumnSpan(Testata));
```

```uscita
2
```

## Distribuire lo spazio in proporzione {#proporzioni}
sintassi: Width="2*" e Width="*"
cosa: Dichiara due colonne che si dividono lo spazio disponibile in proporzione due a uno.
cerca: avalonia GridLength star proporzione asterisco griglia dimensioni
livello: base
concetto: gui.layout-stretch
prova: esegui

La prova legge i pesi dichiarati. Le dimensioni effettive possono dipendere anche da MinWidth e dal contenitore.

```xml prepara
<Grid x:Name="Pagina">
  <Grid.ColumnDefinitions>
    <ColumnDefinition Width="2*" />
    <ColumnDefinition Width="*" />
  </Grid.ColumnDefinitions>
</Grid>
```

```csharp
var colonne = Pagina.ColumnDefinitions;
Console.WriteLine($"{colonne[0].Width.Value} a {colonne[1].Width.Value}");
```

```uscita
2 a 1
```

## Aprire la seconda scheda {#schede}
sintassi: Schede.SelectedIndex = 1
cosa: Passa dal riepilogo al dettaglio impostando l’indice della scheda attiva.
cerca: avalonia TabControl TabItem linguetta scheda indice
livello: base
concetto: gui.schede
prova: esegui

Controlla il tipo prima di leggere Header. Se gli elementi sono oggetti applicativi, SelectedItem può contenere direttamente il dato.

```xml prepara
<TabControl x:Name="Schede">
  <TabItem Header="Riepilogo"><TextBlock Text="Totali" /></TabItem>
  <TabItem Header="Dettaglio"><TextBlock Text="Righe" /></TabItem>
</TabControl>
```

```csharp
Schede.SelectedIndex = 1;
if (Schede.SelectedItem is TabItem pagina)
    Console.WriteLine(pagina.Header);
```

```uscita
Dettaglio
```

## Separare margine e spazio interno {#spazi}
sintassi: Margin e Padding
cosa: Distingue la distanza tra il bordo e i controlli circostanti dalla distanza tra il bordo e il testo.
cerca: avalonia Margin Padding spazio margini bordi
livello: base
concetto: gui.stile
prova: esegui

I quattro valori sono sinistra, alto, destra e basso. Un solo valore viene applicato a tutti i lati.

```xml prepara
<Border x:Name="Riquadro" Margin="12" Padding="8,4,8,4" BorderThickness="1" BorderBrush="SteelBlue">
  <TextBlock Text="Scheda" />
</Border>
```

```csharp
Console.WriteLine(Riquadro.Margin.Left);
Console.WriteLine(Riquadro.Padding.Top);
```

```uscita
12
4
```
