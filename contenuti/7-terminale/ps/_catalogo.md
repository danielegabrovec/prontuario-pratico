---
catalogo: ps
titolo: PowerShell
descrizione: Shell e linguaggio di script che passa tra i comandi oggetti .NET invece di semplice testo.
---

## Scheda

| Voce | Valore |
|---|---|
| Tipizzazione | dinamica, con tipi .NET facoltativi (`[int]`, `[string]`) |
| Esecuzione | interpretato, programma `pwsh` |
| Estensione dei file | `.ps1` (script), `.psm1` (moduli), `.psd1` (manifesti) |
| Eseguire un file | `pwsh -File script.ps1` |
| Gestore dei pacchetti | PSResourceGet (`Install-PSResource`) e PowerShell Gallery |
| Windows PowerShell 5.1 | `powershell.exe` è un’altra versione, integrata in Windows: non ha `?:`, `??`, `&&`, `ForEach-Object -Parallel` né `-UseQuotes`; le voci lo segnalano |
| Versione collaudata | 7 |

## Fonti

- [Documentazione di PowerShell](https://learn.microsoft.com/powershell/)
- [Guida al linguaggio](https://learn.microsoft.com/powershell/scripting/lang-spec/chapter-01)
- [Riferimento dei cmdlet](https://learn.microsoft.com/powershell/module/)
