using Microsoft.UI.Xaml;
using Scorte;

namespace VistaWinUI;
public sealed partial class Finestra : Window
{
    public Modello VM {get;} = new();
    public Finestra()
    {
        InitializeComponent();
        Radice.DataContext=VM;
        Title="Scorte · WinUI";
    }
    public void VerificaCampo()
    {
        if(Nome.Text!=VM.Nome || VM.Nome!="Penna")throw new InvalidOperationException("Binding WinUI");
    }
}
