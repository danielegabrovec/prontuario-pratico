---
argomento: scorte-winui
titolo: Scorte · WinUI 3
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py winui. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Impostare il DataContext in WinUI 3 {#scorte-avvio}
sintassi: Radice.DataContext
cosa: Usa il contenitore radice della finestra come origine dei binding.
cerca: winui 3 csharp scorte radice datacontext avvio desktop database inventario gui
livello: medio
prova: esegui

I controlli interni ereditano lo stesso modello.

```csharp
public Modello VM {get;} = new();
public Finestra()
{
    InitializeComponent();
    Radice.DataContext=VM;
    Title="Scorte · WinUI";
}
```

## Cercare un prodotto con binding TwoWay {#scorte-cerca}
sintassi: UpdateSourceTrigger
cosa: Condividi il comando fra Cerca e Tutti e differenzia il parametro.
cerca: winui 3 xml scorte updatesourcetrigger cerca desktop database inventario gui
livello: medio
prova: esegui

Mantieni il nome accessibile anche quando l’utente sostituisce il contenuto.

```xml
<TextBlock Text="Cerca un prodotto" Margin="4,6,0,2" />
<TextBox x:Name="Filtro" Margin="4" AutomationProperties.Name="Cerca un prodotto"
         Text="{Binding Filtro, Mode=TwoWay, UpdateSourceTrigger=PropertyChanged}" />
<StackPanel Orientation="Horizontal">
    <Button Content="Cerca" Command="{Binding Comando}" CommandParameter="cerca" Padding="12,7" Margin="4" />
    <Button Content="Tutti" Command="{Binding Comando}" CommandParameter="tutti" Padding="12,7" Margin="4" />
</StackPanel>
```

## Selezionare un prodotto con ItemsControl {#scorte-elenco}
sintassi: DataTemplate
cosa: Nel template il contesto è la singola riga.
cerca: winui 3 xml scorte datatemplate elenco desktop database inventario gui
livello: medio
prova: esegui

L’azione Apri conserva il codice anche quando due prodotti hanno lo stesso nome.

```xml
<ItemsControl ItemsSource="{Binding Righe}">
    <ItemsControl.ItemTemplate>
        <DataTemplate>
            <Button Content="{Binding Testo}" Command="{Binding Apri}" HorizontalAlignment="Stretch"
                    HorizontalContentAlignment="Left" Padding="12,8" Margin="4" />
        </DataTemplate>
    </ItemsControl.ItemTemplate>
</ItemsControl>
```

## Collegare un editor XAML a tre proprietà {#scorte-editor}
sintassi: Mode=TwoWay
cosa: Conserva i valori numerici come testo mentre l’utente digita.
cerca: winui 3 xml scorte mode twoway editor desktop database inventario gui
livello: medio
prova: esegui

Prova il prezzo 1,001 e verifica che la bozza rimanga disponibile.

```xml
<TextBlock Text="Nome" Margin="4,6,0,2" />
<TextBox x:Name="Nome" Margin="4" AutomationProperties.Name="Nome"
         Text="{Binding Nome, Mode=TwoWay, UpdateSourceTrigger=PropertyChanged}" />
<TextBlock Text="Pezzi" Margin="4,6,0,2" />
<TextBox x:Name="Pezzi" Margin="4" AutomationProperties.Name="Pezzi"
         Text="{Binding Pezzi, Mode=TwoWay, UpdateSourceTrigger=PropertyChanged}" />
<TextBlock Text="Prezzo in euro" Margin="4,6,0,2" />
<TextBox x:Name="Prezzo" Margin="4" AutomationProperties.Name="Prezzo in euro"
         Text="{Binding Prezzo, Mode=TwoWay, UpdateSourceTrigger=PropertyChanged}" />
```

## Usare un comando per tre pulsanti XAML {#scorte-azioni}
sintassi: CommandParameter
cosa: Passa l’operazione al comando del modello.
cerca: winui 3 xml scorte commandparameter azioni desktop database inventario gui
livello: medio
prova: esegui

Dopo una modifica esterna Rileggi recupera la versione corrente e Annulla la copia locale.

```xml
<StackPanel Orientation="Horizontal">
    <Button Content="Annulla" Command="{Binding Comando}" CommandParameter="annulla" Padding="12,7" Margin="4" />
    <Button Content="Rileggi" Command="{Binding Comando}" CommandParameter="rileggi" Padding="12,7" Margin="4" />
    <Button Content="Salva" Command="{Binding Comando}" CommandParameter="salva" Padding="12,7" Margin="4" />
</StackPanel>
<TextBlock Text="{Binding Messaggio}" TextWrapping="Wrap" Margin="4,10" />
```

## Bloccare il pannello durante la richiesta {#scorte-attesa}
sintassi: IsEnabled
cosa: Collega l’abilitazione del contenitore a Pronto.
cerca: winui 3 xml scorte isenabled attesa desktop database inventario gui
livello: medio
prova: esegui

Il modello notifica il cambio prima della richiesta e nel blocco finally.

```xml
<ScrollViewer x:Name="Radice" IsEnabled="{Binding Pronto}" VerticalScrollBarVisibility="Auto" >
    <StackPanel Margin="22">
        <TextBlock Text="{Binding Totale}" FontSize="26" FontWeight="Bold" Margin="4" />
```

## Verificare la lettura del campo in WinUI {#scorte-test}
sintassi: TextBox.Text
cosa: Dopo i 24 gesti confronta il controllo Nome e il modello.
cerca: winui 3 csharp scorte textbox text test desktop database inventario gui
livello: medio
prova: esegui

Il programma segnala il superamento anche senza console.

```csharp
public void VerificaCampo()
{
    if(Nome.Text!=VM.Nome || VM.Nome!="Penna")throw new InvalidOperationException("Binding WinUI");
}
```
