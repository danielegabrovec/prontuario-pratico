---
argomento: avvio
titolo: Pulsanti ed eventi
intro: MainWindow.xaml.cs in un progetto WPF. Inserisci il codice dopo InitializeComponent in una finestra vuota.
---

## Cambiare il testo al clic {#esempio}
sintassi: Button.Click += gestore
cosa: Crea un pulsante nella finestra e modifica il testo al primo clic.
cerca: WPF Cambiare il testo al clic Pulsanti ed eventi
livello: base
prova: esegui
concetto: gui.pulsante

Premi il pulsante. Deve comparire «Ricevuto». In una finestra già composta aggiungilo al pannello esistente anziché sostituire Content.

```csharp
var b = new System.Windows.Controls.Button { Content = "Conferma" };
b.Click += (_, _) => b.Content = "Ricevuto";
Content = b;
```

```uscita
Ricevuto
```
