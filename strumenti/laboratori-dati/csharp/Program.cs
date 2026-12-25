using System.Data.Common;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.Data.SqlClient;
using Microsoft.Data.Sqlite;
using MongoDB.Bson;
using MongoDB.Driver;
using MySqlConnector;
using Npgsql;
using StackExchange.Redis;

static string Variabile(string nome) =>
    Environment.GetEnvironmentVariable("ATLANTE_" + nome) ?? throw new ArgumentException(nome);

static SqliteConnection SQLite() => new(new SqliteConnectionStringBuilder
{
    DataSource = Variabile("FILE"), Mode = SqliteOpenMode.ReadOnly,
    DefaultTimeout = 5, Pooling = false
}.ConnectionString);

static NpgsqlConnection Postgres() => new(new NpgsqlConnectionStringBuilder
{
    Host = "127.0.0.1", Port = int.Parse(Variabile("PORTA")), Database = Variabile("DB"),
    Username = Variabile("UTENTE"), Password = Environment.GetEnvironmentVariable("ATLANTE_PASSWORD"),
    Timeout = 5, Pooling = false
}.ConnectionString);

static MySqlConnection MySql() => new(new MySqlConnectionStringBuilder
{
    Server = "127.0.0.1", Port = uint.Parse(Variabile("PORTA")), Database = Variabile("DB"),
    UserID = Variabile("UTENTE"), Password = Variabile("PASSWORD"),
    ConnectionTimeout = 5, Pooling = false
}.ConnectionString);

static SqlConnection SqlServer() => new(new SqlConnectionStringBuilder
{
    DataSource = @"(localdb)\" + Variabile("ISTANZA"), InitialCatalog = "tempdb",
    IntegratedSecurity = true, TrustServerCertificate = true, ConnectTimeout = 5, Pooling = false
}.ConnectionString);

static async Task<string?> CercaSql(DbConnection connessione, int id)
{
    await using var db = connessione;
    await db.OpenAsync();
    await using var query = db.CreateCommand();
    query.CommandText = "SELECT nome FROM atlante_prodotti WHERE id=@codice";
    query.CommandTimeout = 5;
    var codice = query.CreateParameter();
    codice.ParameterName = "@codice";
    codice.Value = id;
    query.Parameters.Add(codice);
    return await query.ExecuteScalarAsync() as string;
}

static async Task<string?> Mongo(int id)
{
    var dati = new MongoClientSettings
    {
        Server = new MongoServerAddress("127.0.0.1", int.Parse(Variabile("PORTA"))),
        ServerSelectionTimeout = TimeSpan.FromSeconds(5)
    };
    using var client = new MongoClient(dati);
    var prodotti = client.GetDatabase(Variabile("DB")).GetCollection<BsonDocument>("prodotti");
    var p = await prodotti.Find(Builders<BsonDocument>.Filter.Eq("_id", id)).FirstOrDefaultAsync();
    return p?["nome"].AsString;
}

static async Task<string?> Redis(int id)
{
    var opzioni = new ConfigurationOptions { ConnectTimeout = 5000, ConnectRetry = 0 };
    opzioni.EndPoints.Add("127.0.0.1", int.Parse(Variabile("PORTA")));
    using var rete = await ConnectionMultiplexer.ConnectAsync(opzioni);
    var nome = await rete.GetDatabase().HashGetAsync($"atlante:{id}", "nome");
    return nome.IsNull ? null : nome.ToString();
}

static async Task<string?> Supabase(int id)
{
    using var http = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false });
    http.Timeout = TimeSpan.FromSeconds(5);
    http.DefaultRequestHeaders.Add("apikey", Variabile("PUBBLICA"));
    http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", Variabile("SESSIONE"));
    var url = $"http://127.0.0.1:58421/rest/v1/scorte_atlante?select=nome&id=eq.{id}";
    var righe = await http.GetFromJsonAsync<Riga[]>(url);
    return righe?.FirstOrDefault()?.Nome;
}

static Task<string?> Leggi(int id) => Variabile("MOTORE") switch
{
    "sqlite" => CercaSql(SQLite(), id),
    "pg" => CercaSql(Postgres(), id),
    "mysql" => CercaSql(MySql(), id),
    "sqlserver" => CercaSql(SqlServer(), id),
    "mongo" => Mongo(id),
    "redis" => Redis(id),
    "supabase" => Supabase(id),
    _ => throw new ArgumentException("Motore sconosciuto")
};

if (!args.Contains("--api"))
{
    Console.WriteLine(await Leggi(2) ?? "assente");
    return;
}

var builder = WebApplication.CreateBuilder();
builder.WebHost.ConfigureKestrel(k => k.Listen(System.Net.IPAddress.Loopback,
    int.Parse(Environment.GetEnvironmentVariable("ATLANTE_HTTP") ?? "58532")));
var app = builder.Build();
app.MapGet("/prodotti/{id:int:min(1)}", async (int id, HttpResponse risposta) =>
{
    risposta.Headers.CacheControl = "no-store";
    try
    {
        var nome = await Leggi(id);
        return nome is null ? Results.NotFound() : Results.Ok(new { id, nome });
    }
    catch (Exception) { return Results.StatusCode(503); }
});
await app.RunAsync();

record Riga(string Nome);
