---
argomento: avvio
titolo: Pulsanti e contenuto
intro: MainWindow.xaml.cs in un progetto Windows App SDK vuoto, dopo InitializeComponent.
---

## Visualizzare una conferma al clic {#esempio}
sintassi: Button.Content = testo
cosa: Collega un evento Click a un controllo di Microsoft.UI.Xaml.
cerca: WinUI 3 Visualizzare una conferma al clic Pulsanti e contenuto
livello: base
prova: doc
concetto: gui.pulsante

La scritta deve cambiare al clic. Il namespace del pulsante è Microsoft.UI.Xaml.Controls, diverso da quello di WPF.

```csharp
var b = new Microsoft.UI.Xaml.Controls.Button { Content = "Salva" };
b.Click += (_, _) => b.Content = "Confermato";
Content = b;
```
