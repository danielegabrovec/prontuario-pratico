using Magazzino;
using System.Windows;
namespace VistaWpf;

public partial class Finestra : Window
{
    public Finestra()
    {
        InitializeComponent();
        DataContext = new Catalogo();
    }
}

static class Program
{
    [STAThread]
    static void Main(string[] args)
    {
        var app = new Application();
        if (!args.Contains("--verifica")) { app.Run(new Finestra()); return; }
        var f = new Finestra();
        var vm = (Catalogo)f.DataContext!;
        var nome = (System.Windows.Controls.TextBox)f.FindName("Nome");
        f.Dispatcher.Invoke(() => { }, System.Windows.Threading.DispatcherPriority.ApplicationIdle);
        vm.Filtro = "Penna";
        if (nome.Text != "Penna") throw new Exception("Binding in lettura");
        nome.Text = "Gomma";
        if (vm.Filtro != "Gomma") throw new Exception("Binding in scrittura");
        Console.WriteLine("Wpf · binding bidirezionale OK");
    }
}
