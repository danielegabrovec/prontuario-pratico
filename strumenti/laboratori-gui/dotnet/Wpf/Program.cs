using Scorte;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Threading;

namespace VistaWpf;

public partial class Finestra : Window
{
    public Modello VM {get;} = new();
    public Finestra()
    {
        InitializeComponent();
        DataContext=VM;
    }
    public async Task Verifica()
    {
        var campo=(TextBox)FindName("Nome");
        await VM.Verifica();
        if(campo.Text!="Penna")throw new InvalidOperationException("Binding in lettura");
        campo.Text="Agenda";
        if(VM.Nome!="Agenda")throw new InvalidOperationException("Binding in scrittura");
    }
}

static class Program
{
    [STAThread]
    static int Main(string[] args)
    {
        var app=new Application();
        var f=new Finestra();
        if(!args.Contains("--prova"))
        {
            f.Loaded+=(_,_)=>f.VM.Comando.Execute("avvio");
            return app.Run(f);
        }
        app.Dispatcher.InvokeAsync(async ()=>{
            try {await f.Verifica();app.Shutdown(0);}
            catch(Exception e){Console.Error.WriteLine(e.Message);app.Shutdown(1);}
        },DispatcherPriority.ApplicationIdle);
        return app.Run();
    }
}
