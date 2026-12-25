// Usa la vista distribuita e il modello già compilato. Nessuna finestra o emulatore.
import {mkdirSync,writeFileSync,copyFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {ambienteFigli,esegui,libro} from './adattatori/comune.mjs'

const sorgenti=resolve(process.argv[2]||'strumenti/laboratori-net')
const dir=join(libro,'tmp','net-maui-controlli')
mkdirSync(dir,{recursive:true})
for(const file of ['Inventario.xaml','Inventario.xaml.cs'])
  copyFileSync(join(sorgenti,'Maui',file),join(dir,file))
copyFileSync(join(sorgenti,'Modello/bin/Release/net10.0/Modello.dll'),join(dir,'Modello.dll'))
writeFileSync(join(dir,'Prova.csproj'),`<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net11.0</TargetFramework>
    <OutputType>Exe</OutputType>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <PackageReference Include="Microsoft.Maui.Controls" Version="11.0.0" />
    <Reference Include="Modello"><HintPath>Modello.dll</HintPath></Reference>
  </ItemGroup>
</Project>`)
writeFileSync(join(dir,'Program.cs'),`using Magazzino;
using Microsoft.Maui;
using Microsoft.Maui.Controls;
using Microsoft.Maui.Dispatching;

namespace VistaMaui;

// Solo nel banco in memoria. I gesti sono sincroni sullo stesso thread.
sealed class Immediato : IDispatcherProvider, IDispatcher
{
    public IDispatcher GetForCurrentThread() => this;
    public bool IsDispatchRequired => false;
    public bool Dispatch(Action operazione) { operazione(); return true; }
    public bool DispatchDelayed(TimeSpan ritardo, Action operazione) => throw new NotSupportedException();
    public IDispatcherTimer CreateTimer() => throw new NotSupportedException();
}

static class Program
{
    static void Main()
    {
        DispatcherProvider.SetCurrent(new Immediato());
        var pagina = new Inventario();
        var modello = (Catalogo)pagina.BindingContext;
        var pannello = (VerticalStackLayout)((ScrollView)pagina.Content).Content;
        var nome = pannello.Children.OfType<Entry>().Single();
        var spunta = pannello.Children.OfType<HorizontalStackLayout>().Single().Children.OfType<CheckBox>().Single();
        modello.Filtro = "Penna";
        if (nome.Text != "Penna") throw new Exception("Lettura");
        nome.Text = "Gomma";
        spunta.IsChecked = true;
        if (modello.Filtro != "Gomma" || !modello.Disponibili) throw new Exception("Scrittura");
        var reset = pannello.Children.OfType<Button>().Single(b => b.Text == "Azzera");
        ((IButtonController)reset).SendClicked();
        if (nome.Text != "" || spunta.IsChecked || modello.Disponibili) throw new Exception("Comando");
        Console.WriteLine("MAUI OK");
    }
}`)
const env=ambienteFigli({DOTNET_CLI_HOME:join(libro,'tmp','dotnet-home'),DOTNET_NOLOGO:'1',
  NUGET_PACKAGES:join(libro,'.cache','pacchetti-maui')})
const r=await esegui('dotnet',['run','--project','Prova.csproj','-c','Release'],{cwd:dir,env,timeout:150000})
if(r.codice!==0||!r.stdout.includes('MAUI OK'))throw Error((r.stdout+r.stderr).slice(0,1200))
console.log('MAUI · lettura, scrittura, selezione e azzeramento sui controlli in memoria OK')
