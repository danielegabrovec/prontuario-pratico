---
argomento: net-inventario
titolo: Magazzino · Client desktop
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Collegare il filtro alla vista {#net-campo}
sintassi: Entry
cosa: Associa Entry alla proprietà Filtro del modello.
cerca: maui magazzino campo Entry inventario
livello: medio
prova: compila

Il tipo dichiarato sulla pagina consente la compilazione dei binding.

```xml
<ScrollView>
    <VerticalStackLayout Padding="24" Spacing="12">
        <Label Text="Magazzino" FontSize="26" FontAttributes="Bold" />
        <Entry Placeholder="Nome prodotto" Text="{Binding Filtro, Mode=TwoWay}" />
        <HorizontalStackLayout Spacing="8">
            <CheckBox IsChecked="{Binding Disponibili}" SemanticProperties.Description="Solo disponibili" />
            <Label Text="Solo disponibili" VerticalOptions="Center" />
        </HorizontalStackLayout>
```

## Richiamare il servizio dalla vista {#net-comandi}
sintassi: Command
cosa: Collega Aggiorna al caricamento HTTP.
cerca: maui magazzino comandi Command inventario
livello: medio
prova: compila

Azzera ripristina i criteri senza contattare nuovamente il servizio.

```xml
<Button Text="Aggiorna" Command="{Binding Aggiorna}" />
<Button Text="Azzera" Command="{Binding Azzera}" />
```

## Mostrare i risultati del client {#net-lettura}
sintassi: Label
cosa: Mostra stato, totale e righe attraverso tre proprietà distinte.
cerca: maui magazzino lettura Label inventario
livello: medio
prova: compila

Se la rete cade il modello conserva i dati già letti.

```xml
<Label Text="{Binding Stato}" />
<Label Text="{Binding Totale}" FontAttributes="Bold" FontSize="20" />
<Label Text="{Binding Righe}" FontSize="17" />
```
