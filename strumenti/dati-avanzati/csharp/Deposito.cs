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

static class Deposito
{
static string Variabile(string nome) =>
    Environment.GetEnvironmentVariable("ATLANTE_" + nome) ?? throw new ArgumentException(nome);

static SqliteConnection SQLite() => new(new SqliteConnectionStringBuilder
{
    DataSource = Variabile("FILE"), Mode = SqliteOpenMode.ReadWrite,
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

static readonly string[] Campi = ["id","nome","pezzi","centesimi","versione"];

static DbConnection Apri(string motore) => motore switch
{
    "sqlite" => SQLite(), "pg" => Postgres(), "mysql" => MySql(),
    "sqlserver" => SqlServer(), _ => throw new ArgumentException("Motore sconosciuto")
};

static async Task<List<Articolo>> ListaSql(string motore)
{
    await using var db = Apri(motore);
    await db.OpenAsync();
    await using var cmd = db.CreateCommand();
    cmd.CommandText = "SELECT id,nome,pezzi,centesimi,versione FROM articoli ORDER BY id";
    await using var r = await cmd.ExecuteReaderAsync();
    var righe = new List<Articolo>();
    while (await r.ReadAsync())
        righe.Add(new(r.GetInt32(0),r.GetString(1),r.GetInt32(2),r.GetInt32(3),r.GetString(4)));
    return righe;
}

static async Task<bool> ScriviSql(string motore, string op, Articolo p, string attesa)
{
    await using var db = Apri(motore);
    await db.OpenAsync();
    await using var cmd = db.CreateCommand();
    cmd.CommandText = op switch
    {
        "crea" => "INSERT INTO articoli(id,nome,pezzi,centesimi,versione) VALUES(@id,@nome,@pezzi,@centesimi,@versione)",
        "modifica" => "UPDATE articoli SET nome=@nome,pezzi=@pezzi,centesimi=@centesimi,versione=@versione WHERE id=@id AND versione=@attesa",
        "elimina" => "DELETE FROM articoli WHERE id=@id AND versione=@attesa",
        _ => throw new ArgumentException(nameof(op))
    };
    void Lega(string nome, object dato)
    {
        var parametro = cmd.CreateParameter();
        parametro.ParameterName = "@"+nome;
        parametro.Value = dato;
        cmd.Parameters.Add(parametro);
    }
    Lega("id",p.Id);
    if (op!="crea") Lega("attesa",attesa);
    if (op!="elimina")
    {
        Lega("nome",p.Nome);
        Lega("pezzi",p.Pezzi);
        Lega("centesimi",p.Centesimi);
        Lega("versione",p.Versione);
    }
    try {return await cmd.ExecuteNonQueryAsync()==1;}
    catch (DbException e) when (op=="crea" && e is SqliteException {SqliteExtendedErrorCode:1555 or 2067}
        or SqlException {Number:2601 or 2627} or MySqlException {Number:1062} or PostgresException {SqlState:"23505"})
    {return false;}
}

static readonly Lazy<MongoClient> Client = new(() => new MongoClient(new MongoClientSettings
{
    Server = new MongoServerAddress("127.0.0.1",int.Parse(Variabile("PORTA"))),
    ServerSelectionTimeout = TimeSpan.FromSeconds(5)
}));
static IMongoCollection<BsonDocument> Raccolta =>
    Client.Value.GetDatabase(Variabile("DB")).GetCollection<BsonDocument>("articoli");

static async Task<bool> Mongo(string op, Articolo p, string attesa)
{
    var dati = new BsonDocument {{"_id",p.Id},{"id",p.Id},{"nome",p.Nome},
        {"pezzi",p.Pezzi},{"centesimi",p.Centesimi},{"versione",p.Versione}};
    if (op=="crea")
    {
        try {await Raccolta.InsertOneAsync(dati);return true;}
        catch (MongoWriteException e) when (e.WriteError.Category==ServerErrorCategory.DuplicateKey) {return false;}
    }
    var filtro = new BsonDocument {{"_id",p.Id},{"versione",attesa}};
    return op=="modifica" ? (await Raccolta.ReplaceOneAsync(filtro,dati)).MatchedCount==1
        : (await Raccolta.DeleteOneAsync(filtro)).DeletedCount==1;
}

static readonly Lazy<ConnectionMultiplexer> Rete = new(() =>
    ConnectionMultiplexer.Connect("127.0.0.1:"+Variabile("PORTA")+",connectTimeout=5000,connectRetry=0"));
const string Chiave = "inventario:v2";
static readonly System.Text.Json.JsonSerializerOptions Json = System.Text.Json.JsonSerializerOptions.Web;

static async Task<bool> Redis(string op, Articolo p, string attesa)
{
    var db = Rete.Value.GetDatabase();
    var corpo = System.Text.Json.JsonSerializer.Serialize(p,Json);
    if(op=="crea")return await db.HashSetAsync(Chiave,p.Id,corpo,When.NotExists);
    const string script = """
        local r=redis.call('HGET',KEYS[1],ARGV[1])
        if not r or cjson.decode(r).versione~=ARGV[2] then return 0 end
        if ARGV[3]=='elimina' then return redis.call('HDEL',KEYS[1],ARGV[1]) end
        redis.call('HSET',KEYS[1],ARGV[1],ARGV[4]); return 1
        """;
    return (long)await db.ScriptEvaluateAsync(script,[Chiave],[p.Id,attesa,op,corpo])==1;
}

static readonly Lazy<HttpClient> Http = new(() =>
{
    var http = new HttpClient(new HttpClientHandler {AllowAutoRedirect=false})
        {BaseAddress=new Uri("http://127.0.0.1:"+int.Parse(Variabile("PORTA"))+"/"),Timeout=TimeSpan.FromSeconds(5)};
    http.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer",Variabile("SESSIONE"));
    http.DefaultRequestHeaders.Add("Prefer","return=representation");
    return http;
});

static async Task<bool> Remoto(string op,Articolo p,string attesa)
{
    string url = op=="crea" ? "articoli" : $"articoli?id=eq.{p.Id}&versione=eq.{attesa}";
    using var r = op switch
    {
        "crea" => await Http.Value.PostAsJsonAsync(url,p),
        "modifica" => await Http.Value.PatchAsJsonAsync(url,p),
        _ => await Http.Value.DeleteAsync(url)
    };
    if (r.StatusCode==System.Net.HttpStatusCode.Conflict && op=="crea") return false;
    r.EnsureSuccessStatusCode();
    return (await r.Content.ReadFromJsonAsync<Articolo[]>())?.Length==1;
}

static string Motore => Environment.GetEnvironmentVariable("ATLANTE_MOTORE") ?? "sqlite";
public static async Task<List<Articolo>> Lista()
{
    if (Motore=="mongo")
    {
        var docs=await Raccolta.Find(new BsonDocument()).ToListAsync();
        return docs.Select(p=>new Articolo(p["id"].AsInt32,p["nome"].AsString,
            p["pezzi"].AsInt32,p["centesimi"].AsInt32,p["versione"].AsString)).ToList();
    }
    if (Motore=="redis")
    {
        var valori=await Rete.Value.GetDatabase().HashValuesAsync(Chiave);
        return valori.Select(x=>System.Text.Json.JsonSerializer.Deserialize<Articolo>(x.ToString(),Json)!).ToList();
    }
    if (Motore=="supabase")
        return await Http.Value.GetFromJsonAsync<List<Articolo>>("articoli?select="+string.Join(",",Campi)) ?? [];
    return await ListaSql(Motore);
}

public static Task<bool> Scrivi(string op,Articolo p,string attesa="") => Motore switch
{
    "mongo"=>Mongo(op,p,attesa), "redis"=>Redis(op,p,attesa),
    "supabase"=>Remoto(op,p,attesa), _=>ScriviSql(Motore,op,p,attesa)
};

public static void Chiudi()
{
    if (Rete.IsValueCreated) Rete.Value.Dispose();
    if (Http.IsValueCreated) Http.Value.Dispose();
    if (Client.IsValueCreated) Client.Value.Dispose();
}
}
