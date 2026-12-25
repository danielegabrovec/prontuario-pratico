---
argomento: avvio
titolo: Controlli e tocco
intro: Vista_esempio.xaml.cs, nel costruttore della ContentPage dopo InitializeComponent.
---

## Disattivare un pulsante dopo il tocco {#esempio}
sintassi: Azione.Clicked += gestore
cosa: Usa l’evento Clicked di un pulsante per registrare un tocco.
cerca:  NET MAUI Disattivare un pulsante dopo il tocco Controlli e
livello: base
prova: esegui
concetto: gui.pulsante

Il secondo tocco non deve produrre effetti. Qui si prova soltanto lo stato grafico, senza effettuare un invio.

```xml prepara
<VerticalStackLayout>
  <Button x:Name="Azione" Text="Invia" />
  <Label x:Name="Esito" />
</VerticalStackLayout>
```

```csharp
Azione.Clicked += (_, _) =>
{
    Azione.IsEnabled = false;
    Esito.Text = "Inviato";
};
```

```uscita
Inviato
```
