using Scorte;
using Microsoft.Maui;
using Microsoft.Maui.Controls;
namespace VistaMaui;

public partial class Inventario : ContentPage
{
    public Modello VM {get;} = new();
    public Inventario()
    {
        InitializeComponent();
        BindingContext=VM;
    }
}

public sealed class Applicazione : Application
{
    protected override Window CreateWindow(IActivationState? stato)
    {
        var vista=new Inventario();
        vista.VM.Comando.Execute("avvio");
        return new Window(vista);
    }
}
