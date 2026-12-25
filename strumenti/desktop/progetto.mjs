// Costruisce i file dei laboratori dal Markdown. Sono gli stessi compilati dagli adattatori.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { stimoli } from './stimoli.mjs'

const avalonia='12.2.2'
const classe = el => 'Vista_'+el.id.split('.')[1].replaceAll('-','_')
const indenta = codice => codice.split('\n').map(l=>l?'        '+l:'').join('\n')
const intestazione = wpf => wpf ? 'using System.Windows;\nusing System.Windows.Controls;' :
  'using Avalonia;\nusing Avalonia.Controls;\nusing Avalonia.Interactivity;'

function progetto(wpf){
  return `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>${wpf?'net10.0-windows':'net10.0'}</TargetFramework>
    <OutputType>Exe</OutputType>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    ${wpf?'<UseWPF>true</UseWPF>':'<AvaloniaUseCompiledBindingsByDefault>false</AvaloniaUseCompiledBindingsByDefault>'}
  </PropertyGroup>${wpf?'':`
  <ItemGroup>
    <PackageReference Include="Avalonia.Desktop" Version="${avalonia}" />
    <PackageReference Include="Avalonia.Headless" Version="${avalonia}" />
    <PackageReference Include="Avalonia.Themes.Fluent" Version="${avalonia}" />
  </ItemGroup>`}
</Project>`
}

function avvio(wpf,elementi){
  return `${intestazione(wpf)}
using System.Globalization;
using System.IO;
using System.Text;
${wpf?'':`using Avalonia.Headless;
using Avalonia.Themes.Fluent;`}

namespace Laboratorio;
${wpf?'':`public sealed class App : Application
{
    public static Func<Window>? CreaFinestra { get; set; }
    public override void Initialize() => Styles.Add(new FluentTheme());

    public override void OnFrameworkInitializationCompleted()
    {
        if (CreaFinestra != null &&
            ApplicationLifetime is Avalonia.Controls.ApplicationLifetimes.IClassicDesktopStyleApplicationLifetime desktop)
            desktop.MainWindow = CreaFinestra();
        base.OnFrameworkInitializationCompleted();
    }
}`}

static class Program
{
    [STAThread]
    static int Main(string[] args)
    {
        CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
        Console.OutputEncoding = new UTF8Encoding(false);
        var casi = new Dictionary<string, Func<Window>>
        {
${elementi.map(x=>`            ["${x.id.split('.')[1]}"] = () => new ${classe(x)}(),`).join('\n')}
        };
        if (args.Length == 0)
        {
            Console.WriteLine("Scegli un esempio con dotnet run -- apri NOME oppure usa dotnet run -- verifica");
            Console.WriteLine(string.Join(Environment.NewLine, casi.Keys));
            return 0;
        }
        if (args.Length == 2 && args[0] == "apri" && casi.TryGetValue(args[1], out var crea))
        {
            ${wpf?'var app = new Application();\n            app.Run(crea());':`App.CreaFinestra = crea;
            AppBuilder.Configure<App>().UsePlatformDetect()
                .StartWithClassicDesktopLifetime(Array.Empty<string>());`}
            return 0;
        }
        if (args.Length != 1 || args[0] != "verifica") return 2;
        ${wpf?'_ = new Application { ShutdownMode = ShutdownMode.OnExplicitShutdown };':'AppBuilder.Configure<App>().UseHeadless(new AvaloniaHeadlessPlatformOptions()).SetupWithoutStarting();'}
        int errori = 0;
        void Verifica(string id, Action azione, string atteso)
        {
            var console = Console.Out;
            using var testo = new StringWriter();
            string? errore = null;
            try
            {
                Console.SetOut(testo);
                azione();
                if (testo.ToString().Replace("\\r\\n", "\\n").Trim() != atteso.Trim())
                    errore = "Uscita diversa da quella prevista";
            }
            catch (Exception ex) { errore = ex.GetBaseException().Message; }
            finally { Console.SetOut(console); }
            if (errore != null) errori++;
            Console.WriteLine(System.Text.Json.JsonSerializer.Serialize(new { id, uscita = testo.ToString(), errore }));
        }
${elementi.map(el=>`        Verifica("${el.id}", () => new ${classe(el)}().Prova(), ${JSON.stringify(el.uscita??'')});`).join('\n')}
        return errori == 0 ? 0 : 1;
    }
}`
}

export function creaProgetto(dir,catalogo,elementi){
  const wpf=catalogo==='wpf'
  if(!wpf&&catalogo!=='avalonia')throw Error('Catalogo desktop inatteso')
  const ext=wpf?'xaml':'axaml'
  const ns=wpf?'http://schemas.microsoft.com/winfx/2006/xaml/presentation':'https://github.com/avaloniaui'
  mkdirSync(dir,{recursive:true})
  const scrivi=(nome,testo)=>writeFileSync(join(dir,nome),testo+'\n')
  scrivi('Laboratorio.csproj',progetto(wpf))
  scrivi('Program.cs',avvio(wpf,elementi))
  const nomi=new Set()
  for (const el of elementi){
    if(!/^(wpf|avalonia)\.[a-z0-9-]+$/.test(el.id)||nomi.has(classe(el)))throw Error(el.id)
    nomi.add(classe(el))
    const vista=el.prepara.find(p=>p.lingua==='xml')?.testo||''
    const interazione=stimoli(el.id,wpf)
    scrivi(`${classe(el)}.${ext}`,`<Window xmlns="${ns}" xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
    x:Class="Laboratorio.${classe(el)}" Width="480" Height="320" Title="${el.id}">
${indenta(vista)}
</Window>`)
    scrivi(`${classe(el)}.${ext}.cs`,`${intestazione(wpf)}
using System.Collections.ObjectModel;
using System.Linq;

namespace Laboratorio;

public partial class ${classe(el)} : Window
{
    public ${classe(el)}()
    {
        InitializeComponent();
${indenta(el.testo)}
    }

    // Questa procedura è richiamata soltanto dal collaudo.
    public void Prova()
    {
${indenta(interazione)}
    }
}`)
  }
}
