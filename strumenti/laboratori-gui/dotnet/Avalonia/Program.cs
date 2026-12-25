using Scorte;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Themes.Fluent;
using Avalonia.Threading;

namespace VistaAvalonia;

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
        var campo=this.FindControl<TextBox>("Nome")!;
        await VM.Verifica();
        if(campo.Text!="Penna")throw new InvalidOperationException("Binding in lettura");
        campo.Text="Agenda";
        if(VM.Nome!="Agenda")throw new InvalidOperationException("Binding in scrittura");
    }
}

public sealed class App : Application
{
    public override void Initialize()=>Styles.Add(new FluentTheme());
    public override void OnFrameworkInitializationCompleted()
    {
        if(ApplicationLifetime is Avalonia.Controls.ApplicationLifetimes.IClassicDesktopStyleApplicationLifetime desktop)
        {
            var f=new Finestra();
            desktop.MainWindow=f;
            f.VM.Comando.Execute("avvio");
        }
        base.OnFrameworkInitializationCompleted();
    }
}
static class Program
{
    [STAThread]
    static int Main(string[] args)
    {
        var builder=AppBuilder.Configure<App>();
        if(!args.Contains("--prova"))return builder.UsePlatformDetect().StartWithClassicDesktopLifetime(args);
        builder.UseHeadless(new AvaloniaHeadlessPlatformOptions()).SetupWithoutStarting();
        using var stop=new CancellationTokenSource(45000);
        int codice=2;
        Dispatcher.UIThread.Post(async ()=>{
            try {await new Finestra().Verifica();codice=0;}
            catch(Exception e){Console.Error.WriteLine(e.Message);codice=1;}
            finally {stop.Cancel();}
        });
        Dispatcher.UIThread.MainLoop(stop.Token);
        return codice;
    }
}
