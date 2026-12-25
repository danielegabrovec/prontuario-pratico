---
argomento: scorte-wpf
titolo: Scorte · WPF
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py wpf. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Collegare la finestra WPF al modello {#scorte-avvio}
sintassi: DataContext
cosa: Crea una sola istanza del modello e assegnala alla finestra dopo InitializeComponent.
cerca: wpf csharp scorte datacontext avvio desktop database inventario gui
livello: medio
prova: esegui

I controlli figli ereditano il contesto.

```csharp
public Modello VM {get;} = new();
public Finestra()
{
    InitializeComponent();
    DataContext=VM;
}
```

## Cercare un prodotto con binding TwoWay {#scorte-cerca}
sintassi: UpdateSourceTrigger
cosa: Condividi il comando fra Cerca e Tutti e differenzia il parametro.
cerca: wpf xml scorte updatesourcetrigger cerca desktop database inventario gui
livello: medio
prova: esegui

Il valore entra nella proprietà mentre digiti, prima che il campo perda il focus.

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
cerca: wpf xml scorte datatemplate elenco desktop database inventario gui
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
cerca: wpf xml scorte mode twoway editor desktop database inventario gui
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
cerca: wpf xml scorte commandparameter azioni desktop database inventario gui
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
cerca: wpf xml scorte isenabled attesa desktop database inventario gui
livello: medio
prova: esegui

Il modello notifica il cambio prima della richiesta e nel blocco finally.

```xml
<ScrollViewer x:Name="Radice" VerticalScrollBarVisibility="Auto" HorizontalScrollBarVisibility="Disabled">
    <StackPanel Margin="22" IsEnabled="{Binding Pronto}">
        <TextBlock Text="{Binding Totale}" FontSize="26" FontWeight="Bold" Margin="4" />
```

## Verificare il binding a due vie in WPF {#scorte-test}
sintassi: FindName
cosa: Dopo i comandi leggi Penna dal campo della finestra.
cerca: wpf csharp scorte findname test desktop database inventario gui
livello: medio
prova: esegui

Imposta Agenda nel TextBox e controlla che il modello cambi.

```csharp
public async Task Verifica()
{
    var campo=(TextBox)FindName("Nome");
    await VM.Verifica();
    if(campo.Text!="Penna")throw new InvalidOperationException("Binding in lettura");
    campo.Text="Agenda";
    if(VM.Nome!="Agenda")throw new InvalidOperationException("Binding in scrittura");
}
```
