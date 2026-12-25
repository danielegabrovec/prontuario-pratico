// Costruzione del progetto Razor Pages con viste e PageModel provenienti dalle schede.
import { percorsi } from './razor.mjs'
export function pagine(voci){
  const files=new Map()
  files.set('Laboratorio.csproj',`<Project Sdk="Microsoft.NET.Sdk.Web">
  <PropertyGroup>
    <TargetFramework>net11.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
</Project>`)
  files.set('Program.cs',`using Microsoft.AspNetCore.DataProtection;
using System.Net;
using System.Text.RegularExpressions;

var builder = WebApplication.CreateBuilder();
builder.Services.AddRazorPages();
builder.Services.AddDataProtection().UseEphemeralDataProtectionProvider();
builder.WebHost.UseUrls("http://127.0.0.1:0");
var app = builder.Build();
app.MapRazorPages();
if (!args.Contains("verifica"))
{
    app.Run();
    return;
}

await app.StartAsync();
try
{
    using var client = new HttpClient { BaseAddress = new Uri(app.Urls.Single()) };
    async Task Verifica(string caso, string url)
    {
        string html = await client.GetStringAsync(url);
        string testo = Regex.Match(html, @"<output>(.*?)</output>", RegexOptions.Singleline).Groups[1].Value;
        // In testo HTML normale una sequenza di spazi produce un solo spazio visibile.
        var pulito = WebUtility.HtmlDecode(Regex.Replace(testo, "<[^>]*>", ""));
        var uscita = Regex.Replace(pulito, @"\\s+", " ").Trim();
        Console.WriteLine(System.Text.Json.JsonSerializer.Serialize(new { caso, uscita }));
    }
${voci.map(x=>`    await Verifica("${x.id}", "${percorsi[x.id.split('.')[1]]}");`).join('\n')}
}
finally { await app.StopAsync(); }`)
  let elenco='@page "/"\n<h1>Laboratorio Razor Pages</h1>\n<ol>\n'
  for(const x of voci){
    const id=x.id.split('.')[1],nome='Pages/Vista_'+id+'.cshtml'
    if(!Object.hasOwn(percorsi,id))throw Error('Rotta mancante: '+id)
    files.set(nome,x.testo+'\n')
    files.set(nome+'.cs',x.prepara[0].testo+'\n')
    elenco+=`  <li><a href="${percorsi[id]}">${x.titolo??id}</a></li>\n`
  }
  files.set('Pages/Index.cshtml',elenco+'</ol>\n')
  return files
}
