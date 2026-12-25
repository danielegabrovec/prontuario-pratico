using Magazzino;
using Microsoft.Maui.Controls;

namespace VistaMaui;

public partial class Inventario : ContentPage
{
    public Inventario()
    {
        InitializeComponent();
        BindingContext = new Catalogo();
    }
}

public sealed class Applicazione : Application
{
    protected override Window CreateWindow(IActivationState? stato) => new(new Inventario());
}
