using Microsoft.Maui.Dispatching;
using Microsoft.Maui.Controls;
using VistaMaui;

// Soltanto nel programma senza finestra. L'app Windows usa il dispatcher della piattaforma.
sealed class Immediato : IDispatcherProvider, IDispatcher
{
    public IDispatcher GetForCurrentThread()=>this;
    public bool IsDispatchRequired=>false;
    public bool Dispatch(Action operazione){operazione();return true;}
    public bool DispatchDelayed(TimeSpan ritardo,Action operazione)=>throw new NotSupportedException();
    public IDispatcherTimer CreateTimer()=>throw new NotSupportedException();
}

static class Program
{
    static async Task Main()
    {
        DispatcherProvider.SetCurrent(new Immediato());
        var vista=new Inventario();
        await vista.VM.Verifica();
        var nome=vista.FindByName<Entry>("Nome");
        if(nome.Text!="Penna")throw new InvalidOperationException("Binding in lettura");
        nome.Text="Agenda";
        if(vista.VM.Nome!="Agenda")throw new InvalidOperationException("Binding in scrittura");
    }
}
