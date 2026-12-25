---
argomento: avvio
titolo: Eventi e aggiornamento
intro: Componente .razor con rendering interattivo abilitato.
---

## Collegare un evento Razor {#esempio}
sintassi: @onclick="Aggiungi" · evento Razor
cosa: A ogni clic aggiorna il contatore del componente Razor.
cerca: Blazor Collegare un evento Razor Eventi e aggiornamento
livello: base
prova: esegui
concetto: gui.pulsante

Il primo clic mostra 1. Se il valore resta a 0 controlla la modalità di rendering del componente.

```html prepara
<button id="azione" @onclick="Aggiungi">Aggiungi</button>
<output>Totale: @totale</output>
```

```csharp
private int totale;
private void Aggiungi() => totale++;
```

```uscita
Totale: 1
```
