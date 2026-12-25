using Magazzino;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Themes.Fluent;
namespace VistaAvalonia;

public partial class Finestra : Window
{
    public Finestra()
    {
        InitializeComponent();
        DataContext = new Catalogo();
    }
}

public sealed class Vista : Application
{
    public override void Initialize() => Styles.Add(new FluentTheme());
    public override void OnFrameworkInitializationCompleted()
    {
        if (ApplicationLifetime is Avalonia.Controls.ApplicationLifetimes.IClassicDesktopStyleApplicationLifetime app)
            app.MainWindow = new Finestra();
        base.OnFrameworkInitializationCompleted();
    }
}

static class Program
{
    [STAThread]
    static void Main(string[] args)
    {
        var app = AppBuilder.Configure<Vista>();
        if (!args.Contains("--verifica")) { app.UsePlatformDetect().StartWithClassicDesktopLifetime(args); return; }
        app.UseHeadless(new AvaloniaHeadlessPlatformOptions()).SetupWithoutStarting();
        var f = new Finestra();
        var vm = (Catalogo)f.DataContext!;
        var nome = f.FindControl<TextBox>("Nome")!;
        vm.Filtro = "Penna";
        if (nome.Text != "Penna") throw new Exception("Binding in lettura");
        nome.Text = "Gomma";
        if (vm.Filtro != "Gomma") throw new Exception("Binding in scrittura");
        Console.WriteLine("Avalonia · binding bidirezionale OK");
    }
}
