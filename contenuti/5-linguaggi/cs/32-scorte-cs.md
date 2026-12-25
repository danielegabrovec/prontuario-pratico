---
argomento: scorte-cs
titolo: Scorte · Modello condiviso .NET
intro: Apri il laboratorio Scorte desktop e segui la bozza dalla finestra fino alla conferma nell’archivio.
---

## Associare un comando a ogni riga {#scorte-comando}
sintassi: ICommand
cosa: Isola il parametro del pulsante dalla funzione applicativa.
cerca: modello condiviso net csharp scorte icommand comando desktop database inventario gui
livello: medio
prova: esegui

Il record Riga espone testo, ID e azione di apertura.

```csharp
public sealed class Azione(Action<string> esegui) : ICommand
{
    public event EventHandler? CanExecuteChanged { add {} remove {} }
    public bool CanExecute(object? parametro) => true;
    public void Execute(object? parametro) => esegui((string)parametro!);
}

public sealed record Riga(int Id, string Testo, ICommand Apri);
```

## Notificare solo i cambi di valore {#scorte-notifica}
sintassi: INotifyPropertyChanged
cosa: Confronta il testo prima di notificare la vista.
cerca: modello condiviso net csharp scorte inotifypropertychanged notifica desktop database inventario gui
livello: medio
prova: esegui

CallerMemberName ricava il nome della proprietà che ha chiamato il metodo.

```csharp
private JsonObject? stato;
private readonly Dictionary<string,string> valori = [];
public event PropertyChangedEventHandler? PropertyChanged;
private void Avvisa([CallerMemberName] string? k=null) =>
    PropertyChanged?.Invoke(this,new PropertyChangedEventArgs(k));

private string Leggi([CallerMemberName] string k="") => valori.GetValueOrDefault(k,"");
private void Scrivi(string? testo,[CallerMemberName] string k="")
{
    if (Leggi(k)==testo) return;
    valori[k]=testo??"";
    Avvisa(k);
}
```

## Avviare il processo con canali UTF-8 {#scorte-processo}
sintassi: ProcessStartInfo
cosa: Disabilita la shell e separa gli argomenti.
cerca: modello condiviso net csharp scorte processstartinfo processo desktop database inventario gui
livello: medio
prova: esegui

L’input senza BOM è compatibile con lo scambio JSON del laboratorio.

```csharp
var info = new ProcessStartInfo(Environment.GetEnvironmentVariable("SCORTE_PYTHON")??"python")
{
    UseShellExecute=false, CreateNoWindow=true, RedirectStandardInput=true,
    RedirectStandardOutput=true, StandardOutputEncoding=Encoding.UTF8,
    StandardInputEncoding=new UTF8Encoding(false)
};
info.ArgumentList.Add("-B");
info.ArgumentList.Add("motore/sessione.py");
using var processo=Process.Start(info)??throw new InvalidOperationException();
using var timer=new CancellationTokenSource(TimeSpan.FromSeconds(15));
```

## Limitare l’attesa del processo in C# {#scorte-timeout}
sintassi: WaitForExitAsync
cosa: Leggi l’output mentre scrivi la richiesta e chiudi l’input.
cerca: modello condiviso net csharp scorte waitforexitasync timeout desktop database inventario gui
livello: medio
prova: esegui

Se scade il tempo termina solo il processo figlio.

```csharp
    var risposta=processo.StandardOutput.ReadToEndAsync(timer.Token);
    await processo.StandardInput.WriteAsync(comando.ToJsonString().AsMemory(),timer.Token);
    processo.StandardInput.Close();
    await processo.WaitForExitAsync(timer.Token);
    if(processo.ExitCode!=0) throw new InvalidOperationException();
    return JsonNode.Parse(await risposta)!.AsObject();
}
finally { if(!processo.HasExited) processo.Kill(); }
```

## Inviare la bozza senza perdere lo stato {#scorte-invia}
sintassi: JsonObject
cosa: Copia la bozza corrente e sostituisci lo stato solo se arriva la risposta.
cerca: modello condiviso net csharp scorte jsonobject invia desktop database inventario gui
livello: medio
prova: esegui

Il blocco finally rende disponibili i comandi anche dopo un errore.

```csharp
    var s=stato?.DeepClone();
    if(s!=null)
    {
        s["nome"]=Nome;
        s["pezzi"]=Pezzi;
        s["prezzo"]=Prezzo;
        s["filtro"]=Filtro;
    }
    var comando=new JsonObject {["azione"]=op,["codice"]=id,["stato"]=s};
    Applica(await Esegui(comando));
}
catch(Exception) { Messaggio="Risposta assente. Controlla Python e rileggi."; }
finally { Pronto=true; Avvisa(nameof(Pronto)); }
```

## Ricostruire la selezione per ID in C# {#scorte-righe}
sintassi: Select
cosa: Crea una nuova lista con il segno sulla riga attiva.
cerca: modello condiviso net csharp scorte select righe desktop database inventario gui
livello: medio
prova: esegui

Il comando di ogni riga cattura la sua chiave locale.

```csharp
Righe=s["righe"]!.AsArray().Select(p=>{
    int id=p!["id"]!.GetValue<int>();
    var segno=id==s["id"]!.GetValue<int>()?"●  ":"    ";
    var testo=segno+p["nome"]+"    ·    "+p["pezzi"]+" pz    ·    "+p["prezzo"]+" EUR";
    return new Riga(id,testo,new Azione(_=>InCorso=Invia("seleziona",id)));
}).ToList();
Avvisa(nameof(Righe));
```
