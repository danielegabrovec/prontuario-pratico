---
argomento: net-inventario
titolo: Magazzino · Client desktop
intro: Segui le righe del progetto scaricabile e confronta i risultati sul campione comune di tre prodotti.
---

## Collegare il filtro alla vista {#net-campo}
sintassi: TextBox
cosa: Aggiorna il modello a ogni modifica del testo.
cerca: wpf magazzino campo TextBox inventario
livello: medio
prova: compila

WPF usa UpdateSourceTrigger per evitare di attendere la perdita di focus.

```xml
<TextBlock Text="Magazzino" FontWeight="Bold" FontSize="26" />
<TextBlock Text="Nome prodotto" Margin="0,18,0,4" />
<TextBox x:Name="Nome" AutomationProperties.Name="Nome prodotto"
         Text="{Binding Filtro, Mode=TwoWay, UpdateSourceTrigger=PropertyChanged}" />
<CheckBox Content="Solo disponibili" IsChecked="{Binding Disponibili, Mode=TwoWay}" Margin="0,10" />
```

## Richiamare il servizio dalla vista {#net-comandi}
sintassi: Command
cosa: Collega Aggiorna al caricamento HTTP.
cerca: wpf magazzino comandi Command inventario
livello: medio
prova: compila

Azzera ripristina i criteri senza contattare nuovamente il servizio.

```xml
<StackPanel Orientation="Horizontal">
    <Button Content="Aggiorna" Command="{Binding Aggiorna}" Padding="12,6" />
    <Button Content="Azzera" Command="{Binding Azzera}" Padding="12,6" Margin="10,0" />
</StackPanel>
```

## Mostrare i risultati del client {#net-lettura}
sintassi: TextBlock
cosa: Mostra stato, totale e righe attraverso tre proprietà distinte.
cerca: wpf magazzino lettura TextBlock inventario
livello: medio
prova: compila

Se la rete cade il modello conserva i dati già letti.

```xml
<TextBlock Text="{Binding Stato}" Margin="0,12" TextWrapping="Wrap" />
<TextBlock Text="{Binding Totale}" FontSize="20" FontWeight="Bold" />
<TextBlock Text="{Binding Righe}" FontSize="17" Margin="0,15" TextWrapping="Wrap" />
```
