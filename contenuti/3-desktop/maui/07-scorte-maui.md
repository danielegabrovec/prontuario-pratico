---
argomento: scorte-maui
titolo: Scorte · .NET MAUI
intro: Estrai Scorte desktop, segui AVVIO.md e lancia python avvia.py maui. Cerca Penna, correggi la quantità e verifica il totale dopo il salvataggio.
---

## Impostare il BindingContext in MAUI {#scorte-avvio}
sintassi: BindingContext
cosa: Conserva una sola istanza di Modello per pagina.
cerca: net maui csharp scorte bindingcontext avvio desktop database inventario gui
livello: medio
prova: esegui

Il contesto viene assegnato dopo la costruzione dei controlli.

```csharp
public Modello VM {get;} = new();
public Inventario()
{
    InitializeComponent();
    BindingContext=VM;
}
```

## Filtrare con Entry e due comandi {#scorte-cerca}
sintassi: Entry.Text
cosa: Collega il testo del filtro in entrambe le direzioni.
cerca: net maui xml scorte entry text cerca desktop database inventario gui
livello: medio
prova: esegui

Premi Cerca per applicarlo e Tutti per azzerarlo.

```xml
<Entry Text="{Binding Filtro,Mode=TwoWay}" Placeholder="Cerca un prodotto" />
<HorizontalStackLayout Spacing="10">
  <Button Text="Cerca" Command="{Binding Comando}" CommandParameter="cerca" />
  <Button Text="Tutti" Command="{Binding Comando}" CommandParameter="tutti" />
</HorizontalStackLayout>
```

## Ripetere le righe con BindableLayout {#scorte-elenco}
sintassi: BindableLayout.ItemsSource
cosa: Dichiara il tipo della riga nel template.
cerca: net maui xml scorte bindablelayout itemssource elenco desktop database inventario gui
livello: medio
prova: esegui

Questa soluzione crea tutti i pulsanti ed è adatta al piccolo elenco del laboratorio.

```xml
<VerticalStackLayout BindableLayout.ItemsSource="{Binding Righe}" Spacing="4">
  <BindableLayout.ItemTemplate>
    <DataTemplate x:DataType="m:Riga">
      <Button Text="{Binding Testo}" Command="{Binding Apri}" BackgroundColor="#164564" />
    </DataTemplate>
  </BindableLayout.ItemTemplate>
</VerticalStackLayout>
```

## Inserire un prezzo in MAUI {#scorte-editor}
sintassi: Keyboard="Numeric"
cosa: Il tipo di tastiera aiuta l’inserimento.
cerca: net maui xml scorte keyboard numeric editor desktop database inventario gui
livello: medio
prova: esegui

Mantieni i controlli sul prezzo anche per testo incollato o digitato da tastiera fisica.

```xml
<Label Text="Nome" />
<Entry Text="{Binding Nome,Mode=TwoWay}" x:Name="Nome" />
<Label Text="Pezzi" />
<Entry Text="{Binding Pezzi,Mode=TwoWay}" Keyboard="Numeric" />
<Label Text="Prezzo in euro" />
<Entry Text="{Binding Prezzo,Mode=TwoWay}" Keyboard="Numeric" />
```

## Salvare la bozza con un comando MAUI {#scorte-azioni}
sintassi: CommandParameter
cosa: Distingui i tre pulsanti con parametri testuali.
cerca: net maui xml scorte commandparameter azioni desktop database inventario gui
livello: medio
prova: esegui

Leggi il messaggio collegato al modello per capire se la scrittura è riuscita.

```xml
<Button Text="Salva" Command="{Binding Comando}" CommandParameter="salva" BackgroundColor="#006655" />
<Button Text="Annulla" Command="{Binding Comando}" CommandParameter="annulla" />
<Button Text="Rileggi" Command="{Binding Comando}" CommandParameter="rileggi" />
<Label Text="{Binding Messaggio}" />
```

## Gestire l’attesa con un binding MAUI {#scorte-attesa}
sintassi: IsEnabled
cosa: Il contenitore segue la proprietà Pronto.
cerca: net maui xml scorte isenabled attesa desktop database inventario gui
livello: medio
prova: esegui

Lo stesso modello governa WPF, WinUI e Avalonia.

```xml
x:Class="VistaMaui.Inventario" x:DataType="m:Modello">
<ScrollView>
  <VerticalStackLayout Padding="20" Spacing="8" IsEnabled="{Binding Pronto}">
    <Label Text="{Binding Totale}" FontSize="26" FontAttributes="Bold" />
```

## Verificare un Entry MAUI in memoria {#scorte-test}
sintassi: FindByName
cosa: Inizializza il dispatcher sincrono di prova e controlla entrambe le direzioni del binding.
cerca: net maui csharp scorte findbyname test desktop database inventario gui
livello: medio
prova: esegui

L’app Windows usa il dispatcher della piattaforma.

```csharp
DispatcherProvider.SetCurrent(new Immediato());
var vista=new Inventario();
await vista.VM.Verifica();
var nome=vista.FindByName<Entry>("Nome");
if(nome.Text!="Penna")throw new InvalidOperationException("Binding in lettura");
nome.Text="Agenda";
if(vista.VM.Nome!="Agenda")throw new InvalidOperationException("Binding in scrittura");
```
