using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;

if(args.Contains("--ef")){await ProvaEf.Esegui();return;}
var chiave=Encoding.UTF8.GetBytes(Environment.GetEnvironmentVariable("ATLANTE_API_KEY")??"");
if(chiave.Length<32)throw new InvalidOperationException("Impostare la chiave locale");
var builder=WebApplication.CreateBuilder();
builder.WebHost.ConfigureKestrel(k=>{
    k.Listen(System.Net.IPAddress.Loopback,int.Parse(Environment.GetEnvironmentVariable("ATLANTE_HTTP")??"58612"));
    k.Limits.MaxRequestBodySize=65536;
});
var app=builder.Build();
app.Lifetime.ApplicationStopped.Register(Deposito.Chiudi);

app.Use(async (http,prossimo)=>{
    http.Response.Headers.CacheControl="no-store";
    var token=Encoding.UTF8.GetBytes(http.Request.Headers["X-Laboratorio"].ToString());
    if(!CryptographicOperations.FixedTimeEquals(token,chiave)){http.Response.StatusCode=401;return;}
    try {await prossimo();}
    catch (JsonException){http.Response.StatusCode=422;}
    catch (Exception) when (!http.Response.HasStarted){http.Response.StatusCode=503;}
});

static IResult Risposta(HttpContext c,Articolo? p,int stato=200)
{
    if (p is null)return Results.NotFound();
    c.Response.Headers.ETag="\""+p.Versione+"\"";
    return Results.Json(p,statusCode:stato);
}

app.MapGet("/articoli",async (HttpContext http)=>{
    var f=Ricerca.Leggi(http.Request.Query);
    if(f is null)return Results.StatusCode(422);
    return Results.Ok(f.Filtra(await Deposito.Lista()));
});
app.MapGet("/articoli/{id:int}",async (int id,HttpContext c)=>
    Risposta(c,(await Deposito.Lista()).SingleOrDefault(p=>p.Id==id)));

app.MapPost("/articoli",async (HttpContext c)=>{
    var p=await Dati.Leggi(c.Request);
    if(p is null)return Results.StatusCode(422);
    return await Deposito.Scrivi("crea",p)?Risposta(c,p,201):Results.Conflict();
});

app.MapMethods("/articoli/{id:int}",["PUT","DELETE"],async (HttpContext c,int id)=>{
    var h=c.Request.Headers.IfMatch.ToString();
    if(h.Length==0)return Results.StatusCode(428);
    if(!Regex.IsMatch(h,"^\"[a-f0-9]{32}\"$"))return Results.BadRequest();
    var attesa=h[1..^1];
    if(c.Request.Method=="DELETE")
        return await Deposito.Scrivi("elimina",new(id,"",0,0,""),attesa)?Results.NoContent():Results.StatusCode(412);
    var p=await Dati.Leggi(c.Request);
    if(p is null)return Results.StatusCode(422);
    if(p.Id!=id)return Results.BadRequest();
    return await Deposito.Scrivi("modifica",p,attesa)?Risposta(c,p):Results.StatusCode(412);
});
await app.RunAsync();

record Articolo(int Id,string Nome,int Pezzi,int Centesimi,string Versione);

[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
record Dati(int Id,string Nome,int Pezzi,int Centesimi)
{
    static readonly JsonSerializerOptions Formato = new()
    {
        PropertyNamingPolicy=JsonNamingPolicy.CamelCase,RespectRequiredConstructorParameters=true
    };
    public static async Task<Articolo?> Leggi(HttpRequest r)
    {
        var p=await JsonSerializer.DeserializeAsync<Dati>(r.Body,Formato);
        if(p is null||p.Id<1||p.Pezzi is <0 or >1000000||p.Centesimi is <0 or >100000000)return null;
        var nome=p.Nome?.Trim()??"";
        if(nome.Length==0||nome.EnumerateRunes().Count()>80||nome.Any(char.IsControl))return null;
        return new(p.Id,nome,p.Pezzi,p.Centesimi,Guid.NewGuid().ToString("N"));
    }
}
