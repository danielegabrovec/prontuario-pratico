using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Encodings.Web;

namespace Magazzino;

// Laboratorio su loopback. Il server parte in sola lettura senza chiavi configurate.
public sealed class Accesso(IOptionsMonitor<AuthenticationSchemeOptions> opzioni,
    ILoggerFactory log, UrlEncoder encoder, IConfiguration config)
    : AuthenticationHandler<AuthenticationSchemeOptions>(opzioni, log, encoder)
{
    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        var ricevuta = Request.Headers["X-Laboratorio"].ToString();
        if (ricevuta.Length == 0) return Task.FromResult(AuthenticateResult.NoResult());
        foreach (var ruolo in new[] { "lettore", "gestore" })
        {
            var attesa = config["Chiavi:" + ruolo];
            if (attesa is not { Length: >= 32 }) continue;
            if (!CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(ricevuta),
                                                         Encoding.UTF8.GetBytes(attesa))) continue;
            var id = new ClaimsIdentity([new Claim(ClaimTypes.Role, ruolo)], Scheme.Name);
            var ticket = new AuthenticationTicket(new ClaimsPrincipal(id), Scheme.Name);
            return Task.FromResult(AuthenticateResult.Success(ticket));
        }
        return Task.FromResult(AuthenticateResult.Fail("Chiave non valida"));
    }
}
