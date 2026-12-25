// Sito interattivo su loopback. Ogni pagina Razor ha il proprio code-behind.
import { mkdirSync,writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { e } from '../../lettore/util.js'

export function creaBlazor(dir,elementi){
  mkdirSync(join(dir,'Viste'),{recursive:true})
  const file=(path,testo)=>writeFileSync(join(dir,path),testo+'\n')
  file('AtlanteBlazor.csproj',`<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net11.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>`)
  file('Program.cs',`using AtlanteBlazor;
using Microsoft.AspNetCore.DataProtection;
var builder = WebApplication.CreateBuilder(args);
// Risorse dei componenti disponibili anche con dotnet run senza profilo di avvio.
builder.WebHost.UseStaticWebAssets();
builder.Services.AddDataProtection().UseEphemeralDataProtectionProvider();
builder.Services.AddRazorComponents().AddInteractiveServerComponents();
var app = builder.Build();
app.UseAntiforgery();
app.MapStaticAssets();
app.MapRazorComponents<App>().AddInteractiveServerRenderMode();
app.Run();`)
  file('_Imports.razor',`@using Microsoft.AspNetCore.Components
@using Microsoft.AspNetCore.Components.Web
@using Microsoft.AspNetCore.Components.Routing
@using System.Globalization`)
  file('App.razor',`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <base href="/" />
  <title>Prontuario · Blazor</title>
  <style>
    body { font: 17px/1.5 system-ui; margin: auto; padding: 2rem 1rem; max-width: 46rem; color: #173354; }
    a { color: #15539d; } label,output { display: block; margin: .55rem 0; }
    button,input,select,textarea { font:inherit; max-width: 100%; padding: .5rem; box-sizing: border-box; }
    button { color: white; background: #153765; border: 0; border-radius: .4rem; margin: .25rem; }
    button:disabled { opacity: .63; } output { color: #096459; font-weight: 600; }
  </style>
</head>
<body>
  <Routes @rendermode="new InteractiveServerRenderMode(prerender: false)" />
  <script src="@Assets["_framework/blazor.web.js"]"></script>
</body>
</html>`)
  file('Routes.razor',`<Router AppAssembly="typeof(App).Assembly">
    <Found Context="pagina">
        <RouteView RouteData="pagina" />
    </Found>
</Router>`)
  file('Indice.razor',`@page "/"
<h1>Prontuario · Blazor</h1>
<ol>
${elementi.map(x=>`  <li><a href="/${x.id.split('.')[1]}">${e(x.titolo)}</a></li>`).join('\n')}
</ol>`)
  for(const x of elementi){
    const k=x.id.split('.')[1],classe='Vista_'+k.replaceAll('-','_')
    const markup=x.prepara.find(p=>p.lingua==='html')?.testo
    if(!markup)throw Error('Manca la vista Razor per '+x.id)
    file('Viste/'+classe+'.razor',`@page "/${k}"
<a href="/">Tutte le operazioni</a>
<h1>${e(x.titolo)}</h1>
<main data-caso="${k}">
${markup}
</main>`)
    file('Viste/'+classe+'.razor.cs',`using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using System.Globalization;
namespace AtlanteBlazor.Viste;

public partial class ${classe}
{
${x.testo.split('\n').map(l=>l?'    '+l:'').join('\n')}
}`)
  }
}
