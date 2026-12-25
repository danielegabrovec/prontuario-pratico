using System.ComponentModel;
using System.Diagnostics;
using System.Runtime.CompilerServices;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Windows.Input;

namespace Scorte;

public sealed class Azione(Action<string> esegui) : ICommand
{
    public event EventHandler? CanExecuteChanged { add {} remove {} }
    public bool CanExecute(object? parametro) => true;
    public void Execute(object? parametro) => esegui((string)parametro!);
}

public sealed record Riga(int Id, string Testo, ICommand Apri);

public sealed class Modello : INotifyPropertyChanged
{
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

    public string Nome {get=>Leggi();set=>Scrivi(value);}
    public string Pezzi {get=>Leggi();set=>Scrivi(value);}
    public string Prezzo {get=>Leggi();set=>Scrivi(value);}
    public string Filtro {get=>Leggi();set=>Scrivi(value);}
    public string Totale {get=>Leggi();private set=>Scrivi(value);}
    public string Messaggio {get=>Leggi();private set=>Scrivi(value);}
    public bool Pronto {get;private set;} = true;
    public IReadOnlyList<Riga> Righe {get;private set;} = [];
    public ICommand Comando {get;}
    public Task InCorso {get;private set;} = Task.CompletedTask;
    public Modello() => Comando = new Azione(op => InCorso=Invia(op));

    static async Task<JsonObject> Esegui(JsonObject comando)
    {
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
        try
        {
            var risposta=processo.StandardOutput.ReadToEndAsync(timer.Token);
            await processo.StandardInput.WriteAsync(comando.ToJsonString().AsMemory(),timer.Token);
            processo.StandardInput.Close();
            await processo.WaitForExitAsync(timer.Token);
            if(processo.ExitCode!=0) throw new InvalidOperationException();
            return JsonNode.Parse(await risposta)!.AsObject();
        }
        finally { if(!processo.HasExited) processo.Kill(); }
    }

    async Task Invia(string op,int id=0)
    {
        if(!Pronto)return;
        Pronto=false;
        Avvisa(nameof(Pronto));
        Messaggio="Operazione in corso…";
        try
        {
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
    }

    void Applica(JsonObject s)
    {
        stato=s;
        Nome=s["nome"]!.ToString();
        Pezzi=s["pezzi"]!.ToString();
        Prezzo=s["prezzo"]!.ToString();
        Filtro=s["filtro"]!.ToString();
        Totale=s["totale"]!.ToString();
        Messaggio=s["messaggio"]!.ToString();
        Righe=s["righe"]!.AsArray().Select(p=>{
            int id=p!["id"]!.GetValue<int>();
            var segno=id==s["id"]!.GetValue<int>()?"●  ":"    ";
            var testo=segno+p["nome"]+"    ·    "+p["pezzi"]+" pz    ·    "+p["prezzo"]+" EUR";
            return new Riga(id,testo,new Azione(_=>InCorso=Invia("seleziona",id)));
        }).ToList();
        Avvisa(nameof(Righe));
    }

    public async Task Verifica()
    {
        if(Environment.GetEnvironmentVariable("SCORTE_PROVA")!="1")throw new InvalidOperationException("Usa avvia.py --prova");
        var casi=JsonNode.Parse(File.ReadAllText("prove/casi.json"))!.AsArray();
        foreach(var passo in casi)
        {
            foreach(var (nome,v) in passo!["campi"]!.AsObject())
                Scrivi(v!.ToString(),char.ToUpperInvariant(nome[0])+nome[1..]);
            string op=passo["azione"]!.ToString();
            if(op=="seleziona")Righe.Single(r=>r.Id==passo["codice"]!.GetValue<int>()).Apri.Execute("");
            else Comando.Execute(op);
            await InCorso;
            foreach(var (k,v) in passo["atteso"]!.AsObject())
            {
                string letto=k is "esito" or "id" ? stato![k]!.ToString() : Leggi(char.ToUpperInvariant(k[0])+k[1..]);
                if(letto!=v!.ToString())throw new InvalidOperationException($"{op} · {k} · {letto}");
            }
        }
        Console.WriteLine($"{casi.Count} gesti OK");
    }
}
