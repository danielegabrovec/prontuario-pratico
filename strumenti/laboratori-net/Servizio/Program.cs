using Magazzino;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using System.Net;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseStaticWebAssets();
var config = builder.Configuration;
builder.WebHost.ConfigureKestrel(k =>
{
    k.Listen(IPAddress.Loopback, config.GetValue("Porta", 5188));
    k.Limits.MaxRequestBodySize = 65536;
});
builder.Services.AddDbContextFactory<Archivio>(o => Archivio.Configura(o, config));
builder.Services.ConfigureHttpJsonOptions(o =>
{
    o.SerializerOptions.UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow;
    o.SerializerOptions.RespectRequiredConstructorParameters = true;
    o.SerializerOptions.NumberHandling = JsonNumberHandling.Strict;
});
builder.Services.AddAuthentication("laboratorio")
    .AddScheme<AuthenticationSchemeOptions, Accesso>("laboratorio", _ => { });
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("modifica", policy => policy.RequireRole("gestore"));
builder.Services.AddDataProtection().UseEphemeralDataProtectionProvider();
builder.Services.AddControllers();
builder.Services.AddRazorPages();
builder.Services.AddRazorComponents().AddInteractiveServerComponents();

var app = builder.Build();
await using (var scope = app.Services.CreateAsyncScope())
{
    var db = scope.ServiceProvider.GetRequiredService<Archivio>();
    await db.Inizializza();
}
app.Use(async (http, prossimo) =>
{
    http.Response.Headers.CacheControl = "no-store";
    try { await prossimo(); }
    catch (DbUpdateException e) when (Archivio.Duplicato(e))
    {
        await Risposte.Errore(409, "Codice o nome già presente").ExecuteAsync(http);
    }
    catch (ErroreProdotto e)
    {
        await Risposte.Errore(422, e.Message).ExecuteAsync(http);
    }
});
app.MapStaticAssets();
app.UseAuthentication();
app.UseAuthorization();
app.UseAntiforgery();
app.MapControllers();
app.MapRazorPages();
app.MapRazorComponents<Magazzino.Pannello>().AddInteractiveServerRenderMode();
Risposte.Mappa(app);
app.Run();
