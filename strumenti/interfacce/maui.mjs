// Il progetto nativo compila le viste XAML. Il collaudo multipiattaforma carica
// gli stessi file in memoria e invoca gli eventi senza un emulatore grafico.
import { join } from 'node:path'
import { writeFileSync, mkdirSync } from 'node:fs'
import { android } from './android.mjs'
import { casi } from './azioni.mjs'
const app=`<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net11.0-windows10.0.19041.0</TargetFramework>
    <OutputType>WinExe</OutputType>
    <RootNamespace>AtlanteMaui</RootNamespace>
    <UseMaui>true</UseMaui>
    <SingleProject>true</SingleProject>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
    <WindowsPackageType>None</WindowsPackageType>
    <ApplicationTitle>Laboratorio MAUI</ApplicationTitle>
    <ApplicationId>it.prontuario.laboratorio</ApplicationId>
    <ApplicationDisplayVersion>1.0</ApplicationDisplayVersion>
    <ApplicationVersion>1</ApplicationVersion>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.Maui.Controls" Version="11.0.0" />
  </ItemGroup>
</Project>`
const prove=`<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net11.0</TargetFramework>
    <OutputType>Exe</OutputType>
    <RootNamespace>AtlanteMaui</RootNamespace>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.Maui.Controls" Version="11.0.0" />
    <Compile Include="../App/Viste/*.xaml.cs" />
    <EmbeddedResource Include="../App/Viste/*.xaml" LogicalName="%(Filename)%(Extension)" />
  </ItemGroup>
</Project>`
const nome=el=>'Vista_'+el.id.split('.')[1].replaceAll('-','_')
const indenta=s=>s.split('\n').map(l=>l?'        '+l:'').join('\n')
function verifica(el,markup){
  const k=el.id.split('.')[1]
  const campi=[...markup.matchAll(/<(\w+)\s[^>]*?x:Name="(\w+)"/g)].map(([,tipo,n])=>[tipo,n])
  const gesti=casi[k].maui.map(azione=>{
    const [operazione,controllo,valore]=azione
    if(operazione==='clic')return `((IButtonController)${controllo}).SendClicked();`
    if(operazione==='leggi')return `Console.WriteLine(${controllo});`
    return `${controllo}.${operazione} = ${JSON.stringify(valore)};`
  })
  return `using Microsoft.Maui.Controls;
using Microsoft.Maui.Controls.Xaml;
namespace AtlanteMaui;

// Soltanto nel programma di prova: il progetto Windows usa il compilatore XAML di MAUI.
public partial class ${nome(el)}
{
${campi.map(([tipo,n])=>`    private ${tipo} ${n} = null!;`).join('\n')}
    private void InitializeComponent()
    {
        using var flusso = typeof(${nome(el)}).Assembly.GetManifestResourceStream("${nome(el)}.xaml")!;
        using var lettore = new System.IO.StreamReader(flusso);
        this.LoadFromXaml(lettore.ReadToEnd());
${campi.map(([tipo,n])=>`        ${n} = this.FindByName<${tipo}>("${n}");`).join('\n')}
    }
    public void Prova()
    {
${indenta(gesti.join('\n'))}
    }
}`
}
export function creaMaui(dir,elementi){
  function file(path,testo){writeFileSync(join(dir,path),testo+'\n')}
  for(const path of ['App/Platforms/Windows','App/Viste','Prove','Android'])mkdirSync(join(dir,path),{recursive:true})
  android(file)
  file('App/Laboratorio.csproj',app)
  file('Prove/Prove.csproj',prove)
  file('App/Platforms/Windows/App.xaml',`<maui:MauiWinUIApplication
  x:Class="AtlanteMaui.WinUI.App"
  xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
  xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
  xmlns:maui="using:Microsoft.Maui" />`)
  file('App/Platforms/Windows/App.xaml.cs',`namespace AtlanteMaui.WinUI;
public partial class App : Microsoft.Maui.MauiWinUIApplication
{
    public App() => InitializeComponent();
    protected override Microsoft.Maui.Hosting.MauiApp CreateMauiApp() =>
        Microsoft.Maui.Hosting.MauiApp.CreateBuilder().UseMauiApp<Applicazione>().Build();
}`)
  file('App/Applicazione.cs',`using Microsoft.Maui.Controls;
using Microsoft.Maui.Graphics;
namespace AtlanteMaui;

public class Applicazione : Application
{
    protected override Window CreateWindow(IActivationState? stato)
    {
        var indice = new VerticalStackLayout { Spacing = 8, Padding = 18 };
        var menu = new ContentPage { Title = "Prontuario · MAUI", Content = new ScrollView { Content = indice } };
        var navigazione = new NavigationPage(menu);
        void Aggiungi(string titolo, Func<ContentPage> crea)
        {
            var pulsante = new Button { Text = titolo };
            pulsante.Clicked += async (_, _) => await navigazione.PushAsync(crea());
            indice.Children.Add(pulsante);
        }
${elementi.map(x=>`        Aggiungi(${JSON.stringify(x.id.split('.')[1]+' · '+x.titolo)}, () => new ${nome(x)}());`).join('\n')}
        return new Window(navigazione);
    }
}`)
  for(const el of elementi){
    const xml=el.prepara.find(p=>p.lingua==='xml')?.testo
    if(!xml)throw Error('Manca la vista XAML per '+el.id)
    file('App/Viste/'+nome(el)+'.xaml',`<ContentPage xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
    xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml"
    x:Class="AtlanteMaui.${nome(el)}" Padding="18" Title="${el.id}">
${indenta(xml)}
</ContentPage>`)
    file('App/Viste/'+nome(el)+'.xaml.cs',`using Microsoft.Maui.Controls;
using System.Collections.ObjectModel;
using System.Globalization;
namespace AtlanteMaui;

public partial class ${nome(el)} : ContentPage
{
    public ${nome(el)}()
    {
        InitializeComponent();
${indenta(el.testo)}
    }
}`)
    file('Prove/'+nome(el)+'.cs',verifica(el,xml))
  }
  file('Prove/Program.cs',`using AtlanteMaui;
using System.Globalization;
using System.Text;
using System.Text.Json;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
Console.OutputEncoding = new UTF8Encoding(false);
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
    catch (Exception e) { errore = e.GetBaseException().Message; }
    finally { Console.SetOut(console); }
    if (errore != null) errori++;
    Console.WriteLine(JsonSerializer.Serialize(new { id, uscita = testo.ToString(), errore }));
}
${elementi.map(x=>`Verifica("${x.id}", () => new ${nome(x)}().Prova(), ${JSON.stringify(x.uscita)});`).join('\n')}
return errori==0 ? 0 : 1;`)
}
