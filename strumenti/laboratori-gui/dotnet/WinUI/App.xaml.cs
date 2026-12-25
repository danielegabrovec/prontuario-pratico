using Microsoft.UI.Xaml;
using Scorte;

namespace VistaWinUI;

public partial class App : Application
{
    private Finestra? vista;
    public App() => InitializeComponent();
    protected override async void OnLaunched(LaunchActivatedEventArgs args)
    {
        vista = new Finestra();
        if (Environment.GetCommandLineArgs().Contains("--prova"))
        {
            try
            {
                await vista.VM.Verifica();
                vista.VerificaCampo();
                // Un'app WinExe può non avere una console. Scrivi l'esito accanto al DB temporaneo.
                var file=Environment.GetEnvironmentVariable("SCORTE_FILE")??throw new InvalidOperationException();
                File.WriteAllText(file+".ok","24 gesti OK");
                Environment.ExitCode=0;
            }
            catch(Exception e) {Console.Error.WriteLine(e.Message);Environment.ExitCode=1;}
            Exit();
            return;
        }
        vista.Activate();
        vista.VM.Comando.Execute("avvio");
    }
}
