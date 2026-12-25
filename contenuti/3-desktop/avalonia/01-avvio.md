---
argomento: avvio
titolo: Pulsanti e finestre
intro: MainWindow.axaml.cs, nel costruttore dopo InitializeComponent. Usa una finestra vuota.
---

## Aggiornare il titolo al clic {#esempio}
sintassi: Button.Click += gestore
cosa: Collega un pulsante Avalonia al titolo della finestra.
cerca: Avalonia Aggiornare il titolo al clic Pulsanti e finestre
livello: base
prova: esegui
concetto: gui.pulsante

Avvia il progetto desktop e fai clic. Il titolo diventa «Rubrica». Per usare la stessa azione da più controlli valuta un comando nel modello di vista.

```csharp
var b = new Avalonia.Controls.Button { Content = "Apri rubrica" };
b.Click += (_, _) => Title = "Rubrica";
Content = b;
```

```uscita
Rubrica
```
